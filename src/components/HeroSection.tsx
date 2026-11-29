import { ArrowDownRight, ArrowUpRight, Copy } from 'lucide-react';
import { HERO_PILLARS, PROFILE } from '../data/portfolio';
import type { PillarKey } from '../utils/portfolioLogic';
import type { PagePath } from '../utils/routerLogic';

interface HeroSectionProps {
  onCopyEmail: () => void;
  onNavigate: (path: PagePath) => void;
  onOpenPillarWork: (pillar: PillarKey) => void;
}

export function HeroSection({
  onCopyEmail,
  onNavigate,
  onOpenPillarWork,
}: HeroSectionProps) {
  const handleRouteClick = (e: React.MouseEvent<HTMLAnchorElement>, path: PagePath) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <section id="top" className="mx-auto max-w-[1160px] px-5 pt-10 pb-12 sm:px-6 lg:pt-14 lg:pb-14">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-sm font-semibold text-[#c9f36a] tracking-wide">
              {PROFILE.eyebrow} <span aria-hidden="true">·</span>{' '}
              <span className="text-[#b8c6be] font-normal">{PROFILE.locationLine}</span>
            </p>

            <h1 className="mt-4 text-[clamp(2.5rem,5vw,4.35rem)] font-extrabold leading-[0.98] tracking-tight text-[#f3f5ef] text-balance">
              {PROFILE.headlineTop}
              <br />
              <span className="text-[#c9f36a]">{PROFILE.headlineAccent}</span>
            </h1>

            <p className="mt-5 max-w-[62ch] text-base leading-relaxed text-[#b5c2bb] sm:text-lg">
              {PROFILE.lead}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <a
                href="/work"
                onClick={(e) => handleRouteClick(e, '/work')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#c9f36a] px-6 py-3 text-sm font-bold text-[#0b1010] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9f36a]"
              >
                Explore selected work
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="/collaborate"
                onClick={(e) => handleRouteClick(e, '/collaborate')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[rgba(225,242,230,0.2)] bg-[#111a19] px-5 py-3 text-sm font-semibold text-[#f3f5ef] transition-colors duration-150 hover:border-[#c9f36a] hover:text-[#c9f36a] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c9f36a]"
              >
                Start a conversation
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[rgba(225,242,230,0.12)] pt-4 text-sm text-[#c6d2cb]">
            {PROFILE.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium transition-colors duration-150 hover:text-[#c9f36a] underline decoration-[rgba(225,242,230,0.22)] underline-offset-4 whitespace-nowrap"
              >
                {social.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
            <button
              type="button"
              onClick={onCopyEmail}
              className="inline-flex min-h-[40px] items-center gap-1.5 font-medium text-[#c9f36a] transition-colors duration-150 hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy {PROFILE.email}
            </button>
          </div>
        </div>

        <aside
          aria-label="Jesse Modric Hybrid Discipline Overview"
          className="flex flex-col justify-between rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between text-xs font-mono text-[#9fb0a7]">
            <span>{PROFILE.handle}</span>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="font-semibold text-[#c9f36a] hover:underline underline-offset-4 cursor-pointer"
            >
              B.Sc. CS, UNN →
            </button>
          </div>

          <div className="my-5 flex items-center justify-center rounded-xl border border-[rgba(225,242,230,0.1)] bg-[#0b1010] p-5">
            <svg
              viewBox="0 0 360 270"
              className="h-auto w-full max-w-[330px]"
              role="img"
              aria-label="Diagram showing intersection of Software Engineering, NVIDIA DLI AI Education, and Web3 Strategy"
            >
              <defs>
                <pattern id="gridPattern" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="rgba(225,242,230,0.06)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="360" height="270" rx="10" fill="url(#gridPattern)" />
              <circle
                cx="180"
                cy="92"
                r="62"
                fill="rgba(201,243,106,0.07)"
                stroke="#c9f36a"
                strokeWidth="1.5"
              />
              <circle
                cx="132"
                cy="172"
                r="62"
                fill="rgba(142,224,193,0.06)"
                stroke="#8ee0c1"
                strokeWidth="1.5"
              />
              <circle
                cx="228"
                cy="172"
                r="62"
                fill="rgba(255,155,112,0.06)"
                stroke="#ff9b70"
                strokeWidth="1.5"
              />
              <circle cx="180" cy="146" r="21" fill="#c9f36a" />
              <text
                x="180"
                y="151"
                textAnchor="middle"
                fill="#0b1010"
                fontSize="12"
                fontWeight="800"
                fontFamily="Bricolage Grotesque, sans-serif"
              >
                JM
              </text>
              <text
                x="180"
                y="64"
                textAnchor="middle"
                fill="#c9f36a"
                fontSize="11"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                BUILD · DEV
              </text>
              <text
                x="120"
                y="196"
                textAnchor="middle"
                fill="#8ee0c1"
                fontSize="11"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                TEACH · AI
              </text>
              <text
                x="238"
                y="196"
                textAnchor="middle"
                fill="#ff9b70"
                fontSize="11"
                fontWeight="700"
                fontFamily="JetBrains Mono, monospace"
              >
                WEB3 · COPY
              </text>
            </svg>
          </div>

          <div className="space-y-1.5 border-t border-[rgba(225,242,230,0.12)] pt-4">
            <div className="text-sm font-semibold text-[#f3f5ef]">{PROFILE.fullName}</div>
            <p className="text-xs leading-relaxed text-[#a7b4ad]">
              NVIDIA DLI Instructor <span aria-hidden="true">·</span> Busha Web3 Educator{' '}
              <span aria-hidden="true">·</span> Enugu to Lagos (Dec 2026)
            </p>
          </div>
        </aside>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[rgba(225,242,230,0.13)] pt-6 md:grid-cols-3">
        {HERO_PILLARS.map((item) => {
          const accentClass =
            item.pillar === 'build'
              ? 'text-[#c9f36a]'
              : item.pillar === 'ai'
                ? 'text-[#8ee0c1]'
                : 'text-[#ff9b70]';
          return (
            <button
              key={item.pillar}
              type="button"
              onClick={() => onOpenPillarWork(item.pillar)}
              className="group rounded-xl border border-transparent p-3 -m-3 text-left transition-colors duration-150 hover:border-[rgba(225,242,230,0.14)] hover:bg-[#111a19] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c9f36a]"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className={`font-sans text-sm font-bold ${accentClass}`}>{item.title}</h2>
                <ArrowUpRight
                  className="h-3.5 w-3.5 text-[#9fb0a7] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#c9f36a]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-1 text-sm text-[#a7b4ad]">{item.description}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
