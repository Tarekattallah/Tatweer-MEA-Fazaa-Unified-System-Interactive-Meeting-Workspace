"use client";

import React from "react";
import { MessageSquarePlus } from "lucide-react";
import type {
  Lang,
  LocalizedText,
  NoteTargetType,
  WorkspaceSection,
} from "@/types/meeting";
import { UI_TEXT } from "@/lib/i18n";

export interface NoteTargetContext {
  moduleId?: string;
  topicId?: string;
  requirementId?: string;
  targetSection?: WorkspaceSection;
  selectedSnippet?: string;
  targetElementType: NoteTargetType;
  targetElementId: string;
  targetElementTitle: LocalizedText;
  contextTrail: LocalizedText;
  contentVersion?: number;
}

interface NoteTriggerProps {
  target: NoteTargetContext;
  count: number;
  lang: Lang;
  onOpen: (target: NoteTargetContext) => void;
  compact?: boolean;
  className?: string;
}

export default function NoteTrigger({
  target,
  count,
  lang,
  onOpen,
  compact = false,
  className = "",
}: NoteTriggerProps) {
  const t = UI_TEXT[lang];
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen(target);
      }}
      title={t.addNote}
      aria-label={`${t.addNote} (${count})`}
      className={`no-print inline-flex items-center gap-1.5 rounded-lg border transition shrink-0 ${
        count > 0
          ? "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900"
          : "bg-white/90 hover:bg-blue-50 border-slate-200 hover:border-blue-300 text-slate-600 hover:text-[#0F3E8C]"
      } ${compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs"} font-semibold ${className}`}
    >
      <MessageSquarePlus className={compact ? "w-3.5 h-3.5" : "w-3.5 h-3.5"} />
      {!compact && <span className="hidden sm:inline">{t.addNote}</span>}
      {count > 0 && (
        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold">
          {count}
        </span>
      )}
    </button>
  );
}
