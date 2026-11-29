import React, { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Copy, LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { PROFILE } from '../data/portfolio';
import {
  validateEndorsementInput,
  validateInquiryInput,
  validateProjectInput,
  type GithubRepoDto,
  type PortfolioProject,
} from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';
import { CalendarTab } from './CalendarTab';
import { GithubStatsSummary } from './GithubStatsSummary';
import { GoogleSignInButton } from './GoogleSignInButton';
import type { PrefillInquiryDraft } from './PlaygroundPage';

interface InquiryRecord {
  id: number;
  senderName: string;
  senderEmail: string;
  pillar: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface EndorsementRecord {
  id: number;
  userId: number;
  authorName: string;
  authorRole: string;
  pillar: string;
  quote: string;
  createdAt: string;
}

interface DbProjectRecord {
  id: number;
  title: string;
  categoryLabel: string;
  pillar: string;
  summary: string;
  tags: string;
  linkLabel: string;
  linkUrl: string;
  createdAt?: string;
}

interface CollaborateHubProps {
  onCopyEmail: () => void;
  onCustomProjectsChange: (projects: PortfolioProject[]) => void;
  onNavigate?: (path: PagePath) => void;
  githubRepos?: GithubRepoDto[];
  githubLoading?: boolean;
  githubError?: string | null;
  onRetryGithub?: () => void;
  prefillInquiry?: PrefillInquiryDraft | null;
}

type HubTab = 'inquiries' | 'calendar' | 'endorsements' | 'projects';

export function CollaborateHub({
  onCopyEmail,
  onCustomProjectsChange,
  onNavigate,
  githubRepos = [],
  githubLoading = false,
  githubError = null,
  onRetryGithub,
  prefillInquiry = null,
}: CollaborateHubProps) {
  const {
    user,
    authReady,
    authBusy,
    authError,
    calendarAccessToken,
    signInWithGoogle,
    connectGoogleCalendar,
    clearCalendarAccessToken,
    signOutUser,
    getIdToken,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<HubTab>('inquiries');
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [endorsements, setEndorsements] = useState<EndorsementRecord[]>([]);
  const [currentDbUserId, setCurrentDbUserId] = useState<number | null>(null);
  const [dbProjects, setDbProjects] = useState<DbProjectRecord[]>([]);

  // Inquiry form state
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqPillar, setInqPillar] = useState('hybrid');
  const [inqSubject, setInqSubject] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqErrors, setInqErrors] = useState<Record<string, string>>({});
  const [inqSubmitting, setInqSubmitting] = useState(false);

  // Endorsement form state
  const [endName, setEndName] = useState('');
  const [endRole, setEndRole] = useState('');
  const [endPillar, setEndPillar] = useState('build');
  const [endQuote, setEndQuote] = useState('');
  const [endErrors, setEndErrors] = useState<Record<string, string>>({});
  const [endSubmitting, setEndSubmitting] = useState(false);

  // Custom Project form state
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState('');
  const [projPillar, setProjPillar] = useState('build');
  const [projSummary, setProjSummary] = useState('');
  const [projTags, setProjTags] = useState('');
  const [projLinkLabel, setProjLinkLabel] = useState('View project');
  const [projLinkUrl, setProjLinkUrl] = useState('https://');
  const [projErrors, setProjErrors] = useState<Record<string, string>>({});
  const [projSubmitting, setProjSubmitting] = useState(false);

  const mapDbProjectsToPortfolio = useCallback(
    (rows: DbProjectRecord[]): PortfolioProject[] =>
      rows.map((row, idx) => ({
        id: `custom-${row.id}`,
        dbId: row.id,
        numberLabel: String(idx + 7).padStart(2, '0'),
        category: row.categoryLabel,
        title: row.title,
        summary: row.summary,
        details: row.summary,
        deliverables: ['Stored in Cloud SQL PostgreSQL', 'Added via authenticated workspace'],
        pillars: [row.pillar === 'ai' || row.pillar === 'web3' ? row.pillar : 'build'],
        tags: row.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        statusLabel: 'Custom entry',
        date: row.createdAt ? row.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
        yearLabel: row.createdAt
          ? new Date(row.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              year: 'numeric',
            })
          : 'New',
        linkLabel: row.linkLabel,
        linkHref: row.linkUrl,
        isExternal: row.linkUrl.startsWith('http'),
        isCustomDb: true,
        source: 'custom',
      })),
    [],
  );

  const loadWorkspaceData = useCallback(async () => {
    if (!user) {
      setInquiries([]);
      setEndorsements([]);
      setDbProjects([]);
      onCustomProjectsChange([]);
      return;
    }

    setDataLoading(true);
    setDataError(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const headers = { Authorization: `Bearer ${token}` };

      const [inqRes, endRes, projRes] = await Promise.all([
        fetch('/api/inquiries', { headers }),
        fetch('/api/endorsements', { headers }),
        fetch('/api/projects', { headers }),
      ]);

      if (!inqRes.ok || !endRes.ok || !projRes.ok) {
        throw new Error('Could not sync workspace data from Cloud SQL.');
      }

      const [inqJson, endJson, projJson] = await Promise.all([
        inqRes.json(),
        endRes.json(),
        projRes.json(),
      ]);

      setInquiries(inqJson.inquiries ?? []);
      setEndorsements(endJson.endorsements ?? []);
      setCurrentDbUserId(endJson.currentUserId ?? null);
      const customRows: DbProjectRecord[] = projJson.projects ?? [];
      setDbProjects(customRows);
      onCustomProjectsChange(mapDbProjectsToPortfolio(customRows));
    } catch (error: unknown) {
      setDataError(
        error instanceof Error ? error.message : 'Unable to reach workspace server.',
      );
    } finally {
      setDataLoading(false);
    }
  }, [getIdToken, mapDbProjectsToPortfolio, onCustomProjectsChange, user]);

  useEffect(() => {
    if (prefillInquiry) {
      setInqPillar(prefillInquiry.pillar);
      setInqSubject(prefillInquiry.subject);
      setInqMessage(prefillInquiry.message);
      setActiveTab('inquiries');
    }
  }, [prefillInquiry]);

  useEffect(() => {
    if (user) {
      setInqName((prev) => prev || user.displayName || '');
      setInqEmail((prev) => prev || user.email || '');
      setEndName((prev) => prev || user.displayName || '');
      void loadWorkspaceData();
    } else if (authReady) {
      onCustomProjectsChange([]);
    }
  }, [authReady, loadWorkspaceData, onCustomProjectsChange, user]);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionStatus(null);
    const validation = validateInquiryInput({
      senderName: inqName,
      senderEmail: inqEmail,
      pillar: inqPillar,
      subject: inqSubject,
      message: inqMessage,
    });
    if (!validation.valid) {
      setInqErrors(validation.errors);
      return;
    }
    setInqErrors({});
    setInqSubmitting(true);

    try {
      const token = await getIdToken();
      if (!token) throw new Error('Sign in required.');
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          senderName: inqName,
          senderEmail: inqEmail,
          pillar: inqPillar,
          subject: inqSubject,
          message: inqMessage,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.errors) setInqErrors(json.errors);
        throw new Error(json.error || 'Failed to save inquiry.');
      }
      setInquiries((prev) => [json.inquiry, ...prev]);
      setInqSubject('');
      setInqMessage('');
      setActionStatus('Inquiry saved to your collaboration tracker.');
    } catch (error: unknown) {
      setDataError(error instanceof Error ? error.message : 'Inquiry failed.');
    } finally {
      setInqSubmitting(false);
    }
  };

  const handleDeleteInquiry = async (id: number) => {
    setActionStatus(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch(`/api/inquiries/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Unable to withdraw inquiry.');
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      setActionStatus('Inquiry withdrawn.');
    } catch (error: unknown) {
      setDataError(error instanceof Error ? error.message : 'Delete failed.');
    }
  };

  const handleEndorsementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionStatus(null);
    const validation = validateEndorsementInput({
      authorName: endName,
      authorRole: endRole,
      pillar: endPillar,
      quote: endQuote,
    });
    if (!validation.valid) {
      setEndErrors(validation.errors);
      return;
    }
    setEndErrors({});
    setEndSubmitting(true);

    try {
      const token = await getIdToken();
      if (!token) throw new Error('Sign in required.');
      const res = await fetch('/api/endorsements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          authorName: endName,
          authorRole: endRole,
          pillar: endPillar,
          quote: endQuote,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.errors) setEndErrors(json.errors);
        throw new Error(json.error || 'Unable to post endorsement.');
      }
      setEndorsements((prev) => [json.endorsement, ...prev]);
      setEndRole('');
      setEndQuote('');
      setActionStatus('Endorsement published.');
    } catch (error: unknown) {
      setDataError(error instanceof Error ? error.message : 'Endorsement failed.');
    } finally {
      setEndSubmitting(false);
    }
  };

  const handleDeleteEndorsement = async (id: number) => {
    setActionStatus(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch(`/api/endorsements/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Unable to delete endorsement.');
      setEndorsements((prev) => prev.filter((item) => item.id !== id));
      setActionStatus('Endorsement removed.');
    } catch (error: unknown) {
      setDataError(error instanceof Error ? error.message : 'Delete failed.');
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionStatus(null);
    const validation = validateProjectInput({
      title: projTitle,
      categoryLabel: projCategory,
      pillar: projPillar,
      summary: projSummary,
      tags: projTags,
      linkLabel: projLinkLabel,
      linkUrl: projLinkUrl,
    });
    if (!validation.valid) {
      setProjErrors(validation.errors);
      return;
    }
    setProjErrors({});
    setProjSubmitting(true);

    try {
      const token = await getIdToken();
      if (!token) throw new Error('Sign in required.');
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: projTitle,
          categoryLabel: projCategory,
          pillar: projPillar,
          summary: projSummary,
          tags: projTags,
          linkLabel: projLinkLabel,
          linkUrl: projLinkUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.errors) setProjErrors(json.errors);
        throw new Error(json.error || 'Unable to save custom project.');
      }
      const nextRows = [json.project, ...dbProjects];
      setDbProjects(nextRows);
      onCustomProjectsChange(mapDbProjectsToPortfolio(nextRows));
      setProjTitle('');
      setProjCategory('');
      setProjSummary('');
      setProjTags('');
      setProjLinkUrl('https://');
      setActionStatus('Project added to Selected Work above.');
    } catch (error: unknown) {
      setDataError(error instanceof Error ? error.message : 'Project save failed.');
    } finally {
      setProjSubmitting(false);
    }
  };

  const handleDeleteProject = async (id: number) => {
    setActionStatus(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Unable to delete project.');
      const nextRows = dbProjects.filter((item) => item.id !== id);
      setDbProjects(nextRows);
      onCustomProjectsChange(mapDbProjectsToPortfolio(nextRows));
      setActionStatus('Custom project removed.');
    } catch (error: unknown) {
      setDataError(error instanceof Error ? error.message : 'Delete failed.');
    }
  };

  return (
    <section
      id="collaborate"
      className="py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-10">
        <div className="rounded-3xl bg-[#c9f36a] p-8 text-[#0b1010] sm:p-12 lg:p-14">
          <p className="text-xs font-bold uppercase tracking-wider text-[#26351b]">
            Available for builds, workshops &amp; Web3 strategy
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-[0.98] tracking-tight sm:text-6xl text-balance">
            Let’s make something meaningful.
          </h1>
          <p className="mt-4 max-w-xl text-sm font-medium leading-relaxed text-[#26351b] sm:text-base">
            Whether you need a frontend prototype shipped, an AI workshop delivered, or a Web3 narrative that actually converts — reach out directly or sign in below to track inquiries.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${PROFILE.email}?subject=Let%27s%20build%20something`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0b1010] px-5 py-3 text-sm font-bold text-[#f3f5ef] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap"
            >
              Email {PROFILE.email}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#26351b]/40 px-4 py-3 text-sm font-bold text-[#0b1010] transition-colors duration-150 hover:bg-[#0b1010] hover:text-[#f3f5ef] cursor-pointer whitespace-nowrap"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copy email
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#26351b]/20 pt-5 text-sm font-bold text-[#10170b]">
            {PROFILE.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:underline underline-offset-4"
              >
                {social.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <GithubStatsSummary
          repos={githubRepos}
          loading={githubLoading}
          error={githubError}
          onRetry={onRetryGithub}
          onViewRepositories={onNavigate ? () => onNavigate('/work') : undefined}
        />

        <div className="rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-[rgba(225,242,230,0.12)] pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold text-[#8ee0c1]">
                09. Collaboration Workspace
              </p>
              <h3 className="mt-1 text-2xl font-bold tracking-tight text-[#f3f5ef]">
                Inquiries, Calendar Scheduling, Endorsements &amp; Showcase
              </h3>
            </div>

            {authReady && !user && (
              <GoogleSignInButton
                onClick={() => void signInWithGoogle()}
                disabled={authBusy}
                label={authBusy ? 'Signing in…' : 'Sign in with Google'}
              />
            )}

            {user && (
              <div className="flex flex-wrap items-center gap-4">
                <div className="text-sm text-[#d7e1db]">
                  <span className="font-semibold text-[#f3f5ef]">
                    {user.displayName || user.email}
                  </span>
                  {user.displayName && user.email && (
                    <span className="ml-2 text-xs text-[#9fb0a7]">{user.email}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={signOutUser}
                  disabled={authBusy}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[rgba(225,242,230,0.2)] px-3.5 py-2 text-xs font-semibold text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            )}
          </div>

          {authError && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-[#ff9b70]/40 bg-[#ff9b70]/10 px-4 py-3 text-sm text-[#ffd5c2]"
            >
              {authError}
            </div>
          )}

          {dataError && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-[#ff9b70]/40 bg-[#ff9b70]/10 px-4 py-3 text-sm text-[#ffd5c2]"
            >
              {dataError}
            </div>
          )}

          {actionStatus && (
            <div
              role="status"
              className="mt-5 rounded-lg border border-[#c9f36a]/40 bg-[#c9f36a]/10 px-4 py-3 text-sm text-[#e7f8bc]"
            >
              {actionStatus}
            </div>
          )}

          {!user ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <h4 className="text-sm font-bold text-[#c9f36a]">Tracked Project Inquiries</h4>
                <p className="mt-1.5 text-sm text-[#a7b4ad]">
                  Sign in with Google to submit build, AI workshop, or Web3 briefs and track status updates directly in your workspace.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#8ee0c1]">Google Calendar Scheduling</h4>
                <p className="mt-1.5 text-sm text-[#a7b4ad]">
                  Check free/busy availability, review upcoming sessions, and book or reschedule collaboration calls directly on Google Calendar.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#c9f36a]">Verified Endorsements</h4>
                <p className="mt-1.5 text-sm text-[#a7b4ad]">
                  Collaborators from UNN, RunTechSpace, Busha, or client teams can post and manage verified notes.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#ff9b70]">Custom Showcase Entries</h4>
                <p className="mt-1.5 text-sm text-[#a7b4ad]">
                  Add custom case studies or collaboration links that appear live inside the Selected Work grid.
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <div
                role="tablist"
                aria-label="Collaboration workspace sections"
                className="inline-flex flex-wrap gap-1 rounded-lg border border-[rgba(225,242,230,0.14)] bg-[#0b1010] p-1"
              >
                {(
                  [
                    { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
                    { id: 'calendar', label: 'Google Calendar' },
                    { id: 'endorsements', label: `Endorsements (${endorsements.length})` },
                    { id: 'projects', label: `Custom Projects (${dbProjects.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[40px] rounded-md px-3.5 py-2 text-xs font-bold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-[#c9f36a] text-[#0b1010]'
                        : 'text-[#a7b4ad] hover:text-[#f3f5ef]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {dataLoading ? (
                <p className="mt-6 text-sm text-[#a7b4ad]">Syncing workspace records…</p>
              ) : (
                <>
                  {activeTab === 'inquiries' && (
                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                      <form onSubmit={handleInquirySubmit} className="space-y-4 lg:col-span-6" noValidate>
                        <div>
                          <label htmlFor="inq-name" className="block text-xs font-semibold text-[#d7e1db]">
                            Your Name
                          </label>
                          <input
                            id="inq-name"
                            type="text"
                            value={inqName}
                            onChange={(e) => setInqName(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                          />
                          {inqErrors.senderName && (
                            <p className="mt-1 text-xs text-[#ff9b70]">{inqErrors.senderName}</p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="inq-email" className="block text-xs font-semibold text-[#d7e1db]">
                              Email
                            </label>
                            <input
                              id="inq-email"
                              type="email"
                              value={inqEmail}
                              onChange={(e) => setInqEmail(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            />
                            {inqErrors.senderEmail && (
                              <p className="mt-1 text-xs text-[#ff9b70]">{inqErrors.senderEmail}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="inq-pillar" className="block text-xs font-semibold text-[#d7e1db]">
                              Collaboration Track
                            </label>
                            <select
                              id="inq-pillar"
                              value={inqPillar}
                              onChange={(e) => setInqPillar(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            >
                              <option value="hybrid">Full Hybrid Collaboration</option>
                              <option value="build">Software &amp; Frontend Build</option>
                              <option value="ai">NVIDIA DLI / AI Workshop</option>
                              <option value="web3">Web3 Education &amp; Copy</option>
                            </select>
                            {inqErrors.pillar && (
                              <p className="mt-1 text-xs text-[#ff9b70]">{inqErrors.pillar}</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="inq-subject" className="block text-xs font-semibold text-[#d7e1db]">
                            Subject
                          </label>
                          <input
                            id="inq-subject"
                            type="text"
                            placeholder="e.g., Lagos RAG workshop or frontend sprint"
                            value={inqSubject}
                            onChange={(e) => setInqSubject(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                          />
                          {inqErrors.subject && (
                            <p className="mt-1 text-xs text-[#ff9b70]">{inqErrors.subject}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="inq-message" className="block text-xs font-semibold text-[#d7e1db]">
                            Project or Workshop Brief
                          </label>
                          <textarea
                            id="inq-message"
                            rows={4}
                            placeholder="Share timeline, goals, or cohort details…"
                            value={inqMessage}
                            onChange={(e) => setInqMessage(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                          />
                          {inqErrors.message && (
                            <p className="mt-1 text-xs text-[#ff9b70]">{inqErrors.message}</p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={inqSubmitting}
                          className="min-h-[44px] rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] disabled:opacity-60 cursor-pointer"
                        >
                          {inqSubmitting ? 'Saving inquiry…' : 'Submit inquiry'}
                        </button>
                      </form>

                      <div className="lg:col-span-6">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                          Your Submitted Inquiries
                        </h4>
                        {inquiries.length === 0 ? (
                          <p className="mt-3 text-sm text-[#a7b4ad]">
                            No inquiries submitted yet. Use the form to send a tracked brief.
                          </p>
                        ) : (
                          <div className="mt-3 divide-y divide-[rgba(225,242,230,0.12)] border-y border-[rgba(225,242,230,0.12)]">
                            {inquiries.map((item) => (
                              <div key={item.id} className="py-4">
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-sm font-bold text-[#f3f5ef]">
                                      {item.subject}
                                    </p>
                                    <p className="mt-0.5 text-xs text-[#c9f36a]">
                                      Track: {item.pillar} · Status: {item.status}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteInquiry(item.id)}
                                    aria-label={`Withdraw inquiry '${item.subject}'`}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.15)] text-[#a7b4ad] hover:border-[#ff9b70] hover:text-[#ff9b70] cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                                <p className="mt-2 text-sm text-[#b5c2bb]">{item.message}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'calendar' && (
                    <CalendarTab
                      calendarAccessToken={calendarAccessToken}
                      authBusy={authBusy}
                      onConnectCalendar={connectGoogleCalendar}
                      onTokenExpired={clearCalendarAccessToken}
                    />
                  )}

                  {activeTab === 'endorsements' && (
                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                      <form onSubmit={handleEndorsementSubmit} className="space-y-4 lg:col-span-5" noValidate>
                        <div>
                          <label htmlFor="end-name" className="block text-xs font-semibold text-[#d7e1db]">
                            Your Name
                          </label>
                          <input
                            id="end-name"
                            type="text"
                            value={endName}
                            onChange={(e) => setEndName(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                          />
                          {endErrors.authorName && (
                            <p className="mt-1 text-xs text-[#ff9b70]">{endErrors.authorName}</p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="end-role" className="block text-xs font-semibold text-[#d7e1db]">
                              Role / Organization
                            </label>
                            <input
                              id="end-role"
                              type="text"
                              placeholder="e.g., Founder, Product Lead"
                              value={endRole}
                              onChange={(e) => setEndRole(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            />
                            {endErrors.authorRole && (
                              <p className="mt-1 text-xs text-[#ff9b70]">{endErrors.authorRole}</p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="end-pillar" className="block text-xs font-semibold text-[#d7e1db]">
                              Area
                            </label>
                            <select
                              id="end-pillar"
                              value={endPillar}
                              onChange={(e) => setEndPillar(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            >
                              <option value="build">Build · Dev</option>
                              <option value="ai">Teach · AI</option>
                              <option value="web3">Narrate · Web3</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label htmlFor="end-quote" className="block text-xs font-semibold text-[#d7e1db]">
                            Endorsement Note
                          </label>
                          <textarea
                            id="end-quote"
                            rows={3}
                            placeholder="Share what it was like collaborating with Jesse…"
                            value={endQuote}
                            onChange={(e) => setEndQuote(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                          />
                          {endErrors.quote && (
                            <p className="mt-1 text-xs text-[#ff9b70]">{endErrors.quote}</p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={endSubmitting}
                          className="min-h-[44px] rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] disabled:opacity-60 cursor-pointer"
                        >
                          {endSubmitting ? 'Publishing…' : 'Publish endorsement'}
                        </button>
                      </form>

                      <div className="lg:col-span-7">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                          Peer Endorsements
                        </h4>
                        {endorsements.length === 0 ? (
                          <p className="mt-3 text-sm text-[#a7b4ad]">
                            No endorsements posted yet. Be the first collaborator to leave a note.
                          </p>
                        ) : (
                          <div className="mt-3 divide-y divide-[rgba(225,242,230,0.12)] border-y border-[rgba(225,242,230,0.12)]">
                            {endorsements.map((item) => (
                              <div key={item.id} className="py-4">
                                <div className="flex items-start justify-between gap-3">
                                  <p className="text-sm leading-relaxed text-[#e4ece7]">
                                    “{item.quote}”
                                  </p>
                                  {currentDbUserId === item.userId && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteEndorsement(item.id)}
                                      aria-label={`Delete endorsement by ${item.authorName}`}
                                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.15)] text-[#a7b4ad] hover:border-[#ff9b70] hover:text-[#ff9b70] cursor-pointer shrink-0"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  )}
                                </div>
                                <p className="mt-2 text-xs font-medium text-[#9fb0a7]">
                                  {item.authorName} · {item.authorRole} · {item.pillar.toUpperCase()}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'projects' && (
                    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
                      <form onSubmit={handleProjectSubmit} className="space-y-4 lg:col-span-6" noValidate>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="proj-title" className="block text-xs font-semibold text-[#d7e1db]">
                              Project Title
                            </label>
                            <input
                              id="proj-title"
                              type="text"
                              value={projTitle}
                              onChange={(e) => setProjTitle(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            />
                            {projErrors.title && (
                              <p className="mt-1 text-xs text-[#ff9b70]">{projErrors.title}</p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="proj-cat" className="block text-xs font-semibold text-[#d7e1db]">
                              Category Label
                            </label>
                            <input
                              id="proj-cat"
                              type="text"
                              placeholder="e.g., AI Agent Prototype"
                              value={projCategory}
                              onChange={(e) => setProjCategory(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            />
                            {projErrors.categoryLabel && (
                              <p className="mt-1 text-xs text-[#ff9b70]">{projErrors.categoryLabel}</p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="proj-pillar" className="block text-xs font-semibold text-[#d7e1db]">
                              Pillar
                            </label>
                            <select
                              id="proj-pillar"
                              value={projPillar}
                              onChange={(e) => setProjPillar(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            >
                              <option value="build">Build · Dev</option>
                              <option value="ai">Teach · AI</option>
                              <option value="web3">Narrate · Web3</option>
                            </select>
                          </div>
                          <div>
                            <label htmlFor="proj-tags" className="block text-xs font-semibold text-[#d7e1db]">
                              Tags (comma-separated)
                            </label>
                            <input
                              id="proj-tags"
                              type="text"
                              placeholder="React, Python, Vercel"
                              value={projTags}
                              onChange={(e) => setProjTags(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            />
                            {projErrors.tags && (
                              <p className="mt-1 text-xs text-[#ff9b70]">{projErrors.tags}</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="proj-summary" className="block text-xs font-semibold text-[#d7e1db]">
                            Summary
                          </label>
                          <textarea
                            id="proj-summary"
                            rows={3}
                            value={projSummary}
                            onChange={(e) => setProjSummary(e.target.value)}
                            className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                          />
                          {projErrors.summary && (
                            <p className="mt-1 text-xs text-[#ff9b70]">{projErrors.summary}</p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="proj-link-label" className="block text-xs font-semibold text-[#d7e1db]">
                              Link Label
                            </label>
                            <input
                              id="proj-link-label"
                              type="text"
                              value={projLinkLabel}
                              onChange={(e) => setProjLinkLabel(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label htmlFor="proj-link-url" className="block text-xs font-semibold text-[#d7e1db]">
                              Link URL
                            </label>
                            <input
                              id="proj-link-url"
                              type="url"
                              value={projLinkUrl}
                              onChange={(e) => setProjLinkUrl(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                            />
                            {projErrors.linkUrl && (
                              <p className="mt-1 text-xs text-[#ff9b70]">{projErrors.linkUrl}</p>
                            )}
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={projSubmitting}
                          className="min-h-[44px] rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] disabled:opacity-60 cursor-pointer"
                        >
                          {projSubmitting ? 'Adding project…' : 'Add to showcase'}
                        </button>
                      </form>

                      <div className="lg:col-span-6">
                        <div className="flex items-center justify-between gap-3">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                            Saved Custom Projects
                          </h4>
                          {onNavigate && (
                            <button
                              type="button"
                              onClick={() => onNavigate('/work')}
                              className="text-xs font-bold text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer"
                            >
                              View in Selected Work →
                            </button>
                          )}
                        </div>
                        {dbProjects.length === 0 ? (
                          <p className="mt-3 text-sm text-[#a7b4ad]">
                            No custom entries saved yet. Add a project to see it in Selected Work.
                          </p>
                        ) : (
                          <div className="mt-3 divide-y divide-[rgba(225,242,230,0.12)] border-y border-[rgba(225,242,230,0.12)]">
                            {dbProjects.map((item) => (
                              <div key={item.id} className="py-4">
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <p className="text-sm font-bold text-[#f3f5ef]">{item.title}</p>
                                    <p className="mt-0.5 text-xs text-[#c9f36a]">
                                      {item.categoryLabel} · {item.pillar}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteProject(item.id)}
                                    aria-label={`Remove project '${item.title}'`}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgba(225,242,230,0.15)] text-[#a7b4ad] hover:border-[#ff9b70] hover:text-[#ff9b70] cursor-pointer shrink-0"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                                <p className="mt-2 text-sm text-[#b5c2bb]">{item.summary}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
