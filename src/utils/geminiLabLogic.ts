export type GeminiChatModelId =
  | 'gemini-4-hydrogen'
  | 'gemini-3.1-flash-lite'
  | 'gemini-4-carbon'
  | 'gemini-4-neon';

export interface GeminiModelOption {
  id: GeminiChatModelId;
  label: string;
  tierLabel: string;
  requiresPaidKey: boolean;
  summary: string;
}

export const GEMINI_CHAT_MODELS: readonly GeminiModelOption[] = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    tierLabel: 'General tasks',
    requiresPaidKey: false,
    summary: 'Balanced speed and accuracy for daily architecture, coding, and Search-grounded answers.',
  },
  {
    id: 'gemini-3.1-flash-lite',
    label: 'Gemini 3.1 Flash Lite',
    tierLabel: 'Fast · Low latency',
    requiresPaidKey: false,
    summary: 'Lightweight high-throughput responses for quick iterations, summaries, and copy edits.',
  },
  {
    id: 'gemini-4-carbon',
    label: 'Gemini 4 Carbon',
    tierLabel: 'Deep reasoning',
    requiresPaidKey: true,
    summary: 'Extended reasoning depth for root-cause debugging, system design, and security analysis.',
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon',
    tierLabel: 'Complex interactive',
    requiresPaidKey: true,
    summary: 'High-capability reasoning for complex multi-step engineering and STEM problem solving.',
  },
] as const;

export const ALLOWED_CHAT_MODEL_IDS = new Set<string>(
  GEMINI_CHAT_MODELS.map((item) => item.id),
);

export type ChatRolePresetId =
  | 'architect'
  | 'rag-mentor'
  | 'web3-strategist'
  | 'copy-editor'
  | 'custom';

export interface ChatRolePreset {
  id: ChatRolePresetId;
  label: string;
  recommendedModel: GeminiChatModelId;
  systemInstruction: string;
  description: string;
}

export const CHAT_ROLE_PRESETS: readonly ChatRolePreset[] = [
  {
    id: 'architect',
    label: 'Full-Stack Architect',
    recommendedModel: 'gemini-4-hydrogen',
    description: 'TypeScript, PostgreSQL, API boundaries, and scalable systems engineering.',
    systemInstruction:
      'You are Modric Jesse’s Principal Full-Stack Architect assistant. Give clear, production-ready guidance on TypeScript, React, Node.js, PostgreSQL, and API architecture with concise trade-offs.',
  },
  {
    id: 'rag-mentor',
    label: 'NVIDIA DLI AI Mentor',
    recommendedModel: 'gemini-4-hydrogen',
    description: 'Applied RAG pipelines, embeddings, evaluation metrics, and multimodal agents.',
    systemInstruction:
      'You are an NVIDIA DLI Certified AI Instructor. Teach Retrieval-Augmented Generation, chunking, embeddings, and agent guardrails from first principles with concrete examples.',
  },
  {
    id: 'web3-strategist',
    label: 'Web3 Protocol Strategist',
    recommendedModel: 'gemini-4-neon',
    description: 'Smart-contract UX, validator economics, DeFi security, and ecosystem growth.',
    systemInstruction:
      'You are a senior Web3 Protocol & Community Strategist. Analyze on-chain architecture, token incentives, developer adoption, and user safety clearly and objectively.',
  },
  {
    id: 'copy-editor',
    label: 'Concise Technical Editor',
    recommendedModel: 'gemini-3.1-flash-lite',
    description: 'Tightens technical RFCs, READMEs, and portfolio copy without fluff.',
    systemInstruction:
      'You are a crisp technical editor. Tighten writing for clarity, directness, and developer precision. Keep answers brief and structured.',
  },
  {
    id: 'custom',
    label: 'Custom Role',
    recommendedModel: 'gemini-4-hydrogen',
    description: 'Define your own custom system instruction for the conversation.',
    systemInstruction:
      'You are a knowledgeable engineering collaborator. Be accurate, concise, and practical.',
  },
] as const;

export interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface SearchCitation {
  title: string;
  uri: string;
  domain: string;
}

export type VideoAspectRatio = '16:9' | '9:16';
export type VideoDuration = '5s' | '10s';

export const ALLOWED_AUDIO_MIME_TYPES = new Set<string>([
  'audio/webm',
  'audio/mp3',
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/mp4',
  'audio/m4a',
  'audio/aac',
  'audio/flac',
]);

