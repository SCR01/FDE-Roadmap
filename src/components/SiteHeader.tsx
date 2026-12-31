import React, { useState } from "react";
import { X_PROFILE_URL } from "../data/curriculum";
import { AppPage } from "../types";

interface SiteHeaderProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  completedCount: number;
  totalCount: number;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  currentPage,
  onNavigate,
  completedCount,
  totalCount,
}) => {
  const [logoMissing, setLogoMissing] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E3DED4] bg-[#F7F5F0]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-6 md:px-10">
        {/* Left: FDE 2027 branding */}
        <button
          type="button"
          onClick={() => onNavigate("landing")}
          className="font-editorial text-[1.35rem] font-semibold tracking-[-0.02em] text-[#17151B] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#32145C] transition-colors"
        >
          FDE 2027
        </button>

        {/* Center: Minimal typography navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className={`relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              currentPage === "landing"
                ? "text-[#32145C]"
                : "text-[#77737C] hover:text-[#17151B]"
            }`}
          >
            Overview
            {currentPage === "landing" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-[#32145C]"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("roadmap")}
            className={`relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              currentPage === "roadmap"
                ? "text-[#32145C]"
                : "text-[#77737C] hover:text-[#17151B]"
            }`}
          >
            Roadmap
            {completedCount > 0 && (
              <span className="ml-1.5 font-mono text-[11px] text-[#77737C] tabular-nums">
                {completedCount}/{totalCount}
              </span>
            )}
            {currentPage === "roadmap" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-[#32145C]"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate("unlock")}
            className={`relative py-1 text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              currentPage === "unlock"
                ? "text-[#32145C]"
                : "text-[#77737C] hover:text-[#17151B]"
            }`}
          >
            Unlock guide
            {currentPage === "unlock" && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-[#32145C]"
              />
            )}
          </button>
        </nav>

        {/* Extreme Top-Right: Circular creator avatar linking to https://x.com/SCR01111 */}
        <a
          href={X_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          title="Visit SCR on X"
          aria-label="Visit SCR on X"
          className="group inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#CFC8BA] bg-[#FFFFFF] transition-all duration-150 hover:scale-105 hover:border-[#32145C] hover:ring-2 hover:ring-[#32145C]/20 focus-visible:outline-2 focus-visible:outline-[#32145C] focus-visible:outline-offset-2"
        >
          {!logoMissing ? (
            <img
              src="/assets/aistudio/image_80dad78e.png"
              alt="SCR creator logo"
              referrerPolicy="no-referrer"
              onError={() => setLogoMissing(true)}
              className="h-full w-full object-cover object-center block"
            />
          ) : (
            <span className="font-mono text-[10px] font-medium tracking-[0.06em] text-[#32145C] select-none">
              SCR
            </span>
          )}
        </a>
      </div>
    </header>
  );
};
