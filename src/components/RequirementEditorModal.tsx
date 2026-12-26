"use client";

import React, { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import type { ConfigLists, Lang, LocalizedText, Requirement } from "@/types/meeting";
import { UI_TEXT } from "@/lib/i18n";

interface RequirementEditorModalProps {
  initial?: Requirement | null;
  nextCode: string;
  configLists: ConfigLists;
  lang: Lang;
  onSave: (req: Requirement) => void;
  onClose: () => void;
}

function emptyLoc(en = "", ar = ""): LocalizedText {
  return { en, ar };
}

export function RequirementEditorModal({
  initial,
  nextCode,
  configLists,
  lang,
  onSave,
  onClose,
}: RequirementEditorModalProps) {
  const t = UI_TEXT[lang];
  const [editLang, setEditLang] = useState<Lang>(lang);

  const [form, setForm] = useState<Requirement>(() =>
    initial
      ? JSON.parse(JSON.stringify(initial))
      : {
          id: `req-${Date.now()}`,
          code: nextCode,
          title: emptyLoc(),
          requestedBy: emptyLoc(
            "Not specified in source",
            "غير محدد في المصدر"
          ),
          source: configLists.sources[0] || "Demo Feedback",
          requirementType: configLists.requirementTypes[0] || "New",
          affectedModules: [],
          currentState: emptyLoc(),
          requestedState: emptyLoc(),
          proposedImplementation: emptyLoc("PROPOSAL: ", "مقترح: "),
          impactAnalysis: emptyLoc(),
          decisionQuestions: [emptyLoc()],
          showBeforeAfter: false,
          beforeAfter: [],
          showWorkflow: false,
          workflowTitle: emptyLoc(),
          workflow: [],
          decision: "pending",
          targetPhase: "",
          decisionOwner: "Joint",
          notes: "",
          discussed: false,
          updatedAt: new Date().toISOString(),
        }
  );

  const toggleModule = (mod: string) => {
    setForm((prev) => ({
      ...prev,
      affectedModules: prev.affectedModules.includes(mod)
        ? prev.affectedModules.filter((m) => m !== mod)
        : [...prev.affectedModules, mod],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.en.trim() && !form.title.ar.trim()) return;
    onSave({
      ...form,
      decisionQuestions: form.decisionQuestions.filter(
        (q) => q.en.trim() || q.ar.trim()
      ),
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#061838]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="bg-[#061838] text-white px-6 py-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg">
              {initial
                ? lang === "ar"
                  ? "تعديل المتطلب"
                  : "Edit Requirement"
                : lang === "ar"
                ? "إضافة متطلب جديد"
                : "Add New Requirement"}
            </h3>
            <p className="text-[11px] text-sky-200">
              {lang === "ar"
                ? "يمكنك الكتابة بالعربية أو الإنجليزية أو كليهما"
                : "Fill English, Arabic, or both — falls back automatically"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-xs font-bold">
              <button
                type="button"
                onClick={() => setEditLang("en")}
                className={`px-2.5 py-1 rounded-md ${
                  editLang === "en" ? "bg-[#E5B94B] text-[#061838]" : "text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setEditLang("ar")}
                className={`px-2.5 py-1 rounded-md ${
                  editLang === "ar" ? "bg-[#E5B94B] text-[#061838]" : "text-white"
                }`}
              >
                AR
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Code</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono font-bold"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-bold text-slate-600 mb-1">
                {lang === "ar" ? "عنوان المتطلب" : "Requirement Title"} ({editLang.toUpperCase()}) *
              </label>
              <input
                type="text"
                dir={editLang === "ar" ? "rtl" : "ltr"}
                value={form.title[editLang]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: { ...form.title, [editLang]: e.target.value },
                  })
                }
                placeholder={
                  editLang === "ar" ? "أدخل عنوان المتطلب..." : "Enter requirement title..."
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold"
                required={!form.title.en.trim() && !form.title.ar.trim()}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t.requestedBy} ({editLang.toUpperCase()})
              </label>
              <input
                type="text"
                dir={editLang === "ar" ? "rtl" : "ltr"}
                value={form.requestedBy[editLang]}
                onChange={(e) =>
                  setForm({
                    ...form,
                    requestedBy: { ...form.requestedBy, [editLang]: e.target.value },
                  })
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">{t.source}</label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white font-semibold"
              >
                {Array.from(new Set([...configLists.sources, form.source])).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">{t.reqType}</label>
              <select
                value={form.requirementType}
                onChange={(e) => setForm({ ...form, requirementType: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white font-semibold"
              >
                {Array.from(
                  new Set([...configLists.requirementTypes, form.requirementType])
                ).map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Affected Modules multi-select chips */}
          <div>
            <label className="block font-bold text-slate-600 mb-1.5">
              {t.affectedModules}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {configLists.modules.map((mod) => {
                const selected = form.affectedModules.includes(mod);
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => toggleModule(mod)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold border transition ${
                      selected
                        ? "bg-[#0046B8] text-white border-[#0046B8]"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {mod}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">
              {t.currentState} ({editLang.toUpperCase()})
            </label>
            <textarea
              rows={2}
              dir={editLang === "ar" ? "rtl" : "ltr"}
              value={form.currentState[editLang]}
              onChange={(e) =>
                setForm({
                  ...form,
                  currentState: { ...form.currentState, [editLang]: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">
              {t.requestedState} ({editLang.toUpperCase()})
            </label>
            <textarea
              rows={2}
              dir={editLang === "ar" ? "rtl" : "ltr"}
              value={form.requestedState[editLang]}
              onChange={(e) =>
                setForm({
                  ...form,
                  requestedState: { ...form.requestedState, [editLang]: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">
              {t.proposedFlow} ({editLang.toUpperCase()})
            </label>
            <textarea
              rows={3}
              dir={editLang === "ar" ? "rtl" : "ltr"}
              value={form.proposedImplementation[editLang]}
              onChange={(e) =>
                setForm({
                  ...form,
                  proposedImplementation: {
                    ...form.proposedImplementation,
                    [editLang]: e.target.value,
                  },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">
              {t.impactAnalysis} ({editLang.toUpperCase()})
            </label>
            <textarea
              rows={2}
              dir={editLang === "ar" ? "rtl" : "ltr"}
              value={form.impactAnalysis[editLang]}
              onChange={(e) =>
                setForm({
                  ...form,
                  impactAnalysis: { ...form.impactAnalysis, [editLang]: e.target.value },
                })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
          </div>

          {/* Decision questions */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-bold text-slate-600">
                {t.decisionRequired} ({editLang.toUpperCase()})
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    decisionQuestions: [...form.decisionQuestions, emptyLoc()],
                  })
                }
                className="inline-flex items-center gap-1 text-[#0046B8] font-bold hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                {lang === "ar" ? "إضافة سؤال" : "Add Question"}
              </button>
            </div>
            <div className="space-y-2">
              {form.decisionQuestions.map((q, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    dir={editLang === "ar" ? "rtl" : "ltr"}
                    value={q[editLang]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        decisionQuestions: form.decisionQuestions.map((item, i) =>
                          i === idx ? { ...item, [editLang]: e.target.value } : item
                        ),
                      })
                    }
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        decisionQuestions: form.decisionQuestions.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showBeforeAfter}
                onChange={(e) =>
                  setForm({ ...form, showBeforeAfter: e.target.checked })
                }
                className="accent-[#0046B8]"
              />
              {t.beforeAfterTitle}
            </label>
            <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showWorkflow}
                onChange={(e) => setForm({ ...form, showWorkflow: e.target.checked })}
                className="accent-[#0046B8]"
              />
              {t.workflowTitle}
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 font-bold text-slate-600 hover:bg-slate-50"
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
