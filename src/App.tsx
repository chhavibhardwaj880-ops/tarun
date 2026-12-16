import { useCallback, useEffect, useState } from 'react';
import type { ArticleDTO, CategoryDTO, PublicPage, ServiceDTO, SiteSettingsDTO } from './types.ts';
import { SiteHeader } from './components/SiteHeader.tsx';
import { SiteFooter } from './components/SiteFooter.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { JournalPage } from './pages/JournalPage.tsx';
import { ArticleDetailPage } from './pages/ArticleDetailPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AboutPage, PrivacyPolicyPage, TermsPage } from './pages/AboutAndLegalPages.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { updatePageSeo } from './lib/seo.ts';

function parseRouteFromPath(pathname: string): {
  page: PublicPage;
  slug?: string;
  category?: string;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: 'home' };
  if (clean === '/uk') return { page: 'uk' };
  if (clean === '/usa') return { page: 'usa' };
  if (clean === '/journal' || clean === '/blog') return { page: 'journal' };
  if (clean === '/services') return { page: 'services' };
  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/privacy') return { page: 'privacy' };
  if (clean === '/terms') return { page: 'terms' };
  if (clean === '/admin') return { page: 'admin' };
  if (clean.startsWith('/articles/')) {
    return { page: 'article', slug: decodeURIComponent(clean.slice('/articles/'.length)) };
  }
  if (clean.startsWith('/category/')) {
    return { page: 'category', category: decodeURIComponent(clean.slice('/category/'.length)) };
  }
  return { page: 'home' };
}

function buildPath(page: PublicPage, options?: { category?: string; slug?: string }): string {
  switch (page) {
    case 'home':
      return '/';
    case 'uk':
      return '/uk';
    case 'usa':
      return '/usa';
    case 'journal':
      return '/journal';
    case 'category':
      return options?.category ? `/category/${encodeURIComponent(options.category)}` : '/journal';
    case 'article':
      return options?.slug ? `/articles/${encodeURIComponent(options.slug)}` : '/journal';
    case 'services':
      return '/services';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'privacy':
      return '/privacy';
    case 'terms':
      return '/terms';
    case 'admin':
      return '/admin';
  }
}

export default function App() {
  const initial = parseRouteFromPath(window.location.pathname);
  const [page, setPage] = useState<PublicPage>(initial.page);
  const [articleSlug, setArticleSlug] = useState<string>(initial.slug || '');
  const [categorySlug, setCategorySlug] = useState<string>(initial.category || '');
  const [selectedService, setSelectedService] = useState<string>('');

  const [settings, setSettings] = useState<SiteSettingsDTO | null>(null);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [articles, setArticles] = useState<ArticleDTO[]>([]);
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [bootError, setBootError] = useState('');

  const fetchBootstrap = useCallback(async () => {
    setBootError('');
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Unable to load content.');
      const data = await res.json();
      setSettings(data.settings || null);
      setCategories(data.categories || []);
      setArticles(data.articles || []);
      setServices(data.services || []);
    } catch {
      setBootError('Unable to load website content right now. Please refresh shortly.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname);
      setPage(parsed.page);
      setArticleSlug(parsed.slug || '');
      setCategorySlug(parsed.category || '');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update page SEO metadata per route (ArticleDetailPage handles article-specific metadata)
  useEffect(() => {
    if (page === 'article') return;
    const baseTitle = settings?.defaultSeoTitle || 'Cultural Bridge Global – UK & USA Culture and Marketing';
    const baseDesc =
      settings?.defaultSeoDescription ||
      'Explore UK and USA culture, travel, food, education, and lifestyle guides alongside cross-cultural digital marketing services.';

    const titleMap: Record<Exclude<PublicPage, 'article'>, string> = {
      home: baseTitle,
      uk: 'Explore the UK – Culture, Travel & Lifestyle | Cultural Bridge Global',
      usa: 'Explore the USA – Culture, Travel & Lifestyle | Cultural Bridge Global',
      journal: 'Journal & Archive – Cultural Bridge Global',
      category: `${categories.find((c) => c.slug === categorySlug)?.name || 'Articles'} | Cultural Bridge Global`,
      services: 'Digital Marketing Services – UK & USA | Cultural Bridge Global',
      about: 'About Us – Cultural Bridge Global',
      contact: 'Contact & Enquiries – Cultural Bridge Global',
      privacy: 'Privacy Policy – Cultural Bridge Global',
      terms: 'Terms & Conditions – Cultural Bridge Global',
      admin: 'Admin Portal – Cultural Bridge Global',
    };

    updatePageSeo({ title: titleMap[page], description: baseDesc, jsonLd: null });
  }, [page, categorySlug, settings, categories]);

  const navigate = (
    nextPage: PublicPage,
    options?: { category?: string; slug?: string; service?: string },
  ) => {
    setPage(nextPage);
    setArticleSlug(options?.slug || '');
    setCategorySlug(options?.category || '');
    setSelectedService(options?.service || '');
    const nextPath = buildPath(nextPage, options);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (page === 'admin') {
    return (
      <AdminDashboard
        onExitToSite={() => navigate('home')}
        onDataChanged={fetchBootstrap}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7F4] text-[#141923]">
      <SiteHeader currentPage={page} onNavigate={navigate} />

      <main className="flex-1">
        {bootError && (
          <div className="mx-auto max-w-[1280px] px-6 pt-6 lg:px-10">
            <div className="rounded-md border border-[#8C2D2D]/30 bg-[#8C2D2D]/5 px-4 py-3 text-sm text-[#8C2D2D]">
              {bootError}
            </div>
          </div>
        )}

        {page === 'home' && (
          <HomePage
            articles={articles}
            categories={categories}
            services={services}
            loading={loading}
            onNavigate={navigate}
          />
        )}

        {(page === 'journal' || page === 'uk' || page === 'usa' || page === 'category') && (
          <JournalPage
            mode={page}
            initialCategorySlug={categorySlug}
            categories={categories}
            onOpenArticle={(slug) => navigate('article', { slug })}
          />
        )}

        {page === 'article' && articleSlug && (
          <ArticleDetailPage
            slug={articleSlug}
            allArticles={articles}
            onNavigate={navigate}
          />
        )}

        {page === 'services' && (
          <ServicesPage services={services} onNavigate={navigate} />
        )}

        {page === 'about' && (
          <AboutPage settings={settings} onNavigate={navigate} />
        )}

        {page === 'contact' && (
          <ContactPage
            services={services}
            settings={settings}
            initialService={selectedService}
          />
        )}

        {page === 'privacy' && <PrivacyPolicyPage settings={settings} />}

        {page === 'terms' && <TermsPage settings={settings} />}
      </main>

      <SiteFooter settings={settings} onNavigate={navigate} />
    </div>
  );
}
