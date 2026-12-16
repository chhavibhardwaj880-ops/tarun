var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server.ts
import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

// src/db/queries.ts
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  articles: () => articles,
  articlesRelations: () => articlesRelations,
  categories: () => categories,
  categoriesRelations: () => categoriesRelations,
  enquiries: () => enquiries,
  media: () => media,
  newsletter: () => newsletter,
  services: () => services,
  siteSettings: () => siteSettings,
  users: () => users,
  usersRelations: () => usersRelations
});
import { relations } from "drizzle-orm";
import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("viewer"),
  // 'admin' | 'editor' | 'viewer'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var articles = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  featuredImage: text("featured_image").notNull().default(""),
  country: text("country").notNull().default("Both"),
  // 'UK' | 'USA' | 'Both'
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
  authorId: integer("author_id").references(() => users.id, { onDelete: "set null" }),
  authorName: text("author_name").notNull().default("Editorial Desk"),
  status: text("status").notNull().default("draft"),
  // 'draft' | 'published' | 'scheduled'
  featured: boolean("featured").notNull().default(false),
  readMinutes: integer("read_minutes").notNull().default(5),
  publishedAt: timestamp("published_at"),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var services = pgTable("services", {
  id: serial("id").primaryKey(),
  numberLabel: text("number_label").notNull().default("01"),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  deliverables: text("deliverables").notNull().default(""),
  outcomeMetric: text("outcome_metric").notNull().default(""),
  status: text("status").notNull().default("active"),
  // 'active' | 'paused'
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company").notNull().default(""),
  service: text("service").notNull().default("General Enquiry"),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  // 'new' | 'in_review' | 'responded' | 'archived'
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var newsletter = pgTable("newsletter", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  consentStatus: text("consent_status").notNull().default("subscribed"),
  // 'subscribed' | 'unsubscribed'
  subscribedAt: timestamp("subscribed_at").defaultNow().notNull(),
  unsubscribedAt: timestamp("unsubscribed_at")
});
var media = pgTable("media", {
  id: serial("id").primaryKey(),
  fileName: text("file_name").notNull(),
  fileUrl: text("file_url").notNull(),
  fileType: text("file_type").notNull().default("image/jpeg"),
  altText: text("alt_text").notNull().default(""),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull()
});
var siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  siteName: text("site_name").notNull().default("Cultural Bridge Global"),
  tagline: text("tagline").notNull().default("Connecting people, cultures, and businesses across the UK and United States."),
  contactEmail: text("contact_email").notNull().default("hello@culturalbridgeglobal.com"),
  londonOffice: text("london_office").notNull().default("14 Bloomsbury Square, London WC1A 2LP"),
  newYorkOffice: text("new_york_office").notNull().default("228 West 10th Street, New York, NY 10014"),
  defaultSeoTitle: text("default_seo_title").notNull().default("Cultural Bridge Global \u2013 UK & USA Culture and Marketing"),
  defaultSeoDescription: text("default_seo_description").notNull().default(
    "Explore UK and USA culture, travel, food, education, and lifestyle guides alongside cross-cultural digital marketing services from Cultural Bridge Global."
  ),
  socialInstagram: text("social_instagram").notNull().default("https://instagram.com/culturalbridgeglobal"),
  socialLinkedin: text("social_linkedin").notNull().default("https://linkedin.com/company/culturalbridgeglobal"),
  socialYoutube: text("social_youtube").notNull().default("https://youtube.com/@culturalbridgeglobal"),
  socialPinterest: text("social_pinterest").notNull().default("https://pinterest.com/culturalbridgeglobal"),
  socialFacebook: text("social_facebook").notNull().default("https://facebook.com/culturalbridgeglobal"),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var categoriesRelations = relations(categories, ({ many }) => ({
  articles: many(articles)
}));
var usersRelations = relations(users, ({ many }) => ({
  articles: many(articles)
}));
var articlesRelations = relations(articles, ({ one }) => ({
  category: one(categories, {
    fields: [articles.categoryId],
    references: [categories.id]
  }),
  author: one(users, {
    fields: [articles.authorId],
    references: [users.id]
  })
}));

// src/db/index.ts
var createPool = () => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      host: process.env["SQL_HOST"],
      user: process.env["SQL_USER"],
      password: process.env["SQL_PASSWORD"],
      database: process.env["SQL_DB_NAME"],
      max: 10,
      connectionTimeoutMillis: 15e3
    });
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var pool = createPool();
var db = drizzle(pool, { schema: schema_exports });

