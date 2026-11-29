import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyGithubRepoPillars,
  filterAndSortProjects,
  filterProjectsByLens,
  filterProjectsBySource,
  getLensSummary,
  isPillarHighlighted,
  mapGithubReposToPortfolio,
  sanitizeHttpUrl,
  sortProjects,
  validateEndorsementInput,
  validateInquiryInput,
  validateProjectInput,
  type GithubRepoDto,
  type PortfolioProject,
} from './portfolioLogic';

const sampleProjects: PortfolioProject[] = [
  {
    id: 'rudani',
    numberLabel: '01',
    category: 'Frontend & Web Application',
    title: 'Rudani',
    summary: 'Deployed web prototype.',
    details: 'Details',
    deliverables: ['Responsive UI'],
    pillars: ['build'],
    tags: ['React', 'TypeScript'],
    date: '2026-09-15',
    yearLabel: 'Sep 2026',
    statusLabel: 'Live deployment',
    linkLabel: 'Open Rudani.vercel.app',
    linkHref: 'https://rudani.vercel.app',
    isExternal: true,
  },
  {
    id: 'hybrid-hub',
    numberLabel: '02',
    category: 'Hybrid Identity & Web Hub',
    title: 'Portfolio Hub',
    summary: 'Single-destination platform.',
    details: 'Details',
    deliverables: ['Hybrid UX'],
    pillars: ['build', 'web3'],
    tags: ['Hybrid UX', 'Vercel'],
    date: '2026-11-20',
    yearLabel: 'Nov 2026',
    statusLabel: 'Live',
    linkLabel: 'Switch Lens',
    linkHref: '#lens',
  },
  {
    id: 'nvidia-dli',
    numberLabel: '03',
    category: 'AI Instruction & Advocacy',
    title: 'NVIDIA DLI Workshops',
    summary: 'Deep learning labs.',
    details: 'Details',
    deliverables: ['RAG Workshops'],
    pillars: ['ai'],
    tags: ['NVIDIA DLI', 'RAG'],
    date: '2025-11-12',
    yearLabel: 'Nov 2025',
    statusLabel: 'Workshops',
    linkLabel: 'LinkedIn',
    linkHref: 'https://www.linkedin.com/in/modricjesse/',
    isExternal: true,
  },
  {
    id: 'copy-mentorship',
    numberLabel: '04',
    category: 'Writing & Talent Mentorship',
    title: 'Conversion Copy',
    summary: 'Ghostwriting and mentoring.',
    details: 'Details',
    deliverables: ['Technical copy'],
    pillars: ['web3', 'ai'],
    tags: ['Copywriting'],
    date: '2025-05-18',
    yearLabel: 'May 2025',
    statusLabel: 'Available',
    linkLabel: 'Book',
    linkHref: '#collaborate',
  },
];

test('filterProjectsByLens returns all projects for all mode and filters multi-pillar projects', () => {
  assert.equal(filterProjectsByLens(sampleProjects, 'all').length, 4);
  assert.deepEqual(
    filterProjectsByLens(sampleProjects, 'build').map((p) => p.id),
    ['rudani', 'hybrid-hub'],
  );
  assert.deepEqual(
    filterProjectsByLens(sampleProjects, 'ai').map((p) => p.id),
    ['nvidia-dli', 'copy-mentorship'],
  );
  assert.deepEqual(
    filterProjectsByLens(sampleProjects, 'web3').map((p) => p.id),
    ['hybrid-hub', 'copy-mentorship'],
  );
});

test('sortProjects and filterAndSortProjects order by newest, oldest, and lens relevance', () => {
  assert.deepEqual(
    sortProjects(sampleProjects, 'relevance', 'all').map((p) => p.id),
    ['rudani', 'hybrid-hub', 'nvidia-dli', 'copy-mentorship'],
  );
  assert.deepEqual(
    sortProjects(sampleProjects, 'newest', 'all').map((p) => p.id),
    ['hybrid-hub', 'rudani', 'nvidia-dli', 'copy-mentorship'],
  );
  assert.deepEqual(
    sortProjects(sampleProjects, 'oldest', 'all').map((p) => p.id),
    ['copy-mentorship', 'nvidia-dli', 'rudani', 'hybrid-hub'],
  );
  // In web3 lens, copy-mentorship has web3 as primary pillar while hybrid-hub has web3 as secondary pillar
  assert.deepEqual(
    filterAndSortProjects(sampleProjects, 'web3', 'relevance').map((p) => p.id),
    ['copy-mentorship', 'hybrid-hub'],
  );
  assert.deepEqual(
    filterAndSortProjects(sampleProjects, 'web3', 'newest').map((p) => p.id),
    ['hybrid-hub', 'copy-mentorship'],
  );
});

