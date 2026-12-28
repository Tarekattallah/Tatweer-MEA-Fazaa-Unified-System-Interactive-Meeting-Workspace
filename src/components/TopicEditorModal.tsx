"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import type { Lang, Topic } from "@/types/meeting";
import { UI_TEXT } from "@/lib/i18n";

interface TopicEditorModalProps {
  initial?: Topic | null;
  lang: Lang;
  onSave: (topic: Topic) => void;
  onClose: () => void;
}

const ICONS = [
  "Layers",
  "Megaphone",
  "CreditCard",
  "GitBranch",
  "ShieldCheck",
  "Headphones",
  "BarChart3",
  "Sparkles",
];

export function TopicEditorModal({
  initial,
  lang,
  onSave,
  onClose,
}: TopicEditorModalProps) {
  const t = UI_TEXT[lang];
  const [titleEn, setTitleEn] = useState(initial?.title.en || "");
  const [titleAr, setTitleAr] = useState(initial?.title.ar || "");
  const [subEn, setSubEn] = useState(initial?.subtitle.en || "");
  const [subAr, setSubAr] = useState(initial?.subtitle.ar || "");
  const [moduleTag, setModuleTag] = useState(initial?.moduleTag || "M01 · Module");
  const [icon, setIcon] = useState(initial?.icon || "Layers");
  const [accent, setAccent] = useState<Topic["accent"]>(initial?.accent || "blue");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim() && !titleAr.trim()) return;
    onSave({
      id: initial?.id || `topic-${Date.now()}`,
      title: { en: titleEn.trim() || titleAr.trim(), ar: titleAr.trim() || titleEn.trim() },
      subtitle: { en: subEn.trim(), ar: subAr.trim() },
      moduleTag: moduleTag.trim() || "General",
      icon,
      accent,
      completed: initial?.completed ?? false,
      requirements: initial?.requirements ?? [],
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#061838]/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-[#061838] text-white px-6 py-4 flex items-center justify-between">
          <h3 className="font-extrabold text-base">
            {initial ? t.editTopic : t.addTopic}
          </h3>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">{lang === "ar" ? "العنوان (EN)" : "Title (EN)"}</label>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold"
                placeholder={lang === "ar" ? "عنوان المحور بالإنجليزية" : "Topic title in English"}
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">العنوان (AR)</label>
              <input
                type="text"
                dir="rtl"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold"
                placeholder="عنوان المحور بالعربية"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">{lang === "ar" ? "العنوان الفرعي (EN)" : "Subtitle (EN)"}</label>
              <input
                type="text"
                value={subEn}
                onChange={(e) => setSubEn(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">الوصف المختصر (AR)</label>
              <input
                type="text"
                dir="rtl"
                value={subAr}
                onChange={(e) => setSubAr(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">{lang === "ar" ? "وسم الوحدة" : "Module Tag"}</label>
              <input
                type="text"
                value={moduleTag}
                onChange={(e) => setModuleTag(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">{lang === "ar" ? "الأيقونة" : "Icon"}</label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
              >
                {ICONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">{lang === "ar" ? "اللون" : "Accent"}</label>
              <select
                value={accent}
                onChange={(e) => setAccent(e.target.value as Topic["accent"])}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white"
              >
                <option value="blue">{lang === "ar" ? "أزرق" : "Blue"}</option>
                <option value="cyan">{lang === "ar" ? "سماوي" : "Cyan"}</option>
                <option value="emerald">{lang === "ar" ? "زمردي" : "Emerald"}</option>
                <option value="gold">{lang === "ar" ? "ذهبي" : "Gold"}</option>
                <option value="indigo">{lang === "ar" ? "نيلي" : "Indigo"}</option>
                <option value="amber">{lang === "ar" ? "كهرماني" : "Amber"}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#0046B8] hover:bg-[#003a99] text-white px-5 py-2 font-bold"
            >
              {t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
