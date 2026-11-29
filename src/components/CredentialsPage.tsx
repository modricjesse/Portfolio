import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  FolderSearch,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  DOSSIER_CONTEXT_JSON,
  DOSSIER_METADATA,
  QUALIFICATION_CREDENTIALS,
  RAW_DOSSIER_URL,
  RECOVERY_PROCEDURES,
  WORKSPACE_SEARCH_OPERATORS,
} from '../data/credentials';
import {
  computeCredentialSummary,
  filterCredentials,
  type CredentialFilter,
  type QualificationCredential,
  type UploadedCertificateFile,
} from '../utils/credentialsLogic';
import type { PagePath } from '../utils/routerLogic';

interface CredentialsPageProps {
  onNavigate: (path: PagePath) => void;
  onNotify?: (message: string) => void;
}

type DossierPanelTab = 'inventory' | 'queries' | 'recovery' | 'schema';

const STORAGE_KEY = 'jm_custom_certificate_uploads_v1';

const CATEGORY_TABS: { id: CredentialFilter; label: string }[] = [
  { id: 'all', label: 'All Qualifications' },
  { id: 'academic', label: 'Academic & Degree' },
  { id: 'ai-tech', label: 'AI & Tech Stack' },
  { id: 'professional', label: 'Events & Soft Skills' },
  { id: 'identity', label: 'Civil & Identity' },
];

