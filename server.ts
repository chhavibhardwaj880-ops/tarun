import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  createArticle,
  createCategory,
  createEnquiry,
  createMedia,
  createService,
  deleteArticle,
  deleteCategory,
  deleteEnquiry,
  deleteMedia,
  deleteService,
  getDashboardMetrics,
  getPublicArticleBySlug,
  getSiteSettings,
  listAllArticlesAdmin,
  listCategories,
  listEnquiries,
  listMedia,
  listPublicArticles,
  listServices,
  listSubscribers,
  listUsers,
  subscribeNewsletter,
  unsubscribeNewsletter,
  updateArticle,
  updateCategory,
  updateEnquiryStatus,
  updateService,
  updateSiteSettings,
  updateUserRole,
} from './src/db/queries.ts';
import { runSeedIfNeeded } from './src/db/seed.ts';
import { requireAdmin, requireAuth, requireStaff, type AuthRequest } from './src/middleware/auth.ts';
import {
  articleInputSchema,
  categoryInputSchema,
  enquiryInputSchema,
  enquiryStatusSchema,
  mediaInputSchema,
  newsletterSchema,
  serviceInputSchema,
  siteSettingsSchema,
  userRoleSchema,
} from './src/lib/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env['PORT']) || 3000;
const isProduction = process.env['NODE_ENV'] === 'production';

// Lightweight in-memory rate limiter for public form submissions
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkPublicRateLimit(key: string, maxRequests = 12, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function parsePositiveId(raw: string): number | null {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

// Track lazy one-time seeding on first API request (no eager DB startup probes)
let seedPromise: Promise<void> | null = null;
function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeedIfNeeded().catch((error) => {
      console.error('Seed check failed:', error);
      seedPromise = null;
    });
  }
  return seedPromise;
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Security headers suitable for preview iframe hosting
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Lazy seed trigger on API traffic
app.use('/api', async (_req: Request, _res: Response, next: NextFunction) => {
  await ensureSeeded();
  next();
});

// --- Public API ---

app.get('/api/bootstrap', async (_req: Request, res: Response) => {
  try {
    const [settings, categories, featuredArticles, activeServices] = await Promise.all([
      getSiteSettings(),
      listCategories(true),
      listPublicArticles({ limit: 12 }),
      listServices(true),
    ]);
    res.json({ settings, categories, articles: featuredArticles, services: activeServices });
  } catch (error) {
    console.error('Bootstrap failed:', error);
    res.status(500).json({ error: 'Unable to load site data right now.' });
  }
});

app.get('/api/settings', async (_req: Request, res: Response) => {
  try {
    const settings = await getSiteSettings();
    res.json({ settings });
  } catch (error) {
    console.error('Settings load failed:', error);
    res.status(500).json({ error: 'Unable to load website settings.' });
  }
});

app.get('/api/categories', async (_req: Request, res: Response) => {
  try {
    const rows = await listCategories(true);
    res.json({ categories: rows });
  } catch (error) {
    console.error('Categories load failed:', error);
    res.status(500).json({ error: 'Unable to load categories.' });
  }
});

app.get('/api/articles', async (req: Request, res: Response) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const country = typeof req.query.country === 'string' ? req.query.country : undefined;
    const categorySlug = typeof req.query.category === 'string' ? req.query.category : undefined;
    const featuredOnly = req.query.featured === 'true';
    const limitRaw = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;
    const limit = limitRaw && Number.isFinite(limitRaw) ? limitRaw : undefined;

    const rows = await listPublicArticles({ q, country, categorySlug, featuredOnly, limit });
    res.json({ articles: rows });
  } catch (error) {
    console.error('Articles load failed:', error);
    res.status(500).json({ error: 'Unable to load articles.' });
  }
});

app.get('/api/articles/:slug', async (req: Request, res: Response) => {
  try {
    const slug = String(req.params.slug || '').trim();
    if (!slug) {
      res.status(400).json({ error: 'Article slug is required.' });
      return;
    }
    const article = await getPublicArticleBySlug(slug);
    if (!article) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ article });
  } catch (error) {
    console.error('Article load failed:', error);
    res.status(500).json({ error: 'Unable to load this article.' });
  }
});

