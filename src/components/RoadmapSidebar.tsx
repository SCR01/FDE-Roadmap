import React, { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { CURRICULUM_CHAPTERS, TOTAL_CHECKPOINTS } from "../data/curriculum";

interface RoadmapSidebarProps {
  activeChapterId: string;
  completedCheckpointIds: string[];
  onSelectChapter: (chapterId: string) => void;
  onResetProgress: () => void;
  onGoHome: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const RoadmapSidebar: React.FC<RoadmapSidebarProps> = ({
  activeChapterId,
  completedCheckpointIds,
  onSelectChapter,
  onResetProgress,
  onGoHome,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const completedSet = new Set(completedCheckpointIds);
  const completedCount = completedCheckpointIds.length;
  const percent = Math.round((completedCount / TOTAL_CHECKPOINTS) * 100);

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmingReset(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F7F5F0]">
      {/* Branding + Mobile Close */}
      <div className="flex items-center justify-between border-b border-[#E3DED4] px-6 py-5">
        <button
          type="button"
          onClick={onGoHome}
          className="text-left group cursor-pointer"
        >
          <span className="block font-editorial text-[1.45rem] font-semibold leading-none tracking-[-0.02em] text-[#17151B] group-hover:text-[#32145C] transition-colors">
            FDE 2027
          </span>
          <span className="mt-1.5 block font-micro text-[10px] text-[#77737C]">
            The Field Guide
          </span>
        </button>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close chapters menu"
            className="lg:hidden p-2 text-[#77737C] hover:text-[#17151B] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Overall Progress Meter */}
      <div className="border-b border-[#E3DED4] px-6 py-6">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-micro text-[#77737C]">Overall progress</span>
          <span className="font-editorial text-[1.85rem] leading-none text-[#32145C] tabular-nums">
            {percent}%
          </span>
        </div>

        <div
          className="mt-3.5 h-[4px] w-full overflow-hidden bg-[#E3DED4]"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Overall roadmap progress: ${completedCount} of ${TOTAL_CHECKPOINTS} checkpoints complete`}
        >
          <div
            className="h-full bg-[#32145C] transition-all duration-300 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>

        <p className="mt-2.5 font-mono text-[11.5px] text-[#77737C] tabular-nums">
          {String(completedCount).padStart(2, "0")} / {TOTAL_CHECKPOINTS} checkpoints completed
        </p>
      </div>

      {/* Eight Chapter Navigation Items */}
      <nav aria-label="Chapters" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-0.5">
          {CURRICULUM_CHAPTERS.map((chapter) => {
            const doneCount = chapter.checkpoints.filter((c) =>
              completedSet.has(c.id)
            ).length;
            const isComplete = doneCount === chapter.checkpoints.length;
            const isActive = chapter.id === activeChapterId;

            return (
              <li key={chapter.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectChapter(chapter.id);
                    onCloseMobile?.();
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={`group flex w-full items-start justify-between gap-3 px-3 py-3 text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#FFFFFF] text-[#17151B]"
                      : "text-[#5B5661] hover:bg-[#EFECE5] hover:text-[#17151B]"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`font-mono text-[11.5px] mt-0.5 tabular-nums shrink-0 ${
                        isActive ? "text-[#32145C] font-medium" : "text-[#77737C]"
                      }`}
                    >
                      {chapter.number}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`block text-[13.5px] leading-[1.35] truncate ${
                          isActive ? "font-medium text-[#17151B]" : "font-normal"
                        }`}
                      >
                        {chapter.shortTitle}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] text-[#77737C]">
                        {chapter.timeline}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] tabular-nums shrink-0 ${
                      isComplete
                        ? "text-[#32145C] font-medium"
                        : "text-[#77737C]"
                    }`}
                  >
                    {isComplete ? (
                      <Check className="h-3.5 w-3.5 text-[#32145C]" aria-hidden="true" />
                    ) : null}
                    <span>{doneCount}/3</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Reset Progress Action (inline confirmation — no window.confirm) */}
      <div className="border-t border-[#E3DED4] px-6 py-4">
        {!confirmingReset ? (
          <button
            type="button"
            disabled={completedCount === 0}
            onClick={() => setConfirmingReset(true)}
            className={`inline-flex min-h-[38px] items-center gap-2 text-[12.5px] transition-colors ${
              completedCount === 0
                ? "text-[#A7A2AC] cursor-not-allowed"
                : "text-[#77737C] hover:text-[#8B2635] cursor-pointer"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset progress</span>
          </button>
        ) : (
          <div className="space-y-2.5">
            <p className="text-[12.5px] leading-snug text-[#17151B]">
              Clear all {completedCount} completed checkpoints?
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="bg-[#8B2635] px-3 py-1.5 text-[12px] font-medium text-[#FFFFFF] hover:opacity-90 cursor-pointer"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="text-[12px] font-medium text-[#77737C] hover:text-[#17151B] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-[300px] xl:w-[320px] shrink-0 border-r border-[#E3DED4] bg-[#F7F5F0]">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Close overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-[#17151B]/45 cursor-pointer"
          />
          <aside className="relative z-10 w-[86vw] max-w-[320px] h-full border-r border-[#E3DED4] bg-[#F7F5F0]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
