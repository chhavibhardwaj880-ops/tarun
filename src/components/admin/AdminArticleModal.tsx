import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { ArticleDTO, CategoryDTO, MediaDTO } from '../../types.ts';

interface AdminArticleModalProps {
  article: ArticleDTO | null;
  categories: CategoryDTO[];
  media: MediaDTO[];
  onClose: () => void;
  onSave: (payload: Record<string, unknown>, id?: number) => Promise<void>;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function AdminArticleModal({
  article,
  categories,
  media,
  onClose,
  onSave,
}: AdminArticleModalProps) {
  const [title, setTitle] = useState(article?.title || '');
  const [slug, setSlug] = useState(article?.slug || '');
  const [slugTouched, setSlugTouched] = useState(Boolean(article));
  const [excerpt, setExcerpt] = useState(article?.excerpt || '');
  const [content, setContent] = useState(article?.content || '');
  const [featuredImage, setFeaturedImage] = useState(article?.featuredImage || '');
  const [country, setCountry] = useState<'UK' | 'USA' | 'Both'>(article?.country || 'Both');
  const [categoryId, setCategoryId] = useState<string>(
    article?.categoryId ? String(article.categoryId) : categories[0] ? String(categories[0].id) : '',
  );
  const [authorName, setAuthorName] = useState(article?.authorName || 'Editorial Desk');
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled'>(
    article?.status || 'draft',
  );
  const [featured, setFeatured] = useState(Boolean(article?.featured));
  const [readMinutes, setReadMinutes] = useState(String(article?.readMinutes || 5));
  const [publishedAt, setPublishedAt] = useState(() => {
    if (!article?.publishedAt) return '';
    return new Date(article.publishedAt).toISOString().slice(0, 16);
  });
  const [seoTitle, setSeoTitle] = useState(article?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(article?.seoDescription || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) setSlug(slugify(val));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          slug: slug.trim() || slugify(title),
          excerpt: excerpt.trim(),
          content: content.trim(),
          featuredImage: featuredImage.trim(),
          country,
          categoryId: categoryId ? Number(categoryId) : null,
          authorName: authorName.trim() || 'Editorial Desk',
          status,
          featured,
          readMinutes: Math.max(1, Number(readMinutes) || 5),
          publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
          seoTitle: seoTitle.trim(),
          seoDescription: seoDescription.trim(),
        },
        article?.id,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141923]/55 p-4 backdrop-blur-[2px]">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
        <div className="flex items-center justify-between border-b border-[#E4E2DC] px-6 py-4">
          <h2 className="font-display text-2xl font-medium text-[#141923]">
            {article ? 'Edit Article' : 'New Article'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="rounded p-1.5 text-[#525B69] hover:bg-[#F2F0EB] hover:text-[#141923]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          {error && (
            <div className="rounded-md border border-[#8C2D2D]/30 bg-[#8C2D2D]/5 px-4 py-2.5 text-sm text-[#8C2D2D]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#141923]">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#141923]">URL Slug *</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 font-mono text-xs focus:border-[#183153] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#141923]">Author Name</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#141923]">Country Focus</label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value as 'UK' | 'USA' | 'Both')}
                className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
              >
                <option value="Both">UK &amp; USA</option>
                <option value="UK">United Kingdom</option>
                <option value="USA">United States</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#141923]">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#141923]">Publication Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'draft' | 'published' | 'scheduled')}
                className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#141923]">
                {status === 'scheduled' ? 'Scheduled Date & Time' : 'Publish Date'}
              </label>
              <input
                type="datetime-local"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#141923]">Excerpt *</label>
              <textarea
                rows={2}
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                className="w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#141923]">
                Article Content * (Supports ## headings, &gt; pull quotes, and - bullet points)
              </label>
              <textarea
                rows={8}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full rounded-md border border-[#D4D1C8] px-3 py-2 font-mono text-xs leading-relaxed focus:border-[#183153] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#141923]">
                  Featured Image URL (or pick from library)
                </label>
                <input
                  type="text"
                  value={featuredImage}
                  onChange={(e) => setFeaturedImage(e.target.value)}
                  placeholder="/src/assets/images/..."
                  className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 font-mono text-xs focus:border-[#183153] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#141923]">Read Time (min)</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={readMinutes}
                  onChange={(e) => setReadMinutes(e.target.value)}
                  className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm tabular-nums focus:border-[#183153] focus:outline-none"
                />
              </div>
            </div>

            {media.length > 0 && (
              <div className="md:col-span-2">
                <p className="mb-2 text-xs text-[#525B69]">Quick select from Media Library:</p>
                <div className="flex flex-wrap gap-2">
                  {media.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFeaturedImage(item.fileUrl)}
                      className={`rounded border px-2.5 py-1 text-xs transition-colors ${
                        featuredImage === item.fileUrl
                          ? 'border-[#183153] bg-[#183153] text-white'
                          : 'border-[#E4E2DC] text-[#525B69] hover:border-[#183153]'
                      }`}
                    >
                      {item.fileName}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="md:col-span-2 flex items-center gap-2 pt-1">
              <input
                id="article-featured"
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#183153]"
              />
              <label htmlFor="article-featured" className="text-sm text-[#141923]">
                Feature as lead homepage story
              </label>
            </div>
          </div>

          <div className="border-t border-[#E4E2DC] pt-5">
            <h3 className="font-display text-lg font-medium text-[#141923]">
              SEO &amp; Social Preview
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-4">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <label className="font-medium text-[#141923]">SEO Title</label>
                  <span className="font-mono text-[#525B69] tabular-nums">
                    {seoTitle.length}/60 recommended
                  </span>
                </div>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <label className="font-medium text-[#141923]">Meta Description</label>
                  <span className="font-mono text-[#525B69] tabular-nums">
                    {seoDescription.length}/160 recommended
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={seoDescription}
                  onChange={(e) => setSeoDescription(e.target.value)}
                  className="w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm focus:border-[#183153] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E4E2DC] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#D4D1C8] px-4 py-2 text-sm font-medium text-[#525B69] hover:text-[#141923]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#183153] px-5 py-2 text-sm font-medium text-white hover:bg-[#10223B] disabled:opacity-60"
            >
              {saving ? 'Saving...' : article ? 'Save Changes' : 'Create Article'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
