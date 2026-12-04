import { ArrowRight, ArrowUpRight, Copy, Github } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import type { PortfolioProject } from '../utils/portfolioLogic';
import type { PagePath, StaticPagePath } from '../utils/routerLogic';

interface HeroSectionProps {
  featuredProjects: PortfolioProject[];
  totalProjectCount: number;
  onCopyEmail: () => void;
  onNavigate: (path: PagePath) => void;
}

const EXPLORE_PAGES: {
  path: StaticPagePath;
  number: string;
  title: string;
  description: string;
}[] = [
  {
    path: '/skills',
    number: '01',
    title: 'Skills & Technical Stack',
    description:
      'Full-stack TypeScript, React, Rust, Python, PostgreSQL, NVIDIA DLI applied AI, and Stellar/Soroban tooling.',
  },
  {
    path: '/experience',
    number: '02',
    title: 'Experience & Credentials',
    description:
      'Busha Web3 Educator, NVIDIA DLI Certified Instructor with RunTechSpace, operational compliance, and mentoring.',
  },
  {
    path: '/ai-lab',
    number: '03',
    title: 'Interactive AI Lab',
    description:
      'Live Gemini multi-turn chat, Google Search grounding, voice transcription, video studio, and RAG retrieval traces.',
  },
  {
    path: '/web3',
    number: '04',
    title: 'Web3 & Ecosystem Strategy',
    description:
      'Busha self-custody education, CoW DAO & 0G Labs protocol explainers, and an interactive crypto-security check.',
  },
];

export function HeroSection({
  featuredProjects,
  totalProjectCount,
  onCopyEmail,
  onNavigate,
}: HeroSectionProps) {
  return (
    <div className="bg-[#09090b]">
      {/* Opening Hero */}
      <section className="mx-auto max-w-[1160px] px-5 pt-16 pb-16 sm:px-6 sm:pt-24 sm:pb-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-wide text-[#93c5fd]">
              {PROFILE.eyebrow}
            </p>

            <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight text-[#f4f4f0] sm:text-5xl lg:text-[60px] lg:leading-[1.06] text-balance">
              {PROFILE.headlineTop}
              <span className="block text-[#a1a1aa]">{PROFILE.headlineAccent}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#a1a1aa] sm:text-lg">
              {PROFILE.lead}
            </p>

            {/* Two clear actions */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/work')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#f4f4f0] px-6 py-3 text-sm font-semibold text-[#09090b] transition-colors duration-150 hover:bg-white cursor-pointer"
              >
                View Live Builds
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-white/[0.14] bg-transparent px-6 py-3 text-sm font-medium text-[#f4f4f0] transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.03] cursor-pointer"
              >
                Work With Me
              </button>
            </div>
          </div>

          <figure className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-white/[0.1] bg-[#111114]">
              <img
                src={PROFILE.portraitUrl}
                alt={PROFILE.portraitAlt}
                className="aspect-[4/3] w-full object-cover object-[50%_20%] sm:aspect-[16/11] lg:aspect-[4/5]"
              />
            </div>
            <figcaption className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#71717a]">
              <span>{PROFILE.fullName}</span>
              <span>Applied AI &amp; Web3 Session</span>
            </figcaption>
          </figure>
        </div>

        {/* Clean editorial metadata & social links */}
        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/[0.08] pt-6 text-xs text-[#71717a]">
          {PROFILE.socials.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#a1a1aa] transition-colors hover:text-[#f4f4f0]"
            >
              {item.label}
              <ArrowUpRight className="h-3.5 w-3.5 text-[#71717a]" aria-hidden="true" />
            </a>
          ))}
          <button
            type="button"
            onClick={onCopyEmail}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[#a1a1aa] transition-colors hover:text-[#f4f4f0] cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5 text-[#71717a]" aria-hidden="true" />
            {PROFILE.email}
          </button>
        </div>
      </section>

      {/* Featured Live Builds */}
      <section
        aria-labelledby="featured-builds-heading"
        className="border-t border-white/[0.08] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]">
                Featured Live Builds
              </p>
              <h2
                id="featured-builds-heading"
                className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#f4f4f0] sm:text-3xl text-balance"
              >
                Shipped software &amp; verified repositories
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="inline-flex min-h-[40px] items-center gap-1.5 self-start text-sm font-medium text-[#93c5fd] transition-colors hover:text-[#f4f4f0] sm:self-auto cursor-pointer"
            >
              Browse all {totalProjectCount} builds
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {featuredProjects.map((project) => {
              const projectRoute: PagePath = `/work/${project.slug}`;
              return (
                <article
                  key={project.id}
                  className="group grid grid-cols-1 gap-4 py-7 transition-colors hover:bg-white/[0.015] md:grid-cols-12 md:items-center md:gap-6 md:px-3"
                >
                  <div className="md:col-span-5">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs tabular-nums text-[#71717a]">
                        {project.numberLabel}
                      </span>
                      <a
                        href={projectRoute}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                            return;
                          }
                          e.preventDefault();
                          onNavigate(projectRoute);
                        }}
                        className="font-display text-xl font-semibold text-[#f4f4f0] transition-colors group-hover:text-white"
                      >
                        {project.title}
                      </a>
                    </div>
                    <p className="mt-1.5 pl-7 text-xs text-[#71717a]">
                      {project.category}
                      {project.primaryLanguage ? ` · ${project.primaryLanguage}` : ''}
                      {project.yearLabel ? ` · ${project.yearLabel}` : ''}
                    </p>
                  </div>

                  <p className="pl-7 text-sm leading-relaxed text-[#a1a1aa] md:col-span-4 md:pl-0">
                    {project.tagline}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pl-7 md:col-span-3 md:justify-end md:pl-0">
                    <button
                      type="button"
                      onClick={() => onNavigate(projectRoute)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#f4f4f0] transition-colors hover:text-[#93c5fd] cursor-pointer"
                    >
                      Case Study
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1 text-xs font-medium text-[#93c5fd] transition-colors hover:text-[#f4f4f0]"
                      >
                        Live App
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}

                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${project.title} on GitHub`}
                        className="inline-flex min-h-[38px] items-center gap-1 text-xs font-medium text-[#a1a1aa] transition-colors hover:text-[#f4f4f0]"
                      >
                        <Github className="h-3.5 w-3.5" aria-hidden="true" />
                        GitHub
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore Dedicated Pages */}
      <section
        aria-labelledby="explore-portfolio-heading"
        className="border-t border-white/[0.08] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]">
              Navigate Portfolio
            </p>
            <h2
              id="explore-portfolio-heading"
              className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#f4f4f0] sm:text-3xl text-balance"
            >
              Dedicated pages for every discipline
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {EXPLORE_PAGES.map((item) => (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  onNavigate(item.path);
                }}
                className="group flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#111114] p-7 transition-colors duration-150 hover:border-white/[0.22] hover:bg-[#141418]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#71717a]">{item.number}</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#71717a] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#f4f4f0]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-[#f4f4f0]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#a1a1aa]">
                    {item.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
