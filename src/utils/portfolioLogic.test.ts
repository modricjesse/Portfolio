import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUnifiedProjects,
  classifyGithubRepoPillars,
  filterAndSortProjects,
  findProjectBySlug,
  sanitizeHttpUrl,
  validateEndorsementInput,
  validateInquiryInput,
  validateProjectInput,
  type GithubRepoDto,
  type PortfolioProject,
} from './portfolioLogic';

const sampleCurated: PortfolioProject[] = [
  {
    id: 'hospital',
    slug: 'hospital',
    repoName: 'Hospital',
    numberLabel: '01',
    category: 'Blockchain & HealthTech',
    title: 'HospiChain',
    tagline: 'Tamper-evident clinical records web application',
    summary: 'Deployed blockchain-backed hospital web application.',
    details: 'Full technical details.',
    highlights: ['Live deployment on Vercel'],
    pillars: ['build', 'web3'],
    tags: ['TypeScript', 'React', 'Blockchain'],
    date: '2026-12-04',
    yearLabel: 'Dec 2026',
    statusLabel: 'Live App',
    liveUrl: 'https://hospi-chain-eight.vercel.app',
    repoUrl: 'https://github.com/modricjesse/Hospital',
    isLiveDeployed: true,
    primaryLanguage: 'TypeScript',
    source: 'curated',
  },
  {
    id: 'verixa',
    slug: 'verixa',
    repoName: 'verixa',
    numberLabel: '02',
    category: 'Identity & Security Infrastructure',
    title: 'Verixa',
    tagline: 'Open-source auth, verification, and audit logging',
    summary: 'Authentication and governance infrastructure.',
    details: 'Full technical details.',
    highlights: ['Role-scoped authorization'],
    pillars: ['build'],
    tags: ['TypeScript', 'Security', 'Docker'],
    date: '2026-11-20',
    yearLabel: 'Nov 2026',
    statusLabel: 'Open Source',
    repoUrl: 'https://github.com/modricjesse/verixa',
    isLiveDeployed: false,
    primaryLanguage: 'TypeScript',
    source: 'curated',
  },
];

test('buildUnifiedProjects enriches curated repos with live GitHub metadata without duplicating them', () => {
  const repos: GithubRepoDto[] = [
    {
      id: 101,
      name: 'Hospital',
      fullName: 'modricjesse/Hospital',
      description: 'Blockchain',
      htmlUrl: 'https://github.com/modricjesse/Hospital',
      homepage: 'https://hospi-chain-eight.vercel.app',
      language: 'TypeScript',
      topics: [],
      fork: false,
      archived: false,
      stargazersCount: 4,
      forksCount: 1,
      pushedAt: '2026-12-04T10:00:00Z',
      createdAt: '2026-10-10T10:00:00Z',
    },
    {
      id: 102,
      name: 'new-rust-engine',
      fullName: 'modricjesse/new-rust-engine',
      description: 'Fast Solana transaction indexer in Rust.',
      htmlUrl: 'https://github.com/modricjesse/new-rust-engine',
      homepage: 'https://rust-indexer.vercel.app',
      language: 'Rust',
      topics: ['solana'],
      fork: false,
      archived: false,
      stargazersCount: 2,
      forksCount: 0,
      pushedAt: '2026-12-01T10:00:00Z',
      createdAt: '2026-11-15T10:00:00Z',
    },
  ];

  const unified = buildUnifiedProjects(sampleCurated, repos);
  assert.equal(unified.length, 3);
  assert.equal(unified[0].stars, 4);
  assert.equal(unified[0].liveUrl, 'https://hospi-chain-eight.vercel.app');
  assert.equal(unified[2].slug, 'new-rust-engine');
  assert.equal(unified[2].isLiveDeployed, true);

  const found = findProjectBySlug(unified, 'Hospital');
  assert.equal(found?.title, 'HospiChain');
});

test('filterAndSortProjects supports live, web3, systems filters and alphabetical or newest sorting', () => {
  assert.equal(filterAndSortProjects(sampleCurated, 'all', 'featured').length, 2);
  assert.deepEqual(
    filterAndSortProjects(sampleCurated, 'live', 'featured').map((p) => p.slug),
    ['hospital'],
  );
  assert.deepEqual(
    filterAndSortProjects(sampleCurated, 'web3', 'featured').map((p) => p.slug),
    ['hospital'],
  );
  assert.deepEqual(
    filterAndSortProjects(sampleCurated, 'systems', 'featured').map((p) => p.slug),
    ['verixa'],
  );
  assert.deepEqual(
    filterAndSortProjects(sampleCurated, 'all', 'az').map((p) => p.slug),
    ['hospital', 'verixa'],
  );
});

test('sanitizeHttpUrl blocks unsafe schemes and classifyGithubRepoPillars categorizes repos accurately', () => {
  assert.equal(
    sanitizeHttpUrl('https://github.com/modricjesse/prism'),
    'https://github.com/modricjesse/prism',
  );
  assert.equal(sanitizeHttpUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeHttpUrl('data:text/html,<script>'), null);

  assert.deepEqual(
    classifyGithubRepoPillars({
      id: 1,
      name: 'stellarforge',
      fullName: 'modricjesse/stellarforge',
      description: 'RWA tokenization on Stellar/Soroban',
      htmlUrl: 'https://github.com/modricjesse/stellarforge',
      homepage: null,
      language: 'Rust',
      topics: [],
      fork: true,
      archived: false,
      stargazersCount: 0,
      forksCount: 0,
      pushedAt: '2026-11-24T00:00:00Z',
      createdAt: '2026-11-24T00:00:00Z',
    }),
    ['build', 'web3'],
  );
});

test('validateInquiryInput, validateEndorsementInput, and validateProjectInput validate cleanly', () => {
  const validInquiry = validateInquiryInput({
    senderName: 'Adaeze Okafor',
    senderEmail: 'ada@example.com',
    pillar: 'ai',
    subject: 'NVIDIA DLI Workshop Inquiry',
    message: 'We would love to invite Modric Jesse to run a hands-on RAG workshop for our engineers.',
  });
  assert.equal(validInquiry.valid, true);

  const invalidInquiry = validateInquiryInput({
    senderName: 'A',
    senderEmail: 'invalid',
    pillar: 'hybrid',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(invalidInquiry.valid, false);
  assert.ok(invalidInquiry.errors.pillar);

  const validEndorsement = validateEndorsementInput({
    authorName: 'Chinedu Eze',
    authorRole: 'Engineering Lead',
    pillar: 'ai',
    quote: 'Modric Jesse breaks down RAG pipelines and distributed systems with remarkable clarity.',
  });
  assert.equal(validEndorsement.valid, true);

  const invalidProject = validateProjectInput({
    title: 'Ab',
    categoryLabel: 'X',
    pillar: 'other',
    summary: 'Too brief',
    tags: '',
    linkLabel: '',
    linkUrl: 'ftp://invalid.example',
  });
  assert.equal(invalidProject.valid, false);
  assert.ok(invalidProject.errors.linkUrl);
});
