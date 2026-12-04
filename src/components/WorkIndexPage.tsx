import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Github, RefreshCw } from 'lucide-react';
import {
  filterAndSortProjects,
  type PortfolioProject,
  type ProjectCategoryFilter,
  type SortOrder,
} from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';

interface WorkIndexPageProps {
  projects: PortfolioProject[];
  githubLoading: boolean;
  githubError: string | null;
  onRetryGithub: () => void;
  onNavigate: (path: PagePath) => void;
}

const FILTER_OPTIONS: { id: ProjectCategoryFilter; label: string }[] = [
  { id: 'all', label: 'All Builds' },
  { id: 'live', label: 'Live Apps' },
  { id: 'web3', label: 'Blockchain & Web3' },
  { id: 'systems', label: 'Systems & Backend' },
];

export function WorkIndexPage({
  projects,
  githubLoading,
  githubError,
  onRetryGithub,
  onNavigate,
}: WorkIndexPageProps) {
  const [filter, setFilter] = useState<ProjectCategoryFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');

  const visibleProjects = useMemo(
    () => filterAndSortProjects(projects, filter, sortOrder),
    [projects, filter, sortOrder],
  );

  const liveCount = useMemo(
    () => projects.filter((p) => Boolean(p.liveUrl) || p.isLiveDeployed).length,
    [projects],
  );

  return (
    <div className="bg-[#09090b] py-16 sm:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-12">
        {/* Header */}
        <header className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5fd]">
              Selected Work &amp; Live Repositories
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-[#f4f4f0] sm:text-5xl text-balance">
              Every project is live, inspectable, and built in public.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#a1a1aa]">
              Select any build to open its dedicated project page with architecture notes,
              deployment links, and verified GitHub source code.
            </p>
          </div>

          <div className="flex items-center gap-6 font-mono text-xs text-[#71717a] tabular-nums">
            <div>
              <span className="block text-xl font-semibold text-[#f4f4f0]">
                {projects.length}
              </span>
              <span>Verified Repos</span>
            </div>
            <div className="h-8 w-px bg-white/[0.08]" aria-hidden="true" />
            <div>
              <span className="block text-xl font-semibold text-[#93c5fd]">{liveCount}</span>
              <span>Live Deployments</span>
            </div>
          </div>
        </header>

        {/* Controls Bar */}
        <div className="flex flex-col justify-between gap-4 border-y border-white/[0.08] py-4 md:flex-row md:items-center">
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#f4f4f0] text-[#09090b] font-semibold'
                      : 'text-[#a1a1aa] hover:bg-white/[0.04] hover:text-[#f4f4f0]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-[#71717a]">
              <span>Sort</span>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                aria-label="Sort projects"
                className="min-h-[38px] rounded-md border border-white/[0.12] bg-[#111114] px-3 py-1.5 text-xs font-medium text-[#f4f4f0] focus:border-white/30 focus:outline-none"
              >
                <option value="featured">Featured order</option>
                <option value="newest">Recently updated</option>
                <option value="az">Alphabetical (A–Z)</option>
              </select>
            </label>

            {githubLoading && (
              <span className="font-mono text-xs text-[#71717a]">
                Syncing GitHub…
              </span>
            )}
          </div>
        </div>

        {/* GitHub sync notice if unavailable */}
        {githubError && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.1] bg-[#111114] px-4 py-3 text-xs text-[#a1a1aa]"
          >
            <span>
              Showing verified live builds. Live GitHub API refresh encountered an issue ({githubError}).
            </span>
            <button
              type="button"
              onClick={onRetryGithub}
              className="inline-flex items-center gap-1.5 font-medium text-[#f4f4f0] underline underline-offset-4 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry sync
            </button>
          </div>
        )}

        {/* Project Grid */}
        {visibleProjects.length === 0 ? (
          <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-10 text-center">
            <p className="text-sm text-[#a1a1aa]">
              No projects match this filter yet.
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-md bg-[#f4f4f0] px-4 py-2 text-xs font-semibold text-[#09090b] cursor-pointer"
            >
              Show all builds
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {visibleProjects.map((project) => {
              const projectPath: PagePath = `/work/${project.slug}`;
              return (
                <article
                  key={project.id}
                  className="group flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#111114] p-7 transition-colors duration-150 hover:border-white/[0.22]"
                >
                  <div>
                    {/* Inline metadata line (zero pills) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#71717a]">
                      <span>
                        {project.numberLabel} · {project.category}
                      </span>
                      <span
                        className={
                          project.liveUrl ? 'text-[#93c5fd]' : 'text-[#71717a]'
                        }
                      >
                        {project.liveUrl ? 'Live App' : project.statusLabel}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-[#f4f4f0]">
                      <a
                        href={projectPath}
                        onClick={(e) => {
                          if (
                            e.metaKey ||
                            e.ctrlKey ||
                            e.shiftKey ||
                            e.altKey ||
                            e.button !== 0
                          ) {
                            return;
                          }
                          e.preventDefault();
                          onNavigate(projectPath);
                        }}
                        className="transition-colors hover:text-[#93c5fd]"
                      >
                        {project.title}
                      </a>
                    </h2>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#a1a1aa]">
                      {project.summary}
                    </p>

                    {/* Unboxed inline tech metadata */}
                    <p className="mt-5 font-mono text-xs text-[#71717a]">
                      {project.tags.slice(0, 4).join(' · ')}
                      {project.yearLabel ? ` · ${project.yearLabel}` : ''}
                    </p>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                    <button
                      type="button"
                      onClick={() => onNavigate(projectPath)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[#f4f4f0] transition-colors hover:text-[#93c5fd] cursor-pointer"
                    >
                      Open Project Page
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <div className="flex items-center gap-4 text-xs">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1 font-medium text-[#93c5fd] transition-colors hover:text-[#f4f4f0]"
                        >
                          Launch App
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1 font-medium text-[#a1a1aa] transition-colors hover:text-[#f4f4f0]"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          GitHub
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* GitHub profile link */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-sm">
          <p className="text-[#a1a1aa]">
            Looking for commit history, forks, or experimental scripts?
          </p>
          <a
            href="https://github.com/Modricjesse"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-2 font-medium text-[#f4f4f0] transition-colors hover:text-[#93c5fd]"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            github.com/Modricjesse
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
