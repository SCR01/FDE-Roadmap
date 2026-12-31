import React from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CURRICULUM_CHAPTERS, LANDING_STATS } from "../data/curriculum";
import { AppPage } from "../types";
import { FieldManualCover } from "./FieldManualCover";
import { SiteFooter } from "./SiteFooter";

interface LandingPageProps {
  onNavigate: (page: AppPage) => void;
  onSelectChapter: (chapterId: string) => void;
  completedCheckpointIds: string[];
  isUnlocked: boolean;
}

const PILLARS = [
  {
    index: "01",
    heading: "Build systems that hold up",
    body: "Prototypes impress in demos. Production engineering demands typed APIs, idempotent writes, measurable evaluations, and retrieval pipelines grounded in real customer data.",
  },
  {
    index: "02",
    heading: "Deploy inside real constraints",
    body: "Enterprise environments come with private VPCs, legacy schemas, strict permissions, and zero patience for fragile setup scripts. Shipping reliably is half the craft.",
  },
  {
    index: "03",
    heading: "Solve the actual problem",
    body: "The best code fails if it automates the wrong workflow. Forward Deployed Engineers sit beside operators, scope sharp architectures, and measure success in outcomes.",
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onSelectChapter,
  completedCheckpointIds,
  isUnlocked,
}) => {
  const completedSet = new Set(completedCheckpointIds);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0]">
      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="mx-auto max-w-[1280px] px-6 pt-12 pb-16 md:px-10 md:pt-16 md:pb-24 lg:pt-20 lg:pb-28">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 animate-editorial-in">
              <p className="font-micro text-[#77737C]">
                The Forward Deployed Engineer Roadmap / 2027 Edition
              </p>

              <h1
                className="mt-6 font-editorial text-[clamp(3.1rem,6.8vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#17151B]"
                style={{ textWrap: "balance" }}
              >
                Build.{" "}
                <span className="italic font-normal text-[#32145C]">Deploy.</span>{" "}
                Solve.
              </h1>

              <p className="mt-7 max-w-[52ch] text-[1.0625rem] md:text-[1.125rem] leading-[1.68] text-[#4B4750]">
                From software engineer to Forward Deployed Engineer. Learn to build
                intelligent systems, deploy them into real environments, and solve
                problems that matter.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate("roadmap")}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2.5 bg-[#32145C] px-6 py-3 text-[14px] font-medium text-[#F7F5F0] transition-colors duration-150 hover:bg-[#431D78] cursor-pointer whitespace-nowrap"
                >
                  <span>Explore the roadmap</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate(isUnlocked ? "roadmap" : "unlock")}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#CFC8BA] bg-transparent px-6 py-3 text-[14px] font-medium text-[#17151B] transition-colors duration-150 hover:border-[#32145C] hover:text-[#32145C] cursor-pointer whitespace-nowrap"
                >
                  <span>{isUnlocked ? "Continue unlocked guide" : "Unlock the free guide"}</span>
                </button>
              </div>

              <p className="mt-6 text-[13px] text-[#77737C]">
                Free &amp; independent edition · No account required · Progress saved in your browser
              </p>
            </div>

            {/* Right Custom Field Manual Cover */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <FieldManualCover onClick={() => onNavigate("roadmap")} />
            </div>
          </div>
        </section>

        {/* HORIZONTAL EDITORIAL STATISTICS STRIP */}
        <section
          aria-label="Field guide overview metrics"
          className="border-y border-[#E3DED4] bg-[#FFFFFF]"
        >
          <div className="mx-auto grid max-w-[1280px] grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E3DED4] px-6 md:px-10">
            {LANDING_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`py-8 md:py-10 ${
                  idx % 2 === 1 ? "pl-6 md:pl-8" : "pr-6 md:pr-8"
                } ${idx > 0 ? "md:pl-8" : ""}`}
              >
                <p className="font-editorial text-[2.4rem] md:text-[2.75rem] leading-none tracking-[-0.03em] text-[#32145C] tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-2.5 text-[13.5px] font-medium text-[#17151B]">
                  {stat.label}
                </p>
                <p className="mt-1 text-[12.5px] text-[#77737C]">{stat.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* EDITORIAL INTRODUCTION */}
        <section
          id="introduction"
          className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-28"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="font-micro text-[#77737C]">Foreword · Why this guide exists</p>
              <h2
                className="mt-4 font-editorial text-[clamp(2rem,3.6vw,2.9rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#17151B]"
                style={{ textWrap: "balance" }}
              >
                Forward Deployed Engineering requires more than knowing how to code.
              </h2>

              <blockquote className="mt-10 border-t border-b border-[#E3DED4] py-6">
                <p className="font-editorial italic text-[1.35rem] leading-[1.45] text-[#32145C]">
                  “Production is the only classroom that never lies.”
                </p>
                <footer className="mt-3 text-[12.5px] text-[#77737C]">
                  Field Principle No. 01 · FDE 2027
                </footer>
              </blockquote>
            </div>

            <div className="lg:col-span-7 space-y-6 max-w-[66ch]">
              <p className="text-[1.03rem] leading-[1.78] text-[#2F2B34]">
                Most software engineering curricula optimize for clean abstractions,
                synthetic datasets, and isolated pull requests. Forward Deployed
                Engineering happens somewhere far messier: where an organization’s
                knowledge lives inside conflicting PDFs, APIs time out without warning,
                and a team needs a trustworthy system operating next week.
              </p>
              <p className="text-[1.03rem] leading-[1.78] text-[#4B4750]">
                This guide maps the twelve-week transition from strong generalist
                engineer to field-ready builder. Every chapter pairs curated primary
                documentation with one concrete engineering build and three verifiable
                checkpoints you can tick off as you ship.
              </p>

              <div className="mt-10 divide-y divide-[#E3DED4] border-t border-b border-[#E3DED4]">
                {PILLARS.map((pillar) => (
                  <div
                    key={pillar.index}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
                  >
                    <span className="font-mono text-[12px] text-[#77737C] sm:col-span-2 tabular-nums">
                      {pillar.index}
                    </span>
                    <div className="sm:col-span-10">
                      <h3 className="text-[15px] font-medium text-[#17151B]">
                        {pillar.heading}
                      </h3>
                      <p className="mt-1.5 text-[14.5px] leading-[1.65] text-[#5B5661]">
                        {pillar.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CURRICULUM TABLE OF CONTENTS PREVIEW */}
        <section
          aria-labelledby="toc-heading"
          className="border-t border-[#E3DED4] bg-[#FFFFFF]"
        >
          <div className="mx-auto max-w-[1280px] px-6 py-20 md:px-10 md:py-24">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E3DED4] pb-8 md:flex-row md:items-end">
              <div>
                <p className="font-micro text-[#77737C]">Table of contents</p>
                <h2
                  id="toc-heading"
                  className="mt-3 font-editorial text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#17151B]"
                >
                  Eight chapters, built sequentially.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigate("roadmap")}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#32145C] hover:text-[#17151B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open interactive roadmap</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="divide-y divide-[#E3DED4]">
              {CURRICULUM_CHAPTERS.map((chapter) => {
                const doneCount = chapter.checkpoints.filter((c) =>
                  completedSet.has(c.id)
                ).length;

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => onSelectChapter(chapter.id)}
                    className="group flex w-full flex-col gap-3 py-5 text-left transition-colors hover:bg-[#F7F5F0]/70 sm:flex-row sm:items-center sm:justify-between sm:px-3 cursor-pointer"
                  >
                    <div className="flex items-baseline gap-5 min-w-0">
                      <span className="font-mono text-[12px] text-[#77737C] tabular-nums shrink-0">
                        {chapter.number}
                      </span>
                      <div className="min-w-0">
                        <span className="font-editorial text-[1.25rem] md:text-[1.35rem] text-[#17151B] group-hover:text-[#32145C] transition-colors">
                          {chapter.title}
                        </span>
                        <span className="mt-0.5 block text-[13px] text-[#77737C] sm:hidden">
                          {chapter.timeline} · {doneCount}/3 complete
                        </span>
                      </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-8 shrink-0">
                      <span className="text-[13px] text-[#77737C] whitespace-nowrap">
                        {chapter.timeline}
                      </span>
                      <span className="font-mono text-[12px] text-[#77737C] tabular-nums w-10 text-right">
                        {doneCount}/3
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#77737C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#32145C]"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};
