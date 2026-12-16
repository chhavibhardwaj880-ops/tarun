export type CountryFocus = 'UK' | 'USA' | 'Both';
export type ArticleStatus = 'draft' | 'published' | 'scheduled';
export type UserRole = 'admin' | 'editor' | 'viewer';
export type EnquiryStatus = 'new' | 'in_review' | 'responded' | 'archived';

export interface CategoryDTO {
  id: number;
  name: string;
  slug: string;
  description: string;
  articleCount?: number;
}

export interface ArticleDTO {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  country: CountryFocus;
  categoryId: number | null;
  categoryName?: string | null;
  categorySlug?: string | null;
  authorId: number | null;
  authorName: string;
  status: ArticleStatus;
  featured: boolean;
  readMinutes: number;
  publishedAt: string | null;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
}

export interface ServiceDTO {
  id: number;
  numberLabel: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  deliverables: string;
  outcomeMetric: string;
  status: 'active' | 'paused';
  sortOrder: number;
}

export interface EnquiryDTO {
  id: number;
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface SubscriberDTO {
  id: number;
  email: string;
  consentStatus: 'subscribed' | 'unsubscribed';
  subscribedAt: string;
  unsubscribedAt: string | null;
}

export interface MediaDTO {
  id: number;
  fileName: string;
  fileUrl: string;
  fileType: string;
  altText: string;
  uploadedAt: string;
}

export interface UserDTO {
  id: number;
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface SiteSettingsDTO {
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
}

export interface DashboardMetrics {
  publishedArticles: number;
  draftArticles: number;
  scheduledArticles: number;
  activeServices: number;
  totalEnquiries: number;
  newEnquiries: number;
  activeSubscribers: number;
  totalCategories: number;
  mediaAssets: number;
  seoCoveragePct: number;
  countryBreakdown: Array<{ name: string; count: number }>;
  categoryBreakdown: Array<{ name: string; count: number }>;
  enquiryStatusBreakdown: Array<{ name: string; count: number }>;
}

export type PublicPage =
  | 'home'
  | 'uk'
  | 'usa'
  | 'journal'
  | 'category'
  | 'article'
  | 'services'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'admin';
