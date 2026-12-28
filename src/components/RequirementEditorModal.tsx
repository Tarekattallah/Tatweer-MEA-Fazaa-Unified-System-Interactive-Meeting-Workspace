"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp, Monitor, Plus, Trash2, X } from "lucide-react";
import type {
  ConfigLists,
  Lang,
  LocalizedText,
  MasterRequirement,
  MasterTopic,
  ScreenCallout,
} from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";
import { LIVE_SCREENSHOTS } from "@/data/liveScreenshots";

interface RequirementEditorModalProps {
  initial?: MasterRequirement | null;
  topics: MasterTopic[];
  defaultTopicId?: string;
  nextCode: string;
  configLists: ConfigLists;
  lang: Lang;
  onSave: (req: MasterRequirement) => Promise<void> | void;
  onClose: () => void;
}

function emptyLoc(en = "", ar = ""): LocalizedText {
  return { en, ar };
}

const PIN_TONE: Record<NonNullable<ScreenCallout["tone"]>, string> = {
  blue: "bg-[#1a56db]",
  gold: "bg-amber-500",
  emerald: "bg-emerald-600",
  rose: "bg-rose-600",
};

export function RequirementEditorModal({
  initial,
  topics,
  defaultTopicId,
  nextCode,
  configLists,
  lang,
  onSave,
  onClose,
}: RequirementEditorModalProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";
  const [editLang, setEditLang] = useState<Lang>(lang);
  const [saving, setSaving] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const [pinEditor, setPinEditor] = useState<{ screenIndex: number; pinIndex: number } | null>(null);
  const [pinMode, setPinMode] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState("");

  const initialTopicId =
    initial?.topicId || defaultTopicId || topics[0]?.id || "topic-general";
  const initialTopic = topics.find((tp) => tp.id === initialTopicId);

  const [form, setForm] = useState<MasterRequirement>(() =>
    initial
      ? JSON.parse(JSON.stringify(initial))
      : {
          id: `req-${Date.now()}`,
          code: nextCode,
          moduleId: initialTopic?.moduleId || "module-general",
          topicId: initialTopicId,
          version: 0,
          title: emptyLoc(),
          requestedBy: emptyLoc("Not Specified", "غير محدد"),
          source: configLists.sources[0] || "Client Meeting",
          sources: [configLists.sources[0] || "Client Meeting"],
          sourceRef: "",
          relatedUserStoryIds: [],
          relatedBusinessRules: [],
          affectedModules: [],
          requirementType: configLists.requirementTypes[0] || "Presentation Content",
          currentState: emptyLoc(),
          requestedState: emptyLoc(),
          proposedImplementation: emptyLoc("PROPOSAL: ", "مقترح: "),
          impactAnalysis: emptyLoc(),
          dependencies: [],
          acceptanceCriteria: [],
          decisionQuestions: [emptyLoc()],
          showBeforeAfter: false,
          beforeAfter: [],
          showWorkflow: false,
          workflowTitle: emptyLoc(),
          workflow: [],
          updatedAt: new Date().toISOString(),
        }
  );

  const [storiesText, setStoriesText] = useState((form.relatedUserStoryIds || []).join(", "));
  const [rulesText, setRulesText] = useState((form.relatedBusinessRules || []).join(", "));
  const [sourcesText, setSourcesText] = useState(
    (form.sources?.length ? form.sources : [form.source]).join(", ")
  );

  const toggleModule = (mod: string) => {
    setForm((prev) => ({
      ...prev,
      affectedModules: prev.affectedModules.includes(mod)
        ? prev.affectedModules.filter((m) => m !== mod)
        : [...prev.affectedModules, mod],
    }));
  };

  const moveWorkflowStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= form.workflow.length) return;
    const next = [...form.workflow];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setForm({ ...form, workflow: next });
  };

  const handleImageUpload = (file: File) => {
    setUploadError("");
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setUploadError(isAr ? "ارفع PNG أو JPG أو WebP فقط." : "Upload PNG, JPG, or WebP only.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new window.Image();
      image.onload = () => {
        const maxWidth = 1440;
        const scale = Math.min(1, maxWidth / image.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) return setUploadError(isAr ? "تعذر معالجة الصورة." : "Could not process the image.");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL("image/webp", 0.82);
        const base64 = dataUri.split(",")[1] || "";
        const bytes = Math.floor(base64.length * 0.75);
        if (bytes > 450 * 1024 || dataUri.length > 650000) {
          setUploadError(isAr ? "الصورة أكبر من الحد المسموح بعد الضغط (450KB)." : "The compressed image exceeds the 450KB limit.");
          return;
        }
        setForm((prev) => ({
          ...prev,
          screenshots: [...(prev.screenshots || []), {
            id: `upload-scr-${Date.now()}`,
            imageUrl: dataUri,
            title: emptyLoc("Uploaded Portal Screen", "شاشة مرفوعة"),
            caption: emptyLoc("Uploaded and compressed in the browser.", "تم رفع وضغط الصورة داخل المتصفح."),
            portal: "Presentation",
            callouts: [],
          }],
        }));
      };
      image.onerror = () => setUploadError(isAr ? "الصورة غير صالحة." : "The image is invalid.");
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const updateCallout = (screenIndex: number, pinIndex: number, patch: Partial<ScreenCallout>) => {
    const nextScreens = [...(form.screenshots || [])];
    const screen = nextScreens[screenIndex];
    const callouts = [...(screen.callouts || [])];
    callouts[pinIndex] = { ...callouts[pinIndex], ...patch };
    nextScreens[screenIndex] = { ...screen, callouts };
    setForm({ ...form, screenshots: nextScreens });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.en.trim() && !form.title.ar.trim()) return;
    setSaving(true);
    try {
      const parsedSources = sourcesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const tp = topics.find((x) => x.id === form.topicId);

      const cleanTitle: LocalizedText = {
        en: form.title.en.trim() || form.title.ar.trim(),
        ar: form.title.ar.trim() || form.title.en.trim(),
      };

      await onSave({
        ...form,
        moduleId: tp?.moduleId || form.moduleId || "mod-m01",
        title: cleanTitle,
        requestedBy:
          form.requestedBy.en.trim() || form.requestedBy.ar.trim()
            ? form.requestedBy
            : emptyLoc("Not Specified", "غير محدد"),
        sources: parsedSources.length ? parsedSources : [form.source || "Client Meeting"],
        source: parsedSources[0] || form.source || "Client Meeting",
        relatedUserStoryIds: storiesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        relatedBusinessRules: rulesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        dependencies: (form.dependencies || []).filter((d) => d.en.trim() || d.ar.trim()),
        acceptanceCriteria: (form.acceptanceCriteria || []).filter(
          (a) => a.en.trim() || a.ar.trim()
        ),
        decisionQuestions: (form.decisionQuestions || []).filter(
          (q) => q.en.trim() || q.ar.trim()
        ),
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#061838]/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        dir={isAr ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-[#061838] text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="font-extrabold text-base sm:text-lg">
              {initial
                ? isAr
                  ? "تعديل المتطلب ومسار العمل بالكامل"
                  : "Edit Full Requirement, Workflow & Before/After"
                : isAr
                ? "إضافة متطلب جديد للمكتبة"
                : "Add New Master Requirement"}
            </h3>
            <p className="text-[11px] text-sky-200">
              {isAr
                ? "تحكم كامل بالعربي والإنجليزي + الأسئلة + مقارنة قبل/بعد + خطوات الـ Workflow المتحركة"
                : "Edit English & Arabic content, traceability, decision questions, Before/After, and animated workflow steps"}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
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
              aria-label={t.close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Row 1: Code, Topic, Title */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-600 mb-1">{isAr ? "الكود *" : "Code *"}</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono font-bold"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block font-bold text-slate-600 mb-1">
                {isAr ? "المحور (Topic)" : "Topic"}
              </label>
              <select
                value={form.topicId}
                onChange={(e) => {
                  const tp = topics.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    topicId: e.target.value,
                    moduleId: tp?.moduleId || form.moduleId,
                  });
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white font-semibold"
              >
                {topics.map((tp) => (
                  <option key={tp.id} value={tp.id}>
                    {pickText(tp.title, lang)}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-6">
              <label className="block font-bold text-slate-600 mb-1">
                {isAr ? "عنوان المتطلب" : "Title"} ({editLang.toUpperCase()}) *
              </label>
              <input
                type="text"
                dir={editLang === "ar" ? "rtl" : "ltr"}
                value={form.title[editLang]}
                onChange={(e) =>
                  setForm({ ...form, title: { ...form.title, [editLang]: e.target.value } })
                }
                required={!form.title.en.trim() && !form.title.ar.trim()}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold"
              />
            </div>
          </div>

          {/* Row 2: Traceability */}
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
              <label className="block font-bold text-slate-600 mb-1">{t.reqType}</label>
              <select
                value={form.requirementType}
                onChange={(e) => setForm({ ...form, requirementType: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white font-semibold"
              >
                {Array.from(
                  new Set([...(configLists.requirementTypes || []), form.requirementType])
                ).map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t.source} ({isAr ? "مفصولة بفاصلة" : "comma-separated"})
              </label>
              <input
                type="text"
                value={sourcesText}
                onChange={(e) => setSourcesText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">{t.sourceRef}</label>
              <input
                type="text"
                value={form.sourceRef || ""}
                onChange={(e) => setForm({ ...form, sourceRef: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t.relatedStories} (US-001, ...)
              </label>
              <input
                type="text"
                value={storiesText}
                onChange={(e) => setStoriesText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                {t.businessRules} (BR-01, ...)
              </label>
              <input
                type="text"
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono"
              />
            </div>
          </div>

          {/* Affected Modules Chips */}
          <div>
            <label className="block font-bold text-slate-600 mb-1.5">{t.affectedModules}</label>
            <div className="flex flex-wrap gap-1.5">
              {(configLists.modules || []).map((mod) => {
                const active = form.affectedModules.includes(mod);
                return (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => toggleModule(mod)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition ${
                      active
                        ? "bg-[#061838] text-white border-[#061838]"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50"
                    }`}
                  >
                    {mod}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Narrative Presentation Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">
                1. {t.currentState} ({editLang.toUpperCase()})
              </label>
              <textarea
                rows={3}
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
                2. {t.requestedState} ({editLang.toUpperCase()})
              </label>
              <textarea
                rows={3}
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
                3. {t.proposedFlow} ({editLang.toUpperCase()})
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
                4. {t.impactAnalysis} ({editLang.toUpperCase()})
              </label>
              <textarea
                rows={3}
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
          </div>

          {/* Decision Questions */}
          <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#061838]">
                5. {t.decisionRequired} ({editLang.toUpperCase()})
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    decisionQuestions: [...(form.decisionQuestions || []), emptyLoc()],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold"
              >
                <Plus className="w-3 h-3" /> {t.add}
              </button>
            </div>
            {(form.decisionQuestions || []).map((q, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  dir={editLang === "ar" ? "rtl" : "ltr"}
                  value={q[editLang]}
                  onChange={(e) => {
                    const next = [...form.decisionQuestions];
                    next[idx] = { ...next[idx], [editLang]: e.target.value };
                    setForm({ ...form, decisionQuestions: next });
                  }}
                  placeholder={editLang === "ar" ? "اكتب سؤال القرار..." : "Decision question..."}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      decisionQuestions: form.decisionQuestions.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Dependencies & Acceptance Criteria */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#061838]">
                  {t.acceptanceCriteria} ({editLang.toUpperCase()})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      acceptanceCriteria: [...(form.acceptanceCriteria || []), emptyLoc()],
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 font-semibold"
                >
                  <Plus className="w-3 h-3" /> {t.add}
                </button>
              </div>
              {(form.acceptanceCriteria || []).map((ac, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    dir={editLang === "ar" ? "rtl" : "ltr"}
                    value={ac[editLang]}
                    onChange={(e) => {
                      const next = [...(form.acceptanceCriteria || [])];
                      next[idx] = { ...next[idx], [editLang]: e.target.value };
                      setForm({ ...form, acceptanceCriteria: next });
                    }}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        acceptanceCriteria: (form.acceptanceCriteria || []).filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="p-1 text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#061838]">
                  {t.dependencies} ({editLang.toUpperCase()})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      dependencies: [...(form.dependencies || []), emptyLoc()],
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 font-semibold"
                >
                  <Plus className="w-3 h-3" /> {t.add}
                </button>
              </div>
              {(form.dependencies || []).map((dep, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    dir={editLang === "ar" ? "rtl" : "ltr"}
                    value={dep[editLang]}
                    onChange={(e) => {
                      const next = [...(form.dependencies || [])];
                      next[idx] = { ...next[idx], [editLang]: e.target.value };
                      setForm({ ...form, dependencies: next });
                    }}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        dependencies: (form.dependencies || []).filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Before vs After Dynamic Editor */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/40 border border-emerald-200/80 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 font-bold text-[#061838] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showBeforeAfter}
                  onChange={(e) => setForm({ ...form, showBeforeAfter: e.target.checked })}
                />
                <span>{t.beforeAfterTitle}</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    showBeforeAfter: true,
                    beforeAfter: [
                      ...(form.beforeAfter || []),
                      { id: `ba-${Date.now()}`, before: emptyLoc(), after: emptyLoc() },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-900 font-bold"
              >
                <Plus className="w-3 h-3" /> {isAr ? "إضافة مقارنة" : "Add Row"}
              </button>
            </div>
            {(form.beforeAfter || []).map((ba, idx) => (
              <div key={ba.id} className="grid grid-cols-1 sm:grid-cols-11 gap-2 items-center">
                <input
                  type="text"
                  dir={editLang === "ar" ? "rtl" : "ltr"}
                  placeholder={t.beforeCol}
                  value={ba.before[editLang]}
                  onChange={(e) => {
                    const next = [...form.beforeAfter];
                    next[idx] = {
                      ...next[idx],
                      before: { ...next[idx].before, [editLang]: e.target.value },
                    };
                    setForm({ ...form, beforeAfter: next });
                  }}
                  className="sm:col-span-5 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5"
                />
                <input
                  type="text"
                  dir={editLang === "ar" ? "rtl" : "ltr"}
                  placeholder={t.afterCol}
                  value={ba.after[editLang]}
                  onChange={(e) => {
                    const next = [...form.beforeAfter];
                    next[idx] = {
                      ...next[idx],
                      after: { ...next[idx].after, [editLang]: e.target.value },
                    };
                    setForm({ ...form, beforeAfter: next });
                  }}
                  className="sm:col-span-5 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      beforeAfter: form.beforeAfter.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-1.5 text-rose-600 justify-self-end"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Animated Workflow Dynamic Editor (with Parallel Group & Decision Branch!) */}
          <div className="p-3.5 rounded-2xl bg-blue-50/40 border border-blue-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 font-bold text-[#061838] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showWorkflow}
                  onChange={(e) => setForm({ ...form, showWorkflow: e.target.checked })}
                />
                <span>{t.workflowTitle}</span>
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    showWorkflow: true,
                    workflow: [
                      ...(form.workflow || []),
                      {
                        id: `wf-${Date.now()}`,
                        actor: configLists.actors?.[0] || "Presenter",
                        system: "Presentation",
                        title: emptyLoc(),
                        description: emptyLoc(),
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-blue-300 text-[#061838] font-bold"
              >
                <Plus className="w-3 h-3" /> {isAr ? "إضافة خطوة مسار" : "Add Workflow Step"}
              </button>
            </div>

            {form.showWorkflow && (
              <input
                type="text"
                dir={editLang === "ar" ? "rtl" : "ltr"}
                placeholder={
                  editLang === "ar" ? "عنوان مسار العمل..." : "Workflow diagram title..."
                }
                value={form.workflowTitle?.[editLang] || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    workflowTitle: {
                      ...(form.workflowTitle || emptyLoc()),
                      [editLang]: e.target.value,
                    },
                  })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold"
              />
            )}

            {(form.workflow || []).map((st, idx) => (
              <div
                key={st.id}
                className="p-3 rounded-xl bg-white border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#061838]">
                    {isAr ? `الخطوة ${idx + 1}` : `Step ${idx + 1}`}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveWorkflowStep(idx, -1)}
                      className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === form.workflow.length - 1}
                      onClick={() => moveWorkflowStep(idx, 1)}
                      className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          workflow: form.workflow.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={st.actor}
                    onChange={(e) => {
                      const next = [...form.workflow];
                      next[idx] = { ...next[idx], actor: e.target.value };
                      setForm({ ...form, workflow: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white"
                  >
                    {Array.from(new Set([...(configLists.actors || []), st.actor])).map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder={isAr ? "النظام (مثال: Elsa / FU)" : "System (e.g. Elsa / FU)"}
                    value={st.system}
                    onChange={(e) => {
                      const next = [...form.workflow];
                      next[idx] = { ...next[idx], system: e.target.value };
                      setForm({ ...form, workflow: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    placeholder={isAr ? "مجموعة التوازي (اختياري)" : "Parallel Group (optional)"}
                    value={st.parallelGroup || ""}
                    onChange={(e) => {
                      const next = [...form.workflow];
                      next[idx] = {
                        ...next[idx],
                        parallelGroup: e.target.value.trim() || undefined,
                      };
                      setForm({ ...form, workflow: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                  />
                  <input
                    type="text"
                    dir={editLang === "ar" ? "rtl" : "ltr"}
                    placeholder={isAr ? "اسم الفرع (اختياري)" : "Branch label (optional)"}
                    value={st.branchLabel?.[editLang] || ""}
                    onChange={(e) => {
                      const next = [...form.workflow];
                      const prevLbl = next[idx].branchLabel || emptyLoc();
                      next[idx] = {
                        ...next[idx],
                        branchLabel: e.target.value
                          ? { ...prevLbl, [editLang]: e.target.value }
                          : undefined,
                      };
                      setForm({ ...form, workflow: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    dir={editLang === "ar" ? "rtl" : "ltr"}
                    placeholder={`Step Title (${editLang.toUpperCase()})`}
                    value={st.title[editLang]}
                    onChange={(e) => {
                      const next = [...form.workflow];
                      next[idx] = {
                        ...next[idx],
                        title: { ...next[idx].title, [editLang]: e.target.value },
                      };
                      setForm({ ...form, workflow: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold"
                  />
                  <input
                    type="text"
                    dir={editLang === "ar" ? "rtl" : "ltr"}
                    placeholder={`Step Description (${editLang.toUpperCase()})`}
                    value={st.description[editLang]}
                    onChange={(e) => {
                      const next = [...form.workflow];
                      next[idx] = {
                        ...next[idx],
                        description: { ...next[idx].description, [editLang]: e.target.value },
                      };
                      setForm({ ...form, workflow: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-slate-100 pt-2">
                  <select
                    value={st.linkedScreenId || ""}
                    onChange={(e) => {
                      const next = [...form.workflow];
                      const screen = (form.screenshots || []).find((item) => item.id === e.target.value);
                      next[idx] = { ...next[idx], linkedScreenId: e.target.value || undefined, linkedCalloutId: screen?.callouts?.some((pin) => pin.id === next[idx].linkedCalloutId) ? next[idx].linkedCalloutId : undefined };
                      setForm({ ...form, workflow: next });
                    }}
                    className="rounded-lg border border-blue-200 bg-blue-50/40 px-2.5 py-1.5"
                  >
                    <option value="">{isAr ? "الشاشة المرتبطة (اختياري)" : "Linked screen (optional)"}</option>
                    {(form.screenshots || []).map((screen) => <option key={screen.id} value={screen.id}>{screen.portal} · {screen.title.en || screen.title.ar}</option>)}
                  </select>
                  <select
                    value={st.linkedCalloutId || ""}
                    onChange={(e) => {
                      const next = [...form.workflow];
                      next[idx] = { ...next[idx], linkedCalloutId: e.target.value || undefined };
                      setForm({ ...form, workflow: next });
                    }}
                    disabled={!st.linkedScreenId}
                    className="rounded-lg border border-blue-200 bg-blue-50/40 px-2.5 py-1.5 disabled:opacity-50"
                  >
                    <option value="">{isAr ? "نقطة الشرح المرتبطة (اختياري)" : "Linked callout (optional)"}</option>
                    {((form.screenshots || []).find((screen) => screen.id === st.linkedScreenId)?.callouts || []).map((pin) => <option key={pin.id} value={pin.id}>{pin.title.en || pin.title.ar}</option>)}
                  </select>
                </div>
                <input
                  type="text"
                  dir={editLang === "ar" ? "rtl" : "ltr"}
                  placeholder={editLang === "ar" ? "ملاحظة الشاشة لهذه الخطوة (اختياري)" : "Screen note for this step (optional)"}
                  value={st.screenNote?.[editLang] || ""}
                  onChange={(e) => {
                    const next = [...form.workflow];
                    const previous = next[idx].screenNote || emptyLoc();
                    next[idx] = { ...next[idx], screenNote: e.target.value ? { ...previous, [editLang]: e.target.value } : undefined };
                    setForm({ ...form, workflow: next });
                  }}
                  className="w-full rounded-lg border border-blue-200 bg-blue-50/30 px-2.5 py-1.5"
                />
              </div>
            ))}
          </div>

          {/* Annotated Live Screenshots & Custom Visuals */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-[#061838]">
                <Monitor className="w-4 h-4 text-[#1B6CD6]" />
                <span>
                  {isAr
                    ? `لقطات الشاشة المشروحة (${(form.screenshots || []).length})`
                    : `Annotated Portal Screenshots (${(form.screenshots || []).length})`}
                </span>
              </div>
              <input ref={uploadInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleImageUpload(file); e.currentTarget.value = ""; }} />
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => uploadInputRef.current?.click()} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 font-semibold text-xs hover:bg-blue-100">
                  {isAr ? "رفع صورة مضغوطة" : "Upload compressed image"}
                </button>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    screenshots: [
                      ...(form.screenshots || []),
                      {
                        id: `custom-scr-${Date.now()}`,
                        imageUrl: "/screens/ws-home.png",
                        title: emptyLoc("Custom Portal Screen", "لقطة شاشة مخصصة"),
                        caption: emptyLoc(
                          "Annotated view of the live screen.",
                          "شرح توضيحي للشاشة الحية."
                        ),
                        portal: "Fazaa Portal",
                        callouts: [],
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-xs hover:bg-blue-50"
              >
                <Plus className="w-3 h-3" /> {isAr ? "إضافة رابط صورة" : "Add Custom Screen"}
              </button>
              </div>
            </div>
            {uploadError && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-semibold text-rose-700">{uploadError}</div>}

            {/* Quick Pick from Captured Live Fazaa Screens */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 me-1">
                {isAr ? "إرفاق سريع من لقطات فزعة الحية:" : "Quick-attach live Fazaa screen:"}
              </span>
              {LIVE_SCREENSHOTS.map((scr) => {
                const alreadyAdded = (form.screenshots || []).some(
                  (s) => s.imageUrl === scr.imageUrl
                );
                return (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => {
                      if (alreadyAdded) {
                        setForm({
                          ...form,
                          screenshots: (form.screenshots || []).filter(
                            (s) => s.imageUrl !== scr.imageUrl
                          ),
                        });
                      } else {
                        setForm({
                          ...form,
                          screenshots: [
                            ...(form.screenshots || []),
                            {
                              id: `${scr.id}-${Date.now()}`,
                              imageUrl: scr.imageUrl,
                              title: scr.title,
                              caption: scr.caption,
                              portal: scr.portal,
                              liveUrl: scr.liveUrl,
                              badge: scr.badge,
                              callouts: scr.callouts,
                            },
                          ],
                        });
                      }
                    }}
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border transition ${
                      alreadyAdded
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-slate-700 border-slate-200 hover:border-[#1B6CD6]"
                    }`}
                  >
                    {alreadyAdded ? "✓ " : "+ "}
                    {scr.portal}
                  </button>
                );
              })}
            </div>

            {(form.screenshots || []).map((scr, idx) => (
              <div
                key={scr.id}
                className="p-3 rounded-xl bg-white border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#061838]">
                    #{idx + 1} · {scr.portal} ({scr.callouts?.length || 0}{" "}
                    {isAr ? "نقطة شرح" : "callouts"})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        screenshots: (form.screenshots || []).filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button type="button" onClick={() => setPinMode(pinMode === idx ? null : idx)} className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${pinMode === idx ? "border-[#1B6CD6] bg-blue-100 text-[#0A2558]" : "border-slate-200 bg-white text-slate-700"}`}>
                    {pinMode === idx ? (isAr ? "اضغط على الصورة لإضافة نقطة" : "Click image to place pin") : (isAr ? "تحرير النقاط بصرياً" : "Edit pins visually")}
                  </button>
                  <span className="text-[10px] text-slate-500">{isAr ? "اضغط على نقطة موجودة لتعديلها" : "Click an existing pin to edit it"}</span>
                </div>
                <div
                  dir="ltr"
                  className={`relative overflow-hidden rounded-xl border bg-slate-950 ${pinMode === idx ? "cursor-crosshair ring-2 ring-blue-300" : ""}`}
                  onClick={(event) => {
                    if (pinMode !== idx) return;
                    const rect = event.currentTarget.getBoundingClientRect();
                    const callout: ScreenCallout = {
                      id: `callout-${Date.now()}`,
                      x: Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)),
                      y: Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)),
                      title: emptyLoc("New callout", "نقطة شرح جديدة"),
                      detail: emptyLoc("Describe this area.", "اكتب شرح هذه المنطقة."),
                      tone: "blue",
                    };
                    setForm({ ...form, screenshots: (form.screenshots || []).map((item, itemIndex) => itemIndex === idx ? { ...item, callouts: [...(item.callouts || []), callout] } : item) });
                    setPinEditor({ screenIndex: idx, pinIndex: (scr.callouts || []).length });
                    setPinMode(null);
                  }}
                >
                  <Image src={scr.imageUrl} alt={scr.title.en || scr.title.ar} width={960} height={600} unoptimized className="h-auto w-full select-none object-contain" />
                  {(scr.callouts || []).map((pin, pinIndex) => <button key={pin.id} type="button" onClick={(event) => { event.stopPropagation(); setPinEditor({ screenIndex: idx, pinIndex }); }} style={{ left: `${pin.x}%`, top: `${pin.y}%` }} className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-lg ${PIN_TONE[pin.tone || "blue"]} ${pinEditor?.screenIndex === idx && pinEditor.pinIndex === pinIndex ? "ring-4 ring-amber-300" : ""}`}>{pinIndex + 1}</button>)}
                </div>
                {pinEditor?.screenIndex === idx && form.screenshots?.[idx]?.callouts?.[pinEditor.pinIndex] && (() => {
                  const pin = form.screenshots[idx].callouts![pinEditor.pinIndex];
                  return <div className="grid grid-cols-1 gap-2 rounded-xl border border-blue-200 bg-blue-50/40 p-2 sm:grid-cols-2">
                    <input type="text" value={pin.title[editLang]} onChange={(e) => updateCallout(idx, pinEditor.pinIndex, { title: { ...pin.title, [editLang]: e.target.value } })} placeholder={isAr ? "عنوان النقطة" : "Callout title"} className="rounded-lg border border-slate-200 px-2.5 py-1.5" />
                    <select value={pin.tone || "blue"} onChange={(e) => updateCallout(idx, pinEditor.pinIndex, { tone: e.target.value as ScreenCallout["tone"] })} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"><option value="blue">{isAr ? "أزرق" : "Blue"}</option><option value="gold">{isAr ? "ذهبي" : "Gold"}</option><option value="emerald">{isAr ? "أخضر" : "Emerald"}</option><option value="rose">{isAr ? "وردي" : "Rose"}</option></select>
                    <textarea rows={2} value={pin.detail[editLang]} onChange={(e) => updateCallout(idx, pinEditor.pinIndex, { detail: { ...pin.detail, [editLang]: e.target.value } })} placeholder={isAr ? "تفاصيل النقطة" : "Callout detail"} className="rounded-lg border border-slate-200 px-2.5 py-1.5 sm:col-span-2" />
                    <button type="button" onClick={() => { setForm({ ...form, screenshots: (form.screenshots || []).map((item, itemIndex) => itemIndex === idx ? { ...item, callouts: (item.callouts || []).filter((_, calloutIndex) => calloutIndex !== pinEditor.pinIndex) } : item) }); setPinEditor(null); }} className="justify-self-start rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700">{isAr ? "حذف النقطة" : "Delete pin"}</button>
                  </div>;
                })()}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder={isAr ? "رابط الصورة (مثال: /screens/ws-membership.png)" : "Image URL (e.g. /screens/ws-membership.png)"}
                    value={scr.imageUrl}
                    onChange={(e) => {
                      const next = [...(form.screenshots || [])];
                      next[idx] = { ...next[idx], imageUrl: e.target.value };
                      setForm({ ...form, screenshots: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    placeholder={isAr ? "اسم البوابة / الرابط الحي" : "Portal / Live URL label"}
                    value={scr.portal}
                    onChange={(e) => {
                      const next = [...(form.screenshots || [])];
                      next[idx] = { ...next[idx], portal: e.target.value };
                      setForm({ ...form, screenshots: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    dir={editLang === "ar" ? "rtl" : "ltr"}
                    placeholder={`Screen Title (${editLang.toUpperCase()})`}
                    value={scr.title[editLang]}
                    onChange={(e) => {
                      const next = [...(form.screenshots || [])];
                      next[idx] = {
                        ...next[idx],
                        title: { ...next[idx].title, [editLang]: e.target.value },
                      };
                      setForm({ ...form, screenshots: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    dir={editLang === "ar" ? "rtl" : "ltr"}
                    placeholder={`Screen Caption (${editLang.toUpperCase()})`}
                    value={scr.caption[editLang]}
                    onChange={(e) => {
                      const next = [...(form.screenshots || [])];
                      next[idx] = {
                        ...next[idx],
                        caption: { ...next[idx].caption, [editLang]: e.target.value },
                      };
                      setForm({ ...form, screenshots: next });
                    }}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2 sticky bottom-0 bg-white">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#061838] hover:bg-[#0052CC] text-white font-bold shadow-sm disabled:opacity-60"
            >
              {saving ? t.saving : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
