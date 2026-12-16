import { useState, type FormEvent } from 'react';
import type { PublicPage, SiteSettingsDTO } from '../types.ts';

interface SiteFooterProps {
  settings: SiteSettingsDTO | null;
  onNavigate: (page: PublicPage, options?: { category?: string }) => void;
}

export function SiteFooter({ settings, onNavigate }: SiteFooterProps) {
  const [email, setEmail] = useState('');
  const [mode, setMode] = useState<'subscribe' | 'unsubscribe'>('subscribe');
  const [consent, setConsent] = useState(true);
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: '',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setStatus({ type: 'error', message: 'Please enter your email address.' });
      return;
    }
    if (mode === 'subscribe' && !consent) {
      setStatus({ type: 'error', message: 'Please confirm you agree to receive email updates.' });
      return;
    }

    setStatus({ type: 'loading', message: '' });
    try {
      const endpoint = mode === 'subscribe' ? '/api/newsletter/subscribe' : '/api/newsletter/unsubscribe';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), consent: true, website: honeypot }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: 'error', message: data.error || 'Unable to update your subscription.' });
        return;
      }
      setStatus({ type: 'success', message: data.message });
      setEmail('');
    } catch {
      setStatus({ type: 'error', message: 'Network error. Please try again.' });
    }
  };

  return (
    <footer className="border-t border-[#E4E2DC] bg-[#FFFFFF]">
      <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-medium text-[#141923]">
              {settings?.siteName || 'Cultural Bridge Global'}
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#525B69]">
              {settings?.tagline ||
                'Connecting people, cultures, and businesses across the United Kingdom and United States.'}
            </p>

            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between max-w-md">
                <p className="text-sm font-medium text-[#141923]">
                  {mode === 'subscribe' ? 'Weekly Transatlantic Dispatch' : 'Manage Email Preferences'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode((m) => (m === 'subscribe' ? 'unsubscribe' : 'subscribe'));
                    setStatus({ type: 'idle', message: '' });
                  }}
                  className="text-xs text-[#525B69] underline underline-offset-4 hover:text-[#183153]"
                >
                  {mode === 'subscribe' ? 'Unsubscribe' : 'Subscribe instead'}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="max-w-md space-y-3" noValidate>
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    aria-label="Email address"
                    required
                    className="min-h-[42px] flex-1 rounded-md border border-[#D4D1C8] bg-[#F8F7F4] px-3.5 py-2 text-sm text-[#141923] placeholder:text-[#6B7280] focus:border-[#183153] focus:outline-none focus:ring-1 focus:ring-[#183153]"
                  />
                  <button
                    type="submit"
                    disabled={status.type === 'loading'}
                    className="min-h-[42px] shrink-0 whitespace-nowrap rounded-md bg-[#183153] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#10223B] disabled:opacity-60"
                  >
                    {status.type === 'loading'
                      ? 'Saving...'
                      : mode === 'subscribe'
                        ? 'Subscribe'
                        : 'Unsubscribe'}
                  </button>
                </div>

                {mode === 'subscribe' && (
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#525B69]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#D4D1C8] accent-[#183153]"
                    />
                    <span>I consent to receiving editorial updates and marketing notes. Unsubscribe anytime.</span>
                  </label>
                )}

                {status.message && (
                  <p
                    role="status"
                    className={`text-xs ${
                      status.type === 'error' ? 'text-[#8C2D2D]' : 'text-[#183153]'
                    }`}
                  >
                    {status.message}
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Editorial Sections */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-sm font-semibold text-[#141923]">Explore</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#525B69]">
                <li>
                  <button type="button" onClick={() => onNavigate('uk')} className="hover:text-[#141923]">
                    Explore the UK
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('usa')} className="hover:text-[#141923]">
                    Explore the USA
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('category', { category: 'culture-traditions' })}
                    className="hover:text-[#141923]"
                  >
                    Culture &amp; Traditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('category', { category: 'travel-tourism' })}
                    className="hover:text-[#141923]"
                  >
                    Travel &amp; Tourism
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('category', { category: 'food-lifestyle' })}
                    className="hover:text-[#141923]"
                  >
                    Food &amp; Lifestyle
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#141923]">Publication</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#525B69]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('category', { category: 'education-opportunities' })}
                    className="hover:text-[#141923]"
                  >
                    Education &amp; Opportunities
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('category', { category: 'news-insights' })}
                    className="hover:text-[#141923]"
                  >
                    News &amp; Insights
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('journal')}
                    className="hover:text-[#141923]"
                  >
                    Blog &amp; Archive
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('services')}
                    className="hover:text-[#141923]"
                  >
                    Marketing Services
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#141923]">Studios</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#525B69]">
                <li>{settings?.londonOffice || '14 Bloomsbury Square, London WC1A 2LP'}</li>
                <li>{settings?.newYorkOffice || '228 West 10th Street, New York, NY 10014'}</li>
                <li className="pt-1">
                  <button type="button" onClick={() => onNavigate('about')} className="hover:text-[#141923]">
                    About Us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#141923]">
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#E4E2DC] pt-8 text-xs text-[#525B69] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {settings?.siteName || 'Cultural Bridge Global'}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-[#141923]">
              Privacy Policy
            </button>
            <button type="button" onClick={() => onNavigate('terms')} className="hover:text-[#141923]">
              Terms &amp; Conditions
            </button>
            <button type="button" onClick={() => onNavigate('admin')} className="hover:text-[#141923]">
              Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
