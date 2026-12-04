import { useState } from 'react';
import { ArrowRight, Film, Globe, MessageSquare, Mic, Play, Sparkles } from 'lucide-react';
import { GeminiChatWorkbench } from './GeminiChatWorkbench';
import { GeminiSearchWorkbench } from './GeminiSearchWorkbench';
import { GeminiAudioStudio } from './GeminiAudioStudio';
import { GeminiVideoStudio } from './GeminiVideoStudio';
import type { PagePath } from '../utils/routerLogic';

interface AiLabPageProps {
  onNavigate: (path: PagePath) => void;
}

type LabWorkbenchTab = 'chat' | 'search' | 'audio' | 'video' | 'rag';

const WORKBENCH_TABS: readonly {
  id: LabWorkbenchTab;
  label: string;
  icon: typeof MessageSquare;
}[] = [
  { id: 'chat', label: 'Gemini Chat', icon: MessageSquare },
  { id: 'search', label: 'Search Grounding', icon: Globe },
  { id: 'audio', label: 'Audio Transcribe', icon: Mic },
  { id: 'video', label: 'Video Studio', icon: Film },
  { id: 'rag', label: 'RAG Trace', icon: Sparkles },
] as const;

interface RagScenario {
  id: string;
  label: string;
  query: string;
  chunks: { source: string; score: string; excerpt: string }[];
  groundedAnswer: string;
  latencyMs: number;
  tokensUsed: number;
}

const RAG_SCENARIOS: RagScenario[] = [
  {
    id: 'hospital-blockchain',
    label: 'HospiChain Audit Trail',
    query: 'How does cryptographic hashing protect clinical workflow records in HospiChain?',
    chunks: [
      {
        source: 'HospiChain_Architecture.md',
        score: '0.94',
        excerpt:
          'Clinical diagnoses stay encrypted off-chain in PostgreSQL while cryptographic hashes anchor every record update for tamper-evident verification.',
      },
      {
        source: 'Access_Policy_Spec.md',
        score: '0.89',
        excerpt:
          'Role-scoped keys allow authorized clinical teams to verify audit history without exposing raw patient identifiers.',
      },
    ],
    groundedAnswer:
      'Patient records remain protected in an encrypted clinical store while tamper-evident hashes verify update integrity, giving healthcare teams fast, auditable reporting.',
    latencyMs: 310,
    tokensUsed: 420,
  },
  {
    id: 'multimodal-agent',
    label: 'Multimodal Workshop Agent',
    query: 'What makes a multimodal RAG agent reliable in live developer workshop demos?',
    chunks: [
      {
        source: 'NVIDIA_DLI_Lab_04.ipynb',
        score: '0.96',
        excerpt:
          'Pair compact semantic chunk sizes (350–500 tokens) with strict citation verification before tool invocation.',
      },
      {
        source: 'RunTechSpace_Guide.md',
        score: '0.91',
        excerpt:
          'Validate structured JSON tool arguments against schema boundaries so failed retrievals fail gracefully instead of hallucinating.',
      },
    ],
    groundedAnswer:
      'Combining tight chunk boundaries, schema-validated tool arguments, and mandatory source citations ensures live agents ground every response in verifiable lab materials.',
    latencyMs: 285,
    tokensUsed: 385,
  },
  {
    id: 'web3-compliance',
    label: 'Self-Custody Assistant',
    query: 'How should an AI explainer present self-custody warnings to first-time Web3 users?',
    chunks: [
      {
        source: 'Busha_Security_Guide.md',
        score: '0.93',
        excerpt:
          'Explain seed phrase risks in plain everyday analogies and emphasize verifying recipient networks before confirming any transfer.',
      },
      {
        source: 'Compliance_Checklist.sql',
        score: '0.86',
        excerpt:
          'Surface clear pre-transaction confirmation dialogs summarizing destination, asset network, and irreversible status.',
      },
    ],
    groundedAnswer:
      'Use calm, jargon-free language alongside explicit pre-confirmation checkpoints covering network match and recovery-phrase safety before irreversible actions run.',
    latencyMs: 245,
    tokensUsed: 340,
  },
];

const PIPELINE_STEPS = [
  { id: 'chunk', step: '01', title: 'Document Chunking', detail: '400-token sliding windows with 60-token overlap' },
  { id: 'embed', step: '02', title: 'Dense Embeddings', detail: 'Cosine similarity indexing across domain corpora' },
  { id: 'retrieve', step: '03', title: 'Top-K Retrieval', detail: 'Threshold filtering (>= 0.85 similarity) + reranking' },
  { id: 'ground', step: '04', title: 'Grounded Synthesis', detail: 'Source-cited answer generation with zero unverified claims' },
] as const;

const WORKSHOP_MODULES = [
  {
    title: 'Accelerated Data Science & Python',
    audience: 'Developer & Academy Cohorts',
    outcome: 'Vectorized workflows, clean exploratory analysis, and GPU mindset.',
  },
  {
    title: 'Retrieval-Augmented Generation (RAG)',
    audience: 'RunTechSpace Technical Teams',
    outcome: 'Chunking strategies, embedding evaluation, and citation accuracy.',
  },
  {
    title: 'Multimodal AI Agents',
    audience: 'Applied AI Builders',
    outcome: 'Tool-calling guards, vision-text pipelines, and structured outputs.',
  },
];

