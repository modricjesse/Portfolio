import type { GithubRepoDto } from './portfolioLogic';

export interface LanguageStat {
  language: string;
  repos: number;
  percentage: number;
  color: string;
}

export interface MonthlyContributionPoint {
  monthKey: string;
  monthLabel: string;
  pushes: number;
  created: number;
  total: number;
}

export interface RepoHighlightStat {
  name: string;
  language: string;
  stars: number;
  forks: number;
  activityScore: number;
  htmlUrl: string;
}

export interface GithubStatsSummaryData {
  totalRepos: number;
  originalRepos: number;
  forkedRepos: number;
  totalStars: number;
  totalForks: number;
  topLanguage: string;
  activeLast90Days: number;
  languages: LanguageStat[];
  monthlyContributions: MonthlyContributionPoint[];
  topRepos: RepoHighlightStat[];
}

const LANGUAGE_PALETTE = [
  '#c9f36a',
  '#8ee0c1',
  '#ff9b70',
  '#a5b4fc',
  '#fcd34d',
  '#9fb0a7',
] as const;

function toMonthKey(iso: string | undefined): string | null {
  if (!iso || iso.length < 7) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });
}

export function computeGithubStatsSummary(
  repos: GithubRepoDto[],
  referenceNowMs = Date.now(),
): GithubStatsSummaryData {
  const totalRepos = repos.length;
  let originalRepos = 0;
  let forkedRepos = 0;
  let totalStars = 0;
  let totalForks = 0;
  let activeLast90Days = 0;

  const langCounts = new Map<string, number>();
  const monthlyMap = new Map<string, { pushes: number; created: number }>();
  const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;

  for (const repo of repos) {
    if (repo.fork) {
      forkedRepos += 1;
    } else {
      originalRepos += 1;
    }
    totalStars += repo.stargazersCount || 0;
    totalForks += repo.forksCount || 0;

    const lang = repo.language?.trim() || 'Docs / Config';
    langCounts.set(lang, (langCounts.get(lang) ?? 0) + 1);

    const pushKey = toMonthKey(repo.pushedAt);
    if (pushKey) {
      const curr = monthlyMap.get(pushKey) ?? { pushes: 0, created: 0 };
      curr.pushes += 1;
      monthlyMap.set(pushKey, curr);

      const pushMs = Date.parse(repo.pushedAt);
      if (!Number.isNaN(pushMs) && referenceNowMs - pushMs <= ninetyDaysMs) {
        activeLast90Days += 1;
      }
    }

    const createdKey = toMonthKey(repo.createdAt);
    if (createdKey) {
      const curr = monthlyMap.get(createdKey) ?? { pushes: 0, created: 0 };
      curr.created += 1;
      monthlyMap.set(createdKey, curr);
    }
  }

  const sortedLangs = Array.from(langCounts.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0]);
  });

  const languages: LanguageStat[] = sortedLangs.map(([language, count], index) => ({
    language,
    repos: count,
    percentage: totalRepos > 0 ? Math.round((count / totalRepos) * 100) : 0,
    color: LANGUAGE_PALETTE[index % LANGUAGE_PALETTE.length],
  }));

  const sortedMonths = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-8);

  const monthlyContributions: MonthlyContributionPoint[] = sortedMonths.map(
    ([monthKey, counts]) => ({
      monthKey,
      monthLabel: formatMonthLabel(monthKey),
      pushes: counts.pushes,
      created: counts.created,
      total: counts.pushes + counts.created,
    }),
  );

  const topRepos: RepoHighlightStat[] = [...repos]
    .sort((a, b) => {
      const scoreB = (b.stargazersCount || 0) * 3 + (b.forksCount || 0) * 2 + (b.fork ? 0 : 1);
      const scoreA = (a.stargazersCount || 0) * 3 + (a.forksCount || 0) * 2 + (a.fork ? 0 : 1);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return Date.parse(b.pushedAt || '0') - Date.parse(a.pushedAt || '0');
    })
    .slice(0, 6)
    .map((repo) => ({
      name: repo.name,
      language: repo.language?.trim() || 'Other',
      stars: repo.stargazersCount || 0,
      forks: repo.forksCount || 0,
      activityScore:
        (repo.stargazersCount || 0) * 2 + (repo.forksCount || 0) + (repo.fork ? 1 : 2),
      htmlUrl: repo.htmlUrl,
    }));

  const primaryCodedLanguage =
    languages.find((entry) => entry.language !== 'Docs / Config')?.language ??
    languages[0]?.language ??
    'TypeScript';

  return {
    totalRepos,
    originalRepos,
    forkedRepos,
    totalStars,
    totalForks,
    topLanguage: primaryCodedLanguage,
    activeLast90Days,
    languages,
    monthlyContributions,
    topRepos,
  };
}
