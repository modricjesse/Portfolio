export type LensMode = 'all' | 'build' | 'ai' | 'web3';
export type PillarKey = 'build' | 'ai' | 'web3';
export type SortOrder = 'relevance' | 'newest' | 'oldest';
export type ProjectSourceFilter = 'all' | 'featured' | 'github';

export interface GithubRepoDto {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  fork: boolean;
  archived: boolean;
  stargazersCount: number;
  forksCount: number;
  pushedAt: string;
  createdAt: string;
}

export interface PortfolioProject {
  id: string;
  numberLabel: string;
  category: string;
  title: string;
  summary: string;
  details: string;
  deliverables: string[];
  pillars: PillarKey[];
  tags: string[];
  date?: string;
  yearLabel?: string;
  statusLabel: string;
  linkLabel: string;
  linkHref: string;
  secondaryLinkLabel?: string;
  secondaryLinkHref?: string;
  isExternal?: boolean;
  isCustomDb?: boolean;
  isGithub?: boolean;
  isFork?: boolean;
  source?: 'featured' | 'github' | 'custom';
  dbId?: number;
}

export interface LensSummary {
  tag: string;
  text: string;
}

export const LENS_SUMMARIES: Record<LensMode, LensSummary> = {
  all: {
    tag: 'Hybrid Mode',
    text: 'Viewing the full picture: frontend & Python builds, NVIDIA DLI instruction, and Web3 ecosystem strategy.',
  },
  build: {
    tag: 'Build · Dev Lens',
    text: 'Spotlighting React, TypeScript, Python & SQL projects—including Rudani.vercel.app and my UNN blockchain thesis.',
  },
  ai: {
    tag: 'Teach · AI Lens',
    text: 'Spotlighting NVIDIA DLI instruction, RunTechSpace RAG & multimodal workshops, and Python mentorship.',
  },
  web3: {
    tag: 'Narrate · Web3 & Copy Lens',
    text: 'Spotlighting Busha education, X threads, crypto-security campaigns, CoW DAO / 0G Labs / Pharos coverage, and copywriting.',
  },
};

export function getLensSummary(lens: LensMode): LensSummary {
  return LENS_SUMMARIES[lens];
}

export function sanitizeHttpUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function classifyGithubRepoPillars(repo: GithubRepoDto): PillarKey[] {
  const haystack = [
    repo.name,
    repo.description ?? '',
    repo.language ?? '',
    ...(repo.topics ?? []),
  ]
    .join(' ')
    .toLowerCase();

  const pillars: PillarKey[] = ['build'];

  if (
    /\b(web3|blockchain|solana|stellar|soroban|rwa|tokeniz|crypto|defi|dao|rust)\b/.test(
      haystack,
    )
  ) {
    pillars.push('web3');
  }

  if (
    /\b(ai|ml|rag|llm|agent|agents|neural|deep[- ]?learning|python|nvidia)\b/.test(
      haystack,
    )
  ) {
    pillars.push('ai');
  }

  return pillars;
}

