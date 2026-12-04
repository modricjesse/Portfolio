import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Globe, Mic, RotateCcw, Send, Square } from 'lucide-react';
import {
  CHAT_ROLE_PRESETS,
  GEMINI_CHAT_MODELS,
  type ChatHistoryTurn,
  type ChatRolePresetId,
  type GeminiChatModelId,
  type SearchCitation,
} from '../utils/geminiLabLogic';

interface ChatMessage extends ChatHistoryTurn {
  id: string;
  model?: GeminiChatModelId;
  citations?: SearchCitation[];
  grounded?: boolean;
  timestamp: string;
}

interface GeminiChatWorkbenchProps {
  prefillDraft?: string | null;
  onConsumeDraft?: () => void;
}

const STARTER_PROMPTS = [
  'Compare PostgreSQL vs Firestore for clinical audit logs with strict role boundaries.',
  'Explain RAG chunk overlap and top-k reranking in 3 concise steps.',
  'Outline a safe Web3 token claim architecture that prevents phishing and replay attacks.',
];

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read audio recording.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to encode audio recording.'));
    reader.readAsDataURL(blob);
  });
}

export function GeminiChatWorkbench({
  prefillDraft,
  onConsumeDraft,
}: GeminiChatWorkbenchProps) {
  const [roleId, setRoleId] = useState<ChatRolePresetId>(CHAT_ROLE_PRESETS[0].id);
  const [systemInstruction, setSystemInstruction] = useState<string>(
    CHAT_ROLE_PRESETS[0].systemInstruction,
  );
  const [showRoleEditor, setShowRoleEditor] = useState<boolean>(false);
  const [modelId, setModelId] = useState<GeminiChatModelId>('gemini-4-hydrogen');
  const [useSearchGrounding, setUseSearchGrounding] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [dictating, setDictating] = useState<boolean>(false);
  const [transcribingMic, setTranscribingMic] = useState<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const threadContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefillDraft && prefillDraft.trim()) {
      setInput((prev) => (prev.trim() ? `${prev.trim()}\n${prefillDraft.trim()}` : prefillDraft.trim()));
      onConsumeDraft?.();
    }
  }, [prefillDraft, onConsumeDraft]);

  useEffect(() => {
    if (messages.length === 0 && !loading) return;
    const container = threadContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages.length, loading]);

  useEffect(() => {
    return () => {
      mediaRecorderRef.current?.stop();
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const handleSelectRole = (nextRoleId: ChatRolePresetId) => {
    const preset = CHAT_ROLE_PRESETS.find((item) => item.id === nextRoleId);
    if (!preset) return;
    setRoleId(preset.id);
    setSystemInstruction(preset.systemInstruction);
    if (!useSearchGrounding && preset.id !== 'custom') {
      setModelId(preset.recommendedModel);
    }
  };

  const handleSend = async (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || loading) return;

    const effectiveModel: GeminiChatModelId = useSearchGrounding
      ? 'gemini-4-hydrogen'
      : modelId;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: formatTime(),
    };

    const historyPayload: ChatHistoryTurn[] = messages.map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) {
      setInput('');
    }
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: effectiveModel,
          message: trimmed,
          systemInstruction,
          history: historyPayload,
          useSearchGrounding,
        }),
      });

      const data = (await response.json()) as {
        text?: string;
        model?: GeminiChatModelId;
        citations?: SearchCitation[];
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}.`);
      }

      const assistantMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.text ?? 'No response returned.',
        model: data.model ?? effectiveModel,
        citations: Array.isArray(data.citations) ? data.citations : [],
        grounded: useSearchGrounding,
        timestamp: formatTime(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach Gemini right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDictation = async () => {
    if (dictating) {
      mediaRecorderRef.current?.stop();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone capture is not supported in this browser.');
      return;
    }

    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        setDictating(false);
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;

        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size === 0) return;

        setTranscribingMic(true);
        try {
          const dataUrl = await blobToBase64(blob);
          const res = await fetch('/api/gemini/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              mimeType: blob.type || 'audio/webm',
              audioBase64: dataUrl,
            }),
          });
          const data = (await res.json()) as { text?: string; error?: string };
          if (!res.ok) {
            throw new Error(data.error || 'Voice transcription failed.');
          }
          if (data.text) {
            setInput((prev) => (prev.trim() ? `${prev.trim()} ${data.text}` : data.text ?? ''));
          }
        } catch (err: unknown) {
          setError(err instanceof Error ? err.message : 'Failed to transcribe voice note.');
        } finally {
          setTranscribingMic(false);
        }
      };

      recorder.start();
      setDictating(true);
    } catch {
      setError('Microphone permission denied or no microphone available.');
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Ignore clipboard failure cleanly
    }
  };

  const activeModelMeta =
    GEMINI_CHAT_MODELS.find((m) => m.id === (useSearchGrounding ? 'gemini-4-hydrogen' : modelId)) ??
    GEMINI_CHAT_MODELS[0];

  return (
    <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-6 sm:p-8 space-y-6">
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#f4f4f0]">
            Multi-Turn Gemini Chat Studio
          </h2>
          <p className="mt-1 text-xs text-[#a1a1aa]">
            Persistent multi-turn conversation with system roles, specialized Gemini models, and optional Google Search grounding.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setUseSearchGrounding((prev) => !prev)}
            aria-pressed={useSearchGrounding}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              useSearchGrounding
                ? 'border-[#93c5fd] bg-[#93c5fd]/15 text-[#f4f4f0] font-semibold'
                : 'border-white/[0.12] bg-[#09090b] text-[#a1a1aa] hover:text-[#f4f4f0]'
            }`}
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            Google Search: {useSearchGrounding ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            disabled={messages.length === 0 && !error}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-white/[0.12] bg-[#09090b] px-3.5 py-2 text-xs font-medium text-[#a1a1aa] hover:text-[#f4f4f0] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear thread
          </button>
        </div>
      </div>

      {/* Role Presets + Custom System Instruction */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
            Assistant Role &amp; System Instruction
          </p>
          <button
            type="button"
            onClick={() => setShowRoleEditor((prev) => !prev)}
            aria-expanded={showRoleEditor}
            className="text-xs font-medium text-[#93c5fd] hover:underline cursor-pointer"
          >
            {showRoleEditor ? 'Hide system prompt' : 'Customize system prompt'}
          </button>
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Assistant role presets">
          {CHAT_ROLE_PRESETS.map((preset) => {
            const active = roleId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleSelectRole(preset.id)}
                className={`min-h-[38px] rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#f4f4f0] text-[#09090b] font-semibold'
                    : 'border border-white/[0.1] bg-[#09090b] text-[#a1a1aa] hover:text-[#f4f4f0]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {(showRoleEditor || roleId === 'custom') && (
          <div>
            <label
              htmlFor="chat-system-instruction"
              className="block text-xs font-medium text-[#a1a1aa]"
            >
              System instruction sent with every turn
            </label>
            <textarea
              id="chat-system-instruction"
              rows={2}
              value={systemInstruction}
              onChange={(e) => {
                setSystemInstruction(e.target.value);
                if (roleId !== 'custom') setRoleId('custom');
              }}
              placeholder="Define the assistant's expertise, tone, and constraints..."
              className="mt-1.5 w-full rounded-md border border-white/[0.12] bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f4f4f0] placeholder:text-[#52525b] focus:border-white/35 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Model Selector */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
            Model Routing
          </span>
          <span className="text-[#a1a1aa]">
            Active: <strong className="font-mono text-[#f4f4f0]">{activeModelMeta.id}</strong>
            {' · '}
            {activeModelMeta.tierLabel}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {GEMINI_CHAT_MODELS.map((item) => {
            const effectiveSelected =
              (useSearchGrounding ? 'gemini-4-hydrogen' : modelId) === item.id;
            const disabledBySearch = useSearchGrounding && item.id !== 'gemini-4-hydrogen';
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabledBySearch}
                onClick={() => setModelId(item.id)}
                className={`rounded-md border p-3.5 text-left transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  effectiveSelected
                    ? 'border-white/[0.3] bg-[#16161b]'
                    : 'border-white/[0.08] bg-[#09090b] hover:border-white/[0.18]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#f4f4f0] truncate">
                    {item.label}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#93c5fd]">
                  {item.tierLabel}
                  {item.requiresPaidKey ? ' · Billing key' : ''}
                </p>
                <p className="mt-1.5 text-xs leading-snug text-[#71717a]">
                  {item.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Message History Thread */}
      <div
        ref={threadContainerRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation history"
        className="min-h-[280px] max-h-[440px] overflow-y-auto rounded-md border border-white/[0.08] bg-[#09090b] p-4 sm:p-5 space-y-4"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-start justify-center py-6 space-y-4">
            <div>
              <p className="text-sm font-medium text-[#f4f4f0]">
                Start a multi-turn technical conversation
              </p>
              <p className="mt-1 text-xs text-[#71717a]">
                Conversation history and your chosen system instruction persist across follow-up turns.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => void handleSend(starter)}
                  className="rounded-md border border-white/[0.1] bg-[#111114] px-3.5 py-2 text-left text-xs text-[#d4d4d8] transition-colors hover:border-white/25 hover:text-[#f4f4f0] cursor-pointer"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <article
                key={msg.id}
                className={`rounded-md border p-4 ${
                  isUser
                    ? 'ml-auto max-w-[88%] border-white/[0.16] bg-[#18181c]'
                    : 'mr-auto max-w-[94%] border-white/[0.08] bg-[#111114]'
                }`}
              >
                <div className="flex items-center justify-between gap-3 text-[11px] text-[#71717a]">
                  <span>
                    <strong className={isUser ? 'text-[#f4f4f0]' : 'text-[#93c5fd]'}>
                      {isUser ? 'You' : msg.model ?? modelId}
                    </strong>
                    {msg.grounded ? ' · Google Search grounded' : ''}
                    {' · '}
                    {msg.timestamp}
                  </span>
                  {!isUser && (
                    <button
                      type="button"
                      onClick={() => void handleCopyMessage(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 text-[#a1a1aa] hover:text-[#f4f4f0] cursor-pointer"
                      aria-label="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#f4f4f0]">
                  {msg.text}
                </p>

                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-3 border-t border-white/[0.08] pt-2.5">
                    <p className="font-mono text-[11px] text-[#93c5fd]">Verified sources</p>
                    <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                      {msg.citations.map((cite) => (
                        <li key={cite.uri}>
                          <a
                            href={cite.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#f4f4f0] underline decoration-white/30 hover:text-[#93c5fd]"
                          >
                            {cite.title} ({cite.domain})
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            );
          })
        )}

        {loading && (
          <div className="rounded-md border border-white/[0.1] bg-[#111114] p-4 text-xs text-[#93c5fd]">
            Generating reply with {useSearchGrounding ? 'gemini-4-hydrogen + Google Search' : modelId}...
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-amber-400/35 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-100"
        >
          {error}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="space-y-3"
      >
        <label htmlFor="gemini-chat-input" className="sr-only">
          Ask Gemini a question
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <textarea
            id="gemini-chat-input"
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSend();
              }
            }}
            placeholder={
              transcribingMic
                ? 'Transcribing microphone audio...'
                : 'Ask a follow-up question (Enter to send, Shift+Enter for new line)...'
            }
            className="flex-1 rounded-md border border-white/[0.12] bg-[#09090b] px-4 py-3 text-sm text-[#f4f4f0] placeholder:text-[#52525b] focus:border-white/35 focus:outline-none"
          />
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleToggleDictation()}
              disabled={transcribingMic || loading}
              aria-label={dictating ? 'Stop voice dictation' : 'Dictate message with microphone'}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                dictating
                  ? 'border-amber-400 bg-amber-400/20 text-amber-100'
                  : 'border-white/[0.12] bg-[#09090b] text-[#d4d4d8] hover:border-white/30'
              }`}
            >
              {dictating ? (
                <>
                  <Square className="h-3.5 w-3.5" aria-hidden="true" />
                  Stop mic
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  {transcribingMic ? 'Transcribing...' : 'Dictate'}
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#f4f4f0] px-5 py-2.5 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
