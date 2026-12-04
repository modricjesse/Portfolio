import { useCallback, useEffect, useMemo, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { WorkIndexPage } from './components/WorkIndexPage';
import { ProjectDetailPage } from './components/ProjectDetailPage';
import { SkillsPage } from './components/SkillsPage';
import { ExperiencePage } from './components/ExperiencePage';
import { AiLabPage } from './components/AiLabPage';
import { Web3HubPage } from './components/Web3HubPage';
import { CollaborateHub } from './components/CollaborateHub';
import { PageHeaderBanner } from './components/PageHeaderBanner';
import { CURATED_LIVE_PROJECTS, PROFILE } from './data/portfolio';
import {
  buildUnifiedProjects,
  findProjectBySlug,
  type GithubRepoDto,
  type PortfolioProject,
} from './utils/portfolioLogic';
import {
  getPageConfig,
  getProjectSlugFromPath,
  normalizeRoutePath,
  PORTFOLIO_PAGES,
  type PagePath,
} from './utils/routerLogic';

function PortfolioShell() {
  const [currentPath, setCurrentPath] = useState<PagePath>(() =>
    normalizeRoutePath(window.location.pathname),
  );
  const [customProjects, setCustomProjects] = useState<PortfolioProject[]>([]);
  const [githubRepos, setGithubRepos] = useState<GithubRepoDto[]>([]);
  const [githubLoading, setGithubLoading] = useState<boolean>(true);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const navigate = useCallback((nextPath: PagePath) => {
    const normalized = normalizeRoutePath(nextPath);
    if (window.location.pathname !== normalized) {
      window.history.pushState(null, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeRoutePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadGithubRepos = useCallback(async (signal?: AbortSignal) => {
    setGithubLoading(true);
    setGithubError(null);
    try {
      const response = await fetch('/api/github-repos', { signal });
      if (!response.ok) {
        throw new Error('Could not load repositories from GitHub.');
      }
      const data = (await response.json()) as { repos?: GithubRepoDto[] };
      setGithubRepos(Array.isArray(data.repos) ? data.repos : []);
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      setGithubError(
        error instanceof Error ? error.message : 'Could not load repositories from GitHub.',
      );
    } finally {
      if (!signal?.aborted) {
        setGithubLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadGithubRepos(controller.signal);
    return () => controller.abort();
  }, [loadGithubRepos]);

  const allProjects = useMemo(
    () => buildUnifiedProjects(CURATED_LIVE_PROJECTS, githubRepos, customProjects),
    [githubRepos, customProjects],
  );

  const activeProjectSlug = getProjectSlugFromPath(currentPath);
  const activeProject = useMemo(
    () => (activeProjectSlug ? findProjectBySlug(allProjects, activeProjectSlug) : undefined),
    [allProjects, activeProjectSlug],
  );

  useEffect(() => {
    if (activeProject) {
      document.title = `${activeProject.title} — ${PROFILE.fullName}`;
      return;
    }
    const pageMeta = getPageConfig(currentPath);
    document.title = pageMeta.pageTitle;
  }, [activeProject, currentPath]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 2400);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      showToast(`Copied ${PROFILE.email}`);
    } catch {
      showToast(PROFILE.email);
    }
  }, [showToast]);

  return (
    <div className="flex min-h-screen flex-col bg-[#09090b] text-[#f4f4f0]">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">
        {currentPath !== '/' && (
          <PageHeaderBanner
            currentPath={currentPath}
            onNavigate={navigate}
            activeProjectTitle={activeProject?.title}
          />
        )}

        {currentPath === '/' && (
          <HeroSection
            featuredProjects={allProjects.slice(0, 4)}
            totalProjectCount={allProjects.length}
            onCopyEmail={handleCopyEmail}
            onNavigate={navigate}
          />
        )}

        {currentPath === '/work' && (
          <WorkIndexPage
            projects={allProjects}
            githubLoading={githubLoading}
            githubError={githubError}
            onRetryGithub={() => void loadGithubRepos()}
            onNavigate={navigate}
          />
        )}

        {activeProjectSlug && (
          <ProjectDetailPage
            project={activeProject}
            allProjects={allProjects}
            onNavigate={navigate}
          />
        )}

        {currentPath === '/skills' && <SkillsPage onNavigate={navigate} />}

        {currentPath === '/experience' && <ExperiencePage onNavigate={navigate} />}

        {currentPath === '/ai-lab' && <AiLabPage onNavigate={navigate} />}

        {currentPath === '/web3' && <Web3HubPage onNavigate={navigate} />}

        {currentPath === '/contact' && (
          <CollaborateHub
            onCopyEmail={handleCopyEmail}
            onCustomProjectsChange={setCustomProjects}
            onNavigate={navigate}
            githubRepos={githubRepos}
            githubLoading={githubLoading}
            githubError={githubError}
            onRetryGithub={() => void loadGithubRepos()}
          />
        )}
      </main>

      <footer className="border-t border-white/[0.08] bg-[#09090b] py-10">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-6 px-5 text-xs text-[#71717a] sm:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/[0.06] pb-6">
            {PORTFOLIO_PAGES.map((page) => {
              const active =
                page.path === '/work'
                  ? currentPath === '/work' || currentPath.startsWith('/work/')
                  : currentPath === page.path;
              return (
                <a
                  key={page.path}
                  href={page.path}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    navigate(page.path);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`font-medium transition-colors whitespace-nowrap ${
                    active ? 'text-[#f4f4f0]' : 'text-[#a1a1aa] hover:text-[#f4f4f0]'
                  }`}
                >
                  {page.navLabel}
                </a>
              );
            })}
          </div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row">
            <span>
              © {new Date().getFullYear()} {PROFILE.fullName} ({PROFILE.handle})
            </span>
            <span>Software Engineering · NVIDIA DLI Instructor · Busha Web3 Educator</span>
          </div>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 rounded-md bg-[#f4f4f0] px-4 py-2.5 text-xs font-semibold text-[#09090b] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
      <Analytics />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PortfolioShell />
    </AuthProvider>
  );
}