// src/db/queries.ts
var INITIAL_ADMIN_EMAIL = (process.env["INITIAL_ADMIN_EMAIL"] || "chhavi.bhardwaj880@gmail.com").trim().toLowerCase();
function wrapDbError(context, error) {
  console.error(`Database error (${context}):`, error);
  throw new Error("Unable to complete the database request. Please try again later.", {
    cause: error
  });
}
async function getOrCreateUser(uid, email, name) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const updated = await db.update(users).set({ email: email || existing[0].email, name: name || existing[0].name }).where(eq(users.uid, uid)).returning();
      return updated[0];
    }
    const adminRows = await db.select({ count: sql`count(*)::int` }).from(users).where(eq(users.role, "admin"));
    const hasAdmin = (adminRows[0]?.count ?? 0) > 0;
    const isInitialAdmin = email.trim().toLowerCase() === INITIAL_ADMIN_EMAIL || !hasAdmin;
    const inserted = await db.insert(users).values({
      uid,
      email,
      name,
      role: isInitialAdmin ? "admin" : "viewer"
    }).onConflictDoUpdate({
      target: users.uid,
      set: { email, name }
    }).returning();
    return inserted[0];
  } catch (error) {
    wrapDbError("getOrCreateUser", error);
  }
}
async function listUsers() {
  try {
    return await db.select().from(users).orderBy(asc(users.createdAt));
  } catch (error) {
    wrapDbError("listUsers", error);
  }
}
async function updateUserRole(id, role) {
  try {
    const rows = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("updateUserRole", error);
  }
}
async function listCategories(includeCounts = false) {
  try {
    const cats = await db.select().from(categories).orderBy(asc(categories.name));
    if (!includeCounts) return cats;
    const counts = await db.select({
      categoryId: articles.categoryId,
      count: sql`count(*)::int`
    }).from(articles).groupBy(articles.categoryId);
    const countMap = /* @__PURE__ */ new Map();
    for (const row of counts) {
      if (row.categoryId !== null) {
        countMap.set(row.categoryId, row.count);
      }
    }
    return cats.map((cat) => ({
      ...cat,
      articleCount: countMap.get(cat.id) ?? 0
    }));
  } catch (error) {
    wrapDbError("listCategories", error);
  }
}
async function createCategory(data) {
  try {
    const rows = await db.insert(categories).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError("createCategory", error);
  }
}
async function updateCategory(id, data) {
  try {
    const rows = await db.update(categories).set(data).where(eq(categories.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("updateCategory", error);
  }
}
async function deleteCategory(id) {
  try {
    const rows = await db.delete(categories).where(eq(categories.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("deleteCategory", error);
  }
}
async function listPublicArticles(filters) {
  try {
    const conditions = [eq(articles.status, "published")];
    if (filters.country && ["UK", "USA", "Both"].includes(filters.country)) {
      if (filters.country === "UK") {
        conditions.push(or(eq(articles.country, "UK"), eq(articles.country, "Both")));
      } else if (filters.country === "USA") {
        conditions.push(or(eq(articles.country, "USA"), eq(articles.country, "Both")));
      } else {
        conditions.push(eq(articles.country, "Both"));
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
          ilike(articles.content, pattern)
        )
      );
    }
    const query = db.select({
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
      createdAt: articles.createdAt
    }).from(articles).leftJoin(categories, eq(articles.categoryId, categories.id)).where(and(...conditions)).orderBy(desc(articles.featured), desc(articles.publishedAt), desc(articles.createdAt));
    if (filters.limit && filters.limit > 0) {
      return await query.limit(Math.min(filters.limit, 100));
    }
    return await query;
  } catch (error) {
    wrapDbError("listPublicArticles", error);
  }
}
async function getPublicArticleBySlug(slug) {
  try {
    const rows = await db.select({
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
      createdAt: articles.createdAt
    }).from(articles).leftJoin(categories, eq(articles.categoryId, categories.id)).where(and(eq(articles.slug, slug), eq(articles.status, "published"))).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("getPublicArticleBySlug", error);
  }
}
async function listAllArticlesAdmin() {
  try {
    return await db.select({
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
      createdAt: articles.createdAt
    }).from(articles).leftJoin(categories, eq(articles.categoryId, categories.id)).orderBy(desc(articles.createdAt));
  } catch (error) {
    wrapDbError("listAllArticlesAdmin", error);
  }
}
async function createArticle(data) {
  try {
    const rows = await db.insert(articles).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError("createArticle", error);
  }
}
async function updateArticle(id, data) {
  try {
    const rows = await db.update(articles).set(data).where(eq(articles.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("updateArticle", error);
  }
}
async function deleteArticle(id) {
  try {
    const rows = await db.delete(articles).where(eq(articles.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("deleteArticle", error);
  }
}
async function listServices(activeOnly = false) {
  try {
    const base = db.select().from(services);
    if (activeOnly) {
      return await base.where(eq(services.status, "active")).orderBy(asc(services.sortOrder), asc(services.id));
    }
    return await base.orderBy(asc(services.sortOrder), asc(services.id));
  } catch (error) {
    wrapDbError("listServices", error);
  }
}
async function createService(data) {
  try {
    const rows = await db.insert(services).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError("createService", error);
  }
}
async function updateService(id, data) {
  try {
    const rows = await db.update(services).set(data).where(eq(services.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("updateService", error);
  }
}
async function deleteService(id) {
  try {
    const rows = await db.delete(services).where(eq(services.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("deleteService", error);
  }
}
async function createEnquiry(data) {
  try {
    const rows = await db.insert(enquiries).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError("createEnquiry", error);
  }
}
async function listEnquiries() {
  try {
    return await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  } catch (error) {
    wrapDbError("listEnquiries", error);
  }
}
async function updateEnquiryStatus(id, status) {
  try {
    const rows = await db.update(enquiries).set({ status }).where(eq(enquiries.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("updateEnquiryStatus", error);
  }
}
async function deleteEnquiry(id) {
  try {
    const rows = await db.delete(enquiries).where(eq(enquiries.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("deleteEnquiry", error);
  }
}
async function subscribeNewsletter(email) {
  try {
    const normalized = email.trim().toLowerCase();
    const rows = await db.insert(newsletter).values({
      email: normalized,
      consentStatus: "subscribed",
      subscribedAt: /* @__PURE__ */ new Date(),
      unsubscribedAt: null
    }).onConflictDoUpdate({
      target: newsletter.email,
      set: {
        consentStatus: "subscribed",
        subscribedAt: /* @__PURE__ */ new Date(),
        unsubscribedAt: null
      }
    }).returning();
    return rows[0];
  } catch (error) {
    wrapDbError("subscribeNewsletter", error);
  }
}
async function unsubscribeNewsletter(email) {
  try {
    const normalized = email.trim().toLowerCase();
    const rows = await db.update(newsletter).set({ consentStatus: "unsubscribed", unsubscribedAt: /* @__PURE__ */ new Date() }).where(eq(newsletter.email, normalized)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("unsubscribeNewsletter", error);
  }
}
async function listSubscribers() {
  try {
    return await db.select().from(newsletter).orderBy(desc(newsletter.subscribedAt));
  } catch (error) {
    wrapDbError("listSubscribers", error);
  }
}
async function listMedia() {
  try {
    return await db.select().from(media).orderBy(desc(media.uploadedAt));
  } catch (error) {
    wrapDbError("listMedia", error);
  }
}
async function createMedia(data) {
  try {
    const rows = await db.insert(media).values(data).returning();
    return rows[0];
  } catch (error) {
    wrapDbError("createMedia", error);
  }
}
async function deleteMedia(id) {
  try {
    const rows = await db.delete(media).where(eq(media.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    wrapDbError("deleteMedia", error);
  }
}
async function getSiteSettings() {
  try {
    const rows = await db.select().from(siteSettings).where(eq(siteSettings.key, "default")).limit(1);
    if (rows[0]) return rows[0];
    const inserted = await db.insert(siteSettings).values({ key: "default" }).onConflictDoNothing().returning();
    if (inserted[0]) return inserted[0];
    const fallback = await db.select().from(siteSettings).where(eq(siteSettings.key, "default")).limit(1);
    return fallback[0];
  } catch (error) {
    wrapDbError("getSiteSettings", error);
  }
}
async function updateSiteSettings(data) {
  try {
    const rows = await db.insert(siteSettings).values({ key: "default", ...data, updatedAt: /* @__PURE__ */ new Date() }).onConflictDoUpdate({
      target: siteSettings.key,
      set: { ...data, updatedAt: /* @__PURE__ */ new Date() }
    }).returning();
    return rows[0];
  } catch (error) {
    wrapDbError("updateSiteSettings", error);
  }
}
async function getDashboardMetrics() {
  try {
    const [allArticles, allServices, allEnquiries, allSubs, allCats, allMedia] = await Promise.all([
      db.select().from(articles),
      db.select().from(services),
      db.select().from(enquiries),
      db.select().from(newsletter),
      db.select().from(categories),
      db.select().from(media)
    ]);
    const publishedArticles = allArticles.filter((a) => a.status === "published").length;
    const draftArticles = allArticles.filter((a) => a.status === "draft").length;
    const scheduledArticles = allArticles.filter((a) => a.status === "scheduled").length;
    const activeServices = allServices.filter((s) => s.status === "active").length;
    const newEnquiries = allEnquiries.filter((e) => e.status === "new").length;
    const activeSubscribers = allSubs.filter((s) => s.consentStatus === "subscribed").length;
    const seoComplete = allArticles.filter(
      (a) => a.seoTitle.trim().length > 0 && a.seoDescription.trim().length > 0
    ).length;
    const seoCoveragePct = allArticles.length > 0 ? Math.round(seoComplete / allArticles.length * 100) : 100;
    const countryMap = /* @__PURE__ */ new Map([
      ["UK", 0],
      ["USA", 0],
      ["Both", 0]
    ]);
    for (const a of allArticles) {
      countryMap.set(a.country, (countryMap.get(a.country) ?? 0) + 1);
    }
    const catNameMap = /* @__PURE__ */ new Map();
    for (const c of allCats) catNameMap.set(c.id, c.name);
    const catCountMap = /* @__PURE__ */ new Map();
    for (const a of allArticles) {
      const label = a.categoryId && catNameMap.get(a.categoryId) || "Uncategorized";
      catCountMap.set(label, (catCountMap.get(label) ?? 0) + 1);
    }
    const enqStatusMap = /* @__PURE__ */ new Map([
      ["New", 0],
      ["In Review", 0],
      ["Responded", 0],
      ["Archived", 0]
    ]);
    for (const e of allEnquiries) {
      if (e.status === "new") enqStatusMap.set("New", (enqStatusMap.get("New") ?? 0) + 1);
      else if (e.status === "in_review")
        enqStatusMap.set("In Review", (enqStatusMap.get("In Review") ?? 0) + 1);
      else if (e.status === "responded")
        enqStatusMap.set("Responded", (enqStatusMap.get("Responded") ?? 0) + 1);
      else enqStatusMap.set("Archived", (enqStatusMap.get("Archived") ?? 0) + 1);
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
        count
      }))
    };
  } catch (error) {
    wrapDbError("getDashboardMetrics", error);
  }
}

// src/db/seed.ts
import "dotenv/config";
import { eq as eq2, sql as sql2 } from "drizzle-orm";
var HERO_IMG = "/src/assets/images/hero_transatlantic_bridge_1797397283659.jpg";
var UK_BOOKSHOP_IMG = "/src/assets/images/article_uk_heritage_1797397284104.jpg";
var USA_VILLAGE_IMG = "/src/assets/images/article_usa_lifestyle_1797397284223.jpg";
var CULINARY_IMG = "/src/assets/images/article_culinary_culture_1797397283056.jpg";
var CORNWALL_IMG = "/src/assets/images/article_travel_coast_1797397284788.jpg";
var STUDIO_IMG = "/src/assets/images/article_digital_strategy_1797397287316.jpg";
async function runSeedIfNeeded() {
  await db.insert(siteSettings).values({
    key: "default",
    siteName: "Cultural Bridge Global",
    tagline: "Connecting people, cultures, and businesses across the UK and United States.",
    contactEmail: "hello@culturalbridgeglobal.com",
    londonOffice: "14 Bloomsbury Square, London WC1A 2LP",
    newYorkOffice: "228 West 10th Street, New York, NY 10014",
    defaultSeoTitle: "Cultural Bridge Global \u2013 UK & USA Culture and Marketing",
    defaultSeoDescription: "Explore UK and USA culture, travel, food, education, and lifestyle guides alongside cross-cultural digital marketing services from Cultural Bridge Global.",
    socialInstagram: "https://instagram.com/culturalbridgeglobal",
    socialLinkedin: "https://linkedin.com/company/culturalbridgeglobal",
    socialYoutube: "https://youtube.com/@culturalbridgeglobal",
    socialPinterest: "https://pinterest.com/culturalbridgeglobal",
    socialFacebook: "https://facebook.com/culturalbridgeglobal"
  }).onConflictDoNothing();
  const existingCats = await db.select({ count: sql2`count(*)::int` }).from(categories);
  if ((existingCats[0]?.count ?? 0) === 0) {
    await db.insert(categories).values([
      {
        name: "Culture & Traditions",
        slug: "culture-traditions",
        description: "Heritage, etiquette, festivals, literature, and everyday customs shaping Britain and America."
      },
      {
        name: "Travel & Tourism",
        slug: "travel-tourism",
        description: "Seasonal itineraries, coastal routes, historic cities, and practical transatlantic travel notes."
      },
      {
        name: "Food & Lifestyle",
        slug: "food-lifestyle",
        description: "Regional tables, caf\xE9 rituals, neighbourhoods, architecture, and daily living on both shores."
      },
      {
        name: "Education & Opportunities",
        slug: "education-opportunities",
        description: "University comparisons, fellowships, scholarships, and career pathways across the UK and USA."
      },
      {
        name: "News & Insights",
        slug: "news-insights",
        description: "Dispatches covering transatlantic trends, cultural exchange, and international business shifts."
      },
      {
        name: "Blog",
        slug: "blog",
        description: "Essays, field notes, and reader conversations from our London and New York editors."
      },
      {
        name: "Marketing",
        slug: "marketing",
        description: "Cross-cultural brand positioning, organic search strategy, and digital growth insights."
      }
    ]).onConflictDoNothing();
  }
  const allCats = await db.select().from(categories);
  const catBySlug = /* @__PURE__ */ new Map();
  for (const c of allCats) {
    catBySlug.set(c.slug, c.id);
  }
  const existingMedia = await db.select({ count: sql2`count(*)::int` }).from(media);
  if ((existingMedia[0]?.count ?? 0) === 0) {
    await db.insert(media).values([
      {
        fileName: "River Thames Twilight Bridge",
        fileUrl: HERO_IMG,
        fileType: "image/jpeg",
        altText: "Wide twilight view of London stone bridges and Parliament glowing across the River Thames"
      },
      {
        fileName: "Bloomsbury Georgian Bookshop",
        fileUrl: UK_BOOKSHOP_IMG,
        fileType: "image/jpeg",
        altText: "Rain-slicked cobbled lane and warm independent bookshop facade in Bloomsbury, London"
      },
      {
        fileName: "West Village Autumn Brownstones",
        fileUrl: USA_VILLAGE_IMG,
        fileType: "image/jpeg",
        altText: "Sunlit New York West Village brownstone street with amber autumn leaves and sidewalk cafe"
      },
      {
        fileName: "Transatlantic Tea & Pour-Over",
        fileUrl: CULINARY_IMG,
        fileType: "image/jpeg",
        altText: "British stoneware teapot and warm scones paired with American pour-over coffee on weathered oak"
      },
      {
        fileName: "Cornwall Atlantic Coastal Path",
        fileUrl: CORNWALL_IMG,
        fileType: "image/jpeg",
        altText: "Golden hour coastal trail winding along rugged cliffs in Cornwall overlooking the Atlantic"
      },
      {
        fileName: "Editorial Strategy Studio",
        fileUrl: STUDIO_IMG,
        fileType: "image/jpeg",
        altText: "Sunlit creative strategy studio with tall mullioned windows and oak conference table"
      }
    ]);
  }
  const existingServices = await db.select({ count: sql2`count(*)::int` }).from(services);
  if ((existingServices[0]?.count ?? 0) === 0) {
    await db.insert(services).values([
      {
        numberLabel: "01",
        title: "Transatlantic SEO & Organic Growth",
        slug: "transatlantic-seo-organic-growth",
        summary: "Search architecture, regional keyword localisation (UK vs US spelling and intent), and technical audits that earn durable organic traffic.",
        description: "Search intent shifts subtly between London and Chicago. A British reader searches for holiday itineraries and university courses, while an American audience queries vacation guides and graduate programs. We structure dual-region content hubs, hreflang signals, Schema.org markup, and editorial topic clusters so your brand ranks where buying decisions begin.",
        deliverables: "Technical SEO audit, UK/US keyword taxonomy, On-page editorial optimisation, Structured data implementation, Monthly ranking & pipeline reporting",
        outcomeMetric: "+142% Qualified Organic Traffic in 6 Months",
        status: "active",
        sortOrder: 1
      },
      {
        numberLabel: "02",
        title: "Cross-Cultural Content Strategy",
        slug: "cross-cultural-content-strategy",
        summary: "Editorial magazines, brand narratives, and thought-leadership calendars crafted to resonate naturally with British and American readers.",
        description: "Audiences quickly spot literal translations of tone. Direct, energetic headlines that convert in New York can read as overstated in Edinburgh, while understated British copy can miss urgency in San Francisco. Our editors shape cohesive brand voices, pillar essays, and social scripts tailored to both sides of the Atlantic.",
        deliverables: "Regional tone-of-voice guide, Quarterly editorial calendar, Long-form SEO articles, Newsletter architecture, Executive thought leadership",
        outcomeMetric: "3.4\xD7 Average Reader Engagement Depth",
        status: "active",
        sortOrder: 2
      },
      {
        numberLabel: "03",
        title: "Lead Generation & Paid Acquisition",
        slug: "lead-generation-paid-acquisition",
        summary: "Measured search and social campaigns across LinkedIn, Instagram, Google, and Pinterest built to capture qualified B2B and consumer enquiries.",
        description: "We pair disciplined audience segmentation with crisp landing pages designed for high conversion without clutter. Every campaign is tracked from first click through qualified enquiry, allowing you to reallocate spend toward the cities, demographics, and creative formats that generate genuine revenue.",
        deliverables: "Paid search & LinkedIn setup, Creative direction & copy variants, Dedicated landing page builds, Conversion tracking & attribution, Bi-weekly optimisation reviews",
        outcomeMetric: "2.8\xD7 Return on Ad Spend Across UK & US",
        status: "active",
        sortOrder: 3
      },
      {
        numberLabel: "04",
        title: "Social Media & Brand Partnerships",
        slug: "social-media-brand-partnerships",
        summary: "Consistent editorial presence across Instagram, YouTube, Pinterest, Facebook, and LinkedIn backed by curated transatlantic sponsorships.",
        description: "Sustained cultural relevance comes from showing up with perspective rather than noise. We manage full publishing calendars, short-form visual storytelling, community moderation, and brand partnership outreach connecting heritage British makers and American challengers with engaged readership.",
        deliverables: "Channel growth roadmap, Editorial design templates, Short-form video briefs, Creator & sponsor coordination, Community reporting",
        outcomeMetric: "+68% Direct Brand Enquiries Year-over-Year",
        status: "active",
        sortOrder: 4
      }
    ]).onConflictDoNothing();
  }
  const existingArticles = await db.select({ count: sql2`count(*)::int` }).from(articles);
  if ((existingArticles[0]?.count ?? 0) === 0) {
    const now = Date.now();
    const day = 864e5;
    await db.insert(articles).values([
      {
        title: "Two Cities, One Conversation: Navigating London and New York in 2027",
        slug: "two-cities-one-conversation-london-new-york",
        excerpt: "From workplace etiquette and neighbourhood pace to how brands earn loyalty, an editorial field guide to the quiet differences between Britain and America.",
        content: `People often assume the United Kingdom and the United States share a single cultural operating system because they share a language. Spend a fortnight splitting meetings between Bloomsbury and SoHo, and that assumption quickly unravels in fascinating ways.

In London, conversational restraint functions as a form of politeness. Colleagues often frame strong opinions as modest suggestions, allowing room for consensus without forcing an abrupt yes or no. In New York, clarity is the greater courtesy: direct feedback signals respect for your counterpart's time.

## How Daily Rhythm Shapes Consumer Trust

The distinction extends well beyond boardrooms into everyday city life. Neighbourhood loyalty in Britain frequently grows through repetition\u2014a corner bookshop, a local bakery, a quiet pub visited on the same evening each week. Across American metros, hospitality thrives on visible warmth, adaptability, and service designed to feel effortless from the very first visit.

> Understanding a shared language is only the beginning; lasting transatlantic trust comes from respecting unspoken expectations.

- Build regional landing pages around authentic local terminology rather than swapping a single currency symbol.
- Match response cadence to the market\u2014British prospects value thoughtful context, while American buyers appreciate crisp next steps.
- Anchor visual storytelling in real places, seasonal rituals, and verifiable outcomes instead of generic stock clich\xE9s.

## Designing Between Two Shorelines

Whether you are relocating for postgraduate study, planning a multi-city itinerary, or introducing a brand across the Atlantic, success rewards patience and observation. Pay attention to how people queue, greet, tip, debate, and celebrate. Cultural Bridge Global exists precisely in that space between familiarity and discovery.`,
        featuredImage: HERO_IMG,
        country: "Both",
        categoryId: catBySlug.get("culture-traditions") ?? null,
        authorName: "Eleanor Wright",
        status: "published",
        featured: true,
        readMinutes: 7,
        publishedAt: new Date(now - 2 * day),
        seoTitle: "London vs New York Cultural Guide | Cultural Bridge Global",
        seoDescription: "Explore the practical differences in etiquette, daily rhythm, and communication between London and New York in our transatlantic cultural guide."
      },
      {
        title: "Bloomsbury After Rain: Inside London\u2019s Independent Literary Quarter",
        slug: "bloomsbury-after-rain-london-literary-quarter",
        excerpt: "Georgian garden squares, quiet reading rooms, and the independent bookshops keeping central London\u2019s intellectual heritage alive.",
        content: `Most visitors hurry through Bloomsbury on the way to the British Museum, missing the slower geometry of the streets radiating outward from Russell Square. Step off the main thoroughfare after an afternoon shower and the tempo shifts immediately.

## Architecture Built for Walking

Terraced brick townhouses painted with muted timber shutters frame pockets of quiet greenery. Between them sit specialist stationers, antiquarian map dealers, and independent bookshops whose hand-written shelf recommendations carry the weight of genuine reading.

## A Day Itinerary on Foot

- Start at Lamb's Conduit Street for morning filter coffee and independent menswear workshops.
- Spend late morning inside the Sir John Soane's Museum across Lincoln's Inn Fields.
- Browse poetry and translated fiction along Marchmont Street before dusk settles over the cobbled lanes.

> Bloomsbury reminds modern travellers that a great city district rarely needs spectacle to hold your attention.

For students and writers arriving from North America, spending a single quiet afternoon here reveals the understated scholarly rhythm that still defines central London.`,
        featuredImage: UK_BOOKSHOP_IMG,
        country: "UK",
        categoryId: catBySlug.get("travel-tourism") ?? null,
        authorName: "Arthur Pendelton",
        status: "published",
        featured: false,
        readMinutes: 6,
        publishedAt: new Date(now - 5 * day),
        seoTitle: "Bloomsbury Walking Guide & Bookshops | Cultural Bridge Global",
        seoDescription: "Discover London\u2019s Bloomsbury district, independent bookshops, Georgian squares, and a curated walking itinerary for cultural travellers."
      },
      {
        title: "Slow Mornings in the West Village: Neighbourhood Rituals of Lower Manhattan",
        slug: "slow-mornings-west-village-manhattan",
        excerpt: "Beneath Manhattan\u2019s grid lies an older village street plan where stoop conversations, corner bakeries, and autumn light set an unhurried tone.",
        content: `Travel south of Fourteenth Street and New York abandons its famously rigid avenues. In the West Village, crooked streets cross at improbable angles, giving every block a distinct pocket of morning light and brick texture.

## Where the City Feels Human-Scaled

Unlike Midtown's glass verticality, these tree-lined blocks sit comfortably at four storeys. Cast-iron railings, carved brownstone stoops, and sidewalk tables turn everyday errands into brief social exchanges with neighbours walking dogs or picking up Saturday papers.

## Essential Stops for First-Time Visitors

- Begin before nine along Bleecker Street while bakery windows are still steaming and foot traffic stays calm.
- Walk west toward the Hudson River Greenway for open water views toward New Jersey.
- Close the afternoon with an unhurried espresso at a corner caf\xE9 where locals linger over notebooks.

For British visitors accustomed to historic terraces, the West Village offers a surprisingly familiar intimacy infused with unmistakable New York momentum.`,
        featuredImage: USA_VILLAGE_IMG,
        country: "USA",
        categoryId: catBySlug.get("food-lifestyle") ?? null,
        authorName: "Hannah Brooks",
        status: "published",
        featured: false,
        readMinutes: 5,
        publishedAt: new Date(now - 7 * day),
        seoTitle: "West Village Lifestyle Guide, NYC | Cultural Bridge Global",
        seoDescription: "Experience the slower side of Lower Manhattan with our guide to West Village brownstones, caf\xE9s, and neighbourhood rituals."
      },
      {
        title: "Afternoon Tea Meets Pour-Over: How UK and US Caf\xE9 Culture Converged",
        slug: "afternoon-tea-meets-pour-over-cafe-culture",
        excerpt: "Britain\u2019s stoneware teapots and America\u2019s third-wave roasteries are increasingly sharing the same table, redefining hospitality on both coasts.",
        content: `For decades, culinary stereotypes drew a clean dividing line across the Atlantic: Britain belonged to steeped black tea and warm scones, while America ran on endless diner refills and bold single-origin filter coffee. Today, the finest independent caf\xE9s in London, Bristol, Brooklyn, and Portland blur that line effortlessly.

## Craft Over Convenience

A new generation of bakers and roasters treats tea with the same provenance rigor once reserved solely for micro-lot coffee. Single-estate Assam sits on menus right beside washed Ethiopian pour-overs, accompanied by cultured butter scones or cardamom knots baked hourly.

> Good hospitality borrows thoughtfully from everywhere while remaining rooted in the season outside its window.

- British tea rooms are adopting sunlit minimalist interiors and shorter tasting flights suited to weekday breaks.
- American roasteries increasingly dedicate late-afternoon service to loose-leaf infusions and ceramic teaware.
- Shared tables without rushed turnover remain the unifying luxury for remote workers and weekend readers alike.`,
        featuredImage: CULINARY_IMG,
        country: "Both",
        categoryId: catBySlug.get("food-lifestyle") ?? null,
        authorName: "Clara Bennett",
        status: "published",
        featured: false,
        readMinutes: 5,
        publishedAt: new Date(now - 10 * day),
        seoTitle: "UK Tea & US Coffee Culture Compared | Cultural Bridge Global",
        seoDescription: "See how British afternoon tea traditions and American specialty coffee culture have merged across independent caf\xE9s in London and New York."
      },
      {
        title: "Walking the Cornish Headlands: A Seasonal Guide to England\u2019s Atlantic Edge",
        slug: "walking-cornish-headlands-atlantic-guide",
        excerpt: "Dramatic granite cliffs, maritime fog, and harbour villages make Cornwall one of Europe\u2019s most rewarding off-peak coastal journeys.",
        content: `Wait until autumn arrives and Cornwall reveals its truest character. With peak summer crowds departed, the South West Coast Path opens up to salt wind, shifting Atlantic light, and sweeping headland views that feel wonderfully far from the capital.

## Planning Your Route

The stretch from St Ives toward Zennor balances rugged coastal geology with welcoming stone pubs waiting at the trail's turn. Sturdy boots and layered woollen knitwear matter far more than elaborate itineraries.

## Practical Notes for International Travellers

- Direct overnight and daytime trains from London Paddington reach Penzance comfortably without renting a car for hub towns.
- Pack waterproof outerwear even under clear morning skies; Atlantic fronts arrive swiftly across the peninsulas.
- Book coastal inns several weeks ahead during shoulder seasons, especially around October half-term and spring bank holidays.`,
        featuredImage: CORNWALL_IMG,
        country: "UK",
        categoryId: catBySlug.get("travel-tourism") ?? null,
        authorName: "Arthur Pendelton",
        status: "published",
        featured: false,
        readMinutes: 6,
        publishedAt: new Date(now - 14 * day),
        seoTitle: "Cornwall Coastal Travel Guide | Cultural Bridge Global",
        seoDescription: "Plan an off-peak walking trip along Cornwall\u2019s Atlantic cliffs with route advice, rail connections, and seasonal packing tips."
      },
      {
        title: "Tone, Humour, and Trust: Why Transatlantic Marketing Needs Cultural Editing",
        slug: "transatlantic-marketing-cultural-editing",
        excerpt: "Why copy-pasting high-converting US campaigns directly into the UK market silently erodes trust\u2014and how to adapt messaging without diluting identity.",
        content: `Every quarter, ambitious British founders launch in North America using unchanged domestic websites, while US software brands enter London with identical ad copy and wonder why click-through rates plateau.

## Vocabulary Is Only the Surface

Replacing colour with color avoids distraction, yet deeper friction sits in persuasion style. American buyers generally respond well to confident benefit statements, crisp proof metrics, and frictionless scheduling. British buyers frequently evaluate tone first, trusting understatement, transparent caveats, and dry precision over breathless urgency.

## Four Principles Our Studio Applies

- Localise search intent before writing headlines so organic pages capture natural regional queries.
- Pair quantitative proof with grounded customer context\u2014specific timeframes, industries, and outcomes.
- Audit visual cues, photography settings, and seasonal calendars (bank holidays differ markedly between the two countries).
- Maintain one recognisable brand backbone while letting regional copy breathe naturally.

> Cultural fluency is not cosmetic polish; it is a measurable advantage in acquisition efficiency.`,
        featuredImage: STUDIO_IMG,
        country: "Both",
        categoryId: catBySlug.get("marketing") ?? null,
        authorName: "David Holloway",
        status: "published",
        featured: false,
        readMinutes: 6,
        publishedAt: new Date(now - 18 * day),
        seoTitle: "Transatlantic Digital Marketing Strategy | Cultural Bridge Global",
        seoDescription: "Learn how to adapt SEO, tone of voice, and campaign positioning effectively between UK and US audiences."
      },
      {
        title: "UK vs USA Postgraduate Pathways: Tuition, Fellowships, and Campus Life",
        slug: "uk-vs-usa-postgraduate-pathways",
        excerpt: "Comparing one-year British master\u2019s degrees against two-year American programs across funding, research structure, and career outcomes.",
        content: `Choosing between a British university and an American graduate school shapes not only your academic calendar, but also your budget, work authorisation options, and professional network.

## Program Duration and Depth

Most taught master's degrees in the United Kingdom finish in twelve intensive months, prioritising early specialisation and an independent dissertation. Across the United States, master's tracks commonly span eighteen to twenty-four months, incorporating broader coursework, teaching assistantships, and summer internships.

## Funding and Scholarships to Review Early

- Chevening, Commonwealth, and Marshall Scholarships support cross-border graduate cohorts with living stipends.
- Fulbright commissions operate bilaterally, matching UK scholars with US institutions and American graduates with British campuses.
- Factor housing, healthcare surcharges, and visa renewal dates alongside published headline tuition before accepting an offer.`,
        featuredImage: "",
        country: "Both",
        categoryId: catBySlug.get("education-opportunities") ?? null,
        authorName: "Dr. Maya Patel",
        status: "published",
        featured: false,
        readMinutes: 8,
        publishedAt: new Date(now - 21 * day),
        seoTitle: "UK vs USA Postgraduate Guide | Cultural Bridge Global",
        seoDescription: "Compare UK one-year master\u2019s programs with US graduate degrees, including scholarships, fellowships, and campus culture."
      },
      {
        title: "Boston to Seattle: Regional Business Etiquette for Expanding UK Founders",
        slug: "boston-to-seattle-business-etiquette-uk-founders",
        excerpt: "The United States is not one monolithic market. Understanding regional expectations helps international founders build credibility faster.",
        content: `British companies expanding westward often speak of "cracking the US market" as if New York, Austin, Boston, and Seattle operate on identical customs. Treating the continent as a patchwork of distinct business cultures saves months of miscalibration.

## East Coast Pace vs West Coast Context

Boston and New York value crisp preparation, early morning responsiveness, and immediate commercial clarity. Move toward Seattle or Portland and meetings open slightly more informally, with strong emphasis on long-term technical substance, sustainability credentials, and team alignment.

## Practical Meeting Habits

- Confirm time zones explicitly (GMT/BST vs EST/EDT and PST/PDT shift on different calendar weeks each spring and autumn).
- Lead introductions with clear commercial impact rather than lengthy company chronology.
- Follow up promptly with concise written summaries and named next owners.`,
        featuredImage: "",
        country: "USA",
        categoryId: catBySlug.get("news-insights") ?? null,
        authorName: "David Holloway",
        status: "published",
        featured: false,
        readMinutes: 5,
        publishedAt: new Date(now - 25 * day),
        seoTitle: "US Regional Business Etiquette for UK Founders | Cultural Bridge Global",
        seoDescription: "Practical cultural notes on meetings, time zones, and expectations across major American business hubs for British entrepreneurs."
      },
      {
        title: "Spring Exhibitions Calendar: Museums to Visit in London and Boston",
        slug: "spring-exhibitions-london-boston",
        excerpt: "An upcoming editorial overview tracking architecture retrospectives, photography archives, and transatlantic design shows.",
        content: `Spring brings a wave of museum reopenings across both London and New England. This working draft outlines the exhibition dates, ticketing notes, and companion reading lists we will publish ahead of March openings.

## London Highlights

- Major photography monographs on South Bank coastal life.
- Architectural drawings archives revisiting post-war civic libraries.

## Boston Highlights

- Maritime cartography showcases detailing historic North Atlantic trade routes.`,
        featuredImage: "",
        country: "Both",
        categoryId: catBySlug.get("blog") ?? null,
        authorName: "Eleanor Wright",
        status: "draft",
        featured: false,
        readMinutes: 4,
        publishedAt: null,
        seoTitle: "Spring Museum Exhibitions: London & Boston",
        seoDescription: "Preview upcoming spring museum exhibitions and cultural events in London and Boston."
      },
      {
        title: "British Sunday Roast vs American Barbecue: A History of Shared Tables",
        slug: "british-sunday-roast-vs-american-barbecue",
        excerpt: "How slow-cooked weekend traditions anchor community gatherings, hospitality, and regional pride from Yorkshire to Texas.",
        content: `Few meals carry more cultural weight than the slow weekend gathering. In Britain, the Sunday roast gathers families around Yorkshire puddings, roasted roots, and gravy before the week begins again. Across the American South and Midwest, wood-smoked barbecue turns backyard patience into civic celebration.

## Patience as Hospitality

Both traditions celebrate time invested ahead of the meal. Neither rewards rushing, and both turn modest cuts and local harvests into memorable occasions meant for long conversation around one table.`,
        featuredImage: "",
        country: "Both",
        categoryId: catBySlug.get("culture-traditions") ?? null,
        authorName: "Clara Bennett",
        status: "scheduled",
        featured: false,
        readMinutes: 5,
        publishedAt: new Date(now + 5 * day),
        seoTitle: "Sunday Roast vs American Barbecue | Cultural Bridge Global",
        seoDescription: "A cultural look at how British Sunday roasts and American barbecue shape weekend hospitality."
      }
    ]).onConflictDoNothing();
  }
  const existingEnquiries = await db.select({ count: sql2`count(*)::int` }).from(enquiries);
  if ((existingEnquiries[0]?.count ?? 0) === 0) {
    await db.insert(enquiries).values([
      {
        name: "Oliver Grant",
        email: "oliver.grant@thamesandco.example",
        company: "Thames & Co. Heritage Goods",
        service: "Transatlantic SEO & Organic Growth",
        message: "We are expanding our British leather goods store into New York and Chicago next quarter and would love help localising organic search pages and editorial guides.",
        status: "new"
      },
      {
        name: "Rachel Morales",
        email: "rachel@hudsonlearning.example",
        company: "Hudson Academic Partners",
        service: "Cross-Cultural Content Strategy",
        message: "Looking for a quarterly editorial partnership covering UK and US postgraduate admissions guidance for international students.",
        status: "in_review"
      }
    ]);
  }
  const existingSubs = await db.select({ count: sql2`count(*)::int` }).from(newsletter);
  if ((existingSubs[0]?.count ?? 0) === 0) {
    await db.insert(newsletter).values([
      { email: "sophie.turner@reader.example", consentStatus: "subscribed" },
      { email: "michael.chen@reader.example", consentStatus: "subscribed" },
      { email: "amelia.clark@reader.example", consentStatus: "subscribed" }
    ]).onConflictDoNothing();
  }
  const settingsCheck = await db.select().from(siteSettings).where(eq2(siteSettings.key, "default")).limit(1);
  if (!settingsCheck[0]) {
    await db.insert(siteSettings).values({ key: "default" }).onConflictDoNothing();
  }
}

// src/lib/firebase-admin.ts
import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "ambient-dragon-h5zxv",
  appId: "1:961098210446:web:aeb5bfc0f91c0ea3d13ddf",
  apiKey: "AIzaSyAz0FtUrd6LVa5BtE5d6DArenbGAND3meA",
  authDomain: "ambient-dragon-h5zxv.firebaseapp.com",
  storageBucket: "ambient-dragon-h5zxv.firebasestorage.app",
  messagingSenderId: "961098210446",
  measurementId: "",
  oAuthClientId: "961098210446-61h68746mcmckb6nlaejb0c3n781i8fn.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// src/lib/firebase-admin.ts
var adminApp = getApps().length ? getApp() : initializeApp({
  projectId: firebase_applet_config_default.projectId
});
var adminAuth = getAuth(adminApp);

// src/middleware/auth.ts
var requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required. Please sign in." });
    return;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    res.status(401).json({ error: "Authentication required. Please sign in." });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    const displayName = decoded.name || decoded.email?.split("@")[0] || "Team Member";
    const userRecord = await getOrCreateUser(decoded.uid, decoded.email ?? "", displayName);
    req.dbUser = userRecord;
    next();
  } catch (error) {
    console.error("Auth verification failed:", error);
    res.status(401).json({ error: "Your session expired or could not be verified. Please sign in again." });
  }
};
var requireStaff = async (req, res, next) => {
  await requireAuth(req, res, () => {
    const role = req.dbUser?.role;
    if (role !== "admin" && role !== "editor") {
      res.status(403).json({ error: "Administrator or editor access is required for this section." });
      return;
    }
    next();
  });
};
var requireAdmin = async (req, res, next) => {
  await requireAuth(req, res, () => {
    if (req.dbUser?.role !== "admin") {
      res.status(403).json({ error: "Administrator privileges are required for this action." });
      return;
    }
    next();
  });
};

// src/lib/validation.ts
import { z } from "zod";
function isSafeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
var safeUrlSchema = z.string().trim().max(1e3).refine(isSafeUrl, "URL must start with https://, http://, or /");
var slugSchema = z.string().trim().min(2).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens.");
var articleInputSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: slugSchema,
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(20).max(4e4),
  featuredImage: safeUrlSchema.default(""),
  country: z.enum(["UK", "USA", "Both"]),
  categoryId: z.number().int().positive().nullable(),
  authorName: z.string().trim().min(2).max(100).default("Editorial Desk"),
  status: z.enum(["draft", "published", "scheduled"]),
  featured: z.boolean().default(false),
  readMinutes: z.number().int().min(1).max(60).default(5),
  publishedAt: z.string().datetime().nullable().optional(),
  seoTitle: z.string().trim().max(120).default(""),
  seoDescription: z.string().trim().max(320).default("")
});
var categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
  description: z.string().trim().max(300).default("")
});
var serviceInputSchema = z.object({
  numberLabel: z.string().trim().min(1).max(10).default("01"),
  title: z.string().trim().min(3).max(140),
  slug: slugSchema,
  summary: z.string().trim().min(10).max(280),
  description: z.string().trim().min(15).max(4e3),
  deliverables: z.string().trim().max(1e3).default(""),
  outcomeMetric: z.string().trim().max(140).default(""),
  status: z.enum(["active", "paused"]).default("active"),
  sortOrder: z.number().int().min(0).max(999).default(0)
});
var enquiryInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  company: z.string().trim().max(140).default(""),
  service: z.string().trim().max(140).default("General Enquiry"),
  message: z.string().trim().min(10).max(4e3),
  website: z.string().max(200).optional()
  // Honeypot field
});
var enquiryStatusSchema = z.object({
  status: z.enum(["new", "in_review", "responded", "archived"])
});
var newsletterSchema = z.object({
  email: z.string().trim().email().max(180),
  consent: z.boolean().refine((v) => v === true, "Please confirm email update consent.").optional(),
  website: z.string().max(200).optional()
  // Honeypot field
});
var mediaInputSchema = z.object({
  fileName: z.string().trim().min(2).max(180),
  fileUrl: safeUrlSchema.refine((v) => v.length > 0, "A valid media URL is required."),
  fileType: z.string().trim().min(3).max(80).default("image/jpeg"),
  altText: z.string().trim().max(220).default("")
});
var userRoleSchema = z.object({
  role: z.enum(["admin", "editor", "viewer"])
});
var siteSettingsSchema = z.object({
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
  socialFacebook: safeUrlSchema
});

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env["PORT"]) || 3e3;
var isProduction = process.env["NODE_ENV"] === "production";
var rateLimitMap = /* @__PURE__ */ new Map();
function checkPublicRateLimit(key, maxRequests = 12, windowMs = 10 * 60 * 1e3) {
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
function parsePositiveId(raw) {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}
var seedPromise = null;
function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runSeedIfNeeded().catch((error) => {
      console.error("Seed check failed:", error);
      seedPromise = null;
    });
  }
  return seedPromise;
}
var app = express();
app.set("trust proxy", 1);
app.use(express.json({ limit: "1mb" }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use("/api", async (_req, _res, next) => {
  await ensureSeeded();
  next();
});
app.get("/api/bootstrap", async (_req, res) => {
  try {
    const [settings, categories2, featuredArticles, activeServices] = await Promise.all([
      getSiteSettings(),
      listCategories(true),
      listPublicArticles({ limit: 12 }),
      listServices(true)
    ]);
    res.json({ settings, categories: categories2, articles: featuredArticles, services: activeServices });
  } catch (error) {
    console.error("Bootstrap failed:", error);
    res.status(500).json({ error: "Unable to load site data right now." });
  }
});
app.get("/api/settings", async (_req, res) => {
  try {
    const settings = await getSiteSettings();
    res.json({ settings });
  } catch (error) {
    console.error("Settings load failed:", error);
    res.status(500).json({ error: "Unable to load website settings." });
  }
});
app.get("/api/categories", async (_req, res) => {
  try {
    const rows = await listCategories(true);
    res.json({ categories: rows });
  } catch (error) {
    console.error("Categories load failed:", error);
    res.status(500).json({ error: "Unable to load categories." });
  }
});
app.get("/api/articles", async (req, res) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q : void 0;
    const country = typeof req.query.country === "string" ? req.query.country : void 0;
    const categorySlug = typeof req.query.category === "string" ? req.query.category : void 0;
    const featuredOnly = req.query.featured === "true";
    const limitRaw = typeof req.query.limit === "string" ? Number(req.query.limit) : void 0;
    const limit = limitRaw && Number.isFinite(limitRaw) ? limitRaw : void 0;
    const rows = await listPublicArticles({ q, country, categorySlug, featuredOnly, limit });
    res.json({ articles: rows });
  } catch (error) {
    console.error("Articles load failed:", error);
    res.status(500).json({ error: "Unable to load articles." });
  }
});
app.get("/api/articles/:slug", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim();
    if (!slug) {
      res.status(400).json({ error: "Article slug is required." });
      return;
    }
    const article = await getPublicArticleBySlug(slug);
    if (!article) {
      res.status(404).json({ error: "Article not found." });
      return;
    }
    res.json({ article });
  } catch (error) {
    console.error("Article load failed:", error);
    res.status(500).json({ error: "Unable to load this article." });
  }
});
app.get("/api/services", async (_req, res) => {
  try {
    const rows = await listServices(true);
    res.json({ services: rows });
  } catch (error) {
    console.error("Services load failed:", error);
    res.status(500).json({ error: "Unable to load services." });
  }
});
app.post("/api/enquiries", async (req, res) => {
  try {
    const ipKey = `enquiry:${req.ip || "unknown"}`;
    if (!checkPublicRateLimit(ipKey, 10)) {
      res.status(429).json({ error: "Too many submissions. Please wait a few minutes and try again." });
      return;
    }
    const parsed = enquiryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Please check your form details." });
      return;
    }
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(201).json({ ok: true, message: "Thank you. Your enquiry has been received." });
      return;
    }
    await createEnquiry({
      name: parsed.data.name,
      email: parsed.data.email,
      company: parsed.data.company,
      service: parsed.data.service,
      message: parsed.data.message
    });
    res.status(201).json({
      ok: true,
      message: "Thank you for reaching out. Our team will respond within one business day."
    });
  } catch (error) {
    console.error("Enquiry creation failed:", error);
    res.status(500).json({ error: "Unable to submit your enquiry right now. Please try again." });
  }
});
app.post("/api/newsletter/subscribe", async (req, res) => {
  try {
    const ipKey = `newsletter:${req.ip || "unknown"}`;
    if (!checkPublicRateLimit(ipKey, 15)) {
      res.status(429).json({ error: "Too many requests. Please try again shortly." });
      return;
    }
    const parsed = newsletterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Please provide a valid email address." });
      return;
    }
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(201).json({ ok: true, message: "Subscribed to Cultural Bridge Global updates." });
      return;
    }
    await subscribeNewsletter(parsed.data.email);
    res.status(201).json({ ok: true, message: "You are subscribed to our weekly UK & USA dispatch." });
  } catch (error) {
    console.error("Newsletter subscribe failed:", error);
    res.status(500).json({ error: "Unable to process your subscription right now." });
  }
});
app.post("/api/newsletter/unsubscribe", async (req, res) => {
  try {
    const parsed = newsletterSchema.safeParse({ email: req.body?.email });
    if (!parsed.success) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    const updated = await unsubscribeNewsletter(parsed.data.email);
    if (!updated) {
      res.json({ ok: true, message: "If that address was subscribed, it has been removed from future dispatches." });
      return;
    }
    res.json({ ok: true, message: "Your email has been unsubscribed from future updates." });
  } catch (error) {
    console.error("Newsletter unsubscribe failed:", error);
    res.status(500).json({ error: "Unable to update your preferences right now." });
  }
});
app.get("/api/admin/me", requireAuth, (req, res) => {
  res.json({ user: req.dbUser });
});
app.get("/api/admin/overview", requireStaff, async (_req, res) => {
  try {
    const metrics = await getDashboardMetrics();
    res.json({ metrics });
  } catch (error) {
    console.error("Admin overview failed:", error);
    res.status(500).json({ error: "Unable to load dashboard metrics." });
  }
});
app.get("/api/admin/articles", requireStaff, async (_req, res) => {
  try {
    const rows = await listAllArticlesAdmin();
    res.json({ articles: rows });
  } catch (error) {
    console.error("Admin articles load failed:", error);
    res.status(500).json({ error: "Unable to load articles." });
  }
});
app.post("/api/admin/articles", requireStaff, async (req, res) => {
  try {
    const parsed = articleInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid article fields." });
      return;
    }
    const publishedAt = parsed.data.status === "published" ? parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : /* @__PURE__ */ new Date() : parsed.data.status === "scheduled" && parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : null;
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
      seoDescription: parsed.data.seoDescription
    });
    res.status(201).json({ article: created });
  } catch (error) {
    console.error("Admin create article failed:", error);
    res.status(400).json({ error: "Could not save article. Ensure the slug is unique." });
  }
});
app.put("/api/admin/articles/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid article ID." });
      return;
    }
    const parsed = articleInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid article fields." });
      return;
    }
    const publishedAt = parsed.data.status === "published" ? parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : /* @__PURE__ */ new Date() : parsed.data.status === "scheduled" && parsed.data.publishedAt ? new Date(parsed.data.publishedAt) : null;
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
      seoDescription: parsed.data.seoDescription
    });
    if (!updated) {
      res.status(404).json({ error: "Article not found." });
      return;
    }
    res.json({ article: updated });
  } catch (error) {
    console.error("Admin update article failed:", error);
    res.status(400).json({ error: "Could not update article. Ensure the slug is unique." });
  }
});
app.delete("/api/admin/articles/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid article ID." });
      return;
    }
    const deleted = await deleteArticle(id);
    if (!deleted) {
      res.status(404).json({ error: "Article not found." });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("Admin delete article failed:", error);
    res.status(500).json({ error: "Unable to delete article." });
  }
});
app.get("/api/admin/categories", requireStaff, async (_req, res) => {
  try {
    const rows = await listCategories(true);
    res.json({ categories: rows });
  } catch (error) {
    console.error("Admin categories failed:", error);
    res.status(500).json({ error: "Unable to load categories." });
  }
});
app.post("/api/admin/categories", requireStaff, async (req, res) => {
  try {
    const parsed = categoryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid category details." });
      return;
    }
    const created = await createCategory(parsed.data);
    res.status(201).json({ category: created });
  } catch (error) {
    console.error("Create category failed:", error);
    res.status(400).json({ error: "Could not create category. Ensure the slug is unique." });
  }
});
app.put("/api/admin/categories/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid category ID." });
      return;
    }
    const parsed = categoryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid category details." });
      return;
    }
    const updated = await updateCategory(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: "Category not found." });
      return;
    }
    res.json({ category: updated });
  } catch (error) {
    console.error("Update category failed:", error);
    res.status(400).json({ error: "Could not update category." });
  }
});
app.delete("/api/admin/categories/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid category ID." });
      return;
    }
    const deleted = await deleteCategory(id);
    if (!deleted) {
      res.status(404).json({ error: "Category not found." });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("Delete category failed:", error);
    res.status(500).json({ error: "Unable to delete category." });
  }
});
app.get("/api/admin/services", requireStaff, async (_req, res) => {
  try {
    const rows = await listServices(false);
    res.json({ services: rows });
  } catch (error) {
    console.error("Admin services failed:", error);
    res.status(500).json({ error: "Unable to load services." });
  }
});
app.post("/api/admin/services", requireStaff, async (req, res) => {
  try {
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid service fields." });
      return;
    }
    const created = await createService(parsed.data);
    res.status(201).json({ service: created });
  } catch (error) {
    console.error("Create service failed:", error);
    res.status(400).json({ error: "Could not create service. Ensure the slug is unique." });
  }
});
app.put("/api/admin/services/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid service ID." });
      return;
    }
    const parsed = serviceInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid service fields." });
      return;
    }
    const updated = await updateService(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: "Service not found." });
      return;
    }
    res.json({ service: updated });
  } catch (error) {
    console.error("Update service failed:", error);
    res.status(400).json({ error: "Could not update service." });
  }
});
app.delete("/api/admin/services/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid service ID." });
      return;
    }
    const deleted = await deleteService(id);
    if (!deleted) {
      res.status(404).json({ error: "Service not found." });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("Delete service failed:", error);
    res.status(500).json({ error: "Unable to delete service." });
  }
});
app.get("/api/admin/media", requireStaff, async (_req, res) => {
  try {
    const rows = await listMedia();
    res.json({ media: rows });
  } catch (error) {
    console.error("Admin media failed:", error);
    res.status(500).json({ error: "Unable to load media library." });
  }
});
app.post("/api/admin/media", requireStaff, async (req, res) => {
  try {
    const parsed = mediaInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid media details." });
      return;
    }
    const created = await createMedia(parsed.data);
    res.status(201).json({ item: created });
  } catch (error) {
    console.error("Create media failed:", error);
    res.status(500).json({ error: "Unable to save media item." });
  }
});
app.delete("/api/admin/media/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid media ID." });
      return;
    }
    const deleted = await deleteMedia(id);
    if (!deleted) {
      res.status(404).json({ error: "Media item not found." });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("Delete media failed:", error);
    res.status(500).json({ error: "Unable to remove media item." });
  }
});
app.get("/api/admin/enquiries", requireStaff, async (_req, res) => {
  try {
    const rows = await listEnquiries();
    res.json({ enquiries: rows });
  } catch (error) {
    console.error("Admin enquiries failed:", error);
    res.status(500).json({ error: "Unable to load enquiries." });
  }
});
app.patch("/api/admin/enquiries/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid enquiry ID." });
      return;
    }
    const parsed = enquiryStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid enquiry status." });
      return;
    }
    const updated = await updateEnquiryStatus(id, parsed.data.status);
    if (!updated) {
      res.status(404).json({ error: "Enquiry not found." });
      return;
    }
    res.json({ enquiry: updated });
  } catch (error) {
    console.error("Update enquiry status failed:", error);
    res.status(500).json({ error: "Unable to update enquiry." });
  }
});
app.delete("/api/admin/enquiries/:id", requireStaff, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid enquiry ID." });
      return;
    }
    const deleted = await deleteEnquiry(id);
    if (!deleted) {
      res.status(404).json({ error: "Enquiry not found." });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    console.error("Delete enquiry failed:", error);
    res.status(500).json({ error: "Unable to delete enquiry." });
  }
});
app.get("/api/admin/newsletter", requireStaff, async (_req, res) => {
  try {
    const rows = await listSubscribers();
    res.json({ subscribers: rows });
  } catch (error) {
    console.error("Admin newsletter failed:", error);
    res.status(500).json({ error: "Unable to load subscribers." });
  }
});
app.get("/api/admin/users", requireAdmin, async (_req, res) => {
  try {
    const rows = await listUsers();
    res.json({ users: rows });
  } catch (error) {
    console.error("Admin users failed:", error);
    res.status(500).json({ error: "Unable to load users." });
  }
});
app.patch("/api/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const id = parsePositiveId(String(req.params.id));
    if (!id) {
      res.status(400).json({ error: "Invalid user ID." });
      return;
    }
    const parsed = userRoleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid role selected." });
      return;
    }
    const updated = await updateUserRole(id, parsed.data.role);
    if (!updated) {
      res.status(404).json({ error: "User not found." });
      return;
    }
    res.json({ user: updated });
  } catch (error) {
    console.error("Update user role failed:", error);
    res.status(500).json({ error: "Unable to update user role." });
  }
});
app.get("/api/admin/settings", requireAdmin, async (_req, res) => {
  try {
    const settings = await getSiteSettings();
    res.json({ settings });
  } catch (error) {
    console.error("Admin settings load failed:", error);
    res.status(500).json({ error: "Unable to load settings." });
  }
});
app.put("/api/admin/settings", requireAdmin, async (req, res) => {
  try {
    const parsed = siteSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid website settings." });
      return;
    }
    const settings = await updateSiteSettings(parsed.data);
    res.json({ settings });
  } catch (error) {
    console.error("Admin settings save failed:", error);
    res.status(500).json({ error: "Unable to save website settings." });
  }
});
app.get("/sitemap.xml", async (_req, res) => {
  try {
    await ensureSeeded();
    const baseUrl = (process.env["APP_URL"] || "https://culturalbridgeglobal.com").replace(/\/$/, "");
    const published = await listPublicArticles({ limit: 100 });
    const staticPaths = ["/", "/uk", "/usa", "/journal", "/services", "/about", "/contact", "/privacy", "/terms"];
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${escapeXml(`${baseUrl}${p}`)}</loc></url>`),
      ...published.map(
        (a) => `<url><loc>${escapeXml(`${baseUrl}/articles/${a.slug}`)}</loc>${a.publishedAt ? `<lastmod>${new Date(a.publishedAt).toISOString()}</lastmod>` : ""}</url>`
      )
    ];
    res.type("application/xml").send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`
    );
  } catch (error) {
    console.error("Sitemap failed:", error);
    res.status(500).send("Unable to generate sitemap.");
  }
});
function escapeXml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "cultural-bridge-global" });
});
async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const localDist = path.resolve(__dirname, "dist");
    const parentDist = path.resolve(__dirname, "../dist");
    const distPath = fs.existsSync(localDist) ? localDist : parentDist;
    app.use(express.static(distPath));
    app.use("/src/assets", express.static(path.resolve(distPath, "src/assets")));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Cultural Bridge Global listening on http://0.0.0.0:${PORT}`);
  });
}
startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
