"use client";

import React from "react";

export function TatweerLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        className={compact ? "h-6 w-auto" : "h-8 w-auto"}
        viewBox="0 0 64 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="4" height="4" fill="#94A3B8" />
        <rect x="9" y="0" width="7" height="7" fill="#CBD5E1" />
        <rect x="4" y="10" width="5" height="5" fill="#94A3B8" />
        <rect x="13" y="12" width="11" height="10" fill="#CBD5E1" />
        <rect x="28" y="12" width="32" height="10" fill="#E2E8F0" />
        <rect x="13" y="27" width="19" height="43" fill="#0052CC" />
        <polygon points="39,27 60,27 60,58 48,70 39,70" fill="#009CE6" />
      </svg>
      <div className="leading-none">
        <div
          className={`font-extrabold tracking-[0.2em] text-white ${
            compact ? "text-xs" : "text-sm sm:text-base"
          }`}
        >
          TATWEER
        </div>
        {!compact && (
          <div className="text-[9px] tracking-[0.16em] text-slate-300 mt-0.5 uppercase">
            AI &amp; Digital Transformation
          </div>
        )}
      </div>
    </div>
  );
}
