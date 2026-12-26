"use client";

import React from "react";
import { ArrowRightLeft, Plus, Trash2 } from "lucide-react";
import type { BeforeAfterItem, Lang } from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";

interface BeforeAfterPanelProps {
  items: BeforeAfterItem[];
  lang: Lang;
  editMode: boolean;
  onChange?: (items: BeforeAfterItem[]) => void;
}

export function BeforeAfterPanel({
  items,
  lang,
  editMode,
  onChange,
}: BeforeAfterPanelProps) {
  const t = UI_TEXT[lang];

  if (items.length === 0 && !editMode) return null;

  const addItem = () => {
    if (!onChange) return;
    onChange([
      ...items,
      {
        id: `ba-${Date.now()}`,
        before: { en: "Current behavior...", ar: "السلوك الحالي..." },
        after: { en: "Proposed enhancement...", ar: "التحسين المقترح..." },
      },
    ]);
  };

  const updateItem = (
    idx: number,
    side: "before" | "after",
    val: string
  ) => {
    if (!onChange) return;
    onChange(
      items.map((item, i) =>
        i === idx ? { ...item, [side]: { ...item[side], [lang]: val } } : item
      )
    );
  };

  const removeItem = (idx: number) => {
    if (!onChange) return;
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print-break-avoid">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-[#0046B8]" />
          <h4 className="font-bold text-sm sm:text-base text-[#061838]">
            {t.beforeAfterTitle}
          </h4>
        </div>
        {editMode && onChange && (
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#0046B8] bg-blue-50/70 hover:bg-blue-100/70 text-[#0046B8] px-2.5 py-1 text-xs font-semibold no-print"
          >
            <Plus className="w-3.5 h-3.5" />
            {lang === "ar" ? "إضافة مقارنة" : "Add Row"}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="grid grid-cols-1 md:grid-cols-2 gap-3 relative"
          >
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                {t.beforeCol}
              </div>
              {editMode && onChange ? (
                <textarea
                  rows={2}
                  value={item.before[lang]}
                  onChange={(e) => updateItem(idx, "before", e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                />
              ) : (
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {pickText(item.before, lang)}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/45 p-3.5 relative">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  {t.afterCol}
                </span>
                {editMode && onChange && (
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-1 rounded text-rose-600 hover:bg-rose-50 no-print"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {editMode && onChange ? (
                <textarea
                  rows={2}
                  value={item.after[lang]}
                  onChange={(e) => updateItem(idx, "after", e.target.value)}
                  className="w-full rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs text-[#061838]"
                />
              ) : (
                <p className="text-xs sm:text-sm text-[#061838] font-medium leading-relaxed">
                  {pickText(item.after, lang)}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
