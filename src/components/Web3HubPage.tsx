import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { PagePath } from '../utils/routerLogic';

interface Web3HubPageProps {
  onNavigate: (path: PagePath) => void;
}

interface ThreadTopic {
  id: string;
  ecosystem: string;
  title: string;
  summary: string;
  keyPoints: string[];
}

const THREAD_TOPICS: ThreadTopic[] = [
  {
    id: 'busha',
    ecosystem: 'Busha · Everyday Rails',
    title: 'Self-custody & local rails without friction',
    summary:
      'Helping retail users move confidently between local bank rails and BTC, ETH, SOL, and XLM with clear, actionable checklists.',
    keyPoints: [
      'Always match the exact deposit network (e.g. SOL vs ERC-20) before confirming transfers.',
      'Separate long-term cold storage from day-to-day liquidity balances.',
      'Use official in-app support channels only — never share OTPs or seed phrases with DM helpers.',
    ],
  },
  {
    id: 'cow-dao',
    ecosystem: 'CoW DAO · Intent Trading',
    title: 'How batch auctions protect traders from MEV',
    summary:
      'Instead of executing swaps blindly against a mempool, CoW Protocol routes signed user intents to competing solvers.',
    keyPoints: [
      'Coincidence of Wants (CoW) matches buyers and sellers directly peer-to-peer.',
      'Solvers compete to deliver surplus price improvement with uniform clearing prices.',
      'Traders pay fees in the sell token and avoid sandwich attacks.',
    ],
  },
  {
    id: '0g-pharos',
    ecosystem: '0G Labs & Pharos · Infrastructure',
    title: 'Modular data availability & high-throughput L1 primitives',
    summary:
      'Breaking down how decentralized AI pipelines (0G Labs), market dashboards (SoSoValue), and fast execution layers (Pharos) fit together.',
    keyPoints: [
      '0G separates storage and data availability lanes so on-chain AI workloads stay affordable.',
      'Pharos focuses on parallel execution and low-latency settlement.',
      'SoSoValue translates fragmented token flows into institutional-grade research.',
    ],
  },
];

interface SecurityQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const SECURITY_QUIZ: SecurityQuestion[] = [
  {
    prompt:
      'You receive a DM claiming your Busha or self-custody wallet needs "urgent KYC sync" via an external link asking for your 12-word phrase. What do you do?',
    options: [
      'Enter the phrase quickly so the account is not locked',
      'Ignore and block immediately — real teams never ask for seed phrases',
      'Send a partial 6-word hint to verify ownership',
    ],
    correctIndex: 1,
    explanation:
      'Never enter your recovery phrase anywhere outside your trusted hardware or wallet restore screen. Legitimate support teams never request seed words.',
  },
  {
    prompt:
      'Before bridging or sending USDC to an off-ramp wallet, which check prevents permanent loss?',
    options: [
      'Confirming the destination network matches the sender network (e.g., Base, Solana, or Stellar)',
      'Sending the maximum balance first so gas feels smaller',
      'Skipping memo/tag fields on Stellar (XLM) transfers',
    ],
    correctIndex: 0,
    explanation:
      'Mismatched chains or omitted Stellar memos are the #1 cause of stuck transfers. Always verify both network and memo with a tiny test send first.',
  },
];

export function Web3HubPage({ onNavigate }: Web3HubPageProps) {
  const [activeTopicId, setActiveTopicId] = useState<string>(THREAD_TOPICS[0].id);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const activeTopic =
    THREAD_TOPICS.find((t) => t.id === activeTopicId) ?? THREAD_TOPICS[0];

  return (
    <section className="bg-[#09090b] py-16 sm:py-24">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-14">
        <header className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93c5fd]">
              Busha Web3 Education &amp; Protocol Strategy
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-[#f4f4f0] sm:text-5xl text-balance">
              Turning protocol depth into plain English.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#a1a1aa]">
            Interactive breakdowns from my Busha educational series, CoW DAO / 0G Labs / Pharos
            coverage, and a quick crypto-security check.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {THREAD_TOPICS.map((topic) => {
              const selected = topic.id === activeTopic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveTopicId(topic.id)}
                  className={`w-full rounded-lg border p-5 text-left transition-colors duration-150 cursor-pointer ${
                    selected
                      ? 'border-white/[0.28] bg-[#16161b]'
                      : 'border-white/[0.08] bg-[#111114] hover:border-white/[0.18]'
                  }`}
                >
                  <p className="font-mono text-xs text-[#93c5fd]">{topic.ecosystem}</p>
                  <h2 className="mt-2 font-display text-lg font-semibold text-[#f4f4f0]">
                    {topic.title}
                  </h2>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-7 sm:p-8 lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-wider text-[#93c5fd]">
              {activeTopic.ecosystem}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#f4f4f0]">
              {activeTopic.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d4d4d8]">
              {activeTopic.summary}
            </p>
            <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-5 text-sm text-[#a1a1aa]">
              {activeTopic.keyPoints.map((point, idx) => (
                <li key={idx} className="flex gap-3">
                  <span className="font-mono text-xs tabular-nums text-[#93c5fd]">
                    0{idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-lg border border-white/[0.08] bg-[#111114] p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-[#f4f4f0]">
            Quick Crypto-Security Literacy Check
          </h2>
          <p className="mt-1 text-xs text-[#a1a1aa]">
            Test your instincts against common pitfalls covered in Busha community threads.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {SECURITY_QUIZ.map((q, qIdx) => {
              const chosen = answers[qIdx];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === q.correctIndex;
              return (
                <div
                  key={qIdx}
                  className="rounded-md border border-white/[0.08] bg-[#09090b] p-5"
                >
                  <p className="text-sm font-medium leading-relaxed text-[#f4f4f0]">
                    {qIdx + 1}. {q.prompt}
                  </p>
                  <div className="mt-4 space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = chosen === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                          }
                          className={`w-full rounded-md border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                            picked
                              ? optIdx === q.correctIndex
                                ? 'border-emerald-400/50 bg-emerald-400/10 text-[#f4f4f0]'
                                : 'border-amber-400/50 bg-amber-400/10 text-amber-100'
                              : 'border-white/[0.1] text-[#a1a1aa] hover:border-white/25 hover:text-[#f4f4f0]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {isAnswered && (
                    <div
                      role="status"
                      className={`mt-4 flex items-start gap-2 rounded-md border px-3 py-2.5 text-xs ${
                        isCorrect
                          ? 'border-emerald-400/40 bg-emerald-400/10 text-emerald-100'
                          : 'border-amber-400/40 bg-amber-400/10 text-amber-100'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-8">
          <button
            type="button"
            onClick={() => onNavigate('/work')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/[0.14] px-5 py-2.5 text-sm font-medium text-[#f4f4f0] transition-colors hover:border-white/30 cursor-pointer"
          >
            Inspect Web3 Builds (Prism, StellarForge, Xelma)
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/contact')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#f4f4f0] px-5 py-2.5 text-sm font-semibold text-[#09090b] transition-colors hover:bg-white cursor-pointer"
          >
            Commission Web3 Education or Strategy
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
