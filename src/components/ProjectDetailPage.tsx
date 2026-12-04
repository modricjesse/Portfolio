import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import type { PortfolioProject } from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';

interface ProjectDetailPageProps {
  project: PortfolioProject | undefined;
  allProjects: PortfolioProject[];
  onNavigate: (path: PagePath) => void;
}

export function ProjectDetailPage({
  project,
  allProjects,
  onNavigate,
}: ProjectDetailPageProps) {
  if (!project) {
    return (
      <div className="bg-[#09090b] py-24">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="max-w-lg rounded-lg border border-white/[0.08] bg-[#111114] p-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]">
              Not Found
            </p>
            <h1 className="mt-3 font-display text-2xl font-semibold text-[#f4f4f0]">
              This project route does not exist.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#a1a1aa]">
              The repository may have been renamed or moved. Browse all live verified builds
              from the Work index.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#f4f4f0] px-5 py-2.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Selected Work
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentIndex = allProjects.findIndex((p) => p.slug === project.slug);
  const previousProject = currentIndex > 0 ? allProjects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < allProjects.length - 1
      ? allProjects[currentIndex + 1]
      : null;

  return (
    <div className="bg-[#09090b] py-16 sm:py-24">
      <article className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-16">
        {/* Top Back Link */}
        <div>
          <button
            type="button"
            onClick={() => onNavigate('/work')}
            className="inline-flex min-h-[38px] items-center gap-2 text-xs font-medium text-[#a1a1aa] transition-colors hover:text-[#f4f4f0] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to all builds
          </button>
        </div>

        {/* Hero Header */}
        <header className="border-b border-white/[0.08] pb-12">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#93c5fd]">
            <span>{project.numberLabel}</span>
            <span aria-hidden="true" className="text-[#52525b]">
              ·
            </span>
            <span>{project.category}</span>
            <span aria-hidden="true" className="text-[#52525b]">
              ·
            </span>
            <span className="text-[#a1a1aa]">{project.statusLabel}</span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-tight text-[#f4f4f0] sm:text-5xl text-balance">
            {project.title}
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#a1a1aa]">
            {project.tagline}
          </p>

          {/* Primary Action Links */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#f4f4f0] px-6 py-3 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white"
              >
                Launch Live App
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-[46px] items-center gap-2 rounded-md px-6 py-3 text-sm font-semibold transition-colors ${
                  project.liveUrl
                    ? 'border border-white/[0.14] bg-transparent text-[#f4f4f0] hover:border-white/30 hover:bg-white/[0.03]'
                    : 'bg-[#f4f4f0] text-[#09090b] hover:bg-white'
                }`}
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                View on GitHub
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-white/[0.1] px-5 py-3 text-sm font-medium text-[#a1a1aa] transition-colors hover:border-white/25 hover:text-[#f4f4f0] cursor-pointer"
            >
              Discuss a similar build
            </button>
          </div>
        </header>

        {/* Metadata Strip */}
        <dl className="grid grid-cols-2 gap-6 border-b border-white/[0.08] pb-12 sm:grid-cols-4">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
              Primary Language
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-[#f4f4f0]">
              {project.primaryLanguage ?? project.tags[0] ?? 'TypeScript'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
              Updated
            </dt>
            <dd className="mt-1.5 font-mono text-sm tabular-nums text-[#f4f4f0]">
              {project.yearLabel ?? project.date ?? 'Active'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
              Availability
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-[#93c5fd]">
              {project.liveUrl ? 'Live Deployed + Source' : 'Public GitHub Source'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
              Repository
            </dt>
            <dd className="mt-1.5 font-mono text-sm text-[#d4d4d8] truncate">
              {project.repoName ?? project.slug}
            </dd>
          </div>
        </dl>

        {/* Architecture & Highlights */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <section aria-labelledby="overview-heading" className="lg:col-span-7 space-y-6">
            <div>
              <h2
                id="overview-heading"
                className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]"
              >
                Overview &amp; Architecture
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#d4d4d8]">
                {project.summary}
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#a1a1aa]">
                {project.details}
              </p>
            </div>

            {project.liveUrl && (
              <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-[#93c5fd]">
                  Live Deployment Endpoint
                </p>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 font-mono text-sm text-[#f4f4f0] underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#93c5fd] break-all"
                >
                  {project.liveUrl}
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            )}
          </section>

          <aside className="lg:col-span-5 space-y-8">
            <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-7">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]">
                Engineering Highlights
              </h2>
              <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#d4d4d8]">
                {project.highlights.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="text-[#93c5fd]">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-7">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#71717a]">
                Technologies Used
              </h2>
              <p className="mt-4 font-mono text-xs leading-relaxed text-[#d4d4d8]">
                {project.tags.join(' · ')}
              </p>
            </div>
          </aside>
        </div>

        {/* Previous / Next Project Navigation */}
        {(previousProject || nextProject) && (
          <nav
            aria-label="Adjacent projects"
            className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-10 sm:grid-cols-2"
          >
            {previousProject ? (
              <button
                type="button"
                onClick={() => onNavigate(`/work/${previousProject.slug}`)}
                className="group flex flex-col items-start rounded-lg border border-white/[0.08] bg-[#111114] p-6 text-left transition-colors hover:border-white/[0.22] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#71717a]">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous Build
                </span>
                <span className="mt-2 font-display text-lg font-semibold text-[#f4f4f0] group-hover:text-[#93c5fd]">
                  {previousProject.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextProject && (
              <button
                type="button"
                onClick={() => onNavigate(`/work/${nextProject.slug}`)}
                className="group flex flex-col items-end rounded-lg border border-white/[0.08] bg-[#111114] p-6 text-right transition-colors hover:border-white/[0.22] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#71717a]">
                  Next Build
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-2 font-display text-lg font-semibold text-[#f4f4f0] group-hover:text-[#93c5fd]">
                  {nextProject.title}
                </span>
              </button>
            )}
          </nav>
        )}
      </article>
    </div>
  );
}
