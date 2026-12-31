import React, { useState } from "react";
import coverArtwork from "../assets/images/fde_field_manual_cover_1798743565787.jpg";

interface FieldManualCoverProps {
  onClick?: () => void;
}

export const FieldManualCover: React.FC<FieldManualCoverProps> = ({ onClick }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-[360px] lg:max-w-[390px] select-none">
      {/* Subtle offset back-cover edge suggesting a thick sewn hardcover edition */}
      <div
        aria-hidden="true"
        className="absolute inset-y-[6px] -right-[7px] left-[10px] rounded-r-[3px] bg-[#E8E2D6] border border-[#CFC8BA]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-[3px] -right-[4px] left-[6px] rounded-r-[3px] bg-[#F2EEE6] border border-[#DDD7CB]"
      />

      <button
        type="button"
        onClick={onClick}
        aria-label="Open the FDE 2027 Field Guide roadmap"
        className="group relative block w-full aspect-[3/4] overflow-hidden rounded-r-[4px] rounded-l-[2px] bg-[#32145C] text-left book-cover-shadow transition-transform duration-200 ease-out hover:-translate-y-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#32145C] focus-visible:outline-offset-4"
      >
        {/* Edge-to-edge architectural lithograph print */}
        {!imageError ? (
          <img
            src={coverArtwork}
            alt="Architectural lithograph illustration depicting a stepped bridge connecting structural grid planes in ivory and lavender ink on deep aubergine"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="absolute inset-0 h-full w-full object-cover scale-[1.24] translate-y-[3%] transition-transform duration-500 ease-out group-hover:scale-[1.27]"
          />
        ) : (
          <div className="absolute inset-0 bg-[#32145C]">
            <svg
              aria-hidden="true"
              className="h-full w-full opacity-45"
              viewBox="0 0 360 480"
              fill="none"
            >
              <circle cx="110" cy="310" r="95" stroke="#B89AEF" strokeWidth="0.8" />
              <circle cx="110" cy="310" r="70" stroke="#B89AEF" strokeWidth="0.8" />
              <circle cx="250" cy="210" r="90" stroke="#F7F5F0" strokeWidth="0.7" />
              <line x1="70" y1="320" x2="280" y2="180" stroke="#F7F5F0" strokeWidth="2.5" />
            </svg>
          </div>
        )}

        {/* Measured top & bottom aubergine scrims so overlaid book typography is razor sharp */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[40%] bg-gradient-to-b from-[#32145C] via-[#32145C]/92 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[26%] bg-gradient-to-t from-[#260E47] via-[#260E47]/90 to-transparent"
        />

        {/* Delicate cloth-bound spine hinge */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[14px] book-spine-crease pointer-events-none"
        />

        {/* Fine-press inner hairline frame */}
        <div
          aria-hidden="true"
          className="absolute inset-[16px] left-[24px] border border-[#F7F5F0]/22 pointer-events-none"
        />

        {/* Real typographic cover composition */}
        <div className="relative z-10 flex h-full flex-col justify-between px-9 py-8 pl-10 text-[#F7F5F0]">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#F7F5F0]/20 pb-3">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#B89AEF]">
                Manual No. 01
              </span>
              <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#F7F5F0]/75 tabular-nums">
                2027 Ed.
              </span>
            </div>

            <div>
              <p className="font-editorial text-[2.35rem] leading-[0.98] tracking-[-0.02em] text-[#F7F5F0]">
                FDE 2027
              </p>
              <p className="mt-1.5 font-editorial italic text-[1.45rem] leading-[1.15] text-[#B89AEF]">
                The Field Guide
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="h-px w-full bg-[#F7F5F0]/22" />
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#F7F5F0]/70">
                  Independent Roadmap
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-[#F7F5F0]/90">
                  08 Chapters · 24 Checkpoints
                </p>
              </div>
              <span className="font-editorial text-lg tracking-[0.06em] text-[#B89AEF] shrink-0">
                SCR
              </span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};