function formatMonthYear(isoDate: string | undefined): string | undefined {
  if (!isoDate) return undefined;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function mapGithubReposToPortfolio(
  repos: GithubRepoDto[],
  startNumber = 7,
): PortfolioProject[] {
  return repos.map((repo, index) => {
    const safeRepoUrl = sanitizeHttpUrl(repo.htmlUrl) ?? 'https://github.com/Modricjesse';
    const safeHomepageUrl = sanitizeHttpUrl(repo.homepage);
    const formattedPushDate = repo.pushedAt ? repo.pushedAt.slice(0, 10) : undefined;
    const yearLabel = formatMonthYear(repo.pushedAt);
    const kindLabel = repo.fork ? 'GitHub Fork' : 'GitHub Repository';
    const category = repo.language ? `${kindLabel} · ${repo.language}` : kindLabel;

    const summary =
      repo.description && repo.description.trim().length > 0
        ? repo.description.trim()
        : `Public ${repo.fork ? 'forked ' : ''}repository${
            repo.language ? ` written in ${repo.language}` : ''
          } on GitHub (${repo.fullName})${
            safeHomepageUrl ? ' with a live deployment link' : ''
          }.`;

    const deliverables: string[] = [
      `Repository: ${repo.fullName}`,
      `Type: ${repo.fork ? 'Forked GitHub repository' : 'Original GitHub repository'}`,
      `Primary language: ${repo.language ?? 'Multi-language / Config'}`,
      ...(formattedPushDate ? [`Last pushed: ${formattedPushDate}`] : []),
      ...(safeHomepageUrl ? [`Live URL: ${safeHomepageUrl}`] : []),
    ];

    const tagSet = new Set<string>();
    if (repo.language) tagSet.add(repo.language);
    for (const topic of repo.topics ?? []) {
      if (topic.trim()) tagSet.add(topic.trim());
      if (tagSet.size >= 4) break;
    }
    tagSet.add(repo.fork ? 'Fork' : 'Source');
    tagSet.add('GitHub');

    const pillars = classifyGithubRepoPillars(repo);

    return {
      id: `github-${repo.id}`,
      numberLabel: String(startNumber + index).padStart(2, '0'),
      category,
      title: repo.name,
      summary,
      details: `${summary} Synced live from github.com/${repo.fullName}${
        repo.stargazersCount > 0 ? ` (${repo.stargazersCount} stars)` : ''
      }.`,
      deliverables,
      pillars,
      tags: Array.from(tagSet),
      date: formattedPushDate,
      yearLabel,
      statusLabel: repo.fork ? 'GitHub Fork' : 'GitHub Repo',
      linkLabel: 'View on GitHub',
      linkHref: safeRepoUrl,
      secondaryLinkLabel:
        safeHomepageUrl && safeHomepageUrl !== safeRepoUrl ? 'Live app' : undefined,
      secondaryLinkHref:
        safeHomepageUrl && safeHomepageUrl !== safeRepoUrl ? safeHomepageUrl : undefined,
      isExternal: true,
      isGithub: true,
      isFork: repo.fork,
      source: 'github',
    };
  });
}

export function filterProjectsBySource(
  projects: PortfolioProject[],
  sourceFilter: ProjectSourceFilter,
): PortfolioProject[] {
  if (sourceFilter === 'all') {
    return projects;
  }
  if (sourceFilter === 'github') {
    return projects.filter((project) => project.isGithub || project.source === 'github');
  }
  return projects.filter((project) => !project.isGithub && project.source !== 'github');
}

export function filterProjectsByLens(
  projects: PortfolioProject[],
  lens: LensMode,
): PortfolioProject[] {
  if (lens === 'all') {
    return projects;
  }
  return projects.filter((project) => project.pillars.includes(lens));
}

function parseProjectTimestamp(dateStr: string | undefined, fallback: number): number {
  if (!dateStr) return fallback;
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function sortProjects(
  projects: PortfolioProject[],
  sortOrder: SortOrder,
  activeLens: LensMode = 'all',
): PortfolioProject[] {
  const indexed = projects.map((project, index) => ({ project, index }));

  if (sortOrder === 'newest') {
    indexed.sort((a, b) => {
      const diff =
        parseProjectTimestamp(b.project.date, 0) -
        parseProjectTimestamp(a.project.date, 0);
      return diff !== 0 ? diff : a.index - b.index;
    });
    return indexed.map((entry) => entry.project);
  }

  if (sortOrder === 'oldest') {
    indexed.sort((a, b) => {
      const diff =
        parseProjectTimestamp(a.project.date, Number.MAX_SAFE_INTEGER) -
        parseProjectTimestamp(b.project.date, Number.MAX_SAFE_INTEGER);
      return diff !== 0 ? diff : a.index - b.index;
    });
    return indexed.map((entry) => entry.project);
  }

  // Relevance: in 'all' mode preserve curated priority order; in a specific lens rank primary pillar matches ahead of secondary matches
  if (activeLens !== 'all') {
    indexed.sort((a, b) => {
      const aRank = a.project.pillars.indexOf(activeLens);
      const bRank = b.project.pillars.indexOf(activeLens);
      const aScore = aRank === -1 ? Number.MAX_SAFE_INTEGER : aRank;
      const bScore = bRank === -1 ? Number.MAX_SAFE_INTEGER : bRank;
      return aScore !== bScore ? aScore - bScore : a.index - b.index;
    });
  }

  return indexed.map((entry) => entry.project);
}

export function filterAndSortProjects(
  projects: PortfolioProject[],
  activeLens: LensMode,
  sortOrder: SortOrder,
  sourceFilter: ProjectSourceFilter = 'all',
): PortfolioProject[] {
  const bySource = filterProjectsBySource(projects, sourceFilter);
  return sortProjects(filterProjectsByLens(bySource, activeLens), sortOrder, activeLens);
}

export function isPillarHighlighted(
  itemPillar: PillarKey,
  activeLens: LensMode,
): boolean {
  if (activeLens === 'all') {
    return true;
  }
  return itemPillar === activeLens;
}

export interface InquiryInput {
  senderName: string;
  senderEmail: string;
  pillar: string;
  subject: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_INQUIRY_PILLARS = new Set(['build', 'ai', 'web3', 'hybrid']);
const VALID_ENDORSEMENT_PILLARS = new Set(['build', 'ai', 'web3']);

export function validateInquiryInput(input: InquiryInput): ValidationResult {
  const errors: Record<string, string> = {};
  const senderName = input.senderName.trim();
  const senderEmail = input.senderEmail.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (senderName.length < 2 || senderName.length > 80) {
    errors.senderName = 'Please enter your name (2–80 characters).';
  }
  if (!EMAIL_REGEX.test(senderEmail) || senderEmail.length > 160) {
    errors.senderEmail = 'Please enter a valid email address.';
  }
  if (!VALID_INQUIRY_PILLARS.has(input.pillar)) {
    errors.pillar = 'Please choose a collaboration track.';
  }
  if (subject.length < 3 || subject.length > 120) {
    errors.subject = 'Please add a concise subject (3–120 characters).';
  }
  if (message.length < 15 || message.length > 1500) {
    errors.message = 'Please share a brief project or workshop note (15–1500 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface EndorsementInput {
  authorName: string;
  authorRole: string;
  pillar: string;
  quote: string;
}

export function validateEndorsementInput(input: EndorsementInput): ValidationResult {
  const errors: Record<string, string> = {};
  const authorName = input.authorName.trim();
  const authorRole = input.authorRole.trim();
  const quote = input.quote.trim();

  if (authorName.length < 2 || authorName.length > 80) {
    errors.authorName = 'Name must be between 2 and 80 characters.';
  }
  if (authorRole.length < 2 || authorRole.length > 100) {
    errors.authorRole = 'Role or organization must be 2–100 characters.';
  }
  if (!VALID_ENDORSEMENT_PILLARS.has(input.pillar)) {
    errors.pillar = 'Select Build, AI, or Web3.';
  }
  if (quote.length < 12 || quote.length > 420) {
    errors.quote = 'Endorsement note must be 12–420 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface CustomProjectInput {
  title: string;
  categoryLabel: string;
  pillar: string;
  summary: string;
  tags: string;
  linkLabel: string;
  linkUrl: string;
}

export function validateProjectInput(input: CustomProjectInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.title.trim().length < 3 || input.title.trim().length > 100) {
    errors.title = 'Title must be 3–100 characters.';
  }
  if (input.categoryLabel.trim().length < 3 || input.categoryLabel.trim().length > 60) {
    errors.categoryLabel = 'Category label must be 3–60 characters.';
  }
  if (!VALID_ENDORSEMENT_PILLARS.has(input.pillar)) {
    errors.pillar = 'Select Build, AI, or Web3.';
  }
  if (input.summary.trim().length < 15 || input.summary.trim().length > 500) {
    errors.summary = 'Summary must be 15–500 characters.';
  }
  if (input.tags.trim().length < 2 || input.tags.trim().length > 160) {
    errors.tags = 'Provide 1–5 comma-separated tags.';
  }
  if (input.linkLabel.trim().length < 2 || input.linkLabel.trim().length > 60) {
    errors.linkLabel = 'Link label must be 2–60 characters.';
  }
  const url = input.linkUrl.trim();
  if (!url.startsWith('https://') && !url.startsWith('http://') && !url.startsWith('#')) {
    errors.linkUrl = 'Link URL must start with https://, http://, or #.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
