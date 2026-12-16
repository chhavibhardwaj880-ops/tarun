import { and, asc, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  articles,
  categories,
  enquiries,
  media,
  newsletter,
  services,
  siteSettings,
  users,
} from './schema.ts';

const INITIAL_ADMIN_EMAIL = (process.env['INITIAL_ADMIN_EMAIL'] || 'chhavi.bhardwaj880@gmail.com')
  .trim()
  .toLowerCase();

function wrapDbError(context: string, error: unknown): never {
  console.error(`Database error (${context}):`, error);
  throw new Error('Unable to complete the database request. Please try again later.', {
    cause: error,
  });
}

export async function getOrCreateUser(uid: string, email: string, name: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({ email: email || existing[0].email, name: name || existing[0].name })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    const adminRows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.role, 'admin'));
    const hasAdmin = (adminRows[0]?.count ?? 0) > 0;
    const isInitialAdmin =
      email.trim().toLowerCase() === INITIAL_ADMIN_EMAIL || !hasAdmin;

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        name,
        role: isInitialAdmin ? 'admin' : 'viewer',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, name },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    wrapDbError('getOrCreateUser', error);
  }
}

export async function listUsers() {
  try {
    return await db.select().from(users).orderBy(asc(users.createdAt));
  } catch (error) {
    wrapDbError('listUsers', error);
  }
}

export async function updateUserRole(id: number, role: 'admin' | 'editor' | 'viewer') {
  try {
    const rows = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('updateUserRole', error);
  }
}

export async function listCategories(includeCounts = false) {
  try {
    const cats = await db.select().from(categories).orderBy(asc(categories.name));
    if (!includeCounts) return cats;

    const counts = await db
      .select({
        categoryId: articles.categoryId,
        count: sql<number>`count(*)::int`,
      })
      .from(articles)
      .groupBy(articles.categoryId);

    const countMap = new Map<number, number>();
    for (const row of counts) {
      if (row.categoryId !== null) {
        countMap.set(row.categoryId, row.count);
      }
    }

    return cats.map((cat) => ({
      ...cat,
      articleCount: countMap.get(cat.id) ?? 0,
    }));
  } catch (error) {
    wrapDbError('listCategories', error);
  }
}

export async function createCategory(data: { name: string; slug: string; description: string }) {
  try {
    const rows = await db.insert(categories).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError('createCategory', error);
  }
}

export async function updateCategory(
  id: number,
  data: { name: string; slug: string; description: string },
) {
  try {
    const rows = await db
      .update(categories)
      .set(data)
      .where(eq(categories.id, id))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('updateCategory', error);
  }
}

