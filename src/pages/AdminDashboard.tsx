import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Briefcase,
  FileText,
  FolderTree,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Pencil,
  Plus,
  SearchCheck,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase.ts';
import type {
  ArticleDTO,
  CategoryDTO,
  DashboardMetrics,
  EnquiryDTO,
  EnquiryStatus,
  MediaDTO,
  ServiceDTO,
  SiteSettingsDTO,
  SubscriberDTO,
  UserDTO,
  UserRole,
} from '../types.ts';
import { AdminArticleModal } from '../components/admin/AdminArticleModal.tsx';
import {
  CategoriesTab,
  EnquiriesTab,
  MediaTab,
  NewsletterTab,
  SeoAuditTab,
  ServicesTab,
  SettingsTab,
  UsersTab,
} from '../components/admin/AdminTabs.tsx';

type AdminTab =
  | 'overview'
  | 'articles'
  | 'categories'
  | 'media'
  | 'services'
  | 'enquiries'
  | 'newsletter'
  | 'seo'
  | 'users'
  | 'settings';

interface AdminDashboardProps {
  onExitToSite: () => void;
  onDataChanged: () => void;
}

export function AdminDashboard({ onExitToSite, onDataChanged }: AdminDashboardProps) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dbUser, setDbUser] = useState<UserDTO | null>(null);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [articles, setArticles] = useState<ArticleDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [media, setMedia] = useState<MediaDTO[]>([]);
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryDTO[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberDTO[]>([]);
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [settings, setSettings] = useState<SiteSettingsDTO | null>(null);
  const [editingArticle, setEditingArticle] = useState<ArticleDTO | null | 'new'>(null);

  const showNotice = (text: string, type: 'ok' | 'err' = 'ok') => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setAuthReady(true);
      if (!u) {
        setDbUser(null);
      }
    });
    return unsub;
  }, []);

  const loadWorkspace = useCallback(async () => {
    if (!firebaseUser) return;
    setLoadingData(true);
    setAuthError('');
    try {
      const meRes = await authFetch('/api/admin/me');
      const meData = await meRes.json();
      if (!meRes.ok) {
        setAuthError(meData.error || 'Could not verify your account.');
        return;
      }
      const user: UserDTO = meData.user;
      setDbUser(user);

      if (user.role !== 'admin' && user.role !== 'editor') {
        return;
      }

      const [ovRes, artRes, catRes, medRes, srvRes, enqRes, subRes] = await Promise.all([
        authFetch('/api/admin/overview'),
        authFetch('/api/admin/articles'),
        authFetch('/api/admin/categories'),
        authFetch('/api/admin/media'),
        authFetch('/api/admin/services'),
        authFetch('/api/admin/enquiries'),
        authFetch('/api/admin/newsletter'),
      ]);

      if (ovRes.ok) setMetrics((await ovRes.json()).metrics);
      if (artRes.ok) setArticles((await artRes.json()).articles || []);
      if (catRes.ok) setCategories((await catRes.json()).categories || []);
      if (medRes.ok) setMedia((await medRes.json()).media || []);
      if (srvRes.ok) setServices((await srvRes.json()).services || []);
      if (enqRes.ok) setEnquiries((await enqRes.json()).enquiries || []);
      if (subRes.ok) setSubscribers((await subRes.json()).subscribers || []);

      if (user.role === 'admin') {
        const [usrRes, setRes] = await Promise.all([
          authFetch('/api/admin/users'),
          authFetch('/api/admin/settings'),
        ]);
        if (usrRes.ok) setUsers((await usrRes.json()).users || []);
        if (setRes.ok) setSettings((await setRes.json()).settings || null);
      }
    } catch {
      setAuthError('Unable to reach the admin workspace. Please retry.');
    } finally {
      setLoadingData(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (firebaseUser) {
      loadWorkspace();
    }
  }, [firebaseUser, loadWorkspace]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in was cancelled or failed.');
    }
  };

  if (!authReady) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center text-sm text-[#525B69]">
        Checking session...
      </div>
    );
  }

  if (!firebaseUser) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-6 py-16">
        <div className="rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-8 text-center">
          <p className="font-display text-2xl font-medium text-[#141923]">
            Cultural Bridge Global
          </p>
          <p className="mt-2 text-sm text-[#525B69]">
            Sign in with an authorised Google account to manage articles, services, enquiries, SEO, and website settings.
          </p>
          {authError && (
            <p className="mt-4 rounded bg-[#8C2D2D]/10 px-3 py-2 text-xs text-[#8C2D2D]">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-6 min-h-[44px] w-full rounded-md bg-[#183153] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10223B]"
          >
            Sign in with Google
          </button>
          <button
            type="button"
            onClick={onExitToSite}
            className="mt-4 text-xs text-[#525B69] hover:text-[#141923] hover:underline"
          >
            Return to public website
          </button>
        </div>
      </div>
    );
  }

  if (dbUser && dbUser.role === 'viewer') {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-6 py-16 text-center">
        <div className="rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-8">
          <h1 className="font-display text-2xl font-medium text-[#141923]">Access Pending</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525B69]">
            Your account ({dbUser.email}) is signed in with Viewer access. Ask an administrator to grant Editor or Admin privileges inside User Management.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={onExitToSite}
              className="min-h-[42px] rounded-md bg-[#183153] px-4 text-sm font-medium text-white"
            >
              Return to Website
            </button>
            <button
              type="button"
              onClick={() => logOut()}
              className="min-h-[42px] rounded-md border border-[#D4D1C8] px-4 text-sm font-medium text-[#525B69]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'articles', label: 'Articles', icon: FileText },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'media', label: 'Media', icon: ImageIcon },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'enquiries', label: 'Enquiries', icon: Inbox },
    { id: 'newsletter', label: 'Newsletter', icon: Mail },
    { id: 'seo', label: 'SEO Audit', icon: SearchCheck },
    { id: 'users', label: 'Users', icon: Users, adminOnly: true },
    { id: 'settings', label: 'Settings', icon: Settings, adminOnly: true },
  ];

  const handleSaveArticle = async (payload: Record<string, unknown>, id?: number) => {
    const res = await authFetch(id ? `/api/admin/articles/${id}` : '/api/admin/articles', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not save article.');
    showNotice(id ? 'Article updated.' : 'Article created.');
    await loadWorkspace();
    onDataChanged();
  };

  const handleDeleteArticle = async (id: number) => {
    const res = await authFetch(`/api/admin/articles/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showNotice('Article deleted.');
      await loadWorkspace();
      onDataChanged();
    } else {
      showNotice('Could not delete article.', 'err');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4]">
      <div className="flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-[#E4E2DC] bg-[#FFFFFF] lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <div className="flex h-16 items-center justify-between border-b border-[#E4E2DC] px-5">
            <button
              type="button"
              onClick={onExitToSite}
              className="font-display text-lg font-semibold text-[#141923]"
            >
              Cultural Bridge
            </button>
          </div>
          <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
            {navItems
              .filter((item) => !item.adminOnly || dbUser?.role === 'admin')
              .map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#183153] text-white'
                        : 'text-[#525B69] hover:bg-[#F2F0EB] hover:text-[#141923]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
          </nav>

          <div className="hidden border-t border-[#E4E2DC] p-4 lg:block">
            <p className="truncate text-xs font-medium text-[#141923]">{dbUser?.name}</p>
            <p className="truncate text-xs text-[#525B69]">{dbUser?.email}</p>
            <div className="mt-3 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={onExitToSite}
                className="flex items-center gap-2 text-xs text-[#183153] hover:underline"
              >
                <Globe className="h-3.5 w-3.5" />
                View live site
              </button>
              <button
                type="button"
                onClick={() => logOut()}
                className="flex items-center gap-2 text-xs text-[#525B69] hover:text-[#8C2D2D]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 px-6 py-8 lg:px-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E2DC] pb-5">
            <div>
              <h1 className="font-display text-3xl font-medium capitalize text-[#141923]">
                {activeTab === 'seo' ? 'SEO Management' : activeTab}
              </h1>
              <p className="mt-1 text-xs text-[#525B69]">
                Signed in as {dbUser?.role === 'admin' ? 'Administrator' : 'Editor'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {activeTab === 'articles' && (
                <button
                  type="button"
                  onClick={() => setEditingArticle('new')}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#183153] px-4 py-2 text-sm font-medium text-white hover:bg-[#10223B]"
                >
                  <Plus className="h-4 w-4" />
                  New Article
                </button>
              )}
              <button
                type="button"
                onClick={onExitToSite}
                className="min-h-[40px] rounded-md border border-[#D4D1C8] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#141923] hover:border-[#183153]"
              >
                Public Site
              </button>
            </div>
          </div>

          {feedback && (
            <div
              role="status"
              className={`mb-6 rounded-md border px-4 py-3 text-sm ${
                feedback.type === 'err'
                  ? 'border-[#8C2D2D]/30 bg-[#8C2D2D]/5 text-[#8C2D2D]'
                  : 'border-[#183153]/25 bg-[#183153]/5 text-[#183153]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {authError && (
            <div className="mb-6 rounded-md border border-[#8C2D2D]/30 bg-[#8C2D2D]/5 px-4 py-3 text-sm text-[#8C2D2D]">
              {authError}
            </div>
          )}

          {loadingData && !metrics ? (
            <div className="py-12 text-sm text-[#525B69]">Loading workspace data...</div>
          ) : (
            <>
              {activeTab === 'overview' && metrics && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[
                      { label: 'Published Articles', value: metrics.publishedArticles, sub: `${metrics.draftArticles} drafts · ${metrics.scheduledArticles} scheduled` },
                      { label: 'Active Services', value: metrics.activeServices, sub: `${metrics.mediaAssets} media assets` },
                      { label: 'Enquiries', value: metrics.totalEnquiries, sub: `${metrics.newEnquiries} awaiting review` },
                      { label: 'Newsletter Subscribers', value: metrics.activeSubscribers, sub: `${metrics.seoCoveragePct}% SEO metadata complete` },
                    ].map((card) => (
                      <div key={card.label} className="rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-5">
                        <p className="text-xs text-[#525B69]">{card.label}</p>
                        <p className="mt-2 font-mono text-3xl font-medium text-[#141923] tabular-nums">
                          {card.value}
                        </p>
                        <p className="mt-1.5 text-xs text-[#525B69]">{card.sub}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-6">
                      <h2 className="font-display text-lg font-medium text-[#141923]">
                        Articles by Region
                      </h2>
                      <div className="mt-4 h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={metrics.countryBreakdown}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" />
                            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#525B69' }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#525B69' }} />
                            <Tooltip />
                            <Bar dataKey="count" fill="#183153" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-6">
                      <h2 className="font-display text-lg font-medium text-[#141923]">
                        Articles by Category
                      </h2>
                      <div className="mt-4 h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={metrics.categoryBreakdown}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E4E2DC" />
                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#525B69' }} />
                            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#525B69' }} />
                            <Tooltip />
                            <Bar dataKey="count" fill="#8C2D2D" radius={[3, 3, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'articles' && (
                <div className="overflow-x-auto rounded-sm border border-[#E4E2DC] bg-[#FFFFFF]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E4E2DC] bg-[#F8F7F4] text-xs font-medium text-[#525B69]">
                      <tr>
                        <th className="px-5 py-3">Title</th>
                        <th className="px-5 py-3">Region</th>
                        <th className="px-5 py-3">Category</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E2DC]">
                      {articles.map((a) => (
                        <tr key={a.id}>
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-[#141923]">{a.title}</p>
                            <p className="text-xs text-[#525B69]">
                              {a.authorName}{a.featured ? ' · Lead Feature' : ''}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-[#525B69]">{a.country}</td>
                          <td className="px-5 py-3.5 text-xs text-[#525B69]">
                            {a.categoryName || 'Uncategorized'}
                          </td>
                          <td className="px-5 py-3.5 text-xs capitalize text-[#141923]">
                            {a.status}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingArticle(a)}
                                aria-label={`Edit ${a.title}`}
                                className="rounded p-1.5 text-[#183153] hover:bg-[#183153]/10"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteArticle(a.id)}
                                aria-label={`Delete ${a.title}`}
                                className="rounded p-1.5 text-[#525B69] hover:bg-[#8C2D2D]/10 hover:text-[#8C2D2D]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'categories' && (
                <CategoriesTab
                  categories={categories}
                  onCreate={async (data) => {
                    const res = await authFetch('/api/admin/categories', {
                      method: 'POST',
                      body: JSON.stringify(data),
                    });
                    if (!res.ok) {
                      showNotice((await res.json()).error || 'Could not add category.', 'err');
                      return;
                    }
                    showNotice('Category added.');
                    await loadWorkspace();
                    onDataChanged();
                  }}
                  onDelete={async (id) => {
                    const res = await authFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
                    if (res.ok) {
                      showNotice('Category removed.');
                      await loadWorkspace();
                      onDataChanged();
                    }
                  }}
                />
              )}

              {activeTab === 'media' && (
                <MediaTab
                  media={media}
                  onCreate={async (data) => {
                    const res = await authFetch('/api/admin/media', {
                      method: 'POST',
                      body: JSON.stringify(data),
                    });
                    if (!res.ok) {
                      showNotice((await res.json()).error || 'Could not save asset.', 'err');
                      return;
                    }
                    showNotice('Media asset added.');
                    await loadWorkspace();
                  }}
                  onDelete={async (id) => {
                    const res = await authFetch(`/api/admin/media/${id}`, { method: 'DELETE' });
                    if (res.ok) {
                      showNotice('Media asset removed.');
                      await loadWorkspace();
                    }
                  }}
                />
              )}

              {activeTab === 'services' && (
                <ServicesTab
                  services={services}
                  onCreate={async (payload) => {
                    const res = await authFetch('/api/admin/services', {
                      method: 'POST',
                      body: JSON.stringify(payload),
                    });
                    if (!res.ok) {
                      showNotice((await res.json()).error || 'Could not add service.', 'err');
                      return;
                    }
                    showNotice('Service created.');
                    await loadWorkspace();
                    onDataChanged();
                  }}
                  onToggleStatus={async (srv) => {
                    const res = await authFetch(`/api/admin/services/${srv.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({
                        ...srv,
                        status: srv.status === 'active' ? 'paused' : 'active',
                      }),
                    });
                    if (res.ok) {
                      showNotice('Service status updated.');
                      await loadWorkspace();
                      onDataChanged();
                    }
                  }}
                  onDelete={async (id) => {
                    const res = await authFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
                    if (res.ok) {
                      showNotice('Service removed.');
                      await loadWorkspace();
                      onDataChanged();
                    }
                  }}
                />
              )}

              {activeTab === 'enquiries' && (
                <EnquiriesTab
                  enquiries={enquiries}
                  onUpdateStatus={async (id: number, status: EnquiryStatus) => {
                    const res = await authFetch(`/api/admin/enquiries/${id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ status }),
                    });
                    if (res.ok) {
                      showNotice('Enquiry status updated.');
                      await loadWorkspace();
                    }
                  }}
                  onDelete={async (id) => {
                    const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
                    if (res.ok) {
                      showNotice('Enquiry deleted.');
                      await loadWorkspace();
                    }
                  }}
                />
              )}

              {activeTab === 'newsletter' && <NewsletterTab subscribers={subscribers} />}

              {activeTab === 'seo' && (
                <SeoAuditTab
                  articles={articles}
                  onEditArticle={(a) => setEditingArticle(a)}
                />
              )}

              {activeTab === 'users' && dbUser?.role === 'admin' && (
                <UsersTab
                  users={users}
                  currentUserId={dbUser.id}
                  onUpdateRole={async (id: number, role: UserRole) => {
                    const res = await authFetch(`/api/admin/users/${id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ role }),
                    });
                    if (res.ok) {
                      showNotice('User role updated.');
                      await loadWorkspace();
                    }
                  }}
                />
              )}

              {activeTab === 'settings' && dbUser?.role === 'admin' && settings && (
                <SettingsTab
                  settings={settings}
                  onSave={async (next) => {
                    const res = await authFetch('/api/admin/settings', {
                      method: 'PUT',
                      body: JSON.stringify(next),
                    });
                    if (!res.ok) {
                      showNotice((await res.json()).error || 'Could not save settings.', 'err');
                      return;
                    }
                    showNotice('Website settings saved.');
                    await loadWorkspace();
                    onDataChanged();
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {editingArticle && (
        <AdminArticleModal
          article={editingArticle === 'new' ? null : editingArticle}
          categories={categories}
          media={media}
          onClose={() => setEditingArticle(null)}
          onSave={handleSaveArticle}
        />
      )}
    </div>
  );
}
