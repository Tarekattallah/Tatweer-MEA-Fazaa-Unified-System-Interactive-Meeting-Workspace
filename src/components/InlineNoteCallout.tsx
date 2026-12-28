"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageSquareText,
  X,
} from "lucide-react";
import type { ContextualNote, Lang } from "@/types/meeting";
import {
  NOTE_CATEGORY_META,
  NOTE_VISIBILITY_META,
  pickText,
} from "@/lib/i18n";

interface InlineNoteCalloutProps {
  note: ContextualNote | null;
  siblingNotes: ContextualNote[];
  lang: Lang;
  onClose: () => void;
  onSelectSibling: (note: ContextualNote) => void;
  onOpenDrawer: (note: ContextualNote) => void;
}

interface AnchorPos {
  top: number;
  left: number;
  side: "right" | "left" | "bottom";
  arrowOffsetY: number;
}

export default function InlineNoteCallout({
  note,
  siblingNotes,
  lang,
  onClose,
  onSelectSibling,
  onOpenDrawer,
}: InlineNoteCalloutProps) {
  const isAr = lang === "ar";
  const [pos, setPos] = useState<AnchorPos | null>(null);

  const computePosition = useCallback(() => {
    if (!note || typeof window === "undefined") return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardW = Math.min(340, vw - 24);
    const cardH = 260;

    if (vw < 768) {
      setPos({ top: vh - cardH - 12, left: 12, side: "bottom", arrowOffsetY: 0 });
      return;
    }

    const targetEl = document.getElementById(`el-${note.targetElementId}`);
    if (!targetEl) {
      setPos({
        top: Math.max(88, Math.min(vh - cardH - 20, 140)),
        left: isAr ? 20 : vw - cardW - 20,
        side: isAr ? "left" : "right",
        arrowOffsetY: 28,
      });
      return;
    }

    const rect = targetEl.getBoundingClientRect();
    const spaceRight = vw - rect.right;
    const spaceLeft = rect.left;

    // Prefer placing right beside the element without covering it!
    let side: "right" | "left" | "bottom" = "right";
    let left = rect.right + 14;

    if (isAr) {
      if (spaceLeft >= cardW + 20) {
        side = "left";
        left = rect.left - cardW - 14;
      } else if (spaceRight >= cardW + 20) {
        side = "right";
        left = rect.right + 14;
      } else {
        // Float neatly tucked at the inline edge of the element
        side = "left";
        left = Math.max(16, rect.left + 12);
      }
    } else {
      if (spaceRight >= cardW + 20) {
        side = "right";
        left = rect.right + 14;
      } else if (spaceLeft >= cardW + 20) {
        side = "left";
        left = rect.left - cardW - 14;
      } else {
        side = "right";
        left = Math.max(16, vw - cardW - 18);
      }
    }

    const desiredTop = rect.top + Math.min(24, rect.height / 4);
    const top = Math.max(76, Math.min(vh - cardH - 18, desiredTop));
    const arrowOffsetY = Math.max(18, Math.min(cardH - 36, rect.top + 28 - top));

    setPos({ top, left, side, arrowOffsetY });
  }, [note, isAr]);

  useEffect(() => {
    if (!note) return;
    // Wait briefly for smooth scroll into view to settle, then keep tracking scroll/resize
    const t1 = setTimeout(computePosition, 120);
    const t2 = setTimeout(computePosition, 450);
    window.addEventListener("scroll", computePosition, true);
    window.addEventListener("resize", computePosition);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("scroll", computePosition, true);
      window.removeEventListener("resize", computePosition);
    };
  }, [note, computePosition]);

  if (!note || !pos) return null;

  const catMeta = NOTE_CATEGORY_META[note.category];
  const visMeta = NOTE_VISIBILITY_META[note.visibility];
  const siblingIdx = siblingNotes.findIndex((n) => n.id === note.id);

  const stamp = new Date(note.visitStartedAt || note.createdAt).toLocaleString(
    isAr ? "ar-EG" : "en-GB",
    { weekday: "short", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" }
  );

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      style={
        pos.side === "bottom"
          ? { position: "fixed", bottom: 12, left: 12, right: 12, zIndex: 45 }
          : { position: "fixed", top: pos.top, left: pos.left, width: 340, zIndex: 45 }
      }
      className="no-print bg-white rounded-2xl shadow-2xl border-2 border-[#E5B94B] ring-4 ring-[#E5B94B]/20 overflow-visible animate-reveal"
    >
      {/* Pointer Arrow pointing toward the highlighted element */}
      {pos.side === "right" && (
        <span
          style={{ top: pos.arrowOffsetY }}
          className="hidden md:block absolute -left-2.5 w-4 h-4 bg-[#E5B94B] rotate-45 rounded-[2px] -z-10"
        />
      )}
      {pos.side === "left" && (
        <span
          style={{ top: pos.arrowOffsetY }}
          className="hidden md:block absolute -right-2.5 w-4 h-4 bg-[#E5B94B] rotate-45 rounded-[2px] -z-10"
        />
      )}

      {/* Top Ribbon */}
      <div className="px-3.5 py-2.5 bg-[#061838] text-white rounded-t-[14px] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-full bg-[#E5B94B] text-[#061838] text-[10px] font-extrabold flex items-center justify-center shrink-0">
            {note.authorInitials}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate flex items-center gap-1.5">
              <span>{note.authorName}</span>
              <span className="px-1.5 py-0.2 rounded bg-white/15 text-[#E5B94B] text-[10px] font-extrabold">
                v{note.visitVersion || 1}
              </span>
            </div>
            <div className="text-[10px] text-blue-200/80 truncate">{stamp}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg bg-white/10 hover:bg-white/20 shrink-0"
        aria-label={isAr ? "إغلاق معاينة الملاحظة" : "Close note preview"}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Note Body */}
      <div className="p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${catMeta.badgeClass}`}
          >
            {catMeta[lang]}
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${visMeta.badgeClass}`}
          >
            {visMeta[lang]}
          </span>
          {note.resolved && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
              <CheckCircle2 className="w-3 h-3" />
              {isAr ? "محلول" : "Resolved"}
            </span>
          )}
        </div>

        {note.selectedSnippet && (
          <div className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[10px] text-slate-600 line-clamp-2">
            “{note.selectedSnippet}”
          </div>
        )}

        <p className="text-xs sm:text-sm text-slate-900 font-medium whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto">
          {note.content}
        </p>

        <div className="text-[10px] text-slate-500 flex items-center gap-1 pt-1 border-t border-slate-100">
          <MapPin className="w-3 h-3 text-[#0052CC] shrink-0" />
          <span className="truncate">{pickText(note.contextTrail, lang)}</span>
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          {siblingNotes.length > 1 ? (
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600">
              <button
                type="button"
                disabled={siblingIdx <= 0}
                onClick={() => siblingIdx > 0 && onSelectSibling(siblingNotes[siblingIdx - 1])}
                className="p-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-35"
              >
                {isAr ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
              </button>
              <span>
                {siblingIdx + 1} / {siblingNotes.length}
              </span>
              <button
                type="button"
                disabled={siblingIdx < 0 || siblingIdx >= siblingNotes.length - 1}
                onClick={() =>
                  siblingIdx < siblingNotes.length - 1 &&
                  onSelectSibling(siblingNotes[siblingIdx + 1])
                }
                className="p-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-35"
              >
                {isAr ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </button>
            </div>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => onOpenDrawer(note)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0052CC] hover:bg-[#061838] text-white text-[11px] font-bold transition"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? `فتح وإدارة (${siblingNotes.length})`
                : `Manage / Reply (${siblingNotes.length})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
