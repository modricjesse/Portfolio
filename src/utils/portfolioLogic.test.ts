import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProjectsByLens,
  getLensSummary,
  isPillarHighlighted,
  validateEndorsementInput,
  validateInquiryInput,
  validateProjectInput,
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
    statusLabel: 'Workshops',
    linkLabel: 'LinkedIn',
    linkHref: 'https://www.linkedin.com/in/modricjesse/',
    isExternal: true,
  },
];

test('filterProjectsByLens returns all projects for all mode and filters multi-pillar projects', () => {
  assert.equal(filterProjectsByLens(sampleProjects, 'all').length, 3);
  assert.deepEqual(
    filterProjectsByLens(sampleProjects, 'build').map((p) => p.id),
    ['rudani', 'hybrid-hub'],
  );
  assert.deepEqual(
    filterProjectsByLens(sampleProjects, 'ai').map((p) => p.id),
    ['nvidia-dli'],
  );
  assert.deepEqual(
    filterProjectsByLens(sampleProjects, 'web3').map((p) => p.id),
    ['hybrid-hub'],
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
