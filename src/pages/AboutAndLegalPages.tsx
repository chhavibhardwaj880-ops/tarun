import { ArrowRight } from 'lucide-react';
import type { PublicPage, SiteSettingsDTO } from '../types.ts';
import { MediaImage } from '../components/MediaImage.tsx';

interface AboutPageProps {
  settings: SiteSettingsDTO | null;
  onNavigate: (page: PublicPage) => void;
}

export function AboutPage({ settings, onNavigate }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-14 lg:px-10">
      <header className="max-w-3xl">
        <p className="text-xs font-medium tracking-wide text-[#8C2D2D]">About Us</p>
        <h1 className="mt-3 font-display text-4xl font-medium tracking-tight text-[#141923] md:text-5xl">
          A trusted bridge between British and American culture, readers, and brands.
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#525B69]">
          {settings?.tagline ||
            'Cultural Bridge Global publishes thoughtful guides on life, travel, food, education, and traditions across the UK and United States—alongside a digital marketing practice built for cross-border clarity.'}
        </p>
      </header>

      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
        <MediaImage
          src="/src/assets/images/article_uk_heritage_1797397284104.jpg"
          alt="Quiet Bloomsbury bookshop street in London"
          aspectClass="aspect-[4/3]"
          className="rounded-sm"
        />
        <MediaImage
          src="/src/assets/images/article_usa_lifestyle_1797397284223.jpg"
          alt="Autumn brownstone street in New York West Village"
          aspectClass="aspect-[4/3]"
          className="rounded-sm"
        />
      </div>

      <div className="mt-16 grid grid-cols-1 gap-12 border-t border-[#E4E2DC] pt-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-display text-2xl font-medium text-[#141923]">Our Mission</h2>
        </div>
        <div className="max-w-[65ch] space-y-5 text-base leading-relaxed text-[#2A313D] lg:col-span-8">
          <p>
            Too much writing about Britain and America leans on caricature. We publish grounded observations for international students, travellers, founders, and curious readers who want nuance over cliché.
          </p>
          <p>
            Alongside our editorial desks in London and New York, our marketing strategists help organisations adapt search visibility, tone of voice, and digital campaigns so messages land naturally on both sides of the Atlantic.
          </p>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#183153] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#10223B]"
            >
              Get in touch
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-10 border-t border-[#E4E2DC] pt-12 md:grid-cols-3">
        <div>
          <h3 className="font-display text-xl font-medium text-[#141923]">Editorial Rigour</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#525B69]">
            Clear, accurate cultural reporting covering traditions, regional etiquette, travel, food, and postgraduate opportunities.
          </p>
        </div>
        <div>
          <h3 className="font-display text-xl font-medium text-[#141923]">Cross-Border Fluency</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#525B69]">
            Understanding where UK and US audiences align—and where terminology, humour, and search behaviour diverge.
          </p>
        </div>
        <div>
          <h3 className="font-display text-xl font-medium text-[#141923]">Measurable Growth</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#525B69]">
            Digital marketing programmes anchored in qualified leads, organic readership, and sustainable brand authority.
          </p>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage({ settings }: { settings: SiteSettingsDTO | null }) {
  return (
    <div className="mx-auto max-w-[780px] px-6 py-16">
      <h1 className="font-display text-4xl font-medium text-[#141923]">Privacy Policy</h1>
      <p className="mt-3 text-sm text-[#525B69]">Last updated: December 2026</p>
      <div className="mt-10 space-y-6 text-sm leading-7 text-[#2A313D]">
        <section>
          <h2 className="font-display text-xl font-medium text-[#141923]">1. Information We Collect</h2>
          <p className="mt-2">
            When you submit an enquiry form or subscribe to our newsletter, we collect the information you provide voluntarily—such as your name, email address, company name, selected service, and message content.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-medium text-[#141923]">2. How We Use Your Information</h2>
          <p className="mt-2">
            Enquiry details are stored securely in our database solely to review and reply to your request. Newsletter email addresses are used to deliver editorial dispatches and updates only while your consent status remains active.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-medium text-[#141923]">3. Consent &amp; Unsubscribing</h2>
          <p className="mt-2">
            You may unsubscribe at any time using the email preference toggle in the site footer. We do not sell, rent, or trade personal email addresses to third parties.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-medium text-[#141923]">4. Contact</h2>
          <p className="mt-2">
            Questions about this policy or data removal requests may be directed to{' '}
            <span className="font-medium text-[#141923]">
              {settings?.contactEmail || 'hello@culturalbridgeglobal.com'}
            </span>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage({ settings }: { settings: SiteSettingsDTO | null }) {
  return (
    <div className="mx-auto max-w-[780px] px-6 py-16">
      <h1 className="font-display text-4xl font-medium text-[#141923]">Terms &amp; Conditions</h1>
      <p className="mt-3 text-sm text-[#525B69]">Last updated: December 2026</p>
      <div className="mt-10 space-y-6 text-sm leading-7 text-[#2A313D]">
        <section>
          <h2 className="font-display text-xl font-medium text-[#141923]">1. Editorial Content</h2>
          <p className="mt-2">
            Articles, cultural guides, travel itineraries, and marketing commentary published on Cultural Bridge Global are provided for general informational purposes and may be updated as policies, venues, or academic programmes evolve.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-medium text-[#141923]">2. Intellectual Property</h2>
          <p className="mt-2">
            All original writing, photography, layout systems, and branding belong to {settings?.siteName || 'Cultural Bridge Global'} unless credited otherwise. Short excerpts may be quoted with clear attribution and a link back to the original page.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-medium text-[#141923]">3. Service Enquiries</h2>
          <p className="mt-2">
            Submitting an enquiry form initiates a preliminary discussion and does not constitute a binding agency agreement until a written statement of work is signed by both parties.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-medium text-[#141923]">4. Acceptable Use</h2>
          <p className="mt-2">
            Public forms must not be used for automated spam, unlawful content, or unauthorised access attempts.
          </p>
        </section>
      </div>
    </div>
  );
}
