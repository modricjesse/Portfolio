import { ArrowLeft } from 'lucide-react';
import { getPageConfig, type PagePath } from '../utils/routerLogic';

interface PageHeaderBannerProps {
  currentPath: PagePath;
  onNavigate: (path: PagePath) => void;
}

export function PageHeaderBanner({
  currentPath,
  onNavigate,
}: PageHeaderBannerProps) {
  const meta = getPageConfig(currentPath);

  return (
    <div className="border-b border-[rgba(225,242,230,0.1)] bg-[#0e1514]">
      <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 font-semibold text-[#a7b4ad] transition-colors duration-150 hover:text-[#c9f36a] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </button>
          <span aria-hidden="true" className="text-[#6b7b73]">
            /
          </span>
          <span className="font-semibold text-[#f3f5ef]">{meta.navLabel}</span>
          <span aria-hidden="true" className="hidden text-[#6b7b73] sm:inline">
            ·
          </span>
          <span className="hidden text-[#9fb0a7] sm:inline">{meta.eyebrow}</span>
        </nav>

        <div className="flex items-center gap-4 text-xs">
          {currentPath !== '/work' && (
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="font-semibold text-[#8ee0c1] hover:text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Selected Work
            </button>
          )}
          {currentPath !== '/collaborate' && (
            <button
              type="button"
              onClick={() => onNavigate('/collaborate')}
              className="font-semibold text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Collaborate
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
