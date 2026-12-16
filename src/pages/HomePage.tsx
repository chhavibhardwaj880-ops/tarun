import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ArticleDTO, CategoryDTO, PublicPage, ServiceDTO } from '../types.ts';
import { ArticleCard, formatCountryLabel, formatShortDate } from '../components/ArticleCard.tsx';
import { MediaImage } from '../components/MediaImage.tsx';

interface HomePageProps {
  articles: ArticleDTO[];
  categories: CategoryDTO[];
  services: ServiceDTO[];
  loading: boolean;
  onNavigate: (page: PublicPage, options?: { category?: string; slug?: string; service?: string }) => void;
}

export function HomePage({ articles, categories, services, loading, onNavigate }: HomePageProps) {
  const leadArticle = articles.find((a) => a.featured) || articles[0] || null;
  const remaining = articles.filter((a) => a.id !== leadArticle?.id);
  const ukArticles = remaining.filter((a) => a.country === 'UK' || a.country === 'Both').slice(0, 2);
  const usaArticles = remaining.filter((a) => a.country === 'USA' || a.country === 'Both').slice(0, 2);
  const secondaryVisuals = remaining.filter((a) => a.featuredImage).slice(0, 3);
  const archiveRows = remaining.filter((a) => !secondaryVisuals.some((s) => s.id === a.id)).slice(0, 4);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10">
        <div className="h-[460px] animate-pulse rounded-sm bg-[#EAE7E0]" />
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[4/3] animate-pulse rounded-sm bg-[#EAE7E0]" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-[#EAE7E0]" />
              <div className="h-4 w-full animate-pulse rounded bg-[#EAE7E0]" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section: Single dominant focal carrier */}
      <section className="mx-auto max-w-[1280px] px-6 pb-16 pt-8 lg:px-10 lg:pt-12">
        <div className="relative overflow-hidden rounded-sm bg-[#141923]">
          <MediaImage
            src={leadArticle?.featuredImage || '/src/assets/images/hero_transatlantic_bridge_1797397283659.jpg'}
            alt={leadArticle?.title || 'Twilight view across the River Thames in London'}
            aspectClass="aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/10]"
            className="w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D131D]/90 via-[#0D131D]/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-14">
            <div className="max-w-3xl">
              <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium tracking-wide text-white/85">
                <span>{leadArticle ? formatCountryLabel(leadArticle.country) : 'UK & USA'}</span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle?.categoryName || 'Featured Dispatch'}</span>
                {leadArticle?.publishedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDate(leadArticle.publishedAt)}</span>
                  </>
                )}
              </p>
              <h1 className="mt-3 font-display text-[clamp(2rem,4.1vw,3.5rem)] font-medium leading-[1.08] tracking-tight text-white">
                {leadArticle?.title || 'Connecting Culture, Lifestyle, and Business Across the UK & USA'}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-[17px]">
                {leadArticle?.excerpt ||
                  'Trusted editorial guides covering British and American heritage, travel, food, education, and cross-cultural digital marketing.'}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                {leadArticle ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('article', { slug: leadArticle.slug })}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-medium text-[#141923] transition-colors hover:bg-[#EBE8E1]"
                  >
                    Read Featured Essay
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('journal')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-medium text-[#141923] transition-colors hover:bg-[#EBE8E1]"
                  >
                    Explore the Journal
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 border-b border-white/60 pb-0.5 text-sm font-medium text-white transition-colors hover:border-white"
                >
                  Digital Marketing Services
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tier 2: Featured Editorial Grid */}
      <section className="mx-auto max-w-[1280px] border-t border-[#E4E2DC] px-6 py-16 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#141923] md:text-4xl">
              Featured Stories
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#525B69]">
              Essays, travel itineraries, and cultural reporting from London, Cornwall, New York, and beyond.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#183153] hover:text-[#10223B]"
          >
            View full archive
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-3">
          {secondaryVisuals.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onOpen={(slug) => onNavigate('article', { slug })}
            />
          ))}
        </div>
      </section>

      {/* UK & USA Split Editions */}
      <section className="border-y border-[#E4E2DC] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-0">
            {/* Explore the UK */}
            <div className="lg:border-r lg:border-[#E4E2DC] lg:pr-12">
              <div className="mb-8 flex items-end justify-between gap-4 border-b border-[#E4E2DC] pb-4">
                <div>
                  <h2 className="font-display text-3xl font-medium text-[#141923]">
                    Explore the UK
                  </h2>
                  <p className="mt-1 text-sm text-[#525B69]">
                    Cities, coast paths, literature, and British heritage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('uk')}
                  className="shrink-0 whitespace-nowrap text-sm font-medium text-[#183153] hover:underline underline-offset-4"
                >
                  All UK
                </button>
              </div>
              <div>
                {ukArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    variant="compact"
                    onOpen={(slug) => onNavigate('article', { slug })}
                  />
                ))}
              </div>
            </div>

            {/* Explore the USA */}
            <div className="lg:pl-12">
              <div className="mb-8 flex items-end justify-between gap-4 border-b border-[#E4E2DC] pb-4">
                <div>
                  <h2 className="font-display text-3xl font-medium text-[#141923]">
                    Explore the USA
                  </h2>
                  <p className="mt-1 text-sm text-[#525B69]">
                    Neighbourhoods, regional business culture, and travel.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('usa')}
                  className="shrink-0 whitespace-nowrap text-sm font-medium text-[#183153] hover:underline underline-offset-4"
                >
                  All USA
                </button>
              </div>
              <div>
                {usaArticles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    variant="compact"
                    onOpen={(slug) => onNavigate('article', { slug })}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tier 3: Digital Marketing Services + Adjacent Outcomes */}
      <section className="mx-auto max-w-[1280px] px-6 py-20 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#8C2D2D]">
              Digital Marketing Studio
            </p>
            <h2 className="mt-3 font-display text-3xl font-medium leading-tight tracking-tight text-[#141923] md:text-4xl">
              Search, editorial, and growth shaped for both markets.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#525B69]">
              We help ambitious British and American businesses build organic search authority, localise messaging without losing their voice, and generate qualified inbound enquiries.
            </p>

            <div className="mt-8 overflow-hidden rounded-sm">
              <MediaImage
                src="/src/assets/images/article_digital_strategy_1797397287316.jpg"
                alt="Cultural Bridge Global strategy studio with oak table and tall Georgian windows"
                aspectClass="aspect-[4/3]"
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('contact', { service: 'Transatlantic SEO & Organic Growth' })}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#183153] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10223B]"
              >
                Request a Consultation
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#183153] hover:underline underline-offset-4"
              >
                Explore all services
              </button>
            </div>
          </div>

          <div className="divide-y divide-[#E4E2DC] border-y border-[#E4E2DC] lg:col-span-7">
            {services.map((service) => (
              <div key={service.id} className="py-7 first:pt-6 last:pb-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="max-w-xl">
                    <h3 className="font-display text-2xl font-medium text-[#141923]">
                      <span className="mr-2.5 font-mono text-sm font-normal text-[#8C2D2D] tabular-nums">
                        {service.numberLabel}.
                      </span>
                      {service.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#525B69]">
                      {service.summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact', { service: service.title })}
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap pt-1 text-sm font-medium text-[#183153] hover:text-[#10223B]"
                  >
                    Enquire
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
                {service.outcomeMetric && (
                  <p className="mt-4 font-mono text-xs text-[#183153] tabular-nums">
                    Client benchmark: {service.outcomeMetric}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Archive & Topic Index */}
      <section className="border-t border-[#E4E2DC] bg-[#F2F0EB]">
        <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="font-display text-3xl font-medium text-[#141923]">
                Browse by Desk
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#525B69]">
                Read across culture, tourism, culinary rituals, international education, and marketing insights.
              </p>
              <div className="mt-6 flex flex-col divide-y divide-[#DDDAD2] border-y border-[#DDDAD2]">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigate('category', { category: cat.slug })}
                    className="flex items-center justify-between py-3 text-left text-sm font-medium text-[#141923] transition-colors hover:text-[#183153]"
                  >
                    <span>{cat.name}</span>
                    <span className="font-mono text-xs text-[#525B69] tabular-nums">
                      {cat.articleCount ?? 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8">
              <h2 className="font-display text-3xl font-medium text-[#141923]">
                More From the Archive
              </h2>
              <div className="mt-6 border-t border-[#DDDAD2] pt-2">
                {archiveRows.length > 0 ? (
                  archiveRows.map((article) => (
                    <ArticleCard
                      key={article.id}
                      article={article}
                      variant="compact"
                      onOpen={(slug) => onNavigate('article', { slug })}
                    />
                  ))
                ) : (
                  <p className="py-6 text-sm text-[#525B69]">
                    Explore the complete archive in our Journal section.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
