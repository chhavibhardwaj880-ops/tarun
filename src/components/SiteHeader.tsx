import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PublicPage } from '../types.ts';

interface SiteHeaderProps {
  currentPage: PublicPage;
  onNavigate: (page: PublicPage, options?: { category?: string; slug?: string; service?: string }) => void;
}

export function SiteHeader({ currentPage, onNavigate }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ label: string; page: PublicPage }> = [
    { label: 'UK', page: 'uk' },
    { label: 'USA', page: 'usa' },
    { label: 'Journal', page: 'journal' },
    { label: 'Services', page: 'services' },
    { label: 'About', page: 'about' },
  ];

  const handleNav = (page: PublicPage, category?: string) => {
    setMobileOpen(false);
    onNavigate(page, category ? { category } : undefined);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E2DC] bg-[#F8F7F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="shrink-0 whitespace-nowrap font-display text-lg font-semibold tracking-tight text-[#141923] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183153] sm:text-xl"
        >
          Cultural Bridge Global
        </button>

        {/* Zone 2: 5 clean single-line text links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const active =
              currentPage === item.page ||
              (item.page === 'journal' && (currentPage === 'article' || currentPage === 'category'));
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`shrink-0 whitespace-nowrap border-b py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#183153] ${
                  active
                    ? 'border-[#8C2D2D] text-[#141923]'
                    : 'border-transparent text-[#525B69] hover:border-[#183153]/40 hover:text-[#141923]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className="hidden shrink-0 whitespace-nowrap rounded-md bg-[#183153] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#10223B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183153] md:inline-flex"
          >
            Enquire
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#141923] transition-colors hover:bg-[#EBE8E1] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile full directory drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E4E2DC] bg-[#FFFFFF] px-6 py-5 md:hidden">
          <div className="flex flex-col space-y-1">
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm font-medium text-[#141923]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNav('uk')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm font-medium text-[#141923]"
            >
              Explore the UK
            </button>
            <button
              type="button"
              onClick={() => handleNav('usa')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm font-medium text-[#141923]"
            >
              Explore the USA
            </button>
            <button
              type="button"
              onClick={() => handleNav('category', 'culture-traditions')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm text-[#525B69]"
            >
              Culture &amp; Traditions
            </button>
            <button
              type="button"
              onClick={() => handleNav('category', 'travel-tourism')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm text-[#525B69]"
            >
              Travel &amp; Tourism
            </button>
            <button
              type="button"
              onClick={() => handleNav('category', 'food-lifestyle')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm text-[#525B69]"
            >
              Food &amp; Lifestyle
            </button>
            <button
              type="button"
              onClick={() => handleNav('category', 'education-opportunities')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm text-[#525B69]"
            >
              Education &amp; Opportunities
            </button>
            <button
              type="button"
              onClick={() => handleNav('journal')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm font-medium text-[#141923]"
            >
              Journal &amp; Blog
            </button>
            <button
              type="button"
              onClick={() => handleNav('services')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm font-medium text-[#141923]"
            >
              Digital Marketing Services
            </button>
            <button
              type="button"
              onClick={() => handleNav('about')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm font-medium text-[#141923]"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="min-h-[44px] border-b border-[#F0EEE9] text-left text-sm text-[#525B69]"
            >
              Admin Portal
            </button>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => handleNav('contact')}
                className="min-h-[44px] w-full rounded-md bg-[#183153] px-4 py-2.5 text-center text-sm font-medium text-white"
              >
                Enquire
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
