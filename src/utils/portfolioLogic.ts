export type LensMode = 'all' | 'build' | 'ai' | 'web3';
export type PillarKey = 'build' | 'ai' | 'web3';

export interface PortfolioProject {
  id: string;
  numberLabel: string;
  category: string;
  title: string;
  summary: string;
  details: string;
  deliverables: string[];
  pillars: PillarKey[];
  tags: string[];
  statusLabel: string;
  linkLabel: string;
  linkHref: string;
  isExternal?: boolean;
  isCustomDb?: boolean;
  dbId?: number;
}

export interface LensSummary {
  tag: string;
  text: string;
}

export const LENS_SUMMARIES: Record<LensMode, LensSummary> = {
  all: {
    tag: 'Hybrid Mode',
    text: 'Viewing the full picture: frontend & Python builds, NVIDIA DLI instruction, and Web3 ecosystem strategy.',
  },
  build: {
    tag: 'Build · Dev Lens',
    text: 'Spotlighting React, TypeScript, Python & SQL projects—including Rudani.vercel.app and my UNN blockchain thesis.',
  },
  ai: {
    tag: 'Teach · AI Lens',
    text: 'Spotlighting NVIDIA DLI instruction, RunTechSpace RAG & multimodal workshops, and Python mentorship.',
  },
  web3: {
    tag: 'Narrate · Web3 & Copy Lens',
    text: 'Spotlighting Busha education, X threads, crypto-security campaigns, CoW DAO / 0G Labs / Pharos coverage, and copywriting.',
  },
};

export function getLensSummary(lens: LensMode): LensSummary {
  return LENS_SUMMARIES[lens];
}

export function filterProjectsByLens(
  projects: PortfolioProject[],
  lens: LensMode,
): PortfolioProject[] {
  if (lens === 'all') {
    return projects;
  }
  return projects.filter((project) => project.pillars.includes(lens));
}

export function isPillarHighlighted(
  itemPillar: PillarKey,
  activeLens: LensMode,
): boolean {
  if (activeLens === 'all') {
    return true;
  }
  return itemPillar === activeLens;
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
const VALID_INQUIRY_PILLARS = new Set(['build', 'ai', 'web3', 'hybrid']);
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
    errors.pillar = 'Please choose a collaboration track.';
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
    errors.pillar = 'Select Build, AI, or Web3.';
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
    errors.pillar = 'Select Build, AI, or Web3.';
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
  if (!url.startsWith('https://') && !url.startsWith('http://') && !url.startsWith('#')) {
    errors.linkUrl = 'Link URL must start with https://, http://, or #.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
