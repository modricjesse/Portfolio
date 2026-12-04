export type StaticPagePath =
  | '/'
  | '/work'
  | '/skills'
  | '/experience'
  | '/web3'
  | '/ai-lab'
  | '/contact';

export type PagePath = StaticPagePath | `/work/${string}`;

export interface PageConfig {
  path: StaticPagePath;
  navLabel: string;
  pageTitle: string;
  eyebrow: string;
  summary: string;
}

export const PORTFOLIO_PAGES: readonly PageConfig[] = [
  {
    path: '/',
    navLabel: 'Home',
    pageTitle: 'Modric Jesse — Software Engineer, AI Instructor & Web3 Educator',
    eyebrow: 'Overview',
    summary:
      'Software engineering, live open-source builds, NVIDIA DLI AI instruction, and Busha Web3 education.',
  },
  {
    path: '/work',
    navLabel: 'Work',
    pageTitle: 'Selected Work & Live Builds — Modric Jesse',
    eyebrow: '01. Live Builds & Repositories',
    summary:
      'Verified production web deployments and live GitHub repositories across TypeScript, Rust, React, and Web3.',
  },
  {
    path: '/skills',
    navLabel: 'Skills',
    pageTitle: 'Skills & Technical Stack — Modric Jesse',
    eyebrow: '02. Engineering Capabilities',
    summary:
      'Full-stack engineering, applied AI & RAG instruction, smart-contract ecosystems, and technical communication.',
  },
  {
    path: '/experience',
    navLabel: 'Experience',
    pageTitle: 'Experience & Credentials — Modric Jesse',
    eyebrow: '03. Roles & Certifications',
    summary:
      'NVIDIA DLI Certified Instructor, Busha Web3 Educator, software engineering, and technical instruction roles.',
  },
  {
    path: '/ai-lab',
    navLabel: 'AI Lab',
    pageTitle: 'Interactive AI Lab — Modric Jesse',
    eyebrow: '04. Applied Gemini & RAG Studio',
    summary:
      'Multi-turn Gemini chat, live Google Search grounding, audio transcription, video generation, and RAG retrieval traces.',
  },
  {
    path: '/web3',
    navLabel: 'Web3',
    pageTitle: 'Web3 & Ecosystem Strategy — Modric Jesse',
    eyebrow: '05. Protocol Education & Security',
    summary:
      'Busha Web3 education, CoW DAO & Stellar/Soroban protocol breakdowns, and practical crypto-security literacy.',
  },
  {
    path: '/contact',
    navLabel: 'Contact',
    pageTitle: 'Contact & Collaboration — Modric Jesse',
    eyebrow: '06. Inquiries, Calendar & GitHub',
    summary:
      'Direct email, tracked collaboration briefs, Google Calendar booking, peer endorsements, and live GitHub metrics.',
  },
] as const;

const VALID_STATIC_PATHS = new Set<string>(PORTFOLIO_PAGES.map((p) => p.path));

const LEGACY_REDIRECTS: Record<string, StaticPagePath> = {
  '/about': '/experience',
  '/expertise': '/skills',
  '/toolkit': '/skills',
  '/journey': '/experience',
  '/web3-hub': '/web3',
  '/collaborate': '/contact',
  '/playground': '/work',
};

export function toProjectSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeRoutePath(rawPath: string): PagePath {
  if (!rawPath) return '/';
  const withoutHashOrQuery = rawPath.split(/[?#]/)[0] || '/';
  const cleaned =
    withoutHashOrQuery.length > 1
      ? withoutHashOrQuery.replace(/\/+$/, '')
      : '/';
  const lower = cleaned.toLowerCase();

  if (VALID_STATIC_PATHS.has(lower)) {
    return lower as StaticPagePath;
  }

  if (lower in LEGACY_REDIRECTS) {
    return LEGACY_REDIRECTS[lower];
  }

  if (lower.startsWith('/work/')) {
    const rawSlug = cleaned.slice('/work/'.length);
    const slug = toProjectSlug(decodeURIComponent(rawSlug));
    if (slug) {
      return `/work/${slug}`;
    }
    return '/work';
  }

  return '/';
}

export function getProjectSlugFromPath(path: PagePath): string | null {
  if (!path.startsWith('/work/')) return null;
  const slug = path.slice('/work/'.length).trim();
  return slug || null;
}

export function getPageConfig(path: PagePath): PageConfig {
  if (path.startsWith('/work/')) {
    return PORTFOLIO_PAGES.find((p) => p.path === '/work') ?? PORTFOLIO_PAGES[0];
  }
  return PORTFOLIO_PAGES.find((p) => p.path === path) ?? PORTFOLIO_PAGES[0];
}