export function CredentialsPage({ onNavigate, onNotify }: CredentialsPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<CredentialFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<DossierPanelTab>('inventory');
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [failedImageIds, setFailedImageIds] = useState<Record<string, boolean>>({});
  const [customUploads, setCustomUploads] = useState<
    Record<string, UploadedCertificateFile>
  >(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, UploadedCertificateFile>;
      }
      return {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customUploads));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [customUploads]);

  useEffect(() => {
    if (!inspectedId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setInspectedId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inspectedId]);

  const summary = useMemo(
    () => computeCredentialSummary(QUALIFICATION_CREDENTIALS, customUploads),
    [customUploads],
  );

  const visibleItems = useMemo(
    () => filterCredentials(QUALIFICATION_CREDENTIALS, categoryFilter, searchQuery),
    [categoryFilter, searchQuery],
  );

  const inspectedItem = useMemo(
    () =>
      inspectedId
        ? QUALIFICATION_CREDENTIALS.find((item) => item.id === inspectedId) ?? null
        : null,
    [inspectedId],
  );

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify?.(`Copied ${label}`);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2000);
    } catch {
      onNotify?.(value);
    }
  };

  const handleFileAttach = (
    qualificationId: string,
    file: File | undefined,
  ) => {
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      onNotify?.('Please choose a certificate image or PDF under 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setCustomUploads((prev) => ({
        ...prev,
        [qualificationId]: {
          fileName: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataUrl,
          uploadedAt: new Date().toISOString(),
        },
      }));
      setFailedImageIds((prev) => {
        const next = { ...prev };
        delete next[qualificationId];
        return next;
      });
      onNotify?.(`Attached ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const handleResetUpload = (qualificationId: string) => {
    setCustomUploads((prev) => {
      const next = { ...prev };
      delete next[qualificationId];
      return next;
    });
    onNotify?.('Restored original qualification record');
  };

  const renderVisualPreview = (
    item: QualificationCredential,
    aspectClass: string,
    isModal = false,
  ) => {
    const customUpload = customUploads[item.id];
    const imageSrc =
      customUpload && customUpload.mimeType.startsWith('image/')
        ? customUpload.dataUrl
        : customUpload
          ? undefined
          : item.defaultImagePath;
    const isPdfUpload =
      Boolean(customUpload) && customUpload?.mimeType === 'application/pdf';
    const imageErrored = Boolean(failedImageIds[item.id]);

    if (isPdfUpload && customUpload) {
      return (
        <div
          className={`flex ${aspectClass} flex-col items-center justify-center rounded-xl border border-[rgba(225,242,230,0.16)] bg-[#0b1010] p-6 text-center`}
        >
          <FileText className="h-10 w-10 text-[#c9f36a]" aria-hidden="true" />
          <p className="mt-3 text-sm font-bold text-[#f3f5ef] truncate max-w-full">
            {customUpload.fileName}
          </p>
          <p className="mt-1 text-xs text-[#a7b4ad]">
            Uploaded PDF document attached to this qualification
          </p>
          <a
            href={customUpload.dataUrl}
            download={customUpload.fileName}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#c9f36a] px-3.5 py-2 text-xs font-bold text-[#0b1010]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download PDF
          </a>
        </div>
      );
    }

    if (imageSrc && !imageErrored) {
      return (
        <div
          className={`group/img relative overflow-hidden rounded-xl border border-[rgba(225,242,230,0.14)] bg-[#0b1010] ${aspectClass}`}
        >
          <img
            src={imageSrc}
            alt={`${item.qualificationTitle} official certificate`}
            referrerPolicy="no-referrer"
            onError={() =>
              setFailedImageIds((prev) => ({ ...prev, [item.id]: true }))
            }
            className={`h-full w-full object-cover transition-transform duration-300 ${
              isModal ? 'object-contain bg-[#090d0d]' : 'group-hover/img:scale-[1.02]'
            }`}
          />
          {!isModal && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3">
              <p className="text-[11px] font-semibold text-[#f3f5ef] truncate">
                {customUpload
                  ? `Custom upload · ${customUpload.fileName}`
                  : `${item.credentialType}`}
              </p>
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        className={`flex ${aspectClass} flex-col justify-between rounded-xl border border-[rgba(225,242,230,0.14)] bg-gradient-to-br from-[#131e1c] via-[#0e1615] to-[#0b1010] p-6`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010]"
              style={{ color: item.accentHex }}
            >
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p
                className="font-mono text-xs font-bold tracking-wider"
                style={{ color: item.accentHex }}
              >
                {item.sealCode}
              </p>
              <p className="text-[11px] text-[#9fb0a7]">{item.issuingBody}</p>
            </div>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#9fb0a7]">
            {item.dateLabel}
          </span>
        </div>

        <div>
          <p className="font-display text-lg font-bold tracking-tight text-[#f3f5ef]">
            {item.qualificationTitle}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#a7b4ad]">
            {item.credentialType}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-[rgba(225,242,230,0.12)] pt-3 text-[11px] text-[#9fb0a7]">
          <span className="font-mono truncate">{item.verificationRef}</span>
          <span>Attach official scan below</span>
        </div>
      </div>
    );
  };

  return (
    <section
      id="credentials"
      className="mx-auto max-w-[1160px] px-5 py-16 sm:px-6 sm:py-20"
    >
      {/* Header & Overview */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
            08. Credentials &amp; Certificates Vault
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
            Verified dossier &amp; attached certificates.
          </h1>
        </div>
        <div className="max-w-md space-y-3">
          <p className="text-sm leading-relaxed text-[#a7b4ad]">
            Every qualification referenced across this portfolio — from UNN B.Sc. Computer Science clearance and Enugu Tech Festival 2026 to Propel X Jobberman, Light Bearers Volunteer service, and federal/LGA civil identity — mapped directly to its certificate document.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <a
              href={RAW_DOSSIER_URL}
              download="Credentials_Dossier_Modric_Jesse.txt"
              className="inline-flex items-center gap-1.5 font-semibold text-[#c9f36a] hover:underline underline-offset-4 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download master dossier
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="inline-flex items-center gap-1 font-semibold text-[#8ee0c1] hover:text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              View About bio
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Full-width 4-column KPI strip */}
      <div className="mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-6 lg:grid-cols-4">
        <div>
          <p className="text-xs font-medium text-[#9fb0a7]">
            Website Qualifications
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#f3f5ef]">
            {summary.totalQualifications}
          </p>
          <p className="mt-0.5 text-xs text-[#a7b4ad]">
            Across academic, AI, Web3 &amp; civil
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#9fb0a7]">
            Dossier Certificates
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#c9f36a]">
            {summary.dossierBackedCount}
          </p>
          <p className="mt-0.5 text-xs text-[#a7b4ad]">
            With generated archival specimens
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#9fb0a7]">
            Attached Documents
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#8ee0c1]">
            {summary.attachedDocumentsCount}
          </p>
          <p className="mt-0.5 text-xs text-[#a7b4ad]">
            Ready for inspection &amp; review
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-[#9fb0a7]">
            Custom Scan Uploads
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#ff9b70]">
            {summary.customUploadCount}
          </p>
          <p className="mt-0.5 text-xs text-[#a7b4ad]">
            Saved locally in your browser
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="mt-10 flex flex-col justify-between gap-4 border-b border-[rgba(225,242,230,0.12)] pb-5 lg:flex-row lg:items-center">
        <div
          className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-1"
          role="tablist"
          aria-label="Filter qualifications by category"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = categoryFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c9f36a] ${
                  active
                    ? 'bg-[#c9f36a] text-[#0b1010]'
                    : 'text-[#a7b4ad] hover:text-[#f3f5ef]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="relative min-w-[240px] flex-1 sm:flex-initial">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#9fb0a7]"
              aria-hidden="true"
            />
            <label htmlFor="credentials-search" className="sr-only">
              Search qualifications and certificates
            </label>
            <input
              id="credentials-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search certificate, issuer, or skill…"
              className="w-full rounded-lg border border-[rgba(225,242,230,0.16)] bg-[#111a19] py-2 pr-3 pl-9 text-xs text-[#f3f5ef] placeholder-[#7c8c84] focus:border-[#c9f36a] focus:outline-none sm:w-64"
            />
          </div>
          <p className="text-xs font-medium tabular-nums text-[#a7b4ad] whitespace-nowrap">
            {visibleItems.length} of {QUALIFICATION_CREDENTIALS.length} shown
          </p>
        </div>
      </div>

      {/* Qualification-to-Certificate Grid */}
      {visibleItems.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-10 text-center">
          <p className="text-base font-bold text-[#f3f5ef]">
            No matching qualifications or certificates found.
          </p>
          <p className="mt-2 text-sm text-[#a7b4ad]">
            Try clearing your search filter or switching back to All Qualifications.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setSearchQuery('');
            }}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#c9f36a] px-4 py-2 text-xs font-bold text-[#0b1010] cursor-pointer"
          >
            Show all qualifications
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {visibleItems.map((item) => {
            const customUpload = customUploads[item.id];
            return (
              <article
                key={item.id}
                data-testid={`credential-card-${item.id}`}
                className="flex flex-col justify-between rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-6 transition-colors duration-200 hover:border-[rgba(201,243,106,0.42)]"
              >
                <div>
                  {/* Quiet unboxed metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className="font-bold tracking-wide"
                      style={{ color: item.accentHex }}
                    >
                      {item.categoryLabel}
                    </span>
                    <span className="font-mono text-[#9fb0a7] tabular-nums">
                      {item.dateLabel} · {item.statusLabel}
                    </span>
                  </div>

                  <h2 className="mt-2 text-xl font-bold tracking-tight text-[#f3f5ef]">
                    {item.qualificationTitle}
                  </h2>

                  <p className="mt-1 text-xs text-[#9fb0a7]">
                    Attached to website qualification:{' '}
                    <span className="font-medium text-[#dce5dd]">
                      {item.whereMentioned}
                    </span>
                  </p>

                  {/* Certificate Visual Attachment */}
                  <div className="mt-4">
                    {renderVisualPreview(item, 'aspect-[4/3]')}
                  </div>

                  <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-[rgba(225,242,230,0.1)] pt-4 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="text-[#9fb0a7]">Issuing Authority</dt>
                      <dd className="mt-0.5 font-semibold text-[#f3f5ef]">
                        {item.issuingBody}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#9fb0a7]">Source Repository</dt>
                      <dd className="mt-0.5 font-semibold text-[#dce5dd]">
                        {customUpload ? `Browser upload (${customUpload.fileName})` : item.sourceRepository}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-3 text-sm leading-relaxed text-[#a7b4ad]">
                    {item.details}
                  </p>

                  <p className="mt-3 text-xs text-[#9fb0a7]">
                    {item.highlights.join(' · ')}
                  </p>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(225,242,230,0.1)] pt-4">
                  <button
                    type="button"
                    onClick={() => setInspectedId(item.id)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#f3f5ef] px-4 py-2 text-xs font-bold text-[#0b1010] transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#c9f36a] cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Inspect Certificate
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#0b1010] px-3.5 py-2 text-xs font-semibold text-[#f3f5ef] transition-colors hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer whitespace-nowrap">
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{customUpload ? 'Replace Scan' : 'Upload Scan'}</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        className="sr-only"
                        onChange={(e) => {
                          handleFileAttach(item.id, e.target.files?.[0]);
                          e.currentTarget.value = '';
                        }}
                      />
                    </label>

                    {customUpload && (
                      <button
                        type="button"
                        onClick={() => handleResetUpload(item.id)}
                        aria-label={`Reset uploaded scan for ${item.qualificationTitle}`}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[rgba(225,242,230,0.16)] px-3 py-2 text-xs font-semibold text-[#a7b4ad] hover:border-[#ff9b70] hover:text-[#ff9b70] cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Integrated Master Dossier Record & Recovery Vault */}
      <div className="mt-16 rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 border-b border-[rgba(225,242,230,0.12)] pb-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#8ee0c1]">
              {DOSSIER_METADATA.version} · {DOSSIER_METADATA.owner}
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-3xl">
              {DOSSIER_METADATA.documentTitle}
            </h2>
          </div>
          <div
            className="flex flex-wrap items-center gap-1 rounded-xl border border-[rgba(225,242,230,0.14)] bg-[#0b1010] p-1 lg:flex-nowrap shrink-0"
            role="tablist"
            aria-label="Credentials dossier sections"
          >
            {(
              [
                ['inventory', 'Inventory Catalog'],
                ['queries', 'Gmail & Drive Queries'],
                ['recovery', 'Recovery Procedures'],
                ['schema', 'Context JSON'],
              ] as const
            ).map(([tabId, label]) => {
              const active = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tabId)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#c9f36a] text-[#0b1010]'
                      : 'text-[#a7b4ad] hover:text-[#f3f5ef]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Inventory Table */}
        {activeTab === 'inventory' && (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[rgba(225,242,230,0.14)] text-xs text-[#9fb0a7]">
                  <th className="py-3 pr-4 font-semibold">Credential</th>
                  <th className="py-3 pr-4 font-semibold">Issuing Authority</th>
                  <th className="py-3 pr-4 font-semibold">Category</th>
                  <th className="py-3 pr-4 font-semibold">Source Repository</th>
                  <th className="py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(225,242,230,0.08)]">
                {QUALIFICATION_CREDENTIALS.filter((c) => c.hasDossierDocument).map(
                  (entry) => (
                    <tr key={entry.id} className="hover:bg-[#14201e]/60">
                      <td className="py-3.5 pr-4 font-semibold text-[#f3f5ef]">
                        <button
                          type="button"
                          onClick={() => setInspectedId(entry.id)}
                          className="text-left hover:text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer"
                        >
                          {entry.qualificationTitle}
                        </button>
                      </td>
                      <td className="py-3.5 pr-4 text-[#dce5dd]">
                        {entry.issuingBody}
                      </td>
                      <td className="py-3.5 pr-4 text-[#a7b4ad]">
                        {entry.categoryLabel}
                      </td>
                      <td className="py-3.5 pr-4 text-[#a7b4ad]">
                        {entry.sourceRepository}
                      </td>
                      <td className="py-3.5 text-right font-mono text-xs font-semibold text-[#c9f36a] whitespace-nowrap">
                        {entry.statusLabel}
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Targeted Gmail & Google Drive Search Queries */}
        {activeTab === 'queries' && (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {WORKSPACE_SEARCH_OPERATORS.map((op) => {
              const isCopied = copiedKey === op.id;
              return (
                <div
                  key={op.id}
                  className="flex flex-col justify-between rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#8ee0c1]">
                        <FolderSearch className="h-3.5 w-3.5" aria-hidden="true" />
                        {op.source} · {op.category}
                      </span>
                    </div>
                    <pre className="mt-2.5 whitespace-pre-wrap break-words rounded-lg bg-[#111a19] p-3 font-mono text-xs leading-relaxed text-[#dce5dd]">
                      {op.query}
                    </pre>
                  </div>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(op.id, op.query, op.category)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(225,242,230,0.18)] px-3 py-1.5 text-xs font-semibold text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer"
                    >
                      {isCopied ? (
                        <Check className="h-3.5 w-3.5 text-[#c9f36a]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {isCopied ? 'Copied' : 'Copy query'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Official Recovery Workflows */}
        {activeTab === 'recovery' && (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {RECOVERY_PROCEDURES.map((proc) => (
              <article
                key={proc.id}
                className="rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-5"
              >
                <p className="text-xs font-bold text-[#ff9b70]">
                  {proc.portalOrOffice}
                </p>
                <h3 className="mt-1.5 text-base font-bold text-[#f3f5ef]">
                  {proc.title}
                </h3>
                <p className="mt-1 text-xs text-[#9fb0a7]">{proc.issuingBody}</p>
                <ol className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#dce5dd]">
                  {proc.steps.map((step, index) => (
                    <li key={step} className="flex gap-2">
                      <span className="font-mono font-bold tabular-nums text-[#c9f36a]">
                        {index + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        )}

        {/* Tab 4: Structured JSON Context Schema */}
        {activeTab === 'schema' && (
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#a7b4ad]">
                Structured context schema from Section 4 of the Credentials Dossier for background verification and resume validation.
              </p>
              <button
                type="button"
                onClick={() =>
                  handleCopy('dossier-json', DOSSIER_CONTEXT_JSON, 'dossier JSON schema')
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#c9f36a] px-3.5 py-2 text-xs font-bold text-[#0b1010] cursor-pointer"
              >
                {copiedKey === 'dossier-json' ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copiedKey === 'dossier-json' ? 'Copied JSON' : 'Copy JSON Schema'}
              </button>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-xl border border-[rgba(225,242,230,0.14)] bg-[#0b1010] p-4 font-mono text-xs leading-relaxed text-[#dce5dd]">
              {DOSSIER_CONTEXT_JSON}
            </pre>
          </div>
        )}
      </div>

      {/* Certificate Lightbox Modal */}
      {inspectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-lightbox-title"
          onClick={() => setInspectedId(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[rgba(225,242,230,0.18)] bg-[#111a19] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className="text-xs font-bold tracking-wide"
                  style={{ color: inspectedItem.accentHex }}
                >
                  {inspectedItem.categoryLabel} · {inspectedItem.verificationRef}
                </p>
                <h3
                  id="certificate-lightbox-title"
                  className="mt-1 text-2xl font-extrabold tracking-tight text-[#f3f5ef]"
                >
                  {inspectedItem.qualificationTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedId(null)}
                aria-label="Close certificate viewer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.18)] text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5">
              {renderVisualPreview(inspectedItem, 'aspect-[4/3]', true)}
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-[rgba(225,242,230,0.12)] pt-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[#9fb0a7]">Issuing Authority</dt>
                <dd className="mt-0.5 font-semibold text-[#f3f5ef]">
                  {inspectedItem.issuingBody}
                </dd>
              </div>
              <div>
                <dt className="text-[#9fb0a7]">Primary Repository</dt>
                <dd className="mt-0.5 font-semibold text-[#f3f5ef]">
                  {inspectedItem.sourceRepository}
                </dd>
              </div>
              <div>
                <dt className="text-[#9fb0a7]">Status</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[#c9f36a]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {inspectedItem.statusLabel}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-sm leading-relaxed text-[#dce5dd]">
              {inspectedItem.details}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
