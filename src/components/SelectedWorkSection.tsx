import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ChevronDown, Search, X } from 'lucide-react';
import {
  filterAndSortProjects,
  getLensSummary,
  type LensMode,
  type PortfolioProject,
  type ProjectSourceFilter,
  type SortOrder,
} from '../utils/portfolioLogic';
import { normalizeRoutePath, type PagePath } from '../utils/routerLogic';

interface SelectedWorkSectionProps {
  projects: PortfolioProject[];
  activeLens: LensMode;
  onResetLens: () => void;
  onNavigate: (path: PagePath) => void;
  githubLoading?: boolean;
  githubError?: string | null;
  githubCount?: number;
  onRetryGithub?: () => void;
}

export function SelectedWorkSection({
  projects,
  activeLens,
  onResetLens,
  onNavigate,
  githubLoading = false,
  githubError = null,
  githubCount = 0,
  onRetryGithub,
}: SelectedWorkSectionProps) {
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('relevance');
  const [sourceFilter, setSourceFilter] = useState<ProjectSourceFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const featuredCount = useMemo(
    () => projects.filter((project) => !project.isGithub && project.source !== 'github').length,
    [projects],
  );

  const sortedProjects = useMemo(() => {
    const base = filterAndSortProjects(projects, activeLens, sortOrder, sourceFilter);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (project) =>
        project.title.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.summary.toLowerCase().includes(q) ||
        project.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [projects, activeLens, sortOrder, sourceFilter, searchQuery]);
  const lensSummary = getLensSummary(activeLens);

  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  return (
    <section
      id="work"
      className="border-t border-[rgba(225,242,230,0.13)] py-20"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
              03. Selected projects
            </p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
              Real work.
              <br />
              Practical outcomes.
            </h1>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad] md:text-right">
              Software builds, live GitHub repositories from{' '}
              <a
                href="https://github.com/Modricjesse"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#f3f5ef] underline underline-offset-4 hover:text-[#c9f36a]"
              >
                @Modricjesse
              </a>
              , academic research, Busha Web3 campaigns, and university AI workshops.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 md:justify-end">
              <div
                data-testid="visible-projects-count"
                aria-live="polite"
                className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums text-[#c9f36a]"
              >
                <span>{lensSummary.tag}</span>
                <span aria-hidden="true" className="text-[#6b7b73]">
                  ·
                </span>
                <span className="font-semibold text-[#f3f5ef]">
                  {sortedProjects.length} of {projects.length} {projects.length === 1 ? 'project' : 'projects'} visible
                </span>
                {githubLoading && (
                  <>
                    <span aria-hidden="true" className="text-[#6b7b73]">
                      ·
                    </span>
                    <span className="text-[#9fb0a7]">Syncing GitHub…</span>
                  </>
                )}
                {(activeLens !== 'all' || sourceFilter !== 'all' || searchQuery.trim() !== '') && (
                  <>
                    <span aria-hidden="true" className="text-[#6b7b73]">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetLens();
                        setSourceFilter('all');
                        setSearchQuery('');
                      }}
                      className="font-sans text-xs font-semibold text-[#a7b4ad] underline underline-offset-4 hover:text-[#c9f36a] cursor-pointer"
                    >
                      Reset filter
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#9fb0a7]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Search projects"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, tag, or stack…"
                    className="min-h-[40px] w-52 rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#111a19] py-2 pr-3 pl-8 text-xs text-[#f3f5ef] placeholder:text-[#7f9087] focus:border-[#c9f36a] focus:outline-none"
                  />
                </div>

                <div
                  role="group"
                  aria-label="Project source filter"
                  className="inline-flex rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#111a19] p-1"
                >
                  {(
                    [
                      { id: 'all', label: `All (${projects.length})` },
                      { id: 'featured', label: `Featured (${featuredCount})` },
                      { id: 'github', label: `GitHub (${githubCount})` },
                    ] as const
                  ).map((tab) => {
                    const selected = sourceFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        data-testid={`source-filter-${tab.id}`}
                        aria-pressed={selected}
                        onClick={() => setSourceFilter(tab.id)}
                        className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-[#c9f36a] text-[#0b1010]'
                            : 'text-[#a7b4ad] hover:text-[#f3f5ef]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="project-sort-select"
                    className="text-xs font-medium text-[#9fb0a7]"
                  >
                    Sort by
                  </label>
                  <div className="relative">
                    <select
                      id="project-sort-select"
                      data-testid="project-sort-select"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                      className="min-h-[40px] appearance-none rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#111a19] py-2 pr-8 pl-3 text-xs font-semibold text-[#f3f5ef] transition-colors hover:border-[rgba(201,243,106,0.45)] focus:border-[#c9f36a] focus:outline-none cursor-pointer"
                    >
                      <option value="relevance">Relevance</option>
                      <option value="newest">Newest first</option>
                      <option value="oldest">Oldest first</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#9fb0a7]"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            </div>
            {githubError && (
              <div
                role="status"
                className="flex flex-wrap items-center gap-2 text-xs text-[#ff9b70]"
              >
                <span>{githubError}</span>
                {onRetryGithub && (
                  <button
                    type="button"
                    onClick={onRetryGithub}
                    className="font-semibold underline underline-offset-4 hover:text-[#c9f36a] cursor-pointer"
                  >
                    Retry sync
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {sortedProjects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-10 text-center">
            <p className="text-base font-semibold text-[#f3f5ef]">
              No projects match this filter yet.
            </p>
            <button
              type="button"
              onClick={() => {
                onResetLens();
                setSourceFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-[#c9f36a] px-4 py-2 text-xs font-bold text-[#0b1010] cursor-pointer"
            >
              Show all projects
            </button>
          </div>
        ) : (
          <div
            data-testid="projects-grid"
            className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {sortedProjects.map((project) => {
              const primaryPillar = project.pillars[0];
              const accentColor =
                primaryPillar === 'build'
                  ? 'text-[#c9f36a]'
                  : primaryPillar === 'ai'
                    ? 'text-[#8ee0c1]'
                    : 'text-[#ff9b70]';
              const hoverHighlightBorder =
                primaryPillar === 'build'
                  ? 'hover:border-[rgba(201,243,106,0.55)] focus-within:border-[rgba(201,243,106,0.55)]'
                  : primaryPillar === 'ai'
                    ? 'hover:border-[rgba(142,224,193,0.55)] focus-within:border-[rgba(142,224,193,0.55)]'
                    : 'hover:border-[rgba(255,155,112,0.55)] focus-within:border-[rgba(255,155,112,0.55)]';

              return (
                <article
                  key={project.id}
                  data-testid={`project-card-${project.id}`}
                  className={`group flex flex-col justify-between rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-7 transform-gpu transition-[transform,translate,scale,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.012] hover:bg-[#14201e] hover:shadow-[0_14px_34px_-16px_rgba(0,0,0,0.75)] motion-reduce:hover:transform-none ${hoverHighlightBorder}`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <p className={`text-xs font-bold tracking-wide ${accentColor}`}>
                        {project.numberLabel}. {project.category}
                        {project.isCustomDb ? ' · Cloud SQL' : ''}
                      </p>
                      {project.yearLabel && (
                        <span className="shrink-0 font-mono text-xs tabular-nums text-[#8a9a92] transition-colors duration-200 group-hover:text-[#b5c2bb]">
                          {project.yearLabel}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 text-2xl font-bold tracking-tight text-[#f3f5ef] transition-colors duration-200 group-hover:text-white">
                      {project.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#a7b4ad]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-6">
                    <p className="text-xs font-medium text-[#9fb0a7]">
                      {project.tags.join(' · ')}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(225,242,230,0.12)] pt-4 text-sm">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="min-h-[40px] font-semibold text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Case details
                      </button>

                      <div className="flex flex-wrap items-center gap-4">
                        {project.secondaryLinkHref && project.secondaryLinkLabel && (
                          <a
                            href={project.secondaryLinkHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1 font-semibold text-[#8ee0c1] hover:text-[#c9f36a]"
                          >
                            {project.secondaryLinkLabel}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {project.isExternal ? (
                          <a
                            href={project.linkHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1 font-bold text-[#f3f5ef] hover:text-[#c9f36a]"
                          >
                            {project.linkLabel}
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </a>
                        ) : project.linkHref === '#collaborate' || project.linkHref.startsWith('/') ? (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigate(
                                project.linkHref === '#collaborate'
                                  ? '/collaborate'
                                  : normalizeRoutePath(project.linkHref),
                              )
                            }
                            className="inline-flex min-h-[40px] items-center gap-1 font-bold text-[#f3f5ef] hover:text-[#c9f36a] cursor-pointer"
                          >
                            {project.linkLabel}
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        ) : (
                          <a
                            href={project.linkHref}
                            className="inline-flex min-h-[40px] items-center gap-1 font-bold text-[#f3f5ef] hover:text-[#c9f36a]"
                          >
                            {project.linkLabel}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedProject(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[rgba(225,242,230,0.18)] bg-[#111a19] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#c9f36a]">
                  {selectedProject.numberLabel}. {selectedProject.category}
                  {selectedProject.yearLabel ? ` · ${selectedProject.yearLabel}` : ''}
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-2 text-2xl font-extrabold tracking-tight text-[#f3f5ef]"
                >
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#d7e1db]">
              {selectedProject.details}
            </p>

            <div className="mt-6 border-t border-[rgba(225,242,230,0.12)] pt-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                Key Outcomes &amp; Deliverables
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-[#c8d4cd]">
                {selectedProject.deliverables.map((item, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono text-[#c9f36a]">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-[rgba(225,242,230,0.12)] pt-4 text-xs text-[#9fb0a7]">
              Stack &amp; Focus: {selectedProject.tags.join(' · ')}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="min-h-[40px] rounded-lg border border-[rgba(225,242,230,0.18)] px-4 py-2 text-xs font-semibold text-[#f3f5ef] hover:border-[#c9f36a] cursor-pointer"
              >
                Close
              </button>
              {selectedProject.secondaryLinkHref && selectedProject.secondaryLinkLabel && (
                <a
                  href={selectedProject.secondaryLinkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[rgba(201,243,106,0.45)] px-4 py-2 text-xs font-bold text-[#c9f36a] hover:bg-[#c9f36a]/10"
                >
                  {selectedProject.secondaryLinkLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {selectedProject.isExternal ? (
                <a
                  href={selectedProject.linkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#c9f36a] px-4 py-2 text-xs font-bold text-[#0b1010]"
                >
                  {selectedProject.linkLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : selectedProject.linkHref === '#collaborate' || selectedProject.linkHref.startsWith('/') ? (
                <button
                  type="button"
                  onClick={() => {
                    const target =
                      selectedProject.linkHref === '#collaborate'
                        ? '/collaborate'
                        : normalizeRoutePath(selectedProject.linkHref);
                    setSelectedProject(null);
                    onNavigate(target);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#c9f36a] px-4 py-2 text-xs font-bold text-[#0b1010] cursor-pointer"
                >
                  {selectedProject.linkLabel}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : (
                <a
                  href={selectedProject.linkHref}
                  onClick={() => setSelectedProject(null)}
                  className="inline-flex min-h-[40px] items-center rounded-lg bg-[#c9f36a] px-4 py-2 text-xs font-bold text-[#0b1010]"
                >
                  {selectedProject.linkLabel}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
