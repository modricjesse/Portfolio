import { useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import type { PillarKey } from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';

interface AiLabPageProps {
  onNavigate: (path: PagePath) => void;
  onOpenPillarWork: (pillar: PillarKey) => void;
}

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
    label: 'HealthTech Audit Trail',
    query: 'How does permissioned blockchain protect communicable-disease hospital records?',
    chunks: [
      {
        source: 'UNN_Thesis_Ch3.md',
        score: '0.94',
        excerpt:
          'Clinical diagnoses stay encrypted off-chain in PostgreSQL while cryptographic hashes anchor every record update on-chain.',
      },
      {
        source: 'Access_Policy_Spec.md',
        score: '0.89',
        excerpt:
          'Role-scoped keys allow epidemiologists to inspect anonymized outbreak counts without exposing patient identity.',
      },
    ],
    groundedAnswer:
      'Patient PII remains private in an off-chain clinical database while tamper-evident hashes verify record integrity, giving public health teams fast, auditable outbreak reporting.',
    latencyMs: 310,
    tokensUsed: 420,
  },
  {
    id: 'multimodal-agent',
    label: 'Multimodal Workshop Agent',
    query: 'What makes a multimodal RAG agent reliable in university lab demos?',
    chunks: [
      {
        source: 'NVIDIA_DLI_Lab_04.ipynb',
        score: '0.96',
        excerpt:
          'Pair small semantic chunk sizes (350–500 tokens) with strict citation verification before tool invocation.',
      },
      {
        source: 'RunTechSpace_Guide.md',
        score: '0.91',
        excerpt:
          'Validate structured JSON tool arguments against schema boundaries so failed retrievals fail gracefully instead of hallucinating.',
      },
    ],
    groundedAnswer:
      'Combining tight chunk boundaries, schema-validated tool arguments, and mandatory source citations ensures live student agents ground every response in verifiable lab materials.',
    latencyMs: 285,
    tokensUsed: 385,
  },
  {
    id: 'naira-onboarding',
    label: 'Fintech Compliance Assistant',
    query: 'How should an AI explainer present self-custody warnings to first-time users?',
    chunks: [
      {
        source: 'Busha_Security_Guide.md',
        score: '0.93',
        excerpt:
          'Explain seed phrase risks in plain everyday analogies and emphasize verifying recipient chains before confirming any transfer.',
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
    audience: 'UNN & Academy Cohorts',
    outcome: 'Vectorized workflows, clean exploratory analysis, and GPU mindset.',
  },
  {
    title: 'Retrieval-Augmented Generation (RAG)',
    audience: 'RunTechSpace Developers',
    outcome: 'Chunking strategies, embedding evaluation, and citation accuracy.',
  },
  {
    title: 'Multimodal AI Agents',
    audience: 'Applied AI Builders',
    outcome: 'Tool-calling guards, vision-text pipelines, and structured outputs.',
  },
];

export function AiLabPage({ onNavigate, onOpenPillarWork }: AiLabPageProps) {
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

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#8ee0c1]">
              06. Interactive AI &amp; RAG Lab
            </p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
              Applied AI, taught
              <br />
              from first principles.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
            Inspect how I teach Retrieval-Augmented Generation (RAG) and multimodal agent design across NVIDIA DLI and RunTechSpace workshops.
          </p>
        </div>

        <div className="rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-[rgba(225,242,230,0.12)] pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#f3f5ef]">
                Interactive RAG Retrieval Trace Simulator
              </h2>
              <p className="mt-1 text-xs text-[#a7b4ad]">
                Pick a workshop prompt to inspect retrieved corpus chunks, similarity scores, and grounded output.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRunTrace}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#c9f36a] px-4 py-2 text-xs font-bold text-[#0b1010] hover:-translate-y-0.5 transition-transform cursor-pointer self-start md:self-auto"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Replay retrieval trace
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="RAG demo scenarios">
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
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#8ee0c1] text-[#0b1010]'
                      : 'border border-[rgba(225,242,230,0.16)] bg-[#0b1010] text-[#b5c2bb] hover:text-[#f3f5ef]'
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
                  className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[rgba(142,224,193,0.45)] bg-[#0b1010]'
                      : 'border-[rgba(225,242,230,0.1)] bg-[#0b1010]/50 opacity-55'
                  }`}
                >
                  <p className="font-mono text-xs font-bold text-[#8ee0c1]">
                    {stage.step}. {stage.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#a7b4ad]">
                    {stage.detail}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-5 lg:col-span-6">
              <p className="text-xs font-bold uppercase tracking-wider text-[#9fb0a7]">
                Prompt &amp; Top Retrieved Context
              </p>
              <p className="text-sm font-semibold text-[#f3f5ef]">“{scenario.query}”</p>
              <div className="divide-y divide-[rgba(225,242,230,0.1)] border-t border-[rgba(225,242,230,0.1)] pt-2">
                {scenario.chunks.map((chunk) => (
                  <div key={chunk.source} className="py-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#8ee0c1]">{chunk.source}</span>
                      <span className="tabular-nums text-[#c9f36a]">
                        Score {chunk.score}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#b5c2bb]">
                      {chunk.excerpt}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-5 lg:col-span-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#c9f36a]">
                  Grounded Synthesis Output
                </p>
                <p className="mt-3 text-base leading-relaxed text-[#f3f5ef]">
                  {scenario.groundedAnswer}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(225,242,230,0.1)] pt-4 font-mono text-xs tabular-nums text-[#9fb0a7]">
                <span>Latency: {scenario.latencyMs}ms</span>
                <span>Context budget: {scenario.tokensUsed} tokens</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {WORKSHOP_MODULES.map((mod) => (
            <article
              key={mod.title}
              className="rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-6"
            >
              <p className="text-xs font-bold text-[#8ee0c1]">{mod.audience}</p>
              <h3 className="mt-2 text-lg font-bold text-[#f3f5ef]">{mod.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#a7b4ad]">{mod.outcome}</p>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(225,242,230,0.12)] pt-6">
          <button
            type="button"
            onClick={() => onOpenPillarWork('ai')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#111a19] px-5 py-2.5 text-sm font-semibold text-[#f3f5ef] hover:border-[#8ee0c1] hover:text-[#8ee0c1] cursor-pointer"
          >
            See AI projects in Selected Work
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/collaborate')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            Book an AI workshop
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
