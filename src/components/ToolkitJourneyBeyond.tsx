import { ArrowUpRight } from 'lucide-react';
import { BEYOND_ITEMS, JOURNEY_ITEMS, TOOLKIT_ITEMS } from '../data/portfolio';
import {
  isPillarHighlighted,
  type LensMode,
  type PillarKey,
} from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';

interface ToolkitSectionProps {
  activeLens: LensMode;
  onOpenPillarWork: (pillar: PillarKey) => void;
  onNavigate: (path: PagePath) => void;
}

export function ToolkitSection({
  activeLens,
  onOpenPillarWork,
  onNavigate,
}: ToolkitSectionProps) {
  return (
    <section id="toolkit" className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
              04. Technical &amp; creative toolkit
            </p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
              Tools for turning
              <br />
              thinking into shipping.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
            Everything I reach for across software engineering, AI training, and ecosystem storytelling. Click any stack card to view matching work.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLKIT_ITEMS.map((item) => {
            const highlighted = isPillarHighlighted(item.pillar, activeLens);
            const labelColor =
              item.pillar === 'build'
                ? 'text-[#c9f36a]'
                : item.pillar === 'ai'
                  ? 'text-[#8ee0c1]'
                  : 'text-[#ff9b70]';

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => onOpenPillarWork(item.pillar)}
                className={`group flex flex-col justify-between rounded-xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(201,243,106,0.45)] hover:bg-[#14201e] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c9f36a] ${
                  highlighted ? 'opacity-100' : 'opacity-40 hover:opacity-100'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-bold ${labelColor}`}>{item.category}</p>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[#9fb0a7] group-hover:text-[#c9f36a]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-sm font-medium text-[#dce5dd]">{item.tools}</p>
                </div>
                <p className="mt-4 text-xs font-semibold text-[#9fb0a7] group-hover:text-[#c9f36a]">
                  View projects →
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(225,242,230,0.12)] pt-6">
          <button
            type="button"
            onClick={() => onNavigate('/journey')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#111a19] px-5 py-2.5 text-sm font-semibold text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer"
          >
            Read Journey &amp; Trajectory
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/collaborate')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            Start a project
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

interface JourneyBeyondSectionProps {
  onNavigate: (path: PagePath) => void;
}

export function JourneyBeyondSection({ onNavigate }: JourneyBeyondSectionProps) {
  return (
    <>
      <section id="journey" className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
                05. Experience &amp; trajectory
              </p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
                A path built
                <br />
                across disciplines.
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
              From Nsukka classrooms and university AI labs to Web3 education and Lagos’s next chapter.
            </p>
          </div>

          <div className="mt-10 divide-y divide-[rgba(225,242,230,0.13)] border-y border-[rgba(225,242,230,0.13)]">
            {JOURNEY_ITEMS.map((item) => (
              <div
                key={item.title}
                className="grid grid-cols-1 gap-3 py-6 md:grid-cols-[220px_1fr] md:gap-8"
              >
                <time className="font-mono text-xs font-semibold tabular-nums text-[#c9f36a]">
                  {item.period}
                </time>
                <div>
                  <h2 className="text-lg font-bold text-[#f3f5ef]">{item.title}</h2>
                  <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-[#a7b4ad]">
                    {item.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="beyond"
        className="border-t border-[rgba(225,242,230,0.13)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
                06. Beyond the screen
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-4xl text-balance">
                Good work is
                <br />
                about people, too.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
              What keeps me sharp, grounded, and curious away from the IDE.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {BEYOND_ITEMS.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-6"
              >
                <p className="text-xs font-bold text-[#8ee0c1]">{item.label}</p>
                <h3 className="mt-3 text-lg font-bold text-[#f3f5ef]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#a7b4ad]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-6 flex flex-col justify-between gap-3 border-t border-[rgba(225,242,230,0.12)] pt-5 text-sm text-[#a7b4ad] md:flex-row">
            <p>
              <strong className="text-[#f3f5ef]">On rotation:</strong> Afrobeats (Fireboy DML)
            </p>
            <p>
              <strong className="text-[#f3f5ef]">Watchlist:</strong>{' '}
              <em>The Blacklist</em> · <em>Breaking Bad</em> · <em>The Day of the Jackal</em> ·{' '}
              <em>Berlin</em> · <em>Mission: Impossible</em>
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(225,242,230,0.12)] pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/work')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#111a19] px-5 py-2.5 text-sm font-semibold text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer"
              >
                Explore selected work
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/credentials')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#111a19] px-5 py-2.5 text-sm font-semibold text-[#8ee0c1] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer"
              >
                View attached certificates
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/collaborate')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              Collaborate or book a session
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
