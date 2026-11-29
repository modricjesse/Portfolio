export type PagePath =
  | '/'
  | '/about'
  | '/expertise'
  | '/work'
  | '/toolkit'
  | '/journey'
  | '/ai-lab'
  | '/web3-hub'
  | '/credentials'
  | '/playground'
  | '/collaborate';

export interface PageConfig {
  path: PagePath;
  navLabel: string;
  pageTitle: string;
  eyebrow: string;
  summary: string;
}

export const PORTFOLIO_PAGES: readonly PageConfig[] = [
  {
    path: '/',
    navLabel: 'Home',
    pageTitle: 'Jesse Modric — Hybrid Portfolio',
    eyebrow: 'Overview',
    summary:
      'Hybrid overview uniting software engineering, NVIDIA DLI AI education, and Web3 strategy.',
  },
  {
    path: '/about',
    navLabel: 'About',
    pageTitle: 'About — Jesse Modric',
    eyebrow: '01. Biography & Credentials',
    summary:
      'B.Sc. Computer Science at UNN, Enugu to Lagos transition, certifications, and builder philosophy.',
  },
  {
    path: '/expertise',
    navLabel: 'Expertise',
    pageTitle: 'Expertise — Jesse Modric',
    eyebrow: '02. Core Capabilities',
    summary:
      'Software builds, applied AI workshops, Web3 ecosystem education, and conversion copywriting.',
  },
  {
    path: '/work',
    navLabel: 'Work',
    pageTitle: 'Selected Work — Jesse Modric',
    eyebrow: '03. Projects & Repositories',
    summary:
      '12 featured case studies, live @Modricjesse GitHub repositories, UNN thesis research, and Web3 campaigns.',
  },
  {
    path: '/toolkit',
    navLabel: 'Toolkit',
    pageTitle: 'Toolkit — Jesse Modric',
    eyebrow: '04. Stack & Workflows',
    summary:
      'Languages, frameworks, NVIDIA DLI / RAG tooling, cloud platforms, and Web3 protocol focus.',
  },
  {
    path: '/journey',
    navLabel: 'Journey',
    pageTitle: 'Journey & Beyond — Jesse Modric',
    eyebrow: '05. Trajectory & Life',
    summary:
      'Career timeline from Nsukka classrooms to Lagos 2026 alongside football stats, cooking, and outreach.',
  },
  {
    path: '/ai-lab',
    navLabel: 'AI Lab',
    pageTitle: 'AI & RAG Lab — Jesse Modric',
    eyebrow: '06. Interactive AI & DLI',
    summary:
      'Interactive RAG architecture simulator, prompt retrieval lab, and NVIDIA DLI workshop syllabus explorer.',
  },
  {
    path: '/web3-hub',
    navLabel: 'Web3 Hub',
    pageTitle: 'Web3 & Busha Hub — Jesse Modric',
    eyebrow: '07. Ecosystem Threads',
    summary:
      'Interactive Busha, CoW DAO, 0G Labs & Pharos explainers paired with a crypto-security self-check.',
  },
  {
    path: '/credentials',
    navLabel: 'Credentials',
    pageTitle: 'Credentials & Certificates — Jesse Modric',
    eyebrow: '08. Verified Dossier & Certificates',
    summary:
      'Official academic, professional, volunteer, and civil certificates mapped directly to every website qualification.',
  },
  {
    path: '/playground',
    navLabel: 'Playground',
    pageTitle: 'Interactive Playground — Jesse Modric',
    eyebrow: '09. Estimator & Trivia',
    summary:
      'Build a tailored project brief in seconds or test your instincts in the football & engineering trivia quiz.',
  },
  {
    path: '/collaborate',
    navLabel: 'Collaborate',
    pageTitle: 'Collaborate & Analytics — Jesse Modric',
    eyebrow: '10. Workspace, Stats & Calendar',
    summary:
      'Live GitHub contribution analytics, Google Calendar booking, tracked inquiries, and peer endorsements.',
  },
] as const;

const VALID_PATHS = new Set<string>(PORTFOLIO_PAGES.map((p) => p.path));

export function normalizeRoutePath(rawPath: string): PagePath {
  if (!rawPath) return '/';
  const withoutHashOrQuery = rawPath.split(/[?#]/)[0] || '/';
  const cleaned =
    withoutHashOrQuery.length > 1
      ? withoutHashOrQuery.replace(/\/+$/, '').toLowerCase()
      : '/';

  if (VALID_PATHS.has(cleaned)) {
    return cleaned as PagePath;
  }
  return '/';
}

export function getPageConfig(path: PagePath): PageConfig {
  return PORTFOLIO_PAGES.find((p) => p.path === path) ?? PORTFOLIO_PAGES[0];
}
