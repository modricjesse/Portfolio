import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_PAGES, type PagePath } from '../utils/routerLogic';

interface HomeDirectorySectionProps {
  onNavigate: (path: PagePath) => void;
}

const ACCENT_CYCLE = [
  'text-[#c9f36a] hover:border-[rgba(201,243,106,0.5)]',
  'text-[#8ee0c1] hover:border-[rgba(142,224,193,0.5)]',
  'text-[#ff9b70] hover:border-[rgba(255,155,112,0.5)]',
] as const;

export function HomeDirectorySection({ onNavigate }: HomeDirectorySectionProps) {
  const subPages = PORTFOLIO_PAGES.filter((p) => p.path !== '/');

  return (
    <section
      aria-label="Portfolio pages directory"
      className="mx-auto max-w-[1160px] px-5 py-16 sm:px-6 sm:py-20"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
            Navigating The Portfolio
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-4xl text-balance">
            Dedicated pages for every discipline.
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
          Choose any section below to jump straight into its full page — from AI RAG labs, Web3 threads, and the verified credentials &amp; certificates vault to live GitHub builds and Google Calendar scheduling.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {subPages.map((page, index) => {
          const accent = ACCENT_CYCLE[index % ACCENT_CYCLE.length];
          const [accentText, hoverBorder] = accent.split(' ');
          const isFinalBanner = index === subPages.length - 1 && subPages.length % 3 === 1;
          return (
            <button
              key={page.path}
              type="button"
              onClick={() => onNavigate(page.path)}
              data-testid={`home-page-card-${page.path.slice(1)}`}
              className={`group flex flex-col justify-between rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-6 text-left transform-gpu transition-[transform,translate,scale,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#14201e] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c9f36a] ${hoverBorder} ${
                isFinalBanner ? 'md:col-span-2 lg:col-span-3' : ''
              }`}
            >
              <div>
                <p className={`text-xs font-bold tracking-wide ${accentText}`}>
                  {page.eyebrow}
                </p>
                <h3 className="mt-3 text-xl font-bold tracking-tight text-[#f3f5ef]">
                  {page.navLabel}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#a7b4ad]">
                  {page.summary}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[rgba(225,242,230,0.1)] pt-4 text-xs font-bold text-[#f3f5ef] group-hover:text-[#c9f36a]">
                <span>Open {page.navLabel} page</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
