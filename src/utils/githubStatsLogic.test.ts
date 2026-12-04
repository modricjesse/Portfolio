import test from 'node:test';
import assert from 'node:assert/strict';
import { computeGithubStatsSummary } from './githubStatsLogic';
import type { GithubRepoDto } from './portfolioLogic';

const SAMPLE_REPOS: GithubRepoDto[] = [
  {
    id: 1,
    name: 'Hospital',
    fullName: 'Modricjesse/Hospital',
    description: 'Clinical workflow web app',
    htmlUrl: 'https://github.com/Modricjesse/Hospital',
    homepage: 'https://hospi-chain-eight.vercel.app',
    language: 'TypeScript',
    topics: ['react'],
    fork: false,
    archived: false,
    stargazersCount: 4,
    forksCount: 1,
    pushedAt: '2026-11-15T12:00:00Z',
    createdAt: '2026-09-01T10:00:00Z',
  },
  {
    id: 2,
    name: 'rag-workshop',
    fullName: 'Modricjesse/rag-workshop',
    description: 'AI RAG labs',
    htmlUrl: 'https://github.com/Modricjesse/rag-workshop',
    homepage: null,
    language: 'Python',
    topics: ['rag'],
    fork: false,
    archived: false,
    stargazersCount: 6,
    forksCount: 2,
    pushedAt: '2026-10-20T09:00:00Z',
    createdAt: '2026-10-02T09:00:00Z',
  },
  {
    id: 3,
    name: 'sol-kit-fork',
    fullName: 'Modricjesse/sol-kit-fork',
    description: null,
    htmlUrl: 'https://github.com/Modricjesse/sol-kit-fork',
    homepage: null,
    language: 'TypeScript',
    topics: [],
    fork: true,
    archived: false,
    stargazersCount: 0,
    forksCount: 0,
    pushedAt: '2026-06-10T09:00:00Z',
    createdAt: '2026-06-10T09:00:00Z',
  },
];

test('computeGithubStatsSummary aggregates counts, language shares, and monthly timeline', () => {
  const nowMs = Date.parse('2026-11-29T00:00:00Z');
  const summary = computeGithubStatsSummary(SAMPLE_REPOS, nowMs);

  assert.equal(summary.totalRepos, 3);
  assert.equal(summary.originalRepos, 2);
  assert.equal(summary.forkedRepos, 1);
  assert.equal(summary.totalStars, 10);
  assert.equal(summary.totalForks, 3);
  assert.equal(summary.topLanguage, 'TypeScript');
  assert.equal(summary.activeLast90Days, 2);

  assert.equal(summary.languages[0].language, 'TypeScript');
  assert.equal(summary.languages[0].repos, 2);
  assert.equal(summary.languages[0].percentage, 67);
  assert.equal(summary.languages[1].language, 'Python');
  assert.equal(summary.languages[1].repos, 1);

  assert.ok(summary.monthlyContributions.length >= 3);
  const novPoint = summary.monthlyContributions.find((m) => m.monthKey === '2026-11');
  assert.equal(novPoint?.pushes, 1);
  assert.equal(summary.topRepos[0].name, 'rag-workshop');

  const docsHeavy = computeGithubStatsSummary([
    ...SAMPLE_REPOS,
    { ...SAMPLE_REPOS[2], id: 4, language: null },
    { ...SAMPLE_REPOS[2], id: 5, language: null },
    { ...SAMPLE_REPOS[2], id: 6, language: null },
  ], nowMs);
  assert.equal(docsHeavy.topLanguage, 'TypeScript');
  assert.ok(docsHeavy.languages.some((l) => l.language === 'Docs / Config'));
});
