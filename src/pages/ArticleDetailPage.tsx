import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy } from 'lucide-react';
import type { ArticleDTO, PublicPage } from '../types.ts';
import { formatCountryLabel, formatShortDate } from '../components/ArticleCard.tsx';
import { MediaImage } from '../components/MediaImage.tsx';
import { RichTextRenderer } from '../components/RichTextRenderer.tsx';
import { updatePageSeo } from '../lib/seo.ts';

interface ArticleDetailPageProps {
  slug: string;
  allArticles: ArticleDTO[];
  onNavigate: (page: PublicPage, options?: { slug?: string; category?: string; service?: string }) => void;
}

export function ArticleDetailPage({ slug, allArticles, onNavigate }: ArticleDetailPageProps) {
  const [article, setArticle] = useState<ArticleDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/articles/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Article not found.');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const found: ArticleDTO = data.article;
        setArticle(found);
        updatePageSeo({
          title: found.seoTitle || `${found.title} | Cultural Bridge Global`,
          description: found.seoDescription || found.excerpt,
          image: found.featuredImage || undefined,
          type: 'article',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: found.title,
            description: found.seoDescription || found.excerpt,
            author: { '@type': 'Person', name: found.authorName },
            datePublished: found.publishedAt || found.createdAt,
            publisher: {
              '@type': 'Organization',
              name: 'Cultural Bridge Global',
            },
          },
        });
      })
      .catch(() => {
        if (active) setError('This article could not be found or is no longer published.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1040px] px-6 py-16">
        <div className="h-5 w-24 animate-pulse rounded bg-[#EAE7E0]" />
        <div className="mt-6 h-12 w-4/5 animate-pulse rounded bg-[#EAE7E0]" />
        <div className="mt-8 aspect-[16/9] animate-pulse rounded-sm bg-[#EAE7E0]" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-[760px] px-6 py-24 text-center">
        <h1 className="font-display text-3xl text-[#141923]">Article unavailable</h1>
        <p className="mt-3 text-sm text-[#525B69]">{error}</p>
        <button
          type="button"
          onClick={() => onNavigate('journal')}
          className="mt-6 rounded-md bg-[#183153] px-5 py-2.5 text-sm font-medium text-white"
        >
          Return to Journal
        </button>
      </div>
    );
  }

  const related = allArticles.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <article className="mx-auto max-w-[1200px] px-6 py-12 lg:px-10">
      <button
        type="button"
        onClick={() => onNavigate('journal')}
        className="inline-flex items-center gap-2 text-sm text-[#525B69] transition-colors hover:text-[#141923]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Journal
      </button>

      {/* Editorial Article Header */}
      <header className="mt-8 max-w-4xl">
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-[#525B69]">
          <span>{formatCountryLabel(article.country)}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() =>
              article.categorySlug && onNavigate('category', { category: article.categorySlug })
            }
            className="hover:text-[#183153] hover:underline underline-offset-4"
          >
            {article.categoryName || 'Journal'}
          </button>
          <span aria-hidden="true">·</span>
          <span>{formatShortDate(article.publishedAt)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{article.readMinutes} min read</span>
        </p>

        <h1 className="mt-4 font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.1] tracking-tight text-[#141923]">
          {article.title}
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#525B69]">
          {article.excerpt}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#E4E2DC] py-4">
          <p className="text-sm text-[#141923]">
            By <span className="font-medium">{article.authorName}</span>
          </p>
          <button
            type="button"
            onClick={copyShareUrl}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#183153] hover:underline underline-offset-4"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Link copied' : 'Copy share link'}
          </button>
        </div>
      </header>

      {/* Featured Image */}
      {article.featuredImage && (
        <figure className="mt-10">
          <MediaImage
            src={article.featuredImage}
            alt={article.title}
            aspectClass="aspect-[16/9]"
            className="rounded-sm"
          />
          <figcaption className="mt-2.5 text-xs italic text-[#525B69]">
            {article.categoryName || 'Editorial Dispatch'} — {formatCountryLabel(article.country)} archive.
          </figcaption>
        </figure>
      )}

      {/* Asymmetric Reading Canvas: 70% prose / 30% margin rail */}
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="max-w-[68ch] lg:col-span-8">
          <RichTextRenderer content={article.content} />
        </div>

        <aside className="space-y-8 border-t border-[#E4E2DC] pt-8 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <div>
            <h2 className="font-display text-lg font-medium text-[#141923]">
              Continue Reading
            </h2>
            <div className="mt-4 divide-y divide-[#E4E2DC]">
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('article', { slug: item.slug })}
                  className="block w-full py-4 text-left first:pt-0"
                >
                  <p className="text-xs text-[#525B69]">
                    {formatCountryLabel(item.country)} · {item.readMinutes} min
                  </p>
                  <p className="mt-1 font-display text-base font-medium leading-snug text-[#141923] hover:text-[#183153]">
                    {item.title}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#E4E2DC] pt-6">
            <h2 className="font-display text-lg font-medium text-[#141923]">
              Expanding Across the Atlantic?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#525B69]">
              Our digital marketing studio supports UK and US brands with organic search, editorial strategy, and lead generation.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('contact', { service: 'Cross-Cultural Content Strategy' })}
              className="mt-4 inline-flex min-h-[42px] items-center rounded-md bg-[#183153] px-4 py-2 text-sm font-medium text-white hover:bg-[#10223B]"
            >
              Discuss a Project
            </button>
          </div>
        </aside>
      </div>
    </article>
  );
}
