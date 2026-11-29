import { ArrowUpRight } from 'lucide-react';
import { EXPERTISE_ITEMS, PROFILE } from '../data/portfolio';
import { isPillarHighlighted, type LensMode } from '../utils/portfolioLogic';

interface AboutAndExpertiseProps {
  activeLens: LensMode;
}

export function AboutAndExpertise({ activeLens }: AboutAndExpertiseProps) {
  return (
    <>
      <section id="about" className="mx-auto max-w-[1160px] px-5 py-20 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
              01. The person behind the work
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
              Curious by nature.
              <br />
              Builder by practice.
            </h2>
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
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[rgba(225,242,230,0.14)] bg-[#111a19] p-8 lg:col-span-5">
            <div>
              <blockquote className="font-display text-2xl font-bold leading-snug tracking-tight text-[#f3f5ef]">
                “Technology is most powerful when people can understand it, use it, and build with it.”
              </blockquote>
              <p className="mt-4 text-xs font-medium text-[#a7b4ad]">
                Builder &amp; Educator Philosophy
              </p>
            </div>

            <div className="mt-8 border-t border-[rgba(225,242,230,0.12)] pt-5">
              <p className="text-xs font-semibold text-[#c9f36a]">
                Certifications &amp; Core Training
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#d7e1db]">
                {PROFILE.certifications.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="expertise"
        className="border-t border-[rgba(225,242,230,0.13)] py-20"
      >
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-wide text-[#c9f36a]">
                02. What I bring
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#f3f5ef] sm:text-5xl text-balance">
                Four ways I
                <br />
                create value.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#a7b4ad]">
              A connected skill set for engineering teams, AI developer communities, and Web3 protocols.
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

              return (
                <article
                  key={item.number}
                  className={`flex flex-col justify-between rounded-2xl border border-[rgba(225,242,230,0.13)] bg-[#111a19] p-7 transition-opacity duration-200 ${
                    highlighted ? 'opacity-100' : 'opacity-35'
                  }`}
                >
                  <div className={`flex items-center justify-between text-xs font-bold ${accentColor}`}>
                    <span>
                      {item.number}. {item.label}
                    </span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="mt-6">
                    <h3 className="text-xl font-bold tracking-tight text-[#f3f5ef]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#a7b4ad]">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
