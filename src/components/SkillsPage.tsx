import { ArrowRight } from 'lucide-react';
import { CAPABILITY_TRACKS, SKILL_GROUPS } from '../data/portfolio';
import type { PagePath } from '../utils/routerLogic';

interface SkillsPageProps {
  onNavigate: (path: PagePath) => void;
}

export function SkillsPage({ onNavigate }: SkillsPageProps) {
  return (
    <div className="bg-[#09090b] py-16 sm:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-20">
        {/* Header */}
        <header className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5fd]">
            Skills &amp; Technical Capabilities
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-[#f4f4f0] sm:text-5xl text-balance">
            Engineering depth paired with clear technical instruction.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#a1a1aa]">
            Focused purely on practical shipping: production web applications, backend systems,
            NVIDIA DLI applied AI facilitation, and Web3 protocol literacy.
          </p>
        </header>

        {/* Core Capabilities */}
        <section aria-labelledby="capabilities-heading">
          <div className="border-b border-white/[0.08] pb-4">
            <h2
              id="capabilities-heading"
              className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]"
            >
              Core Disciplines
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {CAPABILITY_TRACKS.map((track) => (
              <article
                key={track.id}
                className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#111114] p-7 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono text-xs text-[#93c5fd]">{track.label}</span>
                    <span className="font-mono text-xs tabular-nums text-[#71717a]">
                      {track.number}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-[#f4f4f0]">
                    {track.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
                    {track.description}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-sm text-[#d4d4d8]">
                    {track.highlights.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span aria-hidden="true" className="text-[#71717a]">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(track.routePath)}
                    className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#f4f4f0] transition-colors hover:text-[#93c5fd] cursor-pointer"
                  >
                    {track.ctaLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Technical Stack Breakdown */}
        <section aria-labelledby="stack-matrix-heading">
          <div className="border-b border-white/[0.08] pb-4">
            <h2
              id="stack-matrix-heading"
              className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]"
            >
              Technology Matrix
            </h2>
          </div>

          <div className="mt-6 divide-y divide-white/[0.08] border-b border-white/[0.08]">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.category}
                className="grid grid-cols-1 gap-4 py-7 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <h3 className="font-display text-lg font-semibold text-[#f4f4f0]">
                    {group.category}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#71717a]">
                    {group.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:col-span-8">
                  {group.items.map((skill, index) => (
                    <span key={skill} className="inline-flex items-center gap-4 text-sm text-[#d4d4d8]">
                      <span>{skill}</span>
                      {index < group.items.length - 1 && (
                        <span aria-hidden="true" className="text-[#3f3f46]">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8">
          <p className="text-sm text-[#a1a1aa]">
            Want to see these skills in production code or live workshops?
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/[0.14] px-5 py-2.5 text-sm font-medium text-[#f4f4f0] transition-colors hover:border-white/30 cursor-pointer"
            >
              Inspect Live Builds
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#f4f4f0] px-5 py-2.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
            >
              Book a Workshop or Build
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
