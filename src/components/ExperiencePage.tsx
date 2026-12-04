import { ArrowRight, Award } from 'lucide-react';
import { EXPERIENCE_ROLES, PROFILE } from '../data/portfolio';
import type { PagePath } from '../utils/routerLogic';

interface ExperiencePageProps {
  onNavigate: (path: PagePath) => void;
}

export function ExperiencePage({ onNavigate }: ExperiencePageProps) {
  return (
    <div className="bg-[#09090b] py-16 sm:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-20">
        {/* Header */}
        <header className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5fd]">
              Experience &amp; Credentials
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-[#f4f4f0] sm:text-5xl text-balance">
              Teaching AI, educating Web3 communities, and shipping dependable software.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#a1a1aa]">
              Across instruction, protocol education, and operational engineering, every role
              centers on clarity, execution quality, and measurable outcomes.
            </p>
          </div>

          <figure className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-white/[0.1] bg-[#111114]">
              <img
                src={PROFILE.portraitUrl}
                alt={PROFILE.portraitAlt}
                className="aspect-[16/11] w-full object-cover object-[50%_22%]"
              />
            </div>
            <figcaption className="mt-2.5 font-mono text-[11px] text-[#71717a]">
              {PROFILE.fullName} · Developer &amp; Web3 Community Facilitation
            </figcaption>
          </figure>
        </header>

        {/* Professional Roles Timeline */}
        <section aria-labelledby="roles-heading">
          <div className="border-b border-white/[0.08] pb-4">
            <h2
              id="roles-heading"
              className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]"
            >
              Roles &amp; Engagements
            </h2>
          </div>

          <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
            {EXPERIENCE_ROLES.map((item) => (
              <article
                key={`${item.role}-${item.organization}`}
                className="grid grid-cols-1 gap-4 py-9 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#93c5fd]">
                    {item.period}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#f4f4f0]">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm text-[#71717a]">{item.organization}</p>
                </div>

                <div className="md:col-span-8">
                  <p className="text-sm leading-relaxed text-[#d4d4d8] sm:text-base">
                    {item.summary}
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-[#a1a1aa]">
                    {item.impact.map((point) => (
                      <li key={point} className="flex gap-3">
                        <span aria-hidden="true" className="text-[#52525b]">
                          —
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Certifications & Credentials */}
        <section aria-labelledby="certifications-heading">
          <div className="flex flex-col justify-between gap-2 border-b border-white/[0.08] pb-4 sm:flex-row sm:items-end">
            <h2
              id="certifications-heading"
              className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]"
            >
              Verified Certifications &amp; Credentials
            </h2>
            <p className="text-xs text-[#71717a]">
              {PROFILE.certifications.length} active professional credentials
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROFILE.certifications.map((cert, index) => (
              <div
                key={cert}
                className="flex items-start justify-between gap-4 rounded-lg border border-white/[0.08] bg-[#111114] p-6"
              >
                <div>
                  <span className="font-mono text-[11px] tabular-nums text-[#71717a]">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2 font-display text-base font-semibold text-[#f4f4f0]">
                    {cert}
                  </h3>
                </div>
                <Award className="h-4 w-4 shrink-0 text-[#93c5fd]" aria-hidden="true" />
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Navigation CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8">
          <button
            type="button"
            onClick={() => onNavigate('/skills')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/[0.14] px-5 py-2.5 text-sm font-medium text-[#f4f4f0] transition-colors hover:border-white/30 cursor-pointer"
          >
            Explore Skills &amp; Stack
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#f4f4f0] px-5 py-2.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
          >
            Work With Modric Jesse
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
