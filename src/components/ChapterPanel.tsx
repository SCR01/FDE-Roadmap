import React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { Chapter } from "../types";

interface ChapterPanelProps {
  chapter: Chapter;
  chapterIndex: number;
  totalChapters: number;
  completedCheckpointIds: string[];
  onToggleCheckpoint: (checkpointId: string) => void;
  onPrevChapter?: () => void;
  onNextChapter?: () => void;
  prevChapterTitle?: string;
  nextChapterTitle?: string;
}

export const ChapterPanel: React.FC<ChapterPanelProps> = ({
  chapter,
  chapterIndex,
  totalChapters,
  completedCheckpointIds,
  onToggleCheckpoint,
  onPrevChapter,
  onNextChapter,
  prevChapterTitle,
  nextChapterTitle,
}) => {
  const completedSet = new Set(completedCheckpointIds);
  const doneInChapter = chapter.checkpoints.filter((c) =>
    completedSet.has(c.id)
  ).length;

  return (
    <article
      key={chapter.id}
      className="animate-editorial-in border border-[#E3DED4] bg-[#FFFFFF] px-6 py-8 sm:px-10 sm:py-12 md:px-14 md:py-14"
    >
      {/* 1. Chapter Number & Suggested Timeline */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3DED4] pb-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-micro text-[#77737C]">
          <span className="text-[#32145C]">Chapter {chapter.number}</span>
          <span aria-hidden="true" className="text-[#CFC8BA]">
            ·
          </span>
          <span>{chapter.timeline}</span>
          <span aria-hidden="true" className="hidden sm:inline text-[#CFC8BA]">
            ·
          </span>
          <span className="hidden sm:inline">{chapter.focusArea}</span>
        </div>

        <span className="font-mono text-[12px] text-[#77737C] tabular-nums">
          {doneInChapter}/3 checkpoints
        </span>
      </div>

      {/* 2. Large Serif Chapter Heading */}
      <header className="mt-8">
        <h1
          className="font-editorial text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#17151B]"
          style={{ textWrap: "balance" }}
        >
          {chapter.title}
        </h1>

        {/* 3. Short Learning Objective */}
        <p className="mt-5 max-w-[66ch] text-[1.08rem] leading-[1.68] text-[#332E38]">
          {chapter.objective}
        </p>

        <p className="mt-4 max-w-[66ch] text-[0.95rem] leading-[1.72] text-[#605B66]">
          {chapter.introParagraph}
        </p>

        {/* Quiet Editorial Field Note */}
        <div className="mt-7 border-y border-[#E3DED4] py-4 max-w-[66ch]">
          <p className="text-[13.5px] leading-[1.65] text-[#5B5661]">
            <span className="font-medium text-[#32145C]">Field note — </span>
            <span className="italic font-editorial text-[1.02rem] text-[#2F2B34]">
              {chapter.fieldNote}
            </span>
          </p>
        </div>
      </header>

      {/* 4. READ & LEARN */}
      <section className="mt-12" aria-labelledby={`read-${chapter.id}`}>
        <div className="flex items-baseline justify-between gap-4 border-b border-[#17151B]/12 pb-3">
          <h2 id={`read-${chapter.id}`} className="font-micro text-[#32145C]">
            Read &amp; learn
          </h2>
          <span className="text-[12px] text-[#77737C] tabular-nums">
            {chapter.resources.length} curated resources
          </span>
        </div>

        <ul className="divide-y divide-[#E3DED4]">
          {chapter.resources.map((resource) => (
            <li key={resource.id}>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-5 py-5 transition-colors hover:bg-[#F7F5F0]/60 sm:px-3 sm:-mx-3"
              >
                <div className="min-w-0">
                  <h3 className="text-[15.5px] font-medium text-[#17151B] group-hover:text-[#32145C] transition-colors">
                    {resource.title}
                  </h3>
                  <p className="mt-1 text-[12.5px] text-[#77737C]">
                    <span>{resource.source}</span>
                    <span aria-hidden="true" className="mx-1.5 text-[#CFC8BA]">
                      ·
                    </span>
                    <span>{resource.type}</span>
                  </p>
                  <p className="mt-2 max-w-[62ch] text-[14px] leading-[1.6] text-[#5B5661]">
                    {resource.note}
                  </p>
                </div>

                <ArrowUpRight
                  className="mt-1 h-4 w-4 text-[#77737C] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#32145C]"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. BUILD THIS */}
      <section className="mt-12" aria-labelledby={`build-${chapter.id}`}>
        <div className="flex items-baseline justify-between gap-4 border-b border-[#17151B]/12 pb-3">
          <h2 id={`build-${chapter.id}`} className="font-micro text-[#32145C]">
            Build this
          </h2>
          <span className="text-[12px] text-[#77737C] tabular-nums">
            Estimated {chapter.build.estimatedTime}
          </span>
        </div>

        <div className="mt-5 border border-[#E3DED4] bg-[#F7F5F0] p-6 sm:p-8">
          <h3 className="font-editorial text-[1.55rem] font-medium leading-[1.2] text-[#17151B]">
            {chapter.build.title}
          </h3>
          <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.7] text-[#3F3A45]">
            {chapter.build.summary}
          </p>

          <div className="mt-6">
            <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#77737C]">
              Key deliverables
            </p>
            <ul className="mt-3 space-y-2.5">
              {chapter.build.deliverables.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-[14.5px] leading-[1.55] text-[#2F2B34]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#B89AEF]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 border-t border-[#E3DED4] pt-4 text-[13px] text-[#605B66]">
            <span className="font-medium text-[#17151B]">Suggested stack: </span>
            <span>{chapter.build.stack}</span>
          </div>
        </div>
      </section>

      {/* 6. YOU ARE DONE WHEN YOU CAN */}
      <section className="mt-12" aria-labelledby={`done-${chapter.id}`}>
        <div className="flex items-baseline justify-between gap-4 border-b border-[#17151B]/12 pb-3">
          <h2 id={`done-${chapter.id}`} className="font-micro text-[#32145C]">
            You are done when you can
          </h2>
          <span
            className={`font-mono text-[12px] tabular-nums ${
              doneInChapter === 3 ? "text-[#32145C] font-medium" : "text-[#77737C]"
            }`}
          >
            {doneInChapter === 3 ? "Chapter complete" : `${doneInChapter} of 3 complete`}
          </span>
        </div>

        <ul className="mt-4 divide-y divide-[#E3DED4] border border-[#E3DED4]">
          {chapter.checkpoints.map((checkpoint) => {
            const isChecked = completedSet.has(checkpoint.id);

            return (
              <li key={checkpoint.id}>
                <label
                  className={`flex min-h-[58px] cursor-pointer items-start gap-4 px-5 py-4 transition-colors ${
                    isChecked
                      ? "bg-[#32145C]/[0.035]"
                      : "bg-[#FFFFFF] hover:bg-[#F7F5F0]/75"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleCheckpoint(checkpoint.id)}
                    className="sr-only peer"
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-[#32145C] peer-focus-visible:outline-offset-2 ${
                      isChecked
                        ? "border-[#32145C] bg-[#32145C] text-[#F7F5F0]"
                        : "border-[#BFB7C6] bg-[#FFFFFF]"
                    }`}
                  >
                    {isChecked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                  </span>

                  <span
                    className={`text-[14.5px] leading-[1.6] transition-colors ${
                      isChecked
                        ? "text-[#6D6773] line-through decoration-[#B89AEF]"
                        : "text-[#17151B]"
                    }`}
                  >
                    {checkpoint.label}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Chapter Pagination */}
      <nav
        aria-label="Chapter pagination"
        className="mt-14 flex flex-col gap-4 border-t border-[#E3DED4] pt-7 sm:flex-row sm:items-center sm:justify-between"
      >
        {onPrevChapter ? (
          <button
            type="button"
            onClick={onPrevChapter}
            className="group flex items-center gap-3 text-left cursor-pointer"
          >
            <ArrowLeft
              className="h-4 w-4 text-[#77737C] transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-[#32145C]"
              aria-hidden="true"
            />
            <div>
              <span className="block font-micro text-[10px] text-[#77737C]">
                Previous chapter
              </span>
              <span className="mt-0.5 block text-[14px] font-medium text-[#17151B] group-hover:text-[#32145C] transition-colors">
                {prevChapterTitle}
              </span>
            </div>
          </button>
        ) : (
          <div className="text-[12.5px] text-[#77737C]">
            Start of roadmap ({chapterIndex + 1} of {totalChapters})
          </div>
        )}

        {onNextChapter ? (
          <button
            type="button"
            onClick={onNextChapter}
            className="group flex items-center justify-end gap-3 text-right cursor-pointer"
          >
            <div>
              <span className="block font-micro text-[10px] text-[#77737C]">
                Next chapter
              </span>
              <span className="mt-0.5 block text-[14px] font-medium text-[#17151B] group-hover:text-[#32145C] transition-colors">
                {nextChapterTitle}
              </span>
            </div>
            <ArrowRight
              className="h-4 w-4 text-[#77737C] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#32145C]"
              aria-hidden="true"
            />
          </button>
        ) : (
          <div className="text-right text-[12.5px] text-[#77737C]">
            Final chapter ({chapterIndex + 1} of {totalChapters})
          </div>
        )}
      </nav>
    </article>
  );
};
