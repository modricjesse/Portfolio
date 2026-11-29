import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCredentialSummary,
  filterCredentials,
  type QualificationCredential,
} from './credentialsLogic';

const SAMPLE_ITEMS: QualificationCredential[] = [
  {
    id: 'unn-bsc',
    qualificationTitle: 'B.Sc. Computer Science & Institutional Clearance',
    whereMentioned: 'Hero · About · Journey · UNN Thesis',
    category: 'academic',
    categoryLabel: 'Academic Degree',
    issuingBody: 'University of Nigeria, Nsukka',
    credentialType: 'Degree Project & Final Clearance',
    sourceRepository: 'Google Drive Academic Vault',
    statusLabel: 'Fully Cleared',
    dateLabel: '2024',
    verificationRef: 'UNN-CS-CLEARANCE',
    details: 'B.Sc. Computer Science degree project and final institutional clearance.',
    highlights: ['Departmental Clearance', 'Bursary', 'Library'],
    hasDossierDocument: true,
    defaultImagePath: '/cert-unn.jpg',
    sealCode: 'UNN · B.Sc.',
    accentHex: '#c9f36a',
  },
  {
    id: 'etf-2026',
    qualificationTitle: 'Enugu Tech Festival 2026',
    whereMentioned: 'Toolkit · Journey',
    category: 'professional',
    categoryLabel: 'Conference & Ecosystem',
    issuingBody: 'Enugu Tech Festival Organizing Committee',
    credentialType: 'Certificate of Participation',
    sourceRepository: 'Gmail Mailbox Inbox',
    statusLabel: 'Verified Active',
    dateLabel: 'Feb 2026',
    verificationRef: 'ETF-2026-PARTICIPATION',
    details: 'Technical tracks and developer networking sessions.',
    highlights: ['Technical Tracks', 'Developer Networking'],
    hasDossierDocument: true,
    defaultImagePath: '/cert-etf.jpg',
    sealCode: 'ETF · 2026',
    accentHex: '#8ee0c1',
  },
  {
    id: 'nvidia-dli',
    qualificationTitle: 'NVIDIA DLI Certified Instructor',
    whereMentioned: 'Hero · About · AI Lab',
    category: 'ai-tech',
    categoryLabel: 'AI Instruction',
    issuingBody: 'NVIDIA Deep Learning Institute',
    credentialType: 'Instructor Certification',
    sourceRepository: 'NVIDIA DLI Registry',
    statusLabel: 'Certified Instructor',
    dateLabel: '2025',
    verificationRef: 'NVIDIA-DLI-INSTRUCTOR',
    details: 'Hands-on workshops across RAG and multimodal AI.',
    highlights: ['RAG', 'Deep Learning'],
    hasDossierDocument: false,
    sealCode: 'NVIDIA · DLI',
    accentHex: '#8ee0c1',
  },
];

test('filterCredentials filters by category and search query accurately', () => {
  assert.equal(filterCredentials(SAMPLE_ITEMS, 'all', '').length, 3);
  assert.equal(filterCredentials(SAMPLE_ITEMS, 'academic', '').length, 1);
  assert.equal(filterCredentials(SAMPLE_ITEMS, 'all', 'Nsukka').length, 1);
  assert.equal(filterCredentials(SAMPLE_ITEMS, 'ai-tech', 'RAG').length, 1);
  assert.equal(filterCredentials(SAMPLE_ITEMS, 'identity', '').length, 0);
});

test('computeCredentialSummary tracks dossier certificates and custom user uploads', () => {
  const initialSummary = computeCredentialSummary(SAMPLE_ITEMS, {});
  assert.deepEqual(initialSummary, {
    totalQualifications: 3,
    dossierBackedCount: 2,
    attachedDocumentsCount: 2,
    customUploadCount: 0,
  });

  const withUploadSummary = computeCredentialSummary(SAMPLE_ITEMS, {
    'nvidia-dli': {
      fileName: 'nvidia-cert.png',
      mimeType: 'image/png',
      dataUrl: 'data:image/png;base64,AAA',
      uploadedAt: '2026-11-29T00:00:00.000Z',
    },
  });
  assert.deepEqual(withUploadSummary, {
    totalQualifications: 3,
    dossierBackedCount: 2,
    attachedDocumentsCount: 3,
    customUploadCount: 1,
  });
});
