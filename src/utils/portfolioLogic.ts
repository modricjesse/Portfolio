import { toProjectSlug } from './routerLogic';

export type PillarKey = 'build' | 'ai' | 'web3';
export type ProjectCategoryFilter = 'all' | 'live' | 'web3' | 'systems';
export type SortOrder = 'featured' | 'newest' | 'az';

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
  slug: string;
  repoName?: string;
  numberLabel: string;
  category: string;
  title: string;
  tagline: string;
  summary: string;
  details: string;
  highlights: string[];
  pillars: PillarKey[];
  tags: string[];
  date?: string;
  yearLabel?: string;
  statusLabel: string;
  liveUrl?: string;
  repoUrl?: string;
  isLiveDeployed?: boolean;
  isCustomDb?: boolean;
  isGithub?: boolean;
  isFork?: boolean;
  stars?: number;
  forks?: number;
  primaryLanguage?: string;
  featuredRank?: number;
  source?: 'curated' | 'github' | 'custom';
  dbId?: number;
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
    /\b(web3|blockchain|solana|stellar|soroban|rwa|tokeniz|crypto|defi|dao|rust|prism|xelma|hospital)\b/.test(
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

function isRealLiveAppUrl(url: string | null, repoUrl: string): boolean {
  if (!url) return false;
  if (url.toLowerCase() === repoUrl.toLowerCase()) return false;
  try {
    const parsed = new URL(url);
    return parsed.hostname !== 'github.com';
  } catch {
    return false;
  }
}

export function buildUnifiedProjects(
  curatedProjects: PortfolioProject[],
  githubRepos: GithubRepoDto[],
  customProjects: PortfolioProject[] = [],
): PortfolioProject[] {
  const repoByNameLower = new Map<string, GithubRepoDto>();
  for (const repo of githubRepos) {
    repoByNameLower.set(repo.name.toLowerCase(), repo);
  }

  const matchedRepoIds = new Set<number>();

  // 1. Enrich curated builds with live telemetry from GitHub API
  const enrichedCurated = curatedProjects.map((project, index) => {
    const matchedRepo = project.repoName
      ? repoByNameLower.get(project.repoName.toLowerCase())
      : undefined;

    if (matchedRepo) {
      matchedRepoIds.add(matchedRepo.id);
      const safeRepoUrl = sanitizeHttpUrl(matchedRepo.htmlUrl) ?? project.repoUrl;
      const safeHomepage = sanitizeHttpUrl(matchedRepo.homepage);
      const resolvedLiveUrl =
        project.liveUrl ??
        (safeHomepage && safeRepoUrl && isRealLiveAppUrl(safeHomepage, safeRepoUrl)
          ? safeHomepage
          : undefined);
      const formattedDate = matchedRepo.pushedAt
        ? matchedRepo.pushedAt.slice(0, 10)
        : project.date;

      return {
        ...project,
        numberLabel: String(index + 1).padStart(2, '0'),
        repoUrl: safeRepoUrl,
        liveUrl: resolvedLiveUrl,
        isLiveDeployed: Boolean(resolvedLiveUrl),
        date: formattedDate,
        yearLabel: formatMonthYear(matchedRepo.pushedAt) ?? project.yearLabel,
        stars: matchedRepo.stargazersCount,
        forks: matchedRepo.forksCount,
        primaryLanguage: matchedRepo.language ?? project.primaryLanguage,
        isGithub: true,
        isFork: matchedRepo.fork,
      };
    }

    return {
      ...project,
      numberLabel: String(index + 1).padStart(2, '0'),
    };
  });

  // 2. Append any additional live GitHub repos not already in curated showcase (skip raw boilerplate like portfolio mirrors)
  const ignoredAutoNames = new Set(['portfolio', 'project', 'modricjesse.github.io']);
  const extraGithubProjects: PortfolioProject[] = [];

  for (const repo of githubRepos) {
    if (matchedRepoIds.has(repo.id)) continue;
    if (ignoredAutoNames.has(repo.name.toLowerCase())) continue;

    const safeRepoUrl = sanitizeHttpUrl(repo.htmlUrl) ?? 'https://github.com/Modricjesse';
    const safeHomepage = sanitizeHttpUrl(repo.homepage);
    const liveUrl = isRealLiveAppUrl(safeHomepage, safeRepoUrl) ? safeHomepage! : undefined;
    const formattedDate = repo.pushedAt ? repo.pushedAt.slice(0, 10) : undefined;
    const pillars = classifyGithubRepoPillars(repo);

    const tagSet = new Set<string>();
    if (repo.language) tagSet.add(repo.language);
    for (const topic of repo.topics ?? []) {
      if (topic.trim()) tagSet.add(topic.trim());
      if (tagSet.size >= 4) break;
    }
    if (tagSet.size === 0) tagSet.add('GitHub');

    const summary =
      repo.description && repo.description.trim().length > 0
        ? repo.description.trim()
        : `Live public repository on GitHub (${repo.fullName})${
            repo.language ? ` built with ${repo.language}` : ''
          }.`;

    extraGithubProjects.push({
      id: `github-${repo.id}`,
      slug: toProjectSlug(repo.name) || `repo-${repo.id}`,
      repoName: repo.name,
      numberLabel: String(enrichedCurated.length + extraGithubProjects.length + 1).padStart(2, '0'),
      category: repo.language ? `${repo.language} Repository` : 'Open Source Repository',
      title: repo.name,
      tagline: liveUrl ? 'Live deployment & open-source code' : 'Public GitHub repository',
      summary,
      details: `${summary} Maintained under github.com/${repo.fullName} and synced directly from the live GitHub API.`,
      highlights: [
        `Live repository hosted at ${safeRepoUrl}`,
        `Primary stack: ${repo.language ?? 'Multi-language / Config'}`,
        ...(liveUrl ? [`Production deployment live at ${liveUrl}`] : []),
        ...(formattedDate ? [`Latest repository push: ${formattedDate}`] : []),
      ],
      pillars,
      tags: Array.from(tagSet),
      date: formattedDate,
      yearLabel: formatMonthYear(repo.pushedAt),
      statusLabel: liveUrl ? 'Live App' : 'GitHub Source',
      liveUrl,
      repoUrl: safeRepoUrl,
      isLiveDeployed: Boolean(liveUrl),
      isGithub: true,
      isFork: repo.fork,
      stars: repo.stargazersCount,
      forks: repo.forksCount,
      primaryLanguage: repo.language ?? undefined,
      source: 'github',
    });
  }

  // 3. Append any authenticated user custom projects
  const offset = enrichedCurated.length + extraGithubProjects.length;
  const numberedCustom = customProjects.map((proj, i) => ({
    ...proj,
    numberLabel: String(offset + i + 1).padStart(2, '0'),
  }));

  return [...enrichedCurated, ...extraGithubProjects, ...numberedCustom];
}

export function filterProjectsByCategory(
  projects: PortfolioProject[],
  filter: ProjectCategoryFilter,
): PortfolioProject[] {
  if (filter === 'all') return projects;
  if (filter === 'live') {
    return projects.filter((p) => Boolean(p.liveUrl) || p.isLiveDeployed);
  }
  if (filter === 'web3') {
    return projects.filter((p) => p.pillars.includes('web3'));
  }
  return projects.filter(
    (p) => p.pillars.includes('build') && !p.pillars.includes('web3'),
  );
}

function parseProjectTimestamp(dateStr: string | undefined, fallback: number): number {
  if (!dateStr) return fallback;
  const parsed = Date.parse(dateStr);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function sortProjects(
  projects: PortfolioProject[],
  sortOrder: SortOrder,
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

  if (sortOrder === 'az') {
    indexed.sort((a, b) => a.project.title.localeCompare(b.project.title));
    return indexed.map((entry) => entry.project);
  }

  // Featured: curated priority order first, then newest
  return indexed.map((entry) => entry.project);
}

export function filterAndSortProjects(
  projects: PortfolioProject[],
  filter: ProjectCategoryFilter,
  sortOrder: SortOrder,
): PortfolioProject[] {
  return sortProjects(filterProjectsByCategory(projects, filter), sortOrder);
}

export function findProjectBySlug(
  projects: PortfolioProject[],
  slug: string,
): PortfolioProject | undefined {
  const target = toProjectSlug(slug);
  return projects.find(
    (p) =>
      p.slug === target ||
      (p.repoName && toProjectSlug(p.repoName) === target) ||
      p.id.toLowerCase() === target,
  );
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
const VALID_INQUIRY_PILLARS = new Set(['build', 'ai', 'web3', 'general']);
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
    errors.pillar = 'Please choose a collaboration area.';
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
    errors.pillar = 'Select Engineering, AI, or Web3.';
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
    errors.pillar = 'Select Engineering, AI, or Web3.';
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
  if (!url.startsWith('https://') && !url.startsWith('http://')) {
    errors.linkUrl = 'Link URL must start with https:// or http://.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
