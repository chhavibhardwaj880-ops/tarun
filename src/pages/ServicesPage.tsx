import { ArrowRight } from 'lucide-react';
import type { PublicPage, ServiceDTO } from '../types.ts';
import { MediaImage } from '../components/MediaImage.tsx';

interface ServicesPageProps {
  services: ServiceDTO[];
  onNavigate: (page: PublicPage, options?: { service?: string }) => void;
}

export function ServicesPage({ services, onNavigate }: ServicesPageProps) {
  return (
    <div>
      <section className="mx-auto max-w-[1280px] px-6 pb-16 pt-14 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-[#8C2D2D]">
              Digital Marketing Services
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-[1.08] tracking-tight text-[#141923]">
              Practical digital growth tailored to British and American audiences.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#525B69]">
              Cultural Bridge Global pairs editorial insight with measurable acquisition strategy. We help businesses rank in organic search, earn reader trust across channels, and convert international demand into qualified enquiries.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate('contact', { service: 'Transatlantic SEO & Organic Growth' })}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#183153] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10223B]"
              >
                Schedule a Discovery Call
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <MediaImage
              src="/src/assets/images/article_digital_strategy_1797397287316.jpg"
              alt="Digital marketing planning session inside the Cultural Bridge Global studio"
              aspectClass="aspect-[4/3] lg:h-full"
              className="rounded-sm"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-[#E4E2DC] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1280px] px-6 py-16 lg:px-10">
          <div className="divide-y divide-[#E4E2DC]">
            {services.map((service) => {
              const deliverables = service.deliverables
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              return (
                <div
                  key={service.id}
                  className="grid grid-cols-1 gap-8 py-12 first:pt-4 last:pb-4 lg:grid-cols-12"
                >
                  <div className="lg:col-span-5">
                    <h2 className="font-display text-3xl font-medium text-[#141923]">
                      <span className="mr-3 font-mono text-base font-normal text-[#8C2D2D] tabular-nums">
                        {service.numberLabel}.
                      </span>
                      {service.title}
                    </h2>
                    {service.outcomeMetric && (
                      <p className="mt-4 font-mono text-sm text-[#183153] tabular-nums">
                        {service.outcomeMetric}
                      </p>
                    )}
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={() => onNavigate('contact', { service: service.title })}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#183153] px-4 py-2 text-sm font-medium text-[#183153] transition-colors hover:bg-[#183153] hover:text-white"
                      >
                        Enquire about this service
                      </button>
                    </div>
                  </div>
                  <div className="lg:col-span-7">
                    <p className="text-base leading-relaxed text-[#2A313D]">
                      {service.description}
                    </p>
                    {deliverables.length > 0 && (
                      <div className="mt-6 border-t border-[#E4E2DC] pt-5">
                        <h3 className="text-xs font-semibold tracking-wide text-[#525B69]">
                          Key Deliverables
                        </h3>
                        <ul className="mt-3 grid grid-cols-1 gap-2 text-sm text-[#141923] sm:grid-cols-2">
                          {deliverables.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span aria-hidden="true" className="text-[#8C2D2D]">—</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
