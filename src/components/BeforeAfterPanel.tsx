"use client";

import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { BeforeAfterItem, Lang, LocalizedText } from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";
import NoteTrigger, { type NoteTargetContext } from "@/components/NoteTrigger";

interface BeforeAfterPanelProps {
  items: BeforeAfterItem[];
  lang: Lang;
  presentationMode?: boolean;
  highlightedElementId?: string | null;
  noteCounts?: Record<string, number>;
  onOpenNote?: (target: NoteTargetContext) => void;
  contextMeta?: {
    moduleId?: string;
    topicId?: string;
    requirementId?: string;
    trailPrefix: LocalizedText;
    contentVersion?: number;
  };
}

export default function BeforeAfterPanel({
  items,
  lang,
  presentationMode = false,
  highlightedElementId,
  noteCounts = {},
  onOpenNote,
  contextMeta,
}: BeforeAfterPanelProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  if (!items.length) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#0A2558]">
          {t.beforeAfterTitle}
        </span>
        {contextMeta && onOpenNote && (
          <NoteTrigger
            target={{
              moduleId: contextMeta.moduleId,
              topicId: contextMeta.topicId,
              requirementId: contextMeta.requirementId,
              targetElementType: "before_after",
              targetElementId: `${contextMeta.requirementId || "ba"}-before-after`,
              targetElementTitle: { en: "Before vs. After Comparison", ar: "مقارنة قبل وبعد" },
              contextTrail: {
                en: `${contextMeta.trailPrefix.en} → Before vs. After`,
                ar: `${contextMeta.trailPrefix.ar} ← مقارنة قبل وبعد`,
              },
              contentVersion: contextMeta.contentVersion,
            }}
            count={noteCounts[`${contextMeta.requirementId || "ba"}-before-after`] || 0}
            lang={lang}
            onOpen={onOpenNote}
            compact
          />
        )}
      </div>

      <div className="divide-y divide-slate-100">
        {items.map((item, idx) => {
          const itemElId = `${contextMeta?.requirementId || "ba"}-ba-${item.id}`;
          const isHighlighted = highlightedElementId === itemElId;
          return (
            <div
              key={item.id}
              id={`el-${itemElId}`}
              className={`p-4 grid grid-cols-1 md:grid-cols-11 gap-3 items-center transition ${
                isHighlighted ? "bg-blue-50/70 ring-2 ring-[#1B6CD6] inset-0" : ""
              }`}
            >
              <div className="md:col-span-5 p-3 rounded-xl bg-rose-50/60 border border-rose-200/70">
                <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700 mb-1">
                  {t.beforeCol}
                </div>
                <p
                  className={`text-slate-800 leading-relaxed ${
                    presentationMode ? "text-sm sm:text-base" : "text-xs sm:text-sm"
                  }`}
                >
                  {pickText(item.before, lang)}
                </p>
              </div>

              <div className="md:col-span-1 flex items-center justify-center">
                <span className="w-7 h-7 rounded-full bg-blue-50 border border-blue-200 text-[#1B6CD6] flex items-center justify-center">
                  {isAr ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </span>
              </div>

              <div className="md:col-span-5 p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                    {t.afterCol}
                  </div>
                  <p
                    className={`text-slate-900 font-medium leading-relaxed ${
                      presentationMode ? "text-sm sm:text-base" : "text-xs sm:text-sm"
                    }`}
                  >
                    {pickText(item.after, lang)}
                  </p>
                </div>
                {contextMeta && onOpenNote && (
                  <NoteTrigger
                    target={{
                      moduleId: contextMeta.moduleId,
                      topicId: contextMeta.topicId,
                      requirementId: contextMeta.requirementId,
                      targetElementType: "before_after",
                      targetElementId: itemElId,
                      targetElementTitle: {
                        en: `Before/After #${idx + 1}`,
                        ar: `مقارنة قبل/بعد #${idx + 1}`,
                      },
                      contextTrail: {
                        en: `${contextMeta.trailPrefix.en} → Before/After #${idx + 1}`,
                        ar: `${contextMeta.trailPrefix.ar} ← مقارنة قبل/بعد #${idx + 1}`,
                      },
                      contentVersion: contextMeta.contentVersion,
                    }}
                    count={noteCounts[itemElId] || 0}
                    lang={lang}
                    onOpen={onOpenNote}
                    compact
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
