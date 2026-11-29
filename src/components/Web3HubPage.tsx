import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { PillarKey } from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';

interface Web3HubPageProps {
  onNavigate: (path: PagePath) => void;
  onOpenPillarWork: (pillar: PillarKey) => void;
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
    title: 'Self-custody & Naira on/off-ramping without friction',
    summary:
      'Helping Nigerian retail users move confidently between local bank rails and BTC, ETH, SOL, and XLM with zero guesswork.',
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
    ecosystem: '0G Labs & Pharos · Infra',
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
    prompt: 'You receive a DM claiming your Busha or self-custody wallet needs "urgent KYC sync" via an external link asking for your 12-word phrase. What do you do?',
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
    prompt: 'Before bridging or sending USDC to a Naira off-ramp wallet, which check prevents permanent loss?',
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

export function Web3HubPage({ onNavigate, onOpenPillarWork }: Web3HubPageProps) {
  const [activeTopicId, setActiveTopicId] = useState<string>(THREAD_TOPICS[0].id);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const activeTopic =
    THREAD_TOPICS.find((t) => t.id === activeTopicId) ?? THREAD_TOPICS[0];

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#ff9b70]">
              07. Web3 &amp; Busha Strategy Hub
            </p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
              Turning protocol depth
              <br />
              into plain English.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
            Interactive breakdowns from my Busha educational series, CoW DAO / 0G Labs / Pharos coverage, and a quick crypto-security check.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {THREAD_TOPICS.map((topic) => {
              const selected = topic.id === activeTopic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveTopicId(topic.id)}
                  className={`w-full rounded-2xl border p-5 text-left transition-all duration-150 cursor-pointer ${
                    selected
                      ? 'border-[rgba(255,155,112,0.55)] bg-[#14201e]'
                      : 'border-[rgba(225,242,230,0.13)] bg-[#111a19] hover:border-[rgba(255,155,112,0.35)]'
                  }`}
                >
                  <p className="text-xs font-bold text-[#ff9b70]">{topic.ecosystem}</p>
                  <h2 className="mt-2 text-lg font-bold text-[#f3f5ef]">{topic.title}</h2>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 sm:p-8 lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-wider text-[#ff9b70]">
              {activeTopic.ecosystem}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#f3f5ef]">{activeTopic.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#d7e1db]">
              {activeTopic.summary}
            </p>
            <ul className="mt-6 space-y-3 border-t border-[rgba(225,242,230,0.12)] pt-5 text-sm text-[#c8d4cd]">
              {activeTopic.keyPoints.map((point, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="font-mono text-xs font-bold text-[#ff9b70]">
                    0{idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#f3f5ef]">
            Quick Crypto-Security Literacy Check
          </h2>
          <p className="mt-1 text-xs text-[#a7b4ad]">
            Test your instincts against the common pitfalls we highlight in Busha community threads.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {SECURITY_QUIZ.map((q, qIdx) => {
              const chosen = answers[qIdx];
              const isAnswered = chosen !== undefined;
              const isCorrect = chosen === q.correctIndex;
              return (
                <div
                  key={qIdx}
                  className="rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-5"
                >
                  <p className="text-sm font-semibold leading-relaxed text-[#f3f5ef]">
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
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                            picked
                              ? optIdx === q.correctIndex
                                ? 'border-[#c9f36a] bg-[#c9f36a]/15 text-[#f3f5ef]'
                                : 'border-[#ff9b70] bg-[#ff9b70]/15 text-[#ffd5c2]'
                              : 'border-[rgba(225,242,230,0.14)] text-[#b5c2bb] hover:border-[rgba(225,242,230,0.3)] hover:text-[#f3f5ef]'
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
                      className={`mt-4 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                        isCorrect
                          ? 'border-[#c9f36a]/40 bg-[#c9f36a]/10 text-[#e7f8bc]'
                          : 'border-[#ff9b70]/40 bg-[#ff9b70]/10 text-[#ffd5c2]'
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

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(225,242,230,0.12)] pt-6">
          <button
            type="button"
            onClick={() => onOpenPillarWork('web3')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#111a19] px-5 py-2.5 text-sm font-semibold text-[#f3f5ef] hover:border-[#ff9b70] hover:text-[#ff9b70] cursor-pointer"
          >
            See Web3 projects in Selected Work
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/collaborate')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            Commission Web3 copy or threads
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