app.get('/api/services', async (_req: Request, res: Response) => {
  try {
    const rows = await listServices(true);
    res.json({ services: rows });
  } catch (error) {
    console.error('Services load failed:', error);
    res.status(500).json({ error: 'Unable to load services.' });
  }
});

app.post('/api/enquiries', async (req: Request, res: Response) => {
  try {
    const ipKey = `enquiry:${req.ip || 'unknown'}`;
    if (!checkPublicRateLimit(ipKey, 10)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
      return;
    }

    const parsed = enquiryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check your form details.' });
      return;
    }

    // Quietly succeed if spam honeypot is filled
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(201).json({ ok: true, message: 'Thank you. Your enquiry has been received.' });
      return;
    }

    await createEnquiry({
      name: parsed.data.name,
      email: parsed.data.email,
      company: parsed.data.company,
      service: parsed.data.service,
      message: parsed.data.message,
    });

    res.status(201).json({
      ok: true,
      message: 'Thank you for reaching out. Our team will respond within one business day.',
    });
  } catch (error) {
    console.error('Enquiry creation failed:', error);
    res.status(500).json({ error: 'Unable to submit your enquiry right now. Please try again.' });
  }
});

app.post('/api/newsletter/subscribe', async (req: Request, res: Response) => {
  try {
    const ipKey = `newsletter:${req.ip || 'unknown'}`;
    if (!checkPublicRateLimit(ipKey, 15)) {
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }

    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please provide a valid email address.' });
      return;
    }

    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(201).json({ ok: true, message: 'Subscribed to Cultural Bridge Global updates.' });
      return;
    }

    await subscribeNewsletter(parsed.data.email);
    res.status(201).json({ ok: true, message: 'You are subscribed to our weekly UK & USA dispatch.' });
  } catch (error) {
    console.error('Newsletter subscribe failed:', error);
    res.status(500).json({ error: 'Unable to process your subscription right now.' });
  }
});

app.post('/api/newsletter/unsubscribe', async (req: Request, res: Response) => {
  try {
    const parsed = newsletterSchema.safeParse({ email: req.body?.email });
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    const updated = await unsubscribeNewsletter(parsed.data.email);
    if (!updated) {
      res.json({ ok: true, message: 'If that address was subscribed, it has been removed from future dispatches.' });
      return;
    }
    res.json({ ok: true, message: 'Your email has been unsubscribed from future updates.' });
  } catch (error) {
    console.error('Newsletter unsubscribe failed:', error);
    res.status(500).json({ error: 'Unable to update your preferences right now.' });
  }
});

// --- Authenticated Profile Endpoint ---

app.get('/api/admin/me', requireAuth, (req: AuthRequest, res: Response) => {
  res.json({ user: req.dbUser });
});

// --- Protected Admin / Editorial CMS Routes ---

app.get('/api/admin/overview', requireStaff, async (_req: AuthRequest, res: Response) => {
  try {
    const metrics = await getDashboardMetrics();
    res.json({ metrics });
  } catch (error) {
    console.error('Admin overview failed:', error);
    res.status(500).json({ error: 'Unable to load dashboard metrics.' });
  }
});

// Articles CRUD
app.get('/api/admin/articles', requireStaff, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await listAllArticlesAdmin();
    res.json({ articles: rows });
  } catch (error) {
    console.error('Admin articles load failed:', error);
    res.status(500).json({ error: 'Unable to load articles.' });
  }
});

app.post('/api/admin/articles', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = articleInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article fields.' });
      return;
    }

    const publishedAt =
      parsed.data.status === 'published'
        ? parsed.data.publishedAt
          ? new Date(parsed.data.publishedAt)
          : new Date()
        : parsed.data.status === 'scheduled' && parsed.data.publishedAt
          ? new Date(parsed.data.publishedAt)
          : null;

    const created = await createArticle({
      title: parsed.data.title,
      slug: parsed.data.slug,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      featuredImage: parsed.data.featuredImage,
      country: parsed.data.country,
      categoryId: parsed.data.categoryId,
      authorId: req.dbUser?.id ?? null,
      authorName: parsed.data.authorName,
      status: parsed.data.status,
      featured: parsed.data.featured,
      readMinutes: parsed.data.readMinutes,
      publishedAt,
      seoTitle: parsed.data.seoTitle,
      seoDescription: parsed.data.seoDescription,
    });
    res.status(201).json({ article: created });
  } catch (error) {
    console.error('Admin create article failed:', error);
    res.status(400).json({ error: 'Could not save article. Ensure the slug is unique.' });
  }
});

