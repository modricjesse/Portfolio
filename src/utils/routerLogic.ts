export type PagePath =
  | '/'
  | '/about'
  | '/expertise'
  | '/work'
  | '/toolkit'
  | '/journey'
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
      'Featured builds, live @Modricjesse GitHub repositories, UNN thesis research, and Web3 campaigns.',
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
    path: '/collaborate',
    navLabel: 'Collaborate',
    pageTitle: 'Collaborate & Schedule — Jesse Modric',
    eyebrow: '06. Workspace & Calendar',
    summary:
      'Submit tracked inquiries, schedule via Google Calendar, leave endorsements, and manage showcase entries.',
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
