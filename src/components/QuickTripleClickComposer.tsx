"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CalendarClock,
  MessageSquarePlus,
  Send,
  X,
} from "lucide-react";
import type {
  Lang,
  NoteCategory,
  NoteVisibility,
  PublicUser,
} from "@/types/meeting";
import type { NoteTargetContext } from "@/components/NoteTrigger";
import {
  NOTE_CATEGORY_META,
  NOTE_VISIBILITY_META,
  pickText,
  UI_TEXT,
} from "@/lib/i18n";

interface QuickTripleClickComposerProps {
  open: boolean;
  target: NoteTargetContext | null;
  anchorPoint: { x: number; y: number } | null;
  currentUser: PublicUser;
  lang: Lang;
  onClose: () => void;
  onDraftDirtyChange?: (dirty: boolean) => void;
  onSubmitNote: (payload: {
    target: NoteTargetContext;
    content: string;
    category: NoteCategory;
    visibility: NoteVisibility;
  }) => Promise<boolean>;
}

const CATEGORIES: NoteCategory[] = [
  "general",
  "question",
  "feedback",
  "change_request",
  "concern",
  "action_item",
];

const VISIBILITIES: NoteVisibility[] = ["personal", "host_shared", "all_participants"];

export default function QuickTripleClickComposer({
  open,
  target,
  anchorPoint,
  currentUser,
  lang,
  onClose,
  onDraftDirtyChange,
  onSubmitNote,
}: QuickTripleClickComposerProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  const [content, setContent] = useState("");
  const [category, setCategory] = useState<NoteCategory>("general");
  const [visibility, setVisibility] = useState<NoteVisibility>("host_shared");
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (open) {
      setContent("");
      setTimeout(() => textareaRef.current?.focus(), 60);
    }
  }, [open, target?.targetElementId]);

  useEffect(() => {
    onDraftDirtyChange?.(open && content.trim().length > 0);
  }, [open, content, onDraftDirtyChange]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !target) return null;

  // Smart viewport clamping on desktop (>= 768px)
  const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;
  let desktopStyle: React.CSSProperties | undefined;
  if (isDesktop && anchorPoint) {
    const cardW = 380;
    const cardH = 340;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const left = Math.max(16, Math.min(vw - cardW - 16, anchorPoint.x + 14));
    const top = Math.max(16, Math.min(vh - cardH - 16, anchorPoint.y - 40));
    desktopStyle = { position: "fixed", left, top, width: cardW };
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    const ok = await onSubmitNote({
      target,
      content: content.trim(),
      category,
      visibility,
    });
    setSaving(false);
    if (ok) {
      setContent("");
      onClose();
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-950/25 md:bg-transparent flex items-end md:block"
      onClick={onClose}
    >
      <div
        dir={isAr ? "rtl" : "ltr"}
        style={desktopStyle}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:w-[380px] bg-white rounded-t-2xl md:rounded-2xl shadow-2xl border-2 border-[#0052CC] overflow-hidden animate-reveal"
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#061838] text-white flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#E5B94B]">
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>{isAr ? "ملاحظة سريعة (3 ضغطات)" : "QUICK NOTE (TRIPLE-CLICK)"}</span>
            </div>
            <div className="text-xs font-bold text-white truncate mt-0.5">
              {pickText(target.targetElementTitle, lang)}
            </div>
            <div className="text-[10px] text-blue-200/80 truncate">
              {pickText(target.contextTrail, lang)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20 shrink-0"
            aria-label={t.close}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="p-3.5 space-y-3">
          {target.selectedSnippet && (
            <div className="px-2.5 py-1.5 rounded-lg bg-blue-50 border border-blue-200/80 text-[11px] text-[#0A2558] line-clamp-2">
              “{target.selectedSnippet}”
            </div>
          )}

          <textarea
            ref={textareaRef}
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && content.trim()) {
                handleSave(e);
              }
            }}
            placeholder={
              isAr
                ? "اكتب ملاحظتك أو تعليقك هنا... (Ctrl+Enter للحفظ السريع)"
                : "Write your note or comment here... (Ctrl+Enter to save)"
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0052CC] resize-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as NoteCategory)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-800"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {NOTE_CATEGORY_META[c][lang]}
                </option>
              ))}
            </select>
            <select
              value={visibility}
              onChange={(e) => setVisibility(e.target.value as NoteVisibility)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-800"
            >
              {VISIBILITIES.map((v) => (
                <option key={v} value={v}>
                  {NOTE_VISIBILITY_META[v][lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
            <div className="inline-flex items-center gap-1 text-[10px] text-slate-500 min-w-0 truncate">
              <CalendarClock className="w-3 h-3 text-[#0052CC] shrink-0" />
              <span className="truncate">
                {currentUser.fullName}
                {currentUser.currentVisit
                  ? ` · v${currentUser.currentVisit.visitVersion}`
                  : ""}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={saving || !content.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0052CC] hover:bg-[#061838] text-white text-xs font-bold shadow-sm disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                {saving ? t.saving : t.save}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