export const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB

export function validateChatRequest(raw: unknown):
  | {
      valid: true;
      data: {
        model: GeminiChatModelId;
        message: string;
        systemInstruction: string;
        history: ChatHistoryTurn[];
        useSearchGrounding: boolean;
      };
    }
  | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Invalid chat payload.' };
  }
  const body = raw as Record<string, unknown>;
  const model = typeof body.model === 'string' ? body.model.trim() : 'gemini-4-hydrogen';
  if (!ALLOWED_CHAT_MODEL_IDS.has(model)) {
    return { valid: false, error: 'Unsupported Gemini model selected.' };
  }

  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return { valid: false, error: 'Please enter a message before sending.' };
  }
  if (message.length > 4000) {
    return { valid: false, error: 'Message exceeds 4,000 characters.' };
  }

  const systemInstruction =
    typeof body.systemInstruction === 'string'
      ? body.systemInstruction.trim().slice(0, 2000)
      : '';

  const useSearchGrounding = Boolean(body.useSearchGrounding);

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history: ChatHistoryTurn[] = [];
  for (const item of rawHistory.slice(-30)) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const role = entry.role === 'model' ? 'model' : entry.role === 'user' ? 'user' : null;
    const text = typeof entry.text === 'string' ? entry.text.trim() : '';
    if (role && text) {
      history.push({ role, text: text.slice(0, 8000) });
    }
  }

  return {
    valid: true,
    data: {
      model: (useSearchGrounding ? 'gemini-4-hydrogen' : model) as GeminiChatModelId,
      message,
      systemInstruction,
      history,
      useSearchGrounding,
    },
  };
}

export function validateSearchRequest(raw: unknown):
  | { valid: true; data: { query: string } }
  | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Invalid search payload.' };
  }
  const query =
    typeof (raw as Record<string, unknown>).query === 'string'
      ? ((raw as Record<string, unknown>).query as string).trim()
      : '';

  if (!query) {
    return { valid: false, error: 'Enter a question to search with Google Search grounding.' };
  }
  if (query.length > 1000) {
    return { valid: false, error: 'Search query must be 1,000 characters or less.' };
  }
  return { valid: true, data: { query } };
}

export function validateVideoRequest(raw: unknown):
  | {
      valid: true;
      data: { prompt: string; aspectRatio: VideoAspectRatio; duration: VideoDuration };
    }
  | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Invalid video generation payload.' };
  }
  const body = raw as Record<string, unknown>;
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (prompt.length < 3) {
    return {
      valid: false,
      error: 'Describe the scene you want to generate (at least 3 characters).',
    };
  }
  if (prompt.length > 1500) {
    return { valid: false, error: 'Video prompt must be 1,500 characters or less.' };
  }

  const aspectRatioRaw =
    typeof body.aspectRatio === 'string' ? body.aspectRatio.trim() : '16:9';
  if (aspectRatioRaw !== '16:9' && aspectRatioRaw !== '9:16') {
    return { valid: false, error: 'Aspect ratio must be either 16:9 or 9:16.' };
  }

  const durationRaw = typeof body.duration === 'string' ? body.duration.trim() : '5s';
  const duration: VideoDuration = durationRaw === '10s' ? '10s' : '5s';

  return {
    valid: true,
    data: {
      prompt,
      aspectRatio: aspectRatioRaw,
      duration,
    },
  };
}

export function normalizeAudioMimeType(rawMimeType: string): string {
  const base = rawMimeType.split(';')[0]?.trim().toLowerCase() ?? '';
  if (base === 'audio/wave' || base === 'audio/x-wav') return 'audio/wav';
  if (base === 'audio/x-m4a') return 'audio/m4a';
  return base;
}