test('mapGithubReposToPortfolio classifies pillars, sanitizes URLs, and integrates with source filtering', () => {
  assert.equal(sanitizeHttpUrl('https://github.com/modricjesse/Hospital'), 'https://github.com/modricjesse/Hospital');
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpUrl('data:text/html,<script>'), null);

  const repos: GithubRepoDto[] = [
    {
      id: 1,
      name: 'Hospital',
      fullName: 'modricjesse/Hospital',
      description: 'Blockchain',
      htmlUrl: 'https://github.com/modricjesse/Hospital',
      homepage: null,
      language: 'TypeScript',
      topics: [],
      fork: false,
      archived: false,
      stargazersCount: 0,
      forksCount: 0,
      pushedAt: '2026-10-11T20:22:07Z',
      createdAt: '2026-10-10T22:08:34Z',
    },
    {
      id: 2,
      name: 'prism',
      fullName: 'modricjesse/prism',
      description: null,
      htmlUrl: 'https://github.com/modricjesse/prism',
      homepage: 'https://prism-gules.vercel.app',
      language: null,
      topics: ['ai'],
      fork: true,
      archived: false,
      stargazersCount: 0,
      forksCount: 0,
      pushedAt: '2026-11-22T11:32:06Z',
      createdAt: '2026-11-22T11:22:02Z',
    },
  ];

  assert.deepEqual(classifyGithubRepoPillars(repos[0]), ['build', 'web3']);
  assert.deepEqual(classifyGithubRepoPillars(repos[1]), ['build', 'ai']);

  const mapped = mapGithubReposToPortfolio(repos, 7);
  assert.equal(mapped.length, 2);
  assert.equal(mapped[0].numberLabel, '07');
  assert.equal(mapped[0].date, '2026-10-11');
  assert.equal(mapped[0].yearLabel, 'Oct 2026');
  assert.equal(mapped[1].secondaryLinkHref, 'https://prism-gules.vercel.app/');
  assert.equal(mapped[1].isFork, true);

  const combined = [...sampleProjects, ...mapped];
  assert.equal(filterProjectsBySource(combined, 'all').length, 6);
  assert.equal(filterProjectsBySource(combined, 'featured').length, 4);
  assert.equal(filterProjectsBySource(combined, 'github').length, 2);
  assert.deepEqual(
    filterAndSortProjects(combined, 'all', 'newest', 'github').map((p) => p.title),
    ['prism', 'Hospital'],
  );
});

test('isPillarHighlighted and getLensSummary reflect active lens accurately', () => {
  assert.equal(isPillarHighlighted('ai', 'all'), true);
  assert.equal(isPillarHighlighted('ai', 'ai'), true);
  assert.equal(isPillarHighlighted('build', 'ai'), false);
  assert.equal(getLensSummary('web3').tag, 'Narrate · Web3 & Copy Lens');
});

test('validateInquiryInput rejects invalid fields and accepts valid submissions', () => {
  const invalid = validateInquiryInput({
    senderName: 'J',
    senderEmail: 'not-an-email',
    pillar: 'unknown',
    subject: 'Hi',
    message: 'Too short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.senderName);
  assert.ok(invalid.errors.senderEmail);
  assert.ok(invalid.errors.pillar);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateInquiryInput({
    senderName: 'Adaeze Okafor',
    senderEmail: 'ada@example.com',
    pillar: 'ai',
    subject: 'RAG Workshop for Engineering Cohort',
    message: 'We would love to invite you to lead a hands-on NVIDIA DLI session in Lagos.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateEndorsementInput and validateProjectInput enforce length and URL rules', () => {
  const badEndorsement = validateEndorsementInput({
    authorName: '',
    authorRole: 'A',
    pillar: 'invalid',
    quote: 'Short',
  });
  assert.equal(badEndorsement.valid, false);

  const goodEndorsement = validateEndorsementInput({
    authorName: 'Chinedu Eze',
    authorRole: 'RunTechSpace Lead',
    pillar: 'ai',
    quote: 'Jesse explains RAG pipelines with unmatched clarity and practical code.',
  });
  assert.equal(goodEndorsement.valid, true);

  const badProject = validateProjectInput({
    title: 'Ab',
    categoryLabel: 'X',
    pillar: 'other',
    summary: 'Too brief',
    tags: '',
    linkLabel: '',
    linkUrl: 'ftp://invalid.example',
  });
  assert.equal(badProject.valid, false);
  assert.ok(badProject.errors.linkUrl);
});
