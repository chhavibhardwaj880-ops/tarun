import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { ServiceDTO, SiteSettingsDTO } from '../types.ts';

interface ContactPageProps {
  services: ServiceDTO[];
  settings: SiteSettingsDTO | null;
  initialService?: string;
}

export function ContactPage({ services, settings, initialService }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState(initialService || 'General Enquiry');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (initialService) setService(initialService);
  }, [initialService]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim().includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share at least a brief note about your enquiry (10+ characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          service,
          message: message.trim(),
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your enquiry. Please try again.');
        return;
      }
      setSuccessMessage(data.message);
      setName('');
      setEmail('');
      setCompany('');
      setMessage('');
    } catch {
      setError('Network error while sending your enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-14 lg:px-10">
      <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium tracking-wide text-[#8C2D2D]">Contact &amp; Enquiries</p>
          <h1 className="mt-3 font-display text-4xl font-medium tracking-tight text-[#141923] md:text-5xl">
            Start a conversation across London and New York.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#525B69]">
            Whether you are exploring digital marketing support, sponsored editorial features, or a cultural partnership, share a few details and our desk will respond promptly.
          </p>

          <dl className="mt-10 divide-y divide-[#E4E2DC] border-y border-[#E4E2DC] text-sm">
            <div className="py-4">
              <dt className="text-xs text-[#525B69]">Direct Email</dt>
              <dd className="mt-1 font-medium text-[#141923]">
                {settings?.contactEmail || 'hello@culturalbridgeglobal.com'}
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-xs text-[#525B69]">United Kingdom Desk</dt>
              <dd className="mt-1 font-medium text-[#141923]">
                {settings?.londonOffice || '14 Bloomsbury Square, London WC1A 2LP'}
              </dd>
            </div>
            <div className="py-4">
              <dt className="text-xs text-[#525B69]">United States Desk</dt>
              <dd className="mt-1 font-medium text-[#141923]">
                {settings?.newYorkOffice || '228 West 10th Street, New York, NY 10014'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-sm border border-[#E4E2DC] bg-[#FFFFFF] p-6 sm:p-10">
            {successMessage ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#183153]" />
                <h2 className="mt-4 font-display text-2xl font-medium text-[#141923]">
                  Enquiry Received
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#525B69]">
                  {successMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setSuccessMessage('')}
                  className="mt-6 rounded-md border border-[#183153] px-5 py-2 text-sm font-medium text-[#183153] hover:bg-[#183153] hover:text-white"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="enq-name" className="mb-1.5 block text-xs font-medium text-[#141923]">
                      Full Name *
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Your name"
                      className="min-h-[42px] w-full rounded-md border border-[#D4D1C8] bg-[#F8F7F4] px-3.5 py-2 text-sm text-[#141923] focus:border-[#183153] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="enq-email" className="mb-1.5 block text-xs font-medium text-[#141923]">
                      Work Email *
                    </label>
                    <input
                      id="enq-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="you@company.com"
                      className="min-h-[42px] w-full rounded-md border border-[#D4D1C8] bg-[#F8F7F4] px-3.5 py-2 text-sm text-[#141923] focus:border-[#183153] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="enq-company" className="mb-1.5 block text-xs font-medium text-[#141923]">
                      Company or Organisation
                    </label>
                    <input
                      id="enq-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Optional"
                      className="min-h-[42px] w-full rounded-md border border-[#D4D1C8] bg-[#F8F7F4] px-3.5 py-2 text-sm text-[#141923] focus:border-[#183153] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="enq-service" className="mb-1.5 block text-xs font-medium text-[#141923]">
                      Topic or Service
                    </label>
                    <select
                      id="enq-service"
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="min-h-[42px] w-full rounded-md border border-[#D4D1C8] bg-[#F8F7F4] px-3.5 py-2 text-sm text-[#141923] focus:border-[#183153] focus:outline-none"
                    >
                      <option value="General Enquiry">General Enquiry</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="Sponsored Content & Partnerships">
                        Sponsored Content &amp; Partnerships
                      </option>
                      <option value="Editorial Submission">Editorial Submission</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="enq-message" className="mb-1.5 block text-xs font-medium text-[#141923]">
                    How can we help? *
                  </label>
                  <textarea
                    id="enq-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    placeholder="Tell us about your goals, markets (UK, USA, or both), and timeline."
                    className="w-full rounded-md border border-[#D4D1C8] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#141923] focus:border-[#183153] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-[#8C2D2D]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#183153] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10223B] disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
