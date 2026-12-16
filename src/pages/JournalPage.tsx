import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { ArticleDTO, CategoryDTO } from '../types.ts';
import { ArticleCard } from '../components/ArticleCard.tsx';

interface JournalPageProps {
  mode: 'journal' | 'uk' | 'usa' | 'category';
  initialCategorySlug?: string;
  categories: CategoryDTO[];
  onOpenArticle: (slug: string) => void;
}

export function JournalPage({ mode, initialCategorySlug, categories, onOpenArticle }: JournalPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState<'ALL' | 'UK' | 'USA' | 'Both'>(
    mode === 'uk' ? 'UK' : mode === 'usa' ? 'USA' : 'ALL',
  );
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategorySlug || '');
  const [articles, setArticles] = useState<ArticleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setCountryFilter(mode === 'uk' ? 'UK' : mode === 'usa' ? 'USA' : 'ALL');
  }, [mode]);

  useEffect(() => {
    setCategoryFilter(initialCategorySlug || '');
  }, [initialCategorySlug]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set('q', searchQuery.trim());
        if (countryFilter !== 'ALL') params.set('country', countryFilter);
        if (categoryFilter) params.set('category', categoryFilter);

        const res = await fetch(`/api/articles?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Unable to load articles.');
        const data = await res.json();
        setArticles(data.articles || []);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Unable to retrieve articles right now. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, countryFilter, categoryFilter]);

  const activeCategoryObj = categories.find((c) => c.slug === categoryFilter);

  const pageTitle =
    mode === 'uk'
      ? 'Explore the United Kingdom'
      : mode === 'usa'
        ? 'Explore the United States'
        : mode === 'category' && activeCategoryObj
          ? activeCategoryObj.name
          : 'Journal & Editorial Archive';

  const pageSubtitle =
    mode === 'uk'
      ? 'Cultural essays, heritage walks, culinary rituals, and travel guides across Britain.'
      : mode === 'usa'
        ? 'Neighbourhood life, regional business etiquette, food, and destinations across America.'
        : mode === 'category' && activeCategoryObj
          ? activeCategoryObj.description
          : 'Search across our UK and USA cultural essays, travel guides, education comparisons, and digital marketing notes.';

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-14 lg:px-10">
      <div className="max-w-3xl border-b border-[#E4E2DC] pb-8">
        <h1 className="font-display text-4xl font-medium tracking-tight text-[#141923] md:text-5xl">
          {pageTitle}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#525B69]">{pageSubtitle}</p>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-4 border-b border-[#E4E2DC] py-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Interactive Country Segmented Filter */}
          <div className="inline-flex rounded-md border border-[#E4E2DC] bg-[#FFFFFF] p-1">
            {(['ALL', 'UK', 'USA', 'Both'] as const).map((code) => {
              const label = code === 'ALL' ? 'All Regions' : code === 'Both' ? 'UK & USA' : code;
              const active = countryFilter === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCountryFilter(code)}
                  className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#183153] text-white'
                      : 'text-[#525B69] hover:text-[#141923]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="min-h-[38px] rounded-md border border-[#E4E2DC] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#141923] focus:border-[#183153] focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles..."
            aria-label="Search articles"
            className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] bg-[#FFFFFF] pl-9 pr-9 text-sm text-[#141923] placeholder:text-[#6B7280] focus:border-[#183153] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B7280] hover:text-[#141923]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="pt-10">
        {error && (
          <div className="mb-8 rounded-md border border-[#8C2D2D]/30 bg-[#8C2D2D]/5 px-4 py-3 text-sm text-[#8C2D2D]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="grid grid-cols-1 gap-6 sm:grid-cols-12">
                <div className="aspect-[4/3] animate-pulse rounded-sm bg-[#EAE7E0] sm:col-span-5" />
                <div className="space-y-3 py-2 sm:col-span-7">
                  <div className="h-4 w-1/3 animate-pulse rounded bg-[#EAE7E0]" />
                  <div className="h-7 w-4/5 animate-pulse rounded bg-[#EAE7E0]" />
                  <div className="h-4 w-full animate-pulse rounded bg-[#EAE7E0]" />
                </div>
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="border-y border-[#E4E2DC] py-16 text-center">
            <p className="font-display text-2xl text-[#141923]">No matching articles found</p>
            <p className="mt-2 text-sm text-[#525B69]">
              Try adjusting your search keywords, country selection, or category filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCountryFilter('ALL');
                setCategoryFilter('');
              }}
              className="mt-5 rounded-md border border-[#183153] px-4 py-2 text-sm font-medium text-[#183153] hover:bg-[#183153] hover:text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            <p className="text-xs text-[#525B69] tabular-nums">
              Showing {articles.length} {articles.length === 1 ? 'article' : 'articles'}
            </p>
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                variant="horizontal"
                onOpen={onOpenArticle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
