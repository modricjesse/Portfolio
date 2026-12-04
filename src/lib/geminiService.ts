import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';
import {
  extractSearchCitations,
  type ChatHistoryTurn,
  type GeminiChatModelId,
  type SearchCitation,
  type VideoAspectRatio,
  type VideoDuration,
} from '../utils/geminiLabLogic.ts';

function getServerApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
  if (!apiKey || apiKey.startsWith('MY_') || apiKey === 'undefined' || apiKey === 'null') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return apiKey;
}

function createGeminiClient(): { ai: GoogleGenAI; apiKey: string } {
  const apiKey = getServerApiKey();
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return { ai, apiKey };
}

function shouldRetryError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const errObj = error as Record<string, unknown>;
  const status =
    typeof errObj.status === 'number'
      ? errObj.status
      : typeof errObj.code === 'number'
        ? errObj.code
        : 0;
  return status === 500 || status === 502 || status === 503 || status === 504;
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt <= maxRetries) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      if (attempt >= maxRetries || !shouldRetryError(error)) {
        throw error;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      attempt += 1;
    }
  }

  throw lastError;
}

export async function runGeminiChat(params: {
  model: GeminiChatModelId;
  message: string;
  systemInstruction: string;
  history: ChatHistoryTurn[];
  useSearchGrounding: boolean;
}): Promise<{
  text: string;
  model: GeminiChatModelId;
  citations: SearchCitation[];
  searchQueries: string[];
}> {
  const { ai } = createGeminiClient();
  const formattedHistory: Content[] = params.history.map((turn) => ({
    role: turn.role,
    parts: [{ text: turn.text }],
  }));

  const config: Record<string, unknown> = {};
  if (params.systemInstruction) {
    config.systemInstruction = params.systemInstruction;
  }
  if (params.useSearchGrounding) {
    config.tools = [{ googleSearch: {} }];
  } else if (params.model === 'gemini-3.1-flash-lite') {
    config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
  }

  const response = await withRetry(async () => {
    const chat = ai.chats.create({
      model: params.model,
      history: formattedHistory,
      config,
    });
    return chat.sendMessage({ message: params.message });
  });

  const text = (response.text ?? '').trim();
  const { citations, searchQueries } = extractSearchCitations(
    response.candidates?.[0]?.groundingMetadata,
  );

  return {
    text: text || 'No response text was returned by the model.',
    model: params.model,
    citations,
    searchQueries,
  };
}

export async function runGeminiSearch(query: string): Promise<{
  text: string;
  model: 'gemini-4-hydrogen';
  citations: SearchCitation[];
  searchQueries: string[];
}> {
  const { ai } = createGeminiClient();

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction:
          'Provide accurate, up-to-date answers grounded in Google Search results. Use clear paragraphs and concise bullet points with specific dates and metrics where helpful.',
      },
    }),
  );

  const text = (response.text ?? '').trim();
  const { citations, searchQueries } = extractSearchCitations(
    response.candidates?.[0]?.groundingMetadata,
  );

  return {
    text: text || 'No grounded answer could be generated for that query.',
    model: 'gemini-4-hydrogen',
    citations,
    searchQueries,
  };
}

export async function runGeminiTranscribe(params: {
  mimeType: string;
  base64Data: string;
  prompt: string;
}): Promise<{
  text: string;
  model: 'gemini-3.5-transcribe';
}> {
  const { ai } = createGeminiClient();

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: params.mimeType,
              data: params.base64Data,
            },
          },
          {
            text: params.prompt,
          },
        ],
      },
    }),
  );

  const text = (response.text ?? '').trim();
  return {
    text: text || 'No speech was detected in the audio recording.',
    model: 'gemini-3.5-transcribe',
  };
}

function isAllowedGoogleMediaUri(rawUri: string): boolean {
  try {
    const parsed = new URL(rawUri);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'generativelanguage.googleapis.com' ||
      parsed.hostname.endsWith('.googleapis.com')
    );
  } catch {
    return false;
  }
}

export async function runGeminiVideo(params: {
  prompt: string;
  aspectRatio: VideoAspectRatio;
  duration: VideoDuration;
}): Promise<{
  videoBase64: string;
  mimeType: string;
  aspectRatio: VideoAspectRatio;
  duration: VideoDuration;
  model: 'gemini-omni-1.2-flash';
}> {
  const { ai, apiKey } = createGeminiClient();

  const interaction = await ai.interactions.create(
    {
      model: 'gemini-omni-1.2-flash',
      input: params.prompt,
      background: false,
      store: false,
      stream: false,
      response_format: {
        type: 'video',
        aspect_ratio: params.aspectRatio,
        duration: params.duration,
        resolution: '720p',
      },
    },
    { timeout: 300000 },
  );

  const videoPart = interaction.output_video;
  const mimeType = videoPart?.mime_type || 'video/mp4';

  if (videoPart?.data) {
    return {
      videoBase64: videoPart.data,
      mimeType,
      aspectRatio: params.aspectRatio,
      duration: params.duration,
      model: 'gemini-omni-1.2-flash',
    };
  }

  if (videoPart?.uri && isAllowedGoogleMediaUri(videoPart.uri)) {
    const mediaRes = await fetch(videoPart.uri, {
      headers: {
        'x-goog-api-key': apiKey,
      },
    });
    if (!mediaRes.ok) {
      throw new Error(`Unable to download generated video (${mediaRes.status}).`);
    }
    const arrayBuffer = await mediaRes.arrayBuffer();
    const videoBase64 = Buffer.from(arrayBuffer).toString('base64');
    return {
      videoBase64,
      mimeType: mediaRes.headers.get('content-type') || mimeType,
      aspectRatio: params.aspectRatio,
      duration: params.duration,
      model: 'gemini-omni-1.2-flash',
    };
  }

  throw new Error('Video generation completed without returning playable video data.');
}
