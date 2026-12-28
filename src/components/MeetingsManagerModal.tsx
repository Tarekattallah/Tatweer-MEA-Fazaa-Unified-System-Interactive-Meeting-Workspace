"use client";

import React, { useRef } from "react";
import {
  X,
  Plus,
  Copy,
  Trash2,
  Download,
  Upload,
  RotateCcw,
  Check,
} from "lucide-react";
import type { Lang, Meeting } from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";

interface MeetingsManagerModalProps {
  meetings: Meeting[];
  activeMeetingId: string;
  lang: Lang;
  onSelect: (id: string) => void;
  onCreateBlank: () => void;
  onClone: (meeting: Meeting) => void;
  onDelete: (id: string) => void;
  onExportJson: (meeting: Meeting) => void;
  onImportJson: (meeting: Meeting) => void;
  onResetSeed: () => void;
  onClose: () => void;
}

export function MeetingsManagerModal({
  meetings,
  activeMeetingId,
  lang,
  onSelect,
  onCreateBlank,
  onClone,
  onDelete,
  onExportJson,
  onImportJson,
  onResetSeed,
  onClose,
}: MeetingsManagerModalProps) {
  const t = UI_TEXT[lang];
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Meeting;
        if (!parsed || !Array.isArray(parsed.topics)) {
          alert(lang === "ar" ? "ملف JSON غير صالح" : "Invalid meeting JSON file");
          return;
        }
        onImportJson({
          ...parsed,
          id: parsed.id || `meeting-${Date.now()}`,
        });
      } catch {
        alert(lang === "ar" ? "تعذر قراءة الملف" : "Could not parse JSON file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#061838]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden">
        <div className="bg-[#061838] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base">{t.meetings}</h3>
            <p className="text-[11px] text-sky-200">
              {lang === "ar"
                ? "أعد استخدام مساحة العمل في كل اجتماعات فزعة القادمة (إنشاء، نسخ، استيراد وتصدير)"
                : "Reuse this workspace across all future Fazaa meetings (create, clone, import & export)"}
            </p>
          </div>
          <button type="button" aria-label={lang === "ar" ? "إغلاق" : "Close"} onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCreateBlank}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0046B8] hover:bg-[#003a99] text-white px-3.5 py-2 text-xs font-bold"
            >
              <Plus className="w-4 h-4" />
              {lang === "ar" ? "اجتماع جديد فارغ" : "New Blank Meeting"}
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-3.5 py-2 text-xs font-bold"
            >
              <Upload className="w-3.5 h-3.5" />
              {t.importJson}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={onResetSeed}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 px-3.5 py-2 text-xs font-bold ms-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.resetDemoData}
            </button>
          </div>

          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {meetings.map((m) => {
              const active = m.id === activeMeetingId;
              const reqCount = m.topics.reduce((acc, tp) => acc + tp.requirements.length, 0);
              return (
                <div
                  key={m.id}
                  className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                    active
                      ? "border-[#0046B8] bg-blue-50/40"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div
                    onClick={() => {
                      onSelect(m.id);
                      onClose();
                    }}
                    className="cursor-pointer flex-1 min-w-[200px]"
                  >
                    <div className="flex items-center gap-2">
                      {active && (
                        <span className="h-5 w-5 rounded-full bg-[#0046B8] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                      <span className="font-extrabold text-sm text-[#061838]">
                        {pickText(m.title, lang)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {m.meetingDate} · {m.topics.length} {t.topicsCount} · {reqCount}{" "}
                      {t.requirementsCount}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onExportJson(m)}
                      aria-label={t.exportJson}
                      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                      title={t.exportJson}
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onClone(m)}
                      aria-label={lang === "ar" ? "نسخ الاجتماع" : "Clone meeting"}
                      className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                      title={lang === "ar" ? "نسخ الاجتماع" : "Clone Meeting"}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {meetings.length > 1 && (
                      <button
                        type="button"
                        aria-label={lang === "ar" ? "حذف الاجتماع" : "Delete meeting"}
                        onClick={() => {
                          if (window.confirm(t.confirmDelete)) onDelete(m.id);
                        }}
                        className="p-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700"
                        title={lang === "ar" ? "حذف الاجتماع" : "Delete Meeting"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
