export type QualificationCategory =
  | 'academic'
  | 'ai-tech'
  | 'professional'
  | 'identity';

export type CredentialFilter = 'all' | QualificationCategory;

export interface QualificationCredential {
  id: string;
  qualificationTitle: string;
  whereMentioned: string;
  category: QualificationCategory;
  categoryLabel: string;
  issuingBody: string;
  credentialType: string;
  sourceRepository: string;
  statusLabel: string;
  dateLabel: string;
  verificationRef: string;
  details: string;
  highlights: string[];
  hasDossierDocument: boolean;
  defaultImagePath?: string;
  sealCode: string;
  accentHex: '#c9f36a' | '#8ee0c1' | '#ff9b70';
}

export interface UploadedCertificateFile {
  fileName: string;
  mimeType: string;
  dataUrl: string;
  uploadedAt: string;
}

export function filterCredentials(
  items: readonly QualificationCredential[],
  category: CredentialFilter,
  query: string,
): QualificationCredential[] {
  const normalizedQuery = query.trim().toLowerCase();

  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const searchable = [
      item.qualificationTitle,
      item.whereMentioned,
      item.categoryLabel,
      item.issuingBody,
      item.credentialType,
      item.sourceRepository,
      item.verificationRef,
      item.details,
      ...item.highlights,
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}

export function computeCredentialSummary(
  items: readonly QualificationCredential[],
  customUploads: Record<string, UploadedCertificateFile>,
): {
  totalQualifications: number;
  dossierBackedCount: number;
  attachedDocumentsCount: number;
  customUploadCount: number;
} {
  let dossierBackedCount = 0;
  let attachedDocumentsCount = 0;
  let customUploadCount = 0;

  for (const item of items) {
    if (item.hasDossierDocument) {
      dossierBackedCount += 1;
    }
    const hasCustom = Boolean(customUploads[item.id]?.dataUrl);
    if (hasCustom) {
      customUploadCount += 1;
    }
    if (item.defaultImagePath || hasCustom) {
      attachedDocumentsCount += 1;
    }
  }

  return {
    totalQualifications: items.length,
    dossierBackedCount,
    attachedDocumentsCount,
    customUploadCount,
  };
}