export function AiLabPage({ onNavigate }: AiLabPageProps) {
  const [activeTab, setActiveTab] = useState<LabWorkbenchTab>('chat');
  const [chatPrefillDraft, setChatPrefillDraft] = useState<string | null>(null);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(RAG_SCENARIOS[0].id);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(3);

  const scenario =
    RAG_SCENARIOS.find((s) => s.id === selectedScenarioId) ?? RAG_SCENARIOS[0];

  const handleRunTrace = () => {
    setActiveStepIndex(0);
    window.setTimeout(() => setActiveStepIndex(1), 160);
    window.setTimeout(() => setActiveStepIndex(2), 320);
    window.setTimeout(() => setActiveStepIndex(3), 480);
  };

  const handleSendTranscriptToChat = (transcript: string) => {
    setChatPrefillDraft(transcript);
    setActiveTab('chat');
  };

  return (
    <section className="bg-[#09090b] py-16 sm:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-14">
        <header className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5fd]">
              Interactive AI &amp; Gemini Lab
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-[#f4f4f0] sm:text-5xl text-balance">
              Applied AI, built and tested live.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#a1a1aa]">
            Experiment with multi-turn Gemini chat, live Google Search grounding, microphone audio
            transcription, video generation, and RAG retrieval traces.
          </p>
        </header>

        {/* Interactive Lab Workbench Switcher */}
        <div className="space-y-6">
          <div
            role="tablist"
            aria-label="AI Lab Capabilities"
            className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4"
          >
            {WORKBENCH_TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-[#f4f4f0] text-[#09090b] font-semibold'
                      : 'border border-white/[0.1] bg-[#111114] text-[#a1a1aa] hover:border-white/25 hover:text-[#f4f4f0]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'chat' && (
            <GeminiChatWorkbench
              prefillDraft={chatPrefillDraft}
              onConsumeDraft={() => setChatPrefillDraft(null)}
            />
          )}

          {activeTab === 'search' && <GeminiSearchWorkbench />}

          {activeTab === 'audio' && (
            <GeminiAudioStudio onSendToChat={handleSendTranscriptToChat} />
          )}

          {activeTab === 'video' && <GeminiVideoStudio />}

          {activeTab === 'rag' && (
            <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-6 sm:p-8">
              <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#f4f4f0]">
                    Interactive RAG Retrieval Trace Simulator
                  </h2>
                  <p className="mt-1 text-xs text-[#a1a1aa]">
                    Pick a workshop prompt to inspect retrieved corpus chunks, similarity scores,
                    and grounded output.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRunTrace}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#f4f4f0] px-4 py-2 text-xs font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer self-start md:self-auto whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Replay retrieval trace
                </button>
              </div>

              <div
                className="mt-6 flex flex-wrap gap-2"
                role="tablist"
                aria-label="RAG demo scenarios"
              >
                {RAG_SCENARIOS.map((item) => {
                  const selected = item.id === scenario.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setSelectedScenarioId(item.id);
                        handleRunTrace();
                      }}
                      className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-[#f4f4f0] text-[#09090b] font-semibold'
                          : 'border border-white/[0.1] bg-[#09090b] text-[#a1a1aa] hover:text-[#f4f4f0]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PIPELINE_STEPS.map((stage, idx) => {
                  const active = idx <= activeStepIndex;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => setActiveStepIndex(idx)}
                      className={`rounded-md border p-4 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-white/[0.22] bg-[#09090b]'
                          : 'border-white/[0.06] bg-[#09090b]/50 opacity-50'
                      }`}
                    >
                      <p className="font-mono text-xs font-semibold text-[#93c5fd]">
                        {stage.step}. {stage.title}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#a1a1aa]">
                        {stage.detail}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-3 rounded-md border border-white/[0.08] bg-[#09090b] p-5 lg:col-span-6">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#71717a]">
                    Prompt &amp; Top Retrieved Context
                  </p>
                  <p className="text-sm font-medium text-[#f4f4f0]">“{scenario.query}”</p>
                  <div className="divide-y divide-white/[0.08] border-t border-white/[0.08] pt-2">
                    {scenario.chunks.map((chunk) => (
                      <div key={chunk.source} className="py-3">
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span className="text-[#93c5fd]">{chunk.source}</span>
                          <span className="tabular-nums text-[#f4f4f0]">
                            Score {chunk.score}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#a1a1aa]">
                          {chunk.excerpt}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-md border border-white/[0.08] bg-[#09090b] p-5 lg:col-span-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#93c5fd]">
                      Grounded Synthesis Output
                    </p>
                    <p className="mt-3 text-base leading-relaxed text-[#f4f4f0]">
                      {scenario.groundedAnswer}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 font-mono text-xs tabular-nums text-[#71717a]">
                    <span>Latency: {scenario.latencyMs}ms</span>
                    <span>Context budget: {scenario.tokensUsed} tokens</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Workshop Tracks */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {WORKSHOP_MODULES.map((mod) => (
            <article
              key={mod.title}
              className="rounded-lg border border-white/[0.08] bg-[#111114] p-6"
            >
              <p className="font-mono text-xs text-[#93c5fd]">{mod.audience}</p>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#f4f4f0]">
                {mod.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a1a1aa]">{mod.outcome}</p>
            </article>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8">
          <button
            type="button"
            onClick={() => onNavigate('/work')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/[0.14] px-5 py-2.5 text-sm font-medium text-[#f4f4f0] transition-colors hover:border-white/30 cursor-pointer whitespace-nowrap"
          >
            Inspect Live Builds
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#f4f4f0] px-5 py-2.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer whitespace-nowrap"
          >
            Book an AI Workshop
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