export function validateAudioTranscribeRequest(raw: unknown):
  | {
      valid: true;
      data: { mimeType: string; base64Data: string; prompt: string };
    }
  | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'Invalid audio transcription payload.' };
  }
  const body = raw as Record<string, unknown>;
  const rawMime = typeof body.mimeType === 'string' ? body.mimeType : '';
  const mimeType = normalizeAudioMimeType(rawMime);

  if (!ALLOWED_AUDIO_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      error: 'Unsupported audio format. Record with your microphone or upload MP3, WAV, WebM, OGG, or M4A audio.',
    };
  }

  let base64Data = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
  const dataUrlPrefixMatch = base64Data.match(/^data:[^;]+;base64,(.+)$/i);
  if (dataUrlPrefixMatch) {
    base64Data = dataUrlPrefixMatch[1].trim();
  }

  if (!base64Data) {
    return { valid: false, error: 'Audio recording or file is empty.' };
  }

  if (!/^[A-Za-z0-9+/=]+$/.test(base64Data)) {
    return { valid: false, error: 'Invalid base64 audio payload.' };
  }

  const approxBytes = Math.floor((base64Data.length * 3) / 4);
  if (approxBytes <= 0) {
    return { valid: false, error: 'Audio clip contains no bytes.' };
  }
  if (approxBytes > MAX_AUDIO_BYTES) {
    return { valid: false, error: 'Audio clip exceeds the 10 MB upload limit.' };
  }

  const prompt =
    typeof body.prompt === 'string' && body.prompt.trim()
      ? body.prompt.trim().slice(0, 500)
      : 'Transcribe this audio accurately with proper punctuation and paragraph breaks.';

  return {
    valid: true,
    data: {
      mimeType,
      base64Data,
      prompt,
    },
  };
}

export function extractSearchCitations(groundingMetadata: unknown): {
  citations: SearchCitation[];
  searchQueries: string[];
} {
  if (!groundingMetadata || typeof groundingMetadata !== 'object') {
    return { citations: [], searchQueries: [] };
  }

  const meta = groundingMetadata as Record<string, unknown>;
  const rawQueries = Array.isArray(meta.webSearchQueries) ? meta.webSearchQueries : [];
  const searchQueries = rawQueries
    .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
    .map((q) => q.trim());

  const rawChunks = Array.isArray(meta.groundingChunks) ? meta.groundingChunks : [];
  const seenUris = new Set<string>();
  const citations: SearchCitation[] = [];

  for (const chunk of rawChunks) {
    if (!chunk || typeof chunk !== 'object') continue;
    const web = (chunk as Record<string, unknown>).web;
    if (!web || typeof web !== 'object') continue;
    const rawUri = typeof (web as Record<string, unknown>).uri === 'string'
      ? ((web as Record<string, unknown>).uri as string).trim()
      : '';
    const rawTitle = typeof (web as Record<string, unknown>).title === 'string'
      ? ((web as Record<string, unknown>).title as string).trim()
      : '';

    if (!rawUri) continue;
    try {
      const parsed = new URL(rawUri);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        continue;
      }
      if (seenUris.has(parsed.href)) continue;
      seenUris.add(parsed.href);

      citations.push({
        title: rawTitle || parsed.hostname.replace(/^www\./, ''),
        uri: parsed.href,
        domain: parsed.hostname.replace(/^www\./, ''),
      });
    } catch {
      continue;
    }
  }

  return { citations, searchQueries };
}

export function formatGeminiApiError(error: unknown): {
  status: number;
  message: string;
} {
  const errObj =
    error && typeof error === 'object' ? (error as Record<string, unknown>) : {};
  const rawMsg =
    error instanceof Error
      ? error.message
      : typeof errObj.message === 'string'
        ? errObj.message
        : 'Gemini request failed.';
  const statusVal =
    typeof errObj.status === 'number'
      ? errObj.status
      : typeof errObj.code === 'number'
        ? errObj.code
        : undefined;

  const upper = rawMsg.toUpperCase();

  if (
    statusVal === 400 &&
    (upper.includes('API_KEY') || upper.includes('API KEY'))
  ) {
    return {
      status: 400,
      message:
        'The configured Gemini API key appears invalid. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  if (statusVal === 403 || upper.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'Permission denied for this model. Check that GEMINI_API_KEY is valid or select a billing-enabled key in Settings > Secrets.',
    };
  }

  if (statusVal === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA')) {
    return {
      status: 429,
      message:
        'Quota exceeded or paid-tier billing required for this model. Select a billing-enabled API key in Settings > Secrets.',
    };
  }

  if (statusVal === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 404,
      message:
        'The requested Gemini model is currently unavailable for this API key.',
    };
  }

  if (upper.includes('GEMINI_API_KEY') && upper.includes('NOT CONFIGURED')) {
    return {
      status: 503,
      message:
        'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable live Gemini responses.',
    };
  }

  return {
    status: statusVal && statusVal >= 400 && statusVal < 600 ? statusVal : 502,
    message: rawMsg.slice(0, 320),
  };
}
