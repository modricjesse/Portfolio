import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { EXPERTISE_ITEMS, PROFILE } from '../data/portfolio';
import {
  isPillarHighlighted,
  type LensMode,
  type PillarKey,
} from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';

interface AboutSectionProps {
  onNavigate: (path: PagePath) => void;
}

export function AboutSection({ onNavigate }: AboutSectionProps) {
  const [aboutPortraitFailed, setAboutPortraitFailed] = useState(false);
  return (
    <section id="about" className="mx-auto max-w-[1160px] px-5 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
            01. The person behind the work
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
            Curious by nature.
            <br />
            Builder by practice.
          </h1>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
          Understand the system, strip away the jargon, and build something people can actually use.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="space-y-5 text-base leading-relaxed text-[#d7e1db] sm:text-lg">
            <p>
              My foundation is in <strong className="text-[#c9f36a]">Computer Science (UNN)</strong>, where my thesis explored integrating blockchain into an online hospital system for communicable diseases. Today, my work spans three connected lanes: shipping responsive web interfaces, teaching applied AI &amp; deep learning, and translating Web3 protocols into plain-English education and conversion copy.
            </p>
            <p>
              Whether I’m prototyping in Antigravity IDE, breaking down RAG pipelines in a university lab, or writing a Busha security thread on self-custody and Naira off-ramping, the goal stays consistent: make powerful technology usable.
            </p>
          </div>

          <dl className="mt-8 grid grid-cols-1 gap-6 border-t border-[rgba(225,242,230,0.12)] pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-[#c9f36a]">Base &amp; Next Chapter</dt>
              <dd className="mt-1 text-sm font-semibold text-[#f3f5ef]">
                Enugu → Lagos (Dec 2026)
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#c9f36a]">Degree</dt>
              <dd className="mt-1 text-sm font-semibold text-[#f3f5ef]">
                B.Sc. Computer Science, UNN
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#c9f36a]">Instructor Credential</dt>
              <dd className="mt-1 text-sm font-semibold text-[#f3f5ef]">
                NVIDIA DLI Certified Instructor
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[#c9f36a]">Workflow Stack</dt>
              <dd className="mt-1 text-sm font-semibold text-[#f3f5ef]">
                Antigravity · GitHub · Vercel
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[rgba(225,242,230,0.12)] pt-6">
            <button
              type="button"
              onClick={() => onNavigate('/expertise')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              Explore expertise
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/credentials')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#111a19] px-5 py-2.5 text-sm font-semibold text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer whitespace-nowrap"
            >
              View attached certificates
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] px-5 py-2.5 text-sm font-semibold text-[#8ee0c1] hover:border-[#8ee0c1] cursor-pointer whitespace-nowrap"
            >
              View selected work
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 sm:p-7 lg:col-span-5">
          <div>
            {!aboutPortraitFailed && (
              <div className="mb-6 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[rgba(225,242,230,0.12)] bg-[#0b1010]">
                <img
                  src={PROFILE.portraitUrl}
                  alt="Muodili Sopuluchukwu Jesse (Jesse Modric) in formal attire at University of Nigeria"
                  referrerPolicy="no-referrer"
                  onError={() => setAboutPortraitFailed(true)}
                  className="h-full w-full object-cover object-[56%_22%]"
                />
              </div>
            )}
            <blockquote className="font-display text-xl font-bold leading-snug tracking-tight text-[#f3f5ef] sm:text-2xl">
              “Technology is most powerful when people can understand it, use it, and build with it.”
            </blockquote>
            <p className="mt-3 text-xs font-medium text-[#a7b4ad]">
              Builder &amp; Educator Philosophy
            </p>
          </div>

          <div className="mt-8 border-t border-[rgba(225,242,230,0.12)] pt-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#c9f36a]">
                Certifications &amp; Core Training
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/credentials')}
                className="text-xs font-semibold text-[#8ee0c1] hover:text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Inspect certificates →
              </button>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#d7e1db]">
              {PROFILE.certifications.join(' · ')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

interface ExpertiseSectionProps {
  activeLens: LensMode;
  onOpenPillarWork: (pillar: PillarKey) => void;
  onNavigate: (path: PagePath) => void;
}

export function ExpertiseSection({
  activeLens,
  onOpenPillarWork,
  onNavigate,
}: ExpertiseSectionProps) {
  return (
    <section id="expertise" className="py-16 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
              02. What I bring
            </p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
              Four ways I
              <br />
              create value.
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
            A connected skill set for engineering teams, AI developer communities, and Web3 protocols. Select any capability card to open matching projects or book a collaboration.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {EXPERTISE_ITEMS.map((item) => {
            const highlighted = isPillarHighlighted(item.pillar, activeLens);
            const accentColor =
              item.pillar === 'build'
                ? 'text-[#c9f36a]'
                : item.pillar === 'ai'
                  ? 'text-[#8ee0c1]'
                  : 'text-[#ff9b70]';

            const isCopyItem = item.number === '04';
            const actionLabel = isCopyItem
              ? 'Book copywriting or mentoring'
              : item.pillar === 'build'
                ? 'See software builds'
                : item.pillar === 'ai'
                  ? 'See AI workshops & code'
                  : 'See Web3 campaigns';

            return (
              <button
                key={item.number}
                type="button"
                onClick={() =>
                  isCopyItem ? onNavigate('/collaborate') : onOpenPillarWork(item.pillar)
                }
                className={`group flex flex-col justify-between rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-7 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(201,243,106,0.45)] hover:bg-[#14201e] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c9f36a] ${
                  highlighted ? 'opacity-100' : 'opacity-40 hover:opacity-100'
                }`}
              >
                <div className={`flex items-center justify-between text-xs font-bold ${accentColor}`}>
                  <span>
                    {item.number}. {item.label}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-6">
                  <h2 className="text-xl font-bold tracking-tight text-[#f3f5ef]">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#a7b4ad]">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 border-t border-[rgba(225,242,230,0.1)] pt-4 text-xs font-bold text-[#f3f5ef] group-hover:text-[#c9f36a]">
                  {actionLabel} →
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(225,242,230,0.12)] pt-6">
          <button
            type="button"
            onClick={() => onNavigate('/toolkit')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#111a19] px-5 py-2.5 text-sm font-semibold text-[#f3f5ef] hover:border-[#c9f36a] hover:text-[#c9f36a] cursor-pointer"
          >
            Inspect technical toolkit
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/collaborate')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9f36a] px-5 py-2.5 text-sm font-bold text-[#0b1010] hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            Start a conversation
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