app.put('/api/admin/articles/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid article ID.' });
      return;
    }
    const parsed = articleInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article fields.' });
      return;
    }

    const publishedAt =
      parsed.data.status === 'published'
        ? parsed.data.publishedAt
          ? new Date(parsed.data.publishedAt)
          : new Date()
        : parsed.data.status === 'scheduled' && parsed.data.publishedAt
          ? new Date(parsed.data.publishedAt)
          : null;

    const updated = await updateArticle(id, {
      title: parsed.data.title,
      slug: parsed.data.slug,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      featuredImage: parsed.data.featuredImage,
      country: parsed.data.country,
      categoryId: parsed.data.categoryId,
      authorName: parsed.data.authorName,
      status: parsed.data.status,
      featured: parsed.data.featured,
      readMinutes: parsed.data.readMinutes,
      publishedAt,
      seoTitle: parsed.data.seoTitle,
      seoDescription: parsed.data.seoDescription,
    });

    if (!updated) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ article: updated });
  } catch (error) {
    console.error('Admin update article failed:', error);
    res.status(400).json({ error: 'Could not update article. Ensure the slug is unique.' });
  }
});

app.delete('/api/admin/articles/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid article ID.' });
      return;
    }
    const deleted = await deleteArticle(id);
    if (!deleted) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Admin delete article failed:', error);
    res.status(500).json({ error: 'Unable to delete article.' });
  }
});

// Categories CRUD
app.get('/api/admin/categories', requireStaff, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await listCategories(true);
    res.json({ categories: rows });
  } catch (error) {
    console.error('Admin categories failed:', error);
    res.status(500).json({ error: 'Unable to load categories.' });
  }
});

app.post('/api/admin/categories', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = categoryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category details.' });
      return;
    }
    const created = await createCategory(parsed.data);
    res.status(201).json({ category: created });
  } catch (error) {
    console.error('Create category failed:', error);
    res.status(400).json({ error: 'Could not create category. Ensure the slug is unique.' });
  }
});

app.put('/api/admin/categories/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const parsed = categoryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category details.' });
      return;
    }
    const updated = await updateCategory(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ category: updated });
  } catch (error) {
    console.error('Update category failed:', error);
    res.status(400).json({ error: 'Could not update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid category ID.' });
      return;
    }
    const deleted = await deleteCategory(id);
    if (!deleted) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete category failed:', error);
    res.status(500).json({ error: 'Unable to delete category.' });
  }
});

// Services CRUD
app.get('/api/admin/services', requireStaff, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await listServices(false);
    res.json({ services: rows });
  } catch (error) {
    console.error('Admin services failed:', error);
    res.status(500).json({ error: 'Unable to load services.' });
  }
});

app.post('/api/admin/services', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service fields.' });
      return;
    }
    const created = await createService(parsed.data);
    res.status(201).json({ service: created });
  } catch (error) {
    console.error('Create service failed:', error);
    res.status(400).json({ error: 'Could not create service. Ensure the slug is unique.' });
  }
});

app.put('/api/admin/services/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid service fields.' });
      return;
    }
    const updated = await updateService(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ service: updated });
  } catch (error) {
    console.error('Update service failed:', error);
    res.status(400).json({ error: 'Could not update service.' });
  }
});

app.delete('/api/admin/services/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid service ID.' });
      return;
    }
    const deleted = await deleteService(id);
    if (!deleted) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete service failed:', error);
    res.status(500).json({ error: 'Unable to delete service.' });
  }
});

// Media Management
app.get('/api/admin/media', requireStaff, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await listMedia();
    res.json({ media: rows });
  } catch (error) {
    console.error('Admin media failed:', error);
    res.status(500).json({ error: 'Unable to load media library.' });
  }
});

app.post('/api/admin/media', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = mediaInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid media details.' });
      return;
    }
    const created = await createMedia(parsed.data);
    res.status(201).json({ item: created });
  } catch (error) {
    console.error('Create media failed:', error);
    res.status(500).json({ error: 'Unable to save media item.' });
  }
});

