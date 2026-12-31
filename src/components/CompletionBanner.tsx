import React from "react";
import { ArrowUpRight, Award, X } from "lucide-react";
import { X_PROFILE_HANDLE } from "../data/curriculum";

interface CompletionBannerProps {
  completedAt: string | null;
  onDismiss: () => void;
}

const CONFETTI_SPECKS = [
  { left: "6%", delay: "0s", color: "#B89AEF" },
  { left: "18%", delay: "0.4s", color: "#F7F5F0" },
  { left: "34%", delay: "0.8s", color: "#B89AEF" },
  { left: "52%", delay: "0.2s", color: "#F7F5F0" },
  { left: "68%", delay: "0.6s", color: "#B89AEF" },
  { left: "82%", delay: "0.9s", color: "#F7F5F0" },
  { left: "92%", delay: "0.35s", color: "#B89AEF" },
];

export const CompletionBanner: React.FC<CompletionBannerProps> = ({
  completedAt,
  onDismiss,
}) => {
  const formattedDate = completedAt
    ? new Date(completedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Today";

  const shareText = encodeURIComponent(
    `Just finished all 8 chapters and 24 checkpoints of FDE 2027 — The Field Guide by ${X_PROFILE_HANDLE}.`
  );
  const shareUrl = `https://x.com/intent/tweet?text=${shareText}`;

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative mb-8 overflow-hidden border border-[#32145C] bg-[#32145C] px-7 py-8 text-[#F7F5F0] sm:px-10"
    >
      {/* Subtle celebratory specks (disabled under prefers-reduced-motion) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONFETTI_SPECKS.map((speck, idx) => (
          <span
            key={idx}
            className="confetti-speck absolute top-0 h-1.5 w-1.5"
            style={{
              left: speck.left,
              backgroundColor: speck.color,
              animationDelay: speck.delay,
              opacity: 0.55,
            }}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss completion banner"
        className="absolute right-4 top-4 p-2 text-[#F7F5F0]/70 hover:text-[#F7F5F0] transition-colors cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#B89AEF]">
            <Award className="h-4 w-4" aria-hidden="true" />
            <span className="font-micro text-[#B89AEF]">
              Field Guide Completed · 24 / 24 Checkpoints
            </span>
          </div>
          <h2 className="mt-3 font-editorial text-[1.9rem] sm:text-[2.2rem] font-medium leading-[1.12] text-[#F7F5F0]">
            You completed <span className="italic text-[#B89AEF]">FDE 2027</span>.
          </h2>
          <p className="mt-2.5 max-w-[54ch] text-[14.5px] leading-[1.65] text-[#F7F5F0]/82">
            Finished on {formattedDate}. Every chapter, practical build, and field
            checkpoint is checked off. Ship your capstone publicly and share what you
            built.
          </p>
        </div>

        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#F7F5F0]/35 bg-[#FFFFFF]/10 px-5 py-2.5 text-[13.5px] font-medium text-[#F7F5F0] transition-colors hover:bg-[#F7F5F0] hover:text-[#32145C] whitespace-nowrap shrink-0"
        >
          <span>Share milestone on X</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};
