import React, { useState } from "react";
import { Menu } from "lucide-react";
import { CURRICULUM_CHAPTERS, TOTAL_CHECKPOINTS } from "../data/curriculum";
import { RoadmapProgress } from "../types";
import { ChapterPanel } from "./ChapterPanel";
import { CompletionBanner } from "./CompletionBanner";
import { RoadmapSidebar } from "./RoadmapSidebar";
import { SiteFooter } from "./SiteFooter";

interface RoadmapPageProps {
  progress: RoadmapProgress;
  onSelectChapter: (chapterId: string) => void;
  onToggleCheckpoint: (checkpointId: string) => void;
  onResetProgress: () => void;
  onDismissCelebration: () => void;
  onGoHome: () => void;
}

export const RoadmapPage: React.FC<RoadmapPageProps> = ({
  progress,
  onSelectChapter,
  onToggleCheckpoint,
  onResetProgress,
  onDismissCelebration,
  onGoHome,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeIndex = Math.max(
    0,
    CURRICULUM_CHAPTERS.findIndex((ch) => ch.id === progress.activeChapterId)
  );
  const activeChapter = CURRICULUM_CHAPTERS[activeIndex];
  const prevChapter = activeIndex > 0 ? CURRICULUM_CHAPTERS[activeIndex - 1] : undefined;
  const nextChapter =
    activeIndex < CURRICULUM_CHAPTERS.length - 1
      ? CURRICULUM_CHAPTERS[activeIndex + 1]
      : undefined;

  const completedCount = progress.completedCheckpointIds.length;
  const isAllComplete = completedCount >= TOTAL_CHECKPOINTS;
  const percent = Math.round((completedCount / TOTAL_CHECKPOINTS) * 100);

  const handleSelectChapter = (chapterId: string) => {
    onSelectChapter(chapterId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-[#F7F5F0]">
      {/* Mobile Chapter Picker Strip (keeps aggregate sticky height well below 15% of mobile viewport) */}
      <div className="flex items-center justify-between gap-4 border-b border-[#E3DED4] bg-[#FFFFFF] px-5 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 text-[13.5px] font-medium text-[#17151B] cursor-pointer"
        >
          <Menu className="h-4 w-4 text-[#32145C]" aria-hidden="true" />
          <span>
            Ch. {activeChapter.number} · {activeChapter.shortTitle}
          </span>
        </button>

        <span className="font-mono text-[12px] text-[#32145C] tabular-nums shrink-0">
          {percent}% ({completedCount}/{TOTAL_CHECKPOINTS})
        </span>
      </div>

      {/* Two-Column Editorial Workspace */}
      <div className="flex flex-1">
        <RoadmapSidebar
          activeChapterId={activeChapter.id}
          completedCheckpointIds={progress.completedCheckpointIds}
          onSelectChapter={handleSelectChapter}
          onResetProgress={onResetProgress}
          onGoHome={onGoHome}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-[920px] flex-1 px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
            {isAllComplete && !progress.celebrationDismissed && (
              <CompletionBanner
                completedAt={progress.completedAt}
                onDismiss={onDismissCelebration}
              />
            )}

            <ChapterPanel
              chapter={activeChapter}
              chapterIndex={activeIndex}
              totalChapters={CURRICULUM_CHAPTERS.length}
              completedCheckpointIds={progress.completedCheckpointIds}
              onToggleCheckpoint={onToggleCheckpoint}
              onPrevChapter={
                prevChapter ? () => handleSelectChapter(prevChapter.id) : undefined
              }
              onNextChapter={
                nextChapter ? () => handleSelectChapter(nextChapter.id) : undefined
              }
              prevChapterTitle={
                prevChapter ? `${prevChapter.number}. ${prevChapter.shortTitle}` : undefined
              }
              nextChapterTitle={
                nextChapter ? `${nextChapter.number}. ${nextChapter.shortTitle}` : undefined
              }
            />
          </main>

          <SiteFooter compact />
        </div>
      </div>
    </div>
  );
};
