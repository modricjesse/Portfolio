import { useMemo, useState } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { PagePath } from '../utils/routerLogic';

export interface PrefillInquiryDraft {
  pillar: string;
  subject: string;
  message: string;
}

interface PlaygroundPageProps {
  onNavigate: (path: PagePath) => void;
  onSendBriefToCollaborate: (draft: PrefillInquiryDraft) => void;
}

const SCOPE_TRACKS = [
  { id: 'build', label: 'Web App / Prototype', days: 14, deliverable: 'React + TypeScript frontend deployed to Vercel' },
  { id: 'ai', label: 'NVIDIA DLI / RAG Workshop', days: 5, deliverable: 'Hands-on cohort syllabus + Python RAG lab notebooks' },
  { id: 'web3', label: 'Web3 Campaign & Copy', days: 7, deliverable: 'High-retention educational X thread series + onboarding copy' },
  { id: 'hybrid', label: 'Full Hybrid Launch', days: 21, deliverable: 'Product build, AI explainer workflow & launch narrative' },
] as const;

const URGENCY_OPTIONS = [
  { id: 'standard', label: 'Standard pace', multiplier: 1 },
  { id: 'sprint', label: 'Rapid sprint', multiplier: 0.7 },
] as const;

const TRIVIA_QUESTIONS = [
  {
    q: 'Which architecture did Jesse investigate in his UNN B.Sc. Computer Science thesis?',
    options: [
      'Blockchain integration into an online hospital for communicable diseases',
      'Autonomous drone logistics for warehouse inventory',
      '3D browser shader rendering for game engines',
    ],
    answer: 0,
  },
  {
    q: 'Which two hubs mark Jesse’s late-2026 relocation milestone?',
    options: ['Abuja → Kano', 'Enugu → Lagos', 'Port Harcourt → Ibadan'],
    answer: 1,
  },
  {
    q: 'Which football and combat interests appear in Jesse’s Beyond the Screen notes?',
    options: [
      'Formula 1 telemetry & chess boxing',
      'European football stats (Yamal, Mbappé, Haaland), badminton & UFC',
      'Baseball sabermetrics & rowing',
    ],
    answer: 1,
  },
];

export function PlaygroundPage({
  onNavigate,
  onSendBriefToCollaborate,
}: PlaygroundPageProps) {
  const [selectedTrack, setSelectedTrack] = useState<string>('build');
  const [urgency, setUrgency] = useState<'standard' | 'sprint'>('standard');
  const [projectGoal, setProjectGoal] = useState('');
  const [triviaAnswers, setTriviaAnswers] = useState<Record<number, number>>({});

  const track = SCOPE_TRACKS.find((t) => t.id === selectedTrack) ?? SCOPE_TRACKS[0];
  const mult = URGENCY_OPTIONS.find((u) => u.id === urgency)?.multiplier ?? 1;
  const estimatedDays = Math.max(3, Math.round(track.days * mult));

  const generatedSubject = `${track.label} (${estimatedDays}-day ${urgency})`;
  const generatedBrief = useMemo(() => {
    const goalText = projectGoal.trim()
      ? `Core objective: ${projectGoal.trim()}. `
      : 'Core objective: Ship a focused, practical milestone. ';
    return `${goalText}Target track: ${track.label}. Planned deliverable: ${track.deliverable} within ~${estimatedDays} days.`;
  }, [estimatedDays, projectGoal, track.deliverable, track.label]);

  const triviaScore = TRIVIA_QUESTIONS.reduce(
    (sum, item, idx) => (triviaAnswers[idx] === item.answer ? sum + 1 : sum),
    0,
  );

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6 space-y-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
              08. Interactive Playground
            </p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
              Scope an idea, or
              <br />
              test how well you know me.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
            Interactive project estimator that pre-fills your inquiry in the Collaboration Workspace, paired with a quick trivia round.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 sm:p-8 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c9f36a]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Interactive Brief Builder
            </div>
            <h2 className="mt-2 text-2xl font-bold text-[#f3f5ef]">
              Configure your collaboration sprint
            </h2>

            <div className="mt-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-[#d7e1db]">1. Choose track</p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SCOPE_TRACKS.map((opt) => {
                    const active = opt.id === selectedTrack;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedTrack(opt.id)}
                        className={`rounded-xl border px-4 py-3 text-left text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#c9f36a] bg-[#c9f36a] text-[#0b1010]'
                            : 'border-[rgba(225,242,230,0.16)] bg-[#0b1010] text-[#f3f5ef] hover:border-[#c9f36a]/50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#d7e1db]">2. Choose pace</p>
                <div className="mt-2 inline-flex rounded-lg border border-[rgba(225,242,230,0.16)] bg-[#0b1010] p-1">
                  {URGENCY_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setUrgency(opt.id)}
                      className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        urgency === opt.id
                          ? 'bg-[#8ee0c1] text-[#0b1010]'
                          : 'text-[#a7b4ad] hover:text-[#f3f5ef]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="pg-goal"
                  className="block text-xs font-semibold text-[#d7e1db]"
                >
                  3. What are you aiming to launch or teach? (Optional)
                </label>
                <input
                  id="pg-goal"
                  type="text"
                  value={projectGoal}
                  onChange={(e) => setProjectGoal(e.target.value)}
                  placeholder="e.g., Launch a DeFi explainer hub or run a 2-day RAG bootcamp"
                  className="mt-1.5 w-full rounded-lg border border-[rgba(225,242,230,0.18)] bg-[#0b1010] px-3.5 py-2.5 text-sm text-[#f3f5ef] focus:border-[#c9f36a] focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#9fb0a7]">Estimated Sprint Window</span>
                  <span className="font-bold tabular-nums text-[#c9f36a]">
                    ~{estimatedDays} days
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#d7e1db]">
                  {generatedBrief}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSendBriefToCollaborate({
                    pillar: track.id,
                    subject: generatedSubject,
                    message: generatedBrief,
                  })
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                Send this brief to Collaborate
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#f3f5ef]">Quick Portfolio Trivia</h2>
              <span className="font-mono text-xs font-bold tabular-nums text-[#8ee0c1]">
                Score: {triviaScore}/{TRIVIA_QUESTIONS.length}
              </span>
            </div>

            <div className="mt-5 space-y-5">
              {TRIVIA_QUESTIONS.map((item, qIdx) => {
                const picked = triviaAnswers[qIdx];
                return (
                  <div
                    key={qIdx}
                    className="rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010] p-4"
                  >
                    <p className="text-xs font-semibold leading-relaxed text-[#f3f5ef]">
                      {qIdx + 1}. {item.q}
                    </p>
                    <div className="mt-3 space-y-1.5">
                      {item.options.map((opt, optIdx) => {
                        const selected = picked === optIdx;
                        const isRight = optIdx === item.answer;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              setTriviaAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                            className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                              selected
                                ? isRight
                                  ? 'border-[#c9f36a] bg-[#c9f36a]/15 text-[#e7f8bc]'
                                  : 'border-[#ff9b70] bg-[#ff9b70]/15 text-[#ffd5c2]'
                                : 'border-[rgba(225,242,230,0.12)] text-[#a7b4ad] hover:text-[#f3f5ef]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 border-t border-[rgba(225,242,230,0.12)] pt-4">
              <button
                type="button"
                onClick={() => onNavigate('/work')}
                className="text-xs font-bold text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer"
              >
                Browse all projects &amp; GitHub repos →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
