import { relations } from 'drizzle-orm';
import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  role: text('role').notNull().default('viewer'), // 'admin' | 'editor' | 'viewer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const articles = pgTable('articles', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  excerpt: text('excerpt').notNull(),
  content: text('content').notNull(),
  featuredImage: text('featured_image').notNull().default(''),
  country: text('country').notNull().default('Both'), // 'UK' | 'USA' | 'Both'
  categoryId: integer('category_id')
    .references(() => categories.id, { onDelete: 'set null' }),
  authorId: integer('author_id')
    .references(() => users.id, { onDelete: 'set null' }),
  authorName: text('author_name').notNull().default('Editorial Desk'),
  status: text('status').notNull().default('draft'), // 'draft' | 'published' | 'scheduled'
  featured: boolean('featured').notNull().default(false),
  readMinutes: integer('read_minutes').notNull().default(5),
  publishedAt: timestamp('published_at'),
  seoTitle: text('seo_title').notNull().default(''),
  seoDescription: text('seo_description').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  numberLabel: text('number_label').notNull().default('01'),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  summary: text('summary').notNull(),
  description: text('description').notNull(),
  deliverables: text('deliverables').notNull().default(''),
  outcomeMetric: text('outcome_metric').notNull().default(''),
  status: text('status').notNull().default('active'), // 'active' | 'paused'
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const enquiries = pgTable('enquiries', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  company: text('company').notNull().default(''),
  service: text('service').notNull().default('General Enquiry'),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'), // 'new' | 'in_review' | 'responded' | 'archived'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const newsletter = pgTable('newsletter', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  consentStatus: text('consent_status').notNull().default('subscribed'), // 'subscribed' | 'unsubscribed'
  subscribedAt: timestamp('subscribed_at').defaultNow().notNull(),
  unsubscribedAt: timestamp('unsubscribed_at'),
});

export const media = pgTable('media', {
  id: serial('id').primaryKey(),
  fileName: text('file_name').notNull(),
  fileUrl: text('file_url').notNull(),
  fileType: text('file_type').notNull().default('image/jpeg'),
  altText: text('alt_text').notNull().default(''),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  siteName: text('site_name').notNull().default('Cultural Bridge Global'),
  tagline: text('tagline')
    .notNull()
    .default('Connecting people, cultures, and businesses across the UK and United States.'),
  contactEmail: text('contact_email').notNull().default('hello@culturalbridgeglobal.com'),
  londonOffice: text('london_office').notNull().default('14 Bloomsbury Square, London WC1A 2LP'),
  newYorkOffice: text('new_york_office').notNull().default('228 West 10th Street, New York, NY 10014'),
  defaultSeoTitle: text('default_seo_title')
    .notNull()
    .default('Cultural Bridge Global – UK & USA Culture and Marketing'),
  defaultSeoDescription: text('default_seo_description')
    .notNull()
    .default(
      'Explore UK and USA culture, travel, food, education, and lifestyle guides alongside cross-cultural digital marketing services from Cultural Bridge Global.',
    ),
  socialInstagram: text('social_instagram').notNull().default('https://instagram.com/culturalbridgeglobal'),
  socialLinkedin: text('social_linkedin').notNull().default('https://linkedin.com/company/culturalbridgeglobal'),
  socialYoutube: text('social_youtube').notNull().default('https://youtube.com/@culturalbridgeglobal'),
  socialPinterest: text('social_pinterest').notNull().default('https://pinterest.com/culturalbridgeglobal'),
  socialFacebook: text('social_facebook').notNull().default('https://facebook.com/culturalbridgeglobal'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  articles: many(articles),
}));

export const usersRelations = relations(users, ({ many }) => ({
  articles: many(articles),
}));

export const articlesRelations = relations(articles, ({ one }) => ({
  category: one(categories, {
    fields: [articles.categoryId],
    references: [categories.id],
  }),
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id],
  }),
}));
