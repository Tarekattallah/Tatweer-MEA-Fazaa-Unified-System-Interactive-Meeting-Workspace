"use client";

import React, { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import type { ConfigLists, Lang } from "@/types/meeting";
import { UI_TEXT } from "@/lib/i18n";

interface SettingsListsModalProps {
  lists: ConfigLists;
  lang: Lang;
  onSave: (lists: ConfigLists) => void;
  onClose: () => void;
}

type ListKey = keyof ConfigLists;

const LIST_LABELS: Record<ListKey, { en: string; ar: string }> = {
  sources: { en: "Requirement Sources", ar: "مصادر المتطلبات" },
  requirementTypes: { en: "Requirement Types", ar: "أنواع المتطلبات" },
  modules: { en: "Affected Modules", ar: "الوحدات المتأثرة" },
  actors: { en: "Workflow Actors", ar: "أطراف مسار العمل" },
  phases: { en: "Target Phases", ar: "المراحل المستهدفة" },
};

export function SettingsListsModal({
  lists,
  lang,
  onSave,
  onClose,
}: SettingsListsModalProps) {
  const t = UI_TEXT[lang];
  const [activeKey, setActiveKey] = useState<ListKey>("sources");
  const [draft, setDraft] = useState<ConfigLists>(() =>
    JSON.parse(JSON.stringify(lists))
  );
  const [newVal, setNewVal] = useState("");

  const addValue = () => {
    const val = newVal.trim();
    if (!val) return;
    if (draft[activeKey].includes(val)) return;
    setDraft({
      ...draft,
      [activeKey]: [...draft[activeKey], val],
    });
    setNewVal("");
  };

  const removeValue = (val: string) => {
    setDraft({
      ...draft,
      [activeKey]: draft[activeKey].filter((v) => v !== val),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#061838]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden">
        <div className="bg-[#061838] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base">{t.settingsLists}</h3>
            <p className="text-[11px] text-sky-200">
              {lang === "ar"
                ? "أضف أو احذف أي خيار في القوائم الديناميكية للاجتماع"
                : "Add or remove options across all dynamic meeting lists"}
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(LIST_LABELS) as ListKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setActiveKey(k)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                  activeKey === k
                    ? "bg-[#0046B8] text-white border-[#0046B8]"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {LIST_LABELS[k][lang]} ({draft[k].length})
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newVal}
              onChange={(e) => setNewVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addValue();
                }
              }}
              placeholder={
                lang === "ar" ? "أكتب قيمة جديدة..." : "Type a new option..."
              }
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <button
              type="button"
              onClick={addValue}
              className="inline-flex items-center gap-1 rounded-xl bg-[#0046B8] text-white px-4 py-2 text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.add}
            </button>
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-2xl">
            {draft[activeKey].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between px-4 py-2.5 text-xs"
              >
                <span className="font-semibold text-[#061838]">{item}</span>
                <button
                  type="button"
                  onClick={() => removeValue(item)}
                  className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
            >
              {t.cancel}
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
              className="rounded-xl bg-[#0046B8] hover:bg-[#003a99] text-white px-5 py-2 text-xs font-bold"
            >
              {t.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
