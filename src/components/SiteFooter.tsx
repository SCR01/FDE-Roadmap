import React from "react";
import { ArrowUpRight } from "lucide-react";
import { X_PROFILE_HANDLE, X_PROFILE_URL } from "../data/curriculum";

interface SiteFooterProps {
  compact?: boolean;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ compact = false }) => {
  return (
    <footer
      className={`border-t border-[#E3DED4] bg-[#F7F5F0] ${
        compact ? "py-6" : "py-10"
      }`}
    >
      <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center md:px-10">
        <p className="text-[13px] text-[#77737C]">
          FDE 2027 · Independent educational guide.
        </p>

        <a
          href={X_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#32145C] hover:text-[#17151B] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Follow {X_PROFILE_HANDLE} on X</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
};