export async function deleteCategory(id: number) {
  try {
    const rows = await db.delete(categories).where(eq(categories.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('deleteCategory', error);
  }
}

export async function listPublicArticles(filters: {
  q?: string;
  country?: string;
  categorySlug?: string;
  featuredOnly?: boolean;
  limit?: number;
}) {
  try {
    const conditions = [eq(articles.status, 'published')];

    if (filters.country && ['UK', 'USA', 'Both'].includes(filters.country)) {
      if (filters.country === 'UK') {
        conditions.push(or(eq(articles.country, 'UK'), eq(articles.country, 'Both'))!);
      } else if (filters.country === 'USA') {
        conditions.push(or(eq(articles.country, 'USA'), eq(articles.country, 'Both'))!);
      } else {
        conditions.push(eq(articles.country, 'Both'));
      }
    }

    if (filters.categorySlug) {
      conditions.push(eq(categories.slug, filters.categorySlug));
    }

    if (filters.featuredOnly) {
      conditions.push(eq(articles.featured, true));
    }

    if (filters.q && filters.q.trim().length > 0) {
      const pattern = `%${filters.q.trim()}%`;
      conditions.push(
        or(
          ilike(articles.title, pattern),
          ilike(articles.excerpt, pattern),
          ilike(articles.content, pattern),
        )!,
      );
    }

    const query = db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerpt: articles.excerpt,
        content: articles.content,
        featuredImage: articles.featuredImage,
        country: articles.country,
        categoryId: articles.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        authorId: articles.authorId,
        authorName: articles.authorName,
        status: articles.status,
        featured: articles.featured,
        readMinutes: articles.readMinutes,
        publishedAt: articles.publishedAt,
        seoTitle: articles.seoTitle,
        seoDescription: articles.seoDescription,
        createdAt: articles.createdAt,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(and(...conditions))
      .orderBy(desc(articles.featured), desc(articles.publishedAt), desc(articles.createdAt));

    if (filters.limit && filters.limit > 0) {
      return await query.limit(Math.min(filters.limit, 100));
    }
    return await query;
  } catch (error) {
    wrapDbError('listPublicArticles', error);
  }
}

export async function getPublicArticleBySlug(slug: string) {
  try {
    const rows = await db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerpt: articles.excerpt,
        content: articles.content,
        featuredImage: articles.featuredImage,
        country: articles.country,
        categoryId: articles.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        authorId: articles.authorId,
        authorName: articles.authorName,
        status: articles.status,
        featured: articles.featured,
        readMinutes: articles.readMinutes,
        publishedAt: articles.publishedAt,
        seoTitle: articles.seoTitle,
        seoDescription: articles.seoDescription,
        createdAt: articles.createdAt,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(and(eq(articles.slug, slug), eq(articles.status, 'published')))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('getPublicArticleBySlug', error);
  }
}

export async function listAllArticlesAdmin() {
  try {
    return await db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerpt: articles.excerpt,
        content: articles.content,
        featuredImage: articles.featuredImage,
        country: articles.country,
        categoryId: articles.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        authorId: articles.authorId,
        authorName: articles.authorName,
        status: articles.status,
        featured: articles.featured,
        readMinutes: articles.readMinutes,
        publishedAt: articles.publishedAt,
        seoTitle: articles.seoTitle,
        seoDescription: articles.seoDescription,
        createdAt: articles.createdAt,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .orderBy(desc(articles.createdAt));
  } catch (error) {
    wrapDbError('listAllArticlesAdmin', error);
  }
}

export async function createArticle(data: {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  country: string;
  categoryId: number | null;
  authorId: number | null;
  authorName: string;
  status: string;
  featured: boolean;
  readMinutes: number;
  publishedAt: Date | null;
  seoTitle: string;
  seoDescription: string;
}) {
  try {
    const rows = await db.insert(articles).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError('createArticle', error);
  }
}

export async function updateArticle(
  id: number,
  data: Partial<{
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    featuredImage: string;
    country: string;
    categoryId: number | null;
    authorName: string;
    status: string;
    featured: boolean;
    readMinutes: number;
    publishedAt: Date | null;
    seoTitle: string;
    seoDescription: string;
  }>,
) {
  try {
    const rows = await db.update(articles).set(data).where(eq(articles.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('updateArticle', error);
  }
}

export async function deleteArticle(id: number) {
  try {
    const rows = await db.delete(articles).where(eq(articles.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('deleteArticle', error);
  }
}

export async function listServices(activeOnly = false) {
  try {
    const base = db.select().from(services);
    if (activeOnly) {
      return await base
        .where(eq(services.status, 'active'))
        .orderBy(asc(services.sortOrder), asc(services.id));
    }
    return await base.orderBy(asc(services.sortOrder), asc(services.id));
  } catch (error) {
    wrapDbError('listServices', error);
  }
}

export async function createService(data: {
  numberLabel: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  deliverables: string;
  outcomeMetric: string;
  status: string;
  sortOrder: number;
}) {
  try {
    const rows = await db.insert(services).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError('createService', error);
  }
}

export async function updateService(
  id: number,
  data: Partial<{
    numberLabel: string;
    title: string;
    slug: string;
    summary: string;
    description: string;
    deliverables: string;
    outcomeMetric: string;
    status: string;
    sortOrder: number;
  }>,
) {
  try {
    const rows = await db.update(services).set(data).where(eq(services.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('updateService', error);
  }
}

export async function deleteService(id: number) {
  try {
    const rows = await db.delete(services).where(eq(services.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('deleteService', error);
  }
}

export async function createEnquiry(data: {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
}) {
  try {
    const rows = await db.insert(enquiries).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError('createEnquiry', error);
  }
}

export async function listEnquiries() {
  try {
    return await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  } catch (error) {
    wrapDbError('listEnquiries', error);
  }
}

export async function updateEnquiryStatus(
  id: number,
  status: 'new' | 'in_review' | 'responded' | 'archived',
) {
  try {
    const rows = await db.update(enquiries).set({ status }).where(eq(enquiries.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('updateEnquiryStatus', error);
  }
}

export async function deleteEnquiry(id: number) {
  try {
    const rows = await db.delete(enquiries).where(eq(enquiries.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('deleteEnquiry', error);
  }
}

export async function subscribeNewsletter(email: string) {
  try {
    const normalized = email.trim().toLowerCase();
    const rows = await db
      .insert(newsletter)
      .values({
        email: normalized,
        consentStatus: 'subscribed',
        subscribedAt: new Date(),
        unsubscribedAt: null,
      })
      .onConflictDoUpdate({
        target: newsletter.email,
        set: {
          consentStatus: 'subscribed',
          subscribedAt: new Date(),
          unsubscribedAt: null,
        },
      })
      .returning();
    return rows[0];
  } catch (error) {
    wrapDbError('subscribeNewsletter', error);
  }
}

export async function unsubscribeNewsletter(email: string) {
  try {
    const normalized = email.trim().toLowerCase();
    const rows = await db
      .update(newsletter)
      .set({ consentStatus: 'unsubscribed', unsubscribedAt: new Date() })
      .where(eq(newsletter.email, normalized))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('unsubscribeNewsletter', error);
  }
}

export async function listSubscribers() {
  try {
    return await db.select().from(newsletter).orderBy(desc(newsletter.subscribedAt));
  } catch (error) {
    wrapDbError('listSubscribers', error);
  }
}

export async function listMedia() {
  try {
    return await db.select().from(media).orderBy(desc(media.uploadedAt));
  } catch (error) {
    wrapDbError('listMedia', error);
  }
}

export async function createMedia(data: {
  fileName: string;
  fileUrl: string;
  fileType: string;
  altText: string;
}) {
  try {
    const rows = await db.insert(media).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError('createMedia', error);
  }
}

export async function deleteMedia(id: number) {
  try {
    const rows = await db.delete(media).where(eq(media.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError('deleteMedia', error);
  }
}

export async function getSiteSettings() {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, 'default'))
      .limit(1);
    if (rows[0]) return rows[0];

    const inserted = await db
      .insert(siteSettings)
      .values({ key: 'default' })
      .onConflictDoNothing()
      .returning();
    if (inserted[0]) return inserted[0];

    const fallback = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, 'default'))
      .limit(1);
    return fallback[0];
  } catch (error) {
    wrapDbError('getSiteSettings', error);
  }
}

export async function updateSiteSettings(data: {
  siteName: string;
  tagline: string;
  contactEmail: string;
  londonOffice: string;
  newYorkOffice: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  socialInstagram: string;
  socialLinkedin: string;
  socialYoutube: string;
  socialPinterest: string;
  socialFacebook: string;
}) {
  try {
    const rows = await db
      .insert(siteSettings)
      .values({ key: 'default', ...data, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { ...data, updatedAt: new Date() },
      })
      .returning();
    return rows[0];
  } catch (error) {
    wrapDbError('updateSiteSettings', error);
  }
}

export async function getDashboardMetrics() {
  try {
    const [allArticles, allServices, allEnquiries, allSubs, allCats, allMedia] = await Promise.all([
      db.select().from(articles),
      db.select().from(services),
      db.select().from(enquiries),
      db.select().from(newsletter),
      db.select().from(categories),
      db.select().from(media),
    ]);

    const publishedArticles = allArticles.filter((a) => a.status === 'published').length;
    const draftArticles = allArticles.filter((a) => a.status === 'draft').length;
    const scheduledArticles = allArticles.filter((a) => a.status === 'scheduled').length;
    const activeServices = allServices.filter((s) => s.status === 'active').length;
    const newEnquiries = allEnquiries.filter((e) => e.status === 'new').length;
    const activeSubscribers = allSubs.filter((s) => s.consentStatus === 'subscribed').length;

    const seoComplete = allArticles.filter(
      (a) => a.seoTitle.trim().length > 0 && a.seoDescription.trim().length > 0,
    ).length;
    const seoCoveragePct =
      allArticles.length > 0 ? Math.round((seoComplete / allArticles.length) * 100) : 100;

    const countryMap = new Map<string, number>([
      ['UK', 0],
      ['USA', 0],
      ['Both', 0],
    ]);
    for (const a of allArticles) {
      countryMap.set(a.country, (countryMap.get(a.country) ?? 0) + 1);
    }

    const catNameMap = new Map<number, string>();
    for (const c of allCats) catNameMap.set(c.id, c.name);
    const catCountMap = new Map<string, number>();
    for (const a of allArticles) {
      const label = (a.categoryId && catNameMap.get(a.categoryId)) || 'Uncategorized';
      catCountMap.set(label, (catCountMap.get(label) ?? 0) + 1);
    }

    const enqStatusMap = new Map<string, number>([
      ['New', 0],
      ['In Review', 0],
      ['Responded', 0],
      ['Archived', 0],
    ]);
    for (const e of allEnquiries) {
      if (e.status === 'new') enqStatusMap.set('New', (enqStatusMap.get('New') ?? 0) + 1);
      else if (e.status === 'in_review')
        enqStatusMap.set('In Review', (enqStatusMap.get('In Review') ?? 0) + 1);
      else if (e.status === 'responded')
        enqStatusMap.set('Responded', (enqStatusMap.get('Responded') ?? 0) + 1);
      else enqStatusMap.set('Archived', (enqStatusMap.get('Archived') ?? 0) + 1);
    }

    return {
      publishedArticles,
      draftArticles,
      scheduledArticles,
      activeServices,
      totalEnquiries: allEnquiries.length,
      newEnquiries,
      activeSubscribers,
      totalCategories: allCats.length,
      mediaAssets: allMedia.length,
      seoCoveragePct,
      countryBreakdown: Array.from(countryMap.entries()).map(([name, count]) => ({ name, count })),
      categoryBreakdown: Array.from(catCountMap.entries()).map(([name, count]) => ({ name, count })),
      enquiryStatusBreakdown: Array.from(enqStatusMap.entries()).map(([name, count]) => ({
        name,
        count,
      })),
    };
  } catch (error) {
    wrapDbError('getDashboardMetrics', error);
  }
}
