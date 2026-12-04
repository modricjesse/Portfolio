import { ArrowLeft } from 'lucide-react';
import { getPageConfig, type PagePath } from '../utils/routerLogic';

interface PageHeaderBannerProps {
  currentPath: PagePath;
  onNavigate: (path: PagePath) => void;
  activeProjectTitle?: string;
}

export function PageHeaderBanner({
  currentPath,
  onNavigate,
  activeProjectTitle,
}: PageHeaderBannerProps) {
  const meta = getPageConfig(currentPath);
  const isProjectDetail = currentPath.startsWith('/work/');

  return (
    <div className="border-b border-white/[0.08] bg-[#09090b]">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex min-h-[32px] items-center gap-1.5 font-medium text-[#a1a1aa] transition-colors duration-150 hover:text-[#f4f4f0] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </button>

          <span aria-hidden="true" className="text-[#52525b]">
            /
          </span>

          {isProjectDetail ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('/work')}
                className="min-h-[32px] font-medium text-[#a1a1aa] transition-colors duration-150 hover:text-[#f4f4f0] cursor-pointer whitespace-nowrap"
              >
                Work
              </button>
              <span aria-hidden="true" className="text-[#52525b]">
                /
              </span>
              <span className="font-medium text-[#f4f4f0]">
                {activeProjectTitle ?? 'Project Detail'}
              </span>
            </>
          ) : (
            <>
              <span className="font-medium text-[#f4f4f0]">{meta.navLabel}</span>
              <span aria-hidden="true" className="hidden text-[#52525b] sm:inline">
                ·
              </span>
              <span className="hidden text-[#71717a] sm:inline">{meta.eyebrow}</span>
            </>
          )}
        </nav>

        <div className="flex items-center gap-5 text-xs">
          {currentPath !== '/work' && (
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="font-medium text-[#a1a1aa] transition-colors hover:text-[#f4f4f0] cursor-pointer whitespace-nowrap"
            >
              All Builds
            </button>
          )}
          {currentPath !== '/contact' && (
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="font-medium text-[#93c5fd] transition-colors hover:text-[#f4f4f0] cursor-pointer whitespace-nowrap"
            >
              Start a Conversation
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
