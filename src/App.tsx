import { useCallback, useEffect, useMemo, useState } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HybridLensBar } from './components/HybridLensBar';
import { HomeDirectorySection } from './components/HomeDirectorySection';
import { AboutSection, ExpertiseSection } from './components/AboutAndExpertise';
import { SelectedWorkSection } from './components/SelectedWorkSection';
import {
  JourneyBeyondSection,
  ToolkitSection,
} from './components/ToolkitJourneyBeyond';
import { AiLabPage } from './components/AiLabPage';
import { Web3HubPage } from './components/Web3HubPage';
import { PlaygroundPage, type PrefillInquiryDraft } from './components/PlaygroundPage';
import { CollaborateHub } from './components/CollaborateHub';
import { PageHeaderBanner } from './components/PageHeaderBanner';
import { PROFILE, SELECTED_PROJECTS } from './data/portfolio';
import {
  mapGithubReposToPortfolio,
  type GithubRepoDto,
  type LensMode,
  type PillarKey,
  type PortfolioProject,
} from './utils/portfolioLogic';
import {
  getPageConfig,
  normalizeRoutePath,
  PORTFOLIO_PAGES,
  type PagePath,
} from './utils/routerLogic';

function PortfolioShell() {
  const [currentPath, setCurrentPath] = useState<PagePath>(() =>
    normalizeRoutePath(window.location.pathname),
  );
  const [activeLens, setActiveLens] = useState<LensMode>('all');
  const [customProjects, setCustomProjects] = useState<PortfolioProject[]>([]);
  const [githubRepos, setGithubRepos] = useState<GithubRepoDto[]>([]);
  const [githubLoading, setGithubLoading] = useState<boolean>(true);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [prefillInquiry, setPrefillInquiry] = useState<PrefillInquiryDraft | null>(
    null,
  );

  const navigate = useCallback((nextPath: PagePath) => {
    const normalized = normalizeRoutePath(nextPath);
    if (window.location.pathname !== normalized) {
      window.history.pushState(null, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const openPillarWork = useCallback(
    (pillar: PillarKey) => {
      setActiveLens(pillar);
      navigate('/work');
    },
    [navigate],
  );

  const handleSendBriefToCollaborate = useCallback(
    (draft: PrefillInquiryDraft) => {
      setPrefillInquiry(draft);
      navigate('/collaborate');
    },
    [navigate],
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeRoutePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.removeItem('jm_custom_certificate_uploads_v1');
    } catch {
      // Ignore storage errors cleanly
    }
  }, []);

  useEffect(() => {
    const pageMeta = getPageConfig(currentPath);
    document.title = pageMeta.pageTitle;
  }, [currentPath]);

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

  const githubProjects = useMemo(
    () => mapGithubReposToPortfolio(githubRepos, SELECTED_PROJECTS.length + 1),
    [githubRepos],
  );

  const allProjects = useMemo(
    () => [...SELECTED_PROJECTS, ...githubProjects, ...customProjects],
    [githubProjects, customProjects],
  );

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
    <div className="flex min-h-screen flex-col bg-[#0b1010] text-[#f3f5ef]">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">
        {currentPath !== '/' && (
          <PageHeaderBanner currentPath={currentPath} onNavigate={navigate} />
        )}

        {currentPath === '/' && (
          <>
            <HeroSection
              onCopyEmail={handleCopyEmail}
              onNavigate={navigate}
              onOpenPillarWork={openPillarWork}
            />
            <HybridLensBar
              activeLens={activeLens}
              onChangeLens={setActiveLens}
              currentPath={currentPath}
              onNavigate={navigate}
            />
            <HomeDirectorySection onNavigate={navigate} />
          </>
        )}

        {currentPath === '/about' && <AboutSection onNavigate={navigate} />}

        {currentPath === '/expertise' && (
          <>
            <HybridLensBar
              activeLens={activeLens}
              onChangeLens={setActiveLens}
              currentPath={currentPath}
              onNavigate={navigate}
            />
            <ExpertiseSection
              activeLens={activeLens}
              onOpenPillarWork={openPillarWork}
              onNavigate={navigate}
            />
          </>
        )}

        {currentPath === '/work' && (
          <>
            <HybridLensBar
              activeLens={activeLens}
              onChangeLens={setActiveLens}
              currentPath={currentPath}
              onNavigate={navigate}
            />
            <SelectedWorkSection
              projects={allProjects}
              activeLens={activeLens}
              onResetLens={() => setActiveLens('all')}
              onNavigate={navigate}
              githubLoading={githubLoading}
              githubError={githubError}
              githubCount={githubProjects.length}
              onRetryGithub={() => void loadGithubRepos()}
            />
          </>
        )}

        {currentPath === '/toolkit' && (
          <>
            <HybridLensBar
              activeLens={activeLens}
              onChangeLens={setActiveLens}
              currentPath={currentPath}
              onNavigate={navigate}
            />
            <ToolkitSection
              activeLens={activeLens}
              onOpenPillarWork={openPillarWork}
              onNavigate={navigate}
            />
          </>
        )}

        {currentPath === '/journey' && (
          <JourneyBeyondSection onNavigate={navigate} />
        )}

        {currentPath === '/ai-lab' && (
          <AiLabPage onNavigate={navigate} onOpenPillarWork={openPillarWork} />
        )}

        {currentPath === '/web3-hub' && (
          <Web3HubPage onNavigate={navigate} onOpenPillarWork={openPillarWork} />
        )}

        {currentPath === '/playground' && (
          <PlaygroundPage
            onNavigate={navigate}
            onSendBriefToCollaborate={handleSendBriefToCollaborate}
          />
        )}

        {currentPath === '/collaborate' && (
          <CollaborateHub
            onCopyEmail={handleCopyEmail}
            onCustomProjectsChange={setCustomProjects}
            onNavigate={navigate}
            githubRepos={githubRepos}
            githubLoading={githubLoading}
            githubError={githubError}
            onRetryGithub={() => void loadGithubRepos()}
            prefillInquiry={prefillInquiry}
          />
        )}
      </main>

      <footer className="border-t border-[rgba(225,242,230,0.13)] py-8">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-5 px-5 text-xs text-[#9fb0a7] sm:px-6">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[rgba(225,242,230,0.08)] pb-5">
            {PORTFOLIO_PAGES.map((page) => {
              const active = currentPath === page.path;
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
                  className={`font-semibold transition-colors hover:text-[#c9f36a] whitespace-nowrap ${
                    active ? 'text-[#c9f36a]' : 'text-[#b5c2bb]'
                  }`}
                >
                  {page.navLabel}
                </a>
              );
            })}
          </div>
          <div className="flex flex-col justify-between gap-3 sm:flex-row">
            <span>
              © {new Date().getFullYear()} {PROFILE.fullName} ({PROFILE.shortName}).
            </span>
            <span>Enugu → Lagos · Software · AI Education · Web3 Strategy</span>
          </div>
        </div>
      </footer>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 rounded-lg bg-[#f3f5ef] px-4 py-2.5 text-xs font-bold text-[#0b1010] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <PortfolioShell />
      <SpeedInsights />
    </AuthProvider>
  );
}