app.delete('/api/admin/media/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid media ID.' });
      return;
    }
    const deleted = await deleteMedia(id);
    if (!deleted) {
      res.status(404).json({ error: 'Media item not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete media failed:', error);
    res.status(500).json({ error: 'Unable to remove media item.' });
  }
});

// Enquiries Management
app.get('/api/admin/enquiries', requireStaff, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await listEnquiries();
    res.json({ enquiries: rows });
  } catch (error) {
    console.error('Admin enquiries failed:', error);
    res.status(500).json({ error: 'Unable to load enquiries.' });
  }
});

app.patch('/api/admin/enquiries/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    const parsed = enquiryStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid enquiry status.' });
      return;
    }
    const updated = await updateEnquiryStatus(id, parsed.data.status);
    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ enquiry: updated });
  } catch (error) {
    console.error('Update enquiry status failed:', error);
    res.status(500).json({ error: 'Unable to update enquiry.' });
  }
});

app.delete('/api/admin/enquiries/:id', requireStaff, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid enquiry ID.' });
      return;
    }
    const deleted = await deleteEnquiry(id);
    if (!deleted) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete enquiry failed:', error);
    res.status(500).json({ error: 'Unable to delete enquiry.' });
  }
});

// Newsletter Management
app.get('/api/admin/newsletter', requireStaff, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await listSubscribers();
    res.json({ subscribers: rows });
  } catch (error) {
    console.error('Admin newsletter failed:', error);
    res.status(500).json({ error: 'Unable to load subscribers.' });
  }
});

// User Management (admin role only)
app.get('/api/admin/users', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const rows = await listUsers();
    res.json({ users: rows });
  } catch (error) {
    console.error('Admin users failed:', error);
    res.status(500).json({ error: 'Unable to load users.' });
  }
});

app.patch('/api/admin/users/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    const parsed = userRoleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid role selected.' });
      return;
    }
    const updated = await updateUserRole(id, parsed.data.role);
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: updated });
  } catch (error) {
    console.error('Update user role failed:', error);
    res.status(500).json({ error: 'Unable to update user role.' });
  }
});

// Website Settings & SEO Defaults (admin role only)
app.get('/api/admin/settings', requireAdmin, async (_req: AuthRequest, res: Response) => {
  try {
    const settings = await getSiteSettings();
    res.json({ settings });
  } catch (error) {
    console.error('Admin settings load failed:', error);
    res.status(500).json({ error: 'Unable to load settings.' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = siteSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid website settings.' });
      return;
    }
    const settings = await updateSiteSettings(parsed.data);
    res.json({ settings });
  } catch (error) {
    console.error('Admin settings save failed:', error);
    res.status(500).json({ error: 'Unable to save website settings.' });
  }
});

// XML Sitemap for SEO
app.get('/sitemap.xml', async (_req: Request, res: Response) => {
  try {
    await ensureSeeded();
    const baseUrl = (process.env['APP_URL'] || 'https://culturalbridgeglobal.com').replace(/\/$/, '');
    const published = await listPublicArticles({ limit: 100 });
    const staticPaths = ['/', '/uk', '/usa', '/journal', '/services', '/about', '/contact', '/privacy', '/terms'];
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${escapeXml(`${baseUrl}${p}`)}</loc></url>`),
      ...published.map(
        (a) =>
          `<url><loc>${escapeXml(`${baseUrl}/articles/${a.slug}`)}</loc>${
            a.publishedAt ? `<lastmod>${new Date(a.publishedAt).toISOString()}</lastmod>` : ''
          }</url>`,
      ),
    ];
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    );
  } catch (error) {
    console.error('Sitemap failed:', error);
    res.status(500).send('Unable to generate sitemap.');
  }
});

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'cultural-bridge-global' });
});

async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const localDist = path.resolve(__dirname, 'dist');
    const parentDist = path.resolve(__dirname, '../dist');
    const distPath = fs.existsSync(localDist) ? localDist : parentDist;
    app.use(express.static(distPath));
    app.use('/src/assets', express.static(path.resolve(distPath, 'src/assets')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cultural Bridge Global listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
