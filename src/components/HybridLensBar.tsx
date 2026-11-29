import { getLensSummary, type LensMode } from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';

interface HybridLensBarProps {
  activeLens: LensMode;
  onChangeLens: (lens: LensMode) => void;
  currentPath: PagePath;
  onNavigate: (path: PagePath) => void;
}

const LENS_OPTIONS: { id: LensMode; label: string }[] = [
  { id: 'all', label: 'All · Hybrid' },
  { id: 'build', label: 'Build · Dev' },
  { id: 'ai', label: 'Teach · AI' },
  { id: 'web3', label: 'Narrate · Web3 & Copy' },
];

export function HybridLensBar({
  activeLens,
  onChangeLens,
  currentPath,
  onNavigate,
}: HybridLensBarProps) {
  const summary = getLensSummary(activeLens);
  const isWorkPage = currentPath === '/work';

  return (
    <section
      id="lens"
      aria-label="Portfolio discipline filter"
      className="border-y border-[rgba(225,242,230,0.13)] bg-[#111a19]/75 py-6"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="text-sm font-medium text-[#b5c2bb]">
            <span className="font-bold text-[#f3f5ef]">Hybrid View</span>{' '}
            <span aria-hidden="true">·</span> Filter this portfolio by what you’re hiring or collaborating for
          </p>

          <div
            role="tablist"
            aria-label="Portfolio perspective filter"
            className="inline-flex flex-wrap gap-1 rounded-lg border border-[rgba(225,242,230,0.14)] bg-[#0b1010] p-1"
          >
            {LENS_OPTIONS.map((option) => {
              const selected = activeLens === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onChangeLens(option.id)}
                  className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-bold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#c9f36a] ${
                    selected
                      ? 'bg-[#c9f36a] text-[#0b1010]'
                      : 'text-[#a7b4ad] hover:text-[#f3f5ef]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-[rgba(225,242,230,0.1)] pt-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[#d7e1db]">
            <span className="mr-2 font-mono text-xs font-semibold text-[#c9f36a]">
              {summary.tag}
            </span>
            <span aria-hidden="true" className="mr-2 text-[#6b7b73]">
              /
            </span>
            <span>{summary.text}</span>
          </div>
          {isWorkPage ? (
            <a
              href="#work"
              className="text-xs font-bold text-[#f3f5ef] hover:text-[#c9f36a] whitespace-nowrap shrink-0"
            >
              Jump to filtered projects ↓
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="text-left text-xs font-bold text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              Open filtered projects →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
