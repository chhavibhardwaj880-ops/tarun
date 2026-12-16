import { ArrowUpRight } from 'lucide-react';
import type { ArticleDTO } from '../types.ts';
import { MediaImage } from './MediaImage.tsx';

interface ArticleCardProps {
  article: ArticleDTO;
  onOpen: (slug: string) => void;
  variant?: 'standard' | 'compact' | 'horizontal';
}

export function formatShortDate(dateStr: string | null): string {
  if (!dateStr) return 'Draft';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Recent';
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatCountryLabel(country: string): string {
  if (country === 'UK') return 'United Kingdom';
  if (country === 'USA') return 'United States';
  return 'UK & USA';
}

export function ArticleCard({ article, onOpen, variant = 'standard' }: ArticleCardProps) {
  if (variant === 'compact') {
    return (
      <article className="group border-b border-[#E4E2DC] py-5 first:pt-0 last:border-b-0">
        <button
          type="button"
          onClick={() => onOpen(article.slug)}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183153]"
        >
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-[#525B69]">
            <span>{formatCountryLabel(article.country)}</span>
            <span aria-hidden="true">·</span>
            <span>{article.categoryName || 'Journal'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.readMinutes} min read</span>
          </p>
          <h3 className="mt-2 font-display text-xl font-medium leading-snug text-[#141923] transition-colors group-hover:text-[#183153]">
            {article.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#525B69]">
            {article.excerpt}
          </p>
        </button>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group border-b border-[#E4E2DC] pb-8 last:border-b-0">
        <button
          type="button"
          onClick={() => onOpen(article.slug)}
          className="grid w-full grid-cols-1 items-stretch gap-6 text-left sm:grid-cols-12 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183153]"
        >
          <div className="sm:col-span-5">
            <MediaImage
              src={article.featuredImage}
              alt={article.title}
              fallbackLabel={article.categoryName || 'Editorial Dispatch'}
              fallbackSubtitle={formatCountryLabel(article.country)}
              aspectClass="aspect-[4/3] sm:h-full"
              className="rounded-sm"
            />
          </div>
          <div className="flex flex-col justify-between py-1 sm:col-span-7">
            <div>
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-[#525B69]">
                <span>{formatCountryLabel(article.country)}</span>
                <span aria-hidden="true">·</span>
                <span>{article.categoryName || 'Journal'}</span>
                <span aria-hidden="true">·</span>
                <span>{formatShortDate(article.publishedAt)}</span>
              </p>
              <h3 className="mt-2.5 font-display text-2xl font-medium leading-snug text-[#141923] transition-colors group-hover:text-[#183153]">
                {article.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#525B69]">
                {article.excerpt}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-[#525B69]">
              <span>By {article.authorName} · {article.readMinutes} min read</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#183153]">
                Read
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </button>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col">
      <button
        type="button"
        onClick={() => onOpen(article.slug)}
        className="flex h-full flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183153]"
      >
        <MediaImage
          src={article.featuredImage}
          alt={article.title}
          fallbackLabel={article.categoryName || 'Cultural Bridge Global'}
          fallbackSubtitle={formatCountryLabel(article.country)}
          aspectClass="aspect-[4/3]"
          className="rounded-sm"
        />
        <div className="mt-4 flex flex-1 flex-col">
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-[#525B69]">
            <span>{formatCountryLabel(article.country)}</span>
            <span aria-hidden="true">·</span>
            <span>{article.categoryName || 'Journal'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{article.readMinutes} min read</span>
          </p>
          <h3 className="mt-2 font-display text-[1.35rem] font-medium leading-snug text-[#141923] transition-colors group-hover:text-[#183153]">
            {article.title}
          </h3>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[#525B69]">
            {article.excerpt}
          </p>
          <p className="mt-4 text-xs text-[#525B69]">
            {article.authorName} · {formatShortDate(article.publishedAt)}
          </p>
        </div>
      </button>
    </article>
  );
}
