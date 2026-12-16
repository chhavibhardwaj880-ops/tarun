import { z } from 'zod';

export function isSafeUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const safeUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine(isSafeUrl, 'URL must start with https://, http://, or /');

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only contain lowercase letters, numbers, and hyphens.');

export const articleInputSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: slugSchema,
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(20).max(40000),
  featuredImage: safeUrlSchema.default(''),
  country: z.enum(['UK', 'USA', 'Both']),
  categoryId: z.number().int().positive().nullable(),
  authorName: z.string().trim().min(2).max(100).default('Editorial Desk'),
  status: z.enum(['draft', 'published', 'scheduled']),
  featured: z.boolean().default(false),
  readMinutes: z.number().int().min(1).max(60).default(5),
  publishedAt: z.string().datetime().nullable().optional(),
  seoTitle: z.string().trim().max(120).default(''),
  seoDescription: z.string().trim().max(320).default(''),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
  description: z.string().trim().max(300).default(''),
});

export const serviceInputSchema = z.object({
  numberLabel: z.string().trim().min(1).max(10).default('01'),
  title: z.string().trim().min(3).max(140),
  slug: slugSchema,
  summary: z.string().trim().min(10).max(280),
  description: z.string().trim().min(15).max(4000),
  deliverables: z.string().trim().max(1000).default(''),
  outcomeMetric: z.string().trim().max(140).default(''),
  status: z.enum(['active', 'paused']).default('active'),
  sortOrder: z.number().int().min(0).max(999).default(0),
});

export const enquiryInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  company: z.string().trim().max(140).default(''),
  service: z.string().trim().max(140).default('General Enquiry'),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(200).optional(), // Honeypot field
});

export const enquiryStatusSchema = z.object({
  status: z.enum(['new', 'in_review', 'responded', 'archived']),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().max(180),
  consent: z.boolean().refine((v) => v === true, 'Please confirm email update consent.').optional(),
  website: z.string().max(200).optional(), // Honeypot field
});

export const mediaInputSchema = z.object({
  fileName: z.string().trim().min(2).max(180),
  fileUrl: safeUrlSchema.refine((v) => v.length > 0, 'A valid media URL is required.'),
  fileType: z.string().trim().min(3).max(80).default('image/jpeg'),
  altText: z.string().trim().max(220).default(''),
});

export const userRoleSchema = z.object({
  role: z.enum(['admin', 'editor', 'viewer']),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(5).max(240),
  contactEmail: z.string().trim().email().max(180),
  londonOffice: z.string().trim().max(200),
  newYorkOffice: z.string().trim().max(200),
  defaultSeoTitle: z.string().trim().min(5).max(120),
  defaultSeoDescription: z.string().trim().min(10).max(320),
  socialInstagram: safeUrlSchema,
  socialLinkedin: safeUrlSchema,
  socialYoutube: safeUrlSchema,
  socialPinterest: safeUrlSchema,
  socialFacebook: safeUrlSchema,
});
