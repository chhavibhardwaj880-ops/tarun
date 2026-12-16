import { useState, type FormEvent } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import type {
  ArticleDTO,
  CategoryDTO,
  EnquiryDTO,
  EnquiryStatus,
  MediaDTO,
  ServiceDTO,
  SiteSettingsDTO,
  SubscriberDTO,
  UserDTO,
  UserRole,
} from '../../types.ts';
import { MediaImage } from '../MediaImage.tsx';

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function CategoriesTab({
  categories,
  onCreate,
  onDelete,
}: {
  categories: CategoryDTO[];
  onCreate: (data: { name: string; slug: string; description: string }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      await onCreate({ name: name.trim(), slug: slug.trim() || toSlug(name), description: description.trim() });
      setName('');
      setSlug('');
      setDescription('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-5 md:grid-cols-12">
        <input
          type="text"
          placeholder="Category name"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSlug(toSlug(e.target.value));
          }}
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 text-sm md:col-span-3"
        />
        <input
          type="text"
          placeholder="slug"
          required
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 font-mono text-xs md:col-span-3"
        />
        <input
          type="text"
          placeholder="Short description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 text-sm md:col-span-4"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md bg-[#183153] px-4 text-sm font-medium text-white hover:bg-[#10223B] md:col-span-2"
        >
          <Plus className="h-4 w-4" />
          Add
        </button>
      </form>

      <div className="overflow-x-auto rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E4E2DC] bg-[#F8F7F4] text-xs font-medium text-[#525B69]">
            <tr>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Slug</th>
              <th className="px-5 py-3">Articles</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E2DC]">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-5 py-3.5">
                  <p className="font-medium text-[#141923]">{cat.name}</p>
                  <p className="text-xs text-[#525B69]">{cat.description}</p>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#525B69]">{cat.slug}</td>
                <td className="px-5 py-3.5 font-mono text-xs tabular-nums">{cat.articleCount ?? 0}</td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onDelete(cat.id)}
                    aria-label={`Delete ${cat.name}`}
                    className="rounded p-1.5 text-[#525B69] hover:bg-[#8C2D2D]/10 hover:text-[#8C2D2D]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function MediaTab({
  media,
  onCreate,
  onDelete,
}: {
  media: MediaDTO[];
  onCreate: (data: { fileName: string; fileUrl: string; fileType: string; altText: string }) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [altText, setAltText] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!fileName.trim() || !fileUrl.trim()) return;
    await onCreate({
      fileName: fileName.trim(),
      fileUrl: fileUrl.trim(),
      fileType: 'image/jpeg',
      altText: altText.trim() || fileName.trim(),
    });
    setFileName('');
    setFileUrl('');
    setAltText('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-5 md:grid-cols-12">
        <input
          type="text"
          placeholder="Asset label"
          required
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 text-sm md:col-span-3"
        />
        <input
          type="text"
          placeholder="https://... or /src/assets/..."
          required
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 font-mono text-xs md:col-span-4"
        />
        <input
          type="text"
          placeholder="Alt text for SEO & accessibility"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 text-sm md:col-span-3"
        />
        <button
          type="submit"
          className="min-h-[40px] rounded-md bg-[#183153] px-4 text-sm font-medium text-white hover:bg-[#10223B] md:col-span-2"
        >
          Add Asset
        </button>
      </form>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {media.map((item) => (
          <div key={item.id} className="overflow-hidden rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
            <MediaImage src={item.fileUrl} alt={item.altText || item.fileName} aspectClass="aspect-[4/3]" />
            <div className="p-4">
              <p className="font-medium text-sm text-[#141923] truncate">{item.fileName}</p>
              <p className="mt-1 line-clamp-2 text-xs text-[#525B69]">{item.altText}</p>
              <div className="mt-3 flex items-center justify-between border-t border-[#E4E2DC] pt-3">
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(item.fileUrl);
                    setCopiedId(item.id);
                    setTimeout(() => setCopiedId(null), 1500);
                  }}
                  className="text-xs font-medium text-[#183153] hover:underline"
                >
                  {copiedId === item.id ? 'Copied URL' : 'Copy URL'}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  className="text-xs text-[#8C2D2D] hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServicesTab({
  services,
  onToggleStatus,
  onCreate,
  onDelete,
}: {
  services: ServiceDTO[];
  onToggleStatus: (service: ServiceDTO) => Promise<void>;
  onCreate: (payload: Record<string, unknown>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [numberLabel, setNumberLabel] = useState(`0${services.length + 1}`);
  const [summary, setSummary] = useState('');
  const [outcomeMetric, setOutcomeMetric] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    await onCreate({
      numberLabel: numberLabel.trim() || '05',
      title: title.trim(),
      slug: toSlug(title),
      summary: summary.trim(),
      description: summary.trim(),
      deliverables: 'Discovery workshop, Strategy roadmap, Execution & reporting',
      outcomeMetric: outcomeMetric.trim(),
      status: 'active',
      sortOrder: services.length + 1,
    });
    setTitle('');
    setSummary('');
    setOutcomeMetric('');
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-5 md:grid-cols-12">
        <input
          type="text"
          value={numberLabel}
          onChange={(e) => setNumberLabel(e.target.value)}
          placeholder="05"
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 font-mono text-xs md:col-span-1"
        />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Service title"
          required
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 text-sm md:col-span-3"
        />
        <input
          type="text"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Brief description (10+ chars)"
          required
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 text-sm md:col-span-4"
        />
        <input
          type="text"
          value={outcomeMetric}
          onChange={(e) => setOutcomeMetric(e.target.value)}
          placeholder="Outcome metric"
          className="min-h-[40px] rounded-md border border-[#D4D1C8] px-3 text-sm md:col-span-2"
        />
        <button
          type="submit"
          className="min-h-[40px] rounded-md bg-[#183153] px-4 text-sm font-medium text-white hover:bg-[#10223B] md:col-span-2"
        >
          Add Service
        </button>
      </form>

      <div className="divide-y divide-[#E4E2DC] rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
        {services.map((s) => (
          <div key={s.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="font-display text-xl font-medium text-[#141923]">
                <span className="mr-2 font-mono text-xs text-[#8C2D2D] tabular-nums">{s.numberLabel}.</span>
                {s.title}
              </p>
              <p className="mt-1 text-sm text-[#525B69]">{s.summary}</p>
              <p className="mt-1.5 text-xs text-[#525B69]">
                Status: {s.status === 'active' ? 'Active' : 'Paused'}
                {s.outcomeMetric ? ` · ${s.outcomeMetric}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onToggleStatus(s)}
                className="rounded-md border border-[#D4D1C8] px-3 py-1.5 text-xs font-medium text-[#141923] hover:border-[#183153]"
              >
                {s.status === 'active' ? 'Pause' : 'Activate'}
              </button>
              <button
                type="button"
                onClick={() => onDelete(s.id)}
                className="rounded p-1.5 text-[#525B69] hover:text-[#8C2D2D]"
                aria-label={`Delete ${s.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EnquiriesTab({
  enquiries,
  onUpdateStatus,
  onDelete,
}: {
  enquiries: EnquiryDTO[];
  onUpdateStatus: (id: number, status: EnquiryStatus) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  return (
    <div className="overflow-x-auto rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#E4E2DC] bg-[#F8F7F4] text-xs font-medium text-[#525B69]">
          <tr>
            <th className="px-5 py-3">Contact</th>
            <th className="px-5 py-3">Service &amp; Message</th>
            <th className="px-5 py-3">Date</th>
            <th className="px-5 py-3">Status</th>
            <th className="px-5 py-3 text-right">Remove</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E4E2DC]">
          {enquiries.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-5 py-10 text-center text-sm text-[#525B69]">
                No enquiries received yet.
              </td>
            </tr>
          ) : (
            enquiries.map((e) => (
              <tr key={e.id} className="align-top">
                <td className="px-5 py-4">
                  <p className="font-medium text-[#141923]">{e.name}</p>
                  <p className="text-xs text-[#525B69]">{e.email}</p>
                  {e.company && <p className="mt-0.5 text-xs text-[#525B69]">{e.company}</p>}
                </td>
                <td className="max-w-md px-5 py-4">
                  <p className="text-xs font-medium text-[#183153]">{e.service}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#2A313D]">{e.message}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-4 font-mono text-xs text-[#525B69] tabular-nums">
                  {new Date(e.createdAt).toLocaleDateString('en-GB')}
                </td>
                <td className="px-5 py-4">
                  <select
                    value={e.status}
                    onChange={(ev) => onUpdateStatus(e.id, ev.target.value as EnquiryStatus)}
                    className="rounded border border-[#D4D1C8] bg-[#F8F7F4] px-2.5 py-1.5 text-xs font-medium text-[#141923]"
                  >
                    <option value="new">New</option>
                    <option value="in_review">In Review</option>
                    <option value="responded">Responded</option>
                    <option value="archived">Archived</option>
                  </select>
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onDelete(e.id)}
                    className="rounded p-1.5 text-[#525B69] hover:text-[#8C2D2D]"
                    aria-label="Delete enquiry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function NewsletterTab({ subscribers }: { subscribers: SubscriberDTO[] }) {
  const exportCsv = () => {
    const active = subscribers.filter((s) => s.consentStatus === 'subscribed');
    const lines = ['email,consent_status,subscribed_at', ...active.map((s) => `${s.email},${s.consentStatus},${s.subscribedAt}`)];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cultural-bridge-subscribers.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#525B69] tabular-nums">
          {subscribers.filter((s) => s.consentStatus === 'subscribed').length} active subscribers · {subscribers.length} total records
        </p>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#183153] px-3.5 py-2 text-xs font-medium text-[#183153] hover:bg-[#183153] hover:text-white"
        >
          <Download className="h-3.5 w-3.5" />
          Export Active CSV
        </button>
      </div>
      <div className="overflow-x-auto rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E4E2DC] bg-[#F8F7F4] text-xs font-medium text-[#525B69]">
            <tr>
              <th className="px-5 py-3">Email</th>
              <th className="px-5 py-3">Consent Status</th>
              <th className="px-5 py-3">Subscribed Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4E2DC]">
            {subscribers.map((sub) => (
              <tr key={sub.id}>
                <td className="px-5 py-3.5 font-medium text-[#141923]">{sub.email}</td>
                <td className="px-5 py-3.5 text-xs text-[#525B69]">
                  {sub.consentStatus === 'subscribed' ? 'Subscribed' : 'Unsubscribed'}
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#525B69] tabular-nums">
                  {new Date(sub.subscribedAt).toLocaleDateString('en-GB')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SeoAuditTab({
  articles,
  onEditArticle,
}: {
  articles: ArticleDTO[];
  onEditArticle: (article: ArticleDTO) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#E4E2DC] bg-[#F8F7F4] text-xs font-medium text-[#525B69]">
          <tr>
            <th className="px-5 py-3">Article / Slug</th>
            <th className="px-5 py-3">SEO Title Length</th>
            <th className="px-5 py-3">Meta Description Length</th>
            <th className="px-5 py-3">Audit</th>
            <th className="px-5 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E4E2DC]">
          {articles.map((a) => {
            const titleOk = a.seoTitle.length >= 25 && a.seoTitle.length <= 65;
            const descOk = a.seoDescription.length >= 80 && a.seoDescription.length <= 165;
            return (
              <tr key={a.id}>
                <td className="px-5 py-3.5">
                  <p className="font-medium text-[#141923]">{a.title}</p>
                  <p className="font-mono text-xs text-[#525B69]">/articles/{a.slug}</p>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs tabular-nums">
                  {a.seoTitle.length} chars
                </td>
                <td className="px-5 py-3.5 font-mono text-xs tabular-nums">
                  {a.seoDescription.length} chars
                </td>
                <td className="px-5 py-3.5 text-xs text-[#525B69]">
                  {titleOk && descOk ? 'Optimised' : 'Needs review'}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onEditArticle(a)}
                    className="text-xs font-medium text-[#183153] hover:underline"
                  >
                    Edit SEO
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function UsersTab({
  users,
  currentUserId,
  onUpdateRole,
}: {
  users: UserDTO[];
  currentUserId: number;
  onUpdateRole: (id: number, role: UserRole) => Promise<void>;
}) {
  return (
    <div className="overflow-x-auto rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#E4E2DC] bg-[#F8F7F4] text-xs font-medium text-[#525B69]">
          <tr>
            <th className="px-5 py-3">Name</th>
            <th className="px-5 py-3">Email</th>
            <th className="px-5 py-3">Role</th>
            <th className="px-5 py-3">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E4E2DC]">
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-5 py-3.5 font-medium text-[#141923]">
                {u.name} {u.id === currentUserId ? '(You)' : ''}
              </td>
              <td className="px-5 py-3.5 text-xs text-[#525B69]">{u.email}</td>
              <td className="px-5 py-3.5">
                <select
                  value={u.role}
                  disabled={u.id === currentUserId}
                  onChange={(e) => onUpdateRole(u.id, e.target.value as UserRole)}
                  className="rounded border border-[#D4D1C8] bg-[#F8F7F4] px-2.5 py-1 text-xs font-medium text-[#141923] disabled:opacity-60"
                >
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </td>
              <td className="px-5 py-3.5 font-mono text-xs text-[#525B69] tabular-nums">
                {new Date(u.createdAt).toLocaleDateString('en-GB')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SettingsTab({
  settings,
  onSave,
}: {
  settings: SiteSettingsDTO;
  onSave: (data: SiteSettingsDTO) => Promise<void>;
}) {
  const [form, setForm] = useState<SiteSettingsDTO>(settings);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#141923]">Site Name</label>
          <input
            type="text"
            value={form.siteName}
            onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#141923]">Contact Email</label>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-[#141923]">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#141923]">London Studio</label>
          <input
            type="text"
            value={form.londonOffice}
            onChange={(e) => setForm({ ...form, londonOffice: e.target.value })}
            className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#141923]">New York Studio</label>
          <input
            type="text"
            value={form.newYorkOffice}
            onChange={(e) => setForm({ ...form, newYorkOffice: e.target.value })}
            className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-[#141923]">Default SEO Title</label>
          <input
            type="text"
            value={form.defaultSeoTitle}
            onChange={(e) => setForm({ ...form, defaultSeoTitle: e.target.value })}
            className="min-h-[40px] w-full rounded-md border border-[#D4D1C8] px-3 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-[#141923]">Default Meta Description</label>
          <textarea
            rows={2}
            value={form.defaultSeoDescription}
            onChange={(e) => setForm({ ...form, defaultSeoDescription: e.target.value })}
            className="w-full rounded-md border border-[#D4D1C8] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-[#E4E2DC] pt-4">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-[#183153] px-5 py-2 text-sm font-medium text-white hover:bg-[#10223B] disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Website Settings'}
        </button>
      </div>
    </form>
  );
}
