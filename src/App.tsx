import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HybridLensBar } from './components/HybridLensBar';
import { AboutAndExpertise } from './components/AboutAndExpertise';
import { SelectedWorkSection } from './components/SelectedWorkSection';
import { ToolkitJourneyBeyond } from './components/ToolkitJourneyBeyond';
import { CollaborateHub } from './components/CollaborateHub';
import { PROFILE, SELECTED_PROJECTS } from './data/portfolio';
import {
  mapGithubReposToPortfolio,
  type GithubRepoDto,
  type LensMode,
  type PortfolioProject,
} from './utils/portfolioLogic';

function PortfolioShell() {
  const [activeLens, setActiveLens] = useState<LensMode>('all');
  const [customProjects, setCustomProjects] = useState<PortfolioProject[]>([]);
  const [githubRepos, setGithubRepos] = useState<GithubRepoDto[]>([]);
  const [githubLoading, setGithubLoading] = useState<boolean>(true);
  const [githubError, setGithubError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setToastMessage(`Copied ${PROFILE.email}`);
    } catch {
      setToastMessage(PROFILE.email);
    }
    window.setTimeout(() => {
      setToastMessage((curr) => (curr ? null : curr));
    }, 2400);
  }, []);

  return (
    <div className="min-h-screen bg-[#0b1010] text-[#f3f5ef]">
      <Navbar />
      <main>
        <HeroSection onCopyEmail={handleCopyEmail} />
        <HybridLensBar activeLens={activeLens} onChangeLens={setActiveLens} />
        <AboutAndExpertise activeLens={activeLens} />
        <SelectedWorkSection
          projects={allProjects}
          activeLens={activeLens}
          onResetLens={() => setActiveLens('all')}
          githubLoading={githubLoading}
          githubError={githubError}
          githubCount={githubProjects.length}
          onRetryGithub={() => void loadGithubRepos()}
        />
        <ToolkitJourneyBeyond activeLens={activeLens} />
        <CollaborateHub
          onCopyEmail={handleCopyEmail}
          onCustomProjectsChange={setCustomProjects}
        />
      </main>

      <footer className="border-t border-[rgba(225,242,230,0.13)] py-8">
        <div className="mx-auto flex max-w-[1160px] flex-col justify-between gap-3 px-5 text-xs text-[#9fb0a7] sm:flex-row sm:px-6">
          <span>
            © {new Date().getFullYear()} {PROFILE.fullName} ({PROFILE.shortName}).
          </span>
          <span>Enugu → Lagos · Software · AI Education · Web3 Strategy</span>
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
    </AuthProvider>
  );
}
