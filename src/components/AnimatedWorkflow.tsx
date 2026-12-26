"use client";

import React, { useEffect, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import type { Lang, WorkflowStep } from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";

interface AnimatedWorkflowProps {
  title?: string;
  steps: WorkflowStep[];
  lang: Lang;
  editMode: boolean;
  actors: string[];
  onChangeSteps?: (steps: WorkflowStep[]) => void;
}

const ACTOR_COLORS: Record<string, string> = {
  "Beneficial Partner": "bg-sky-50 text-sky-800 border-sky-200",
  "Merchant Partner": "bg-blue-50 text-blue-800 border-blue-200",
  Member: "bg-teal-50 text-teal-800 border-teal-200",
  KAM: "bg-indigo-50 text-indigo-800 border-indigo-200",
  "Membership Team": "bg-cyan-50 text-cyan-800 border-cyan-200",
  Finance: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Legal: "bg-amber-50 text-amber-800 border-amber-200",
  "Management (L4)": "bg-purple-50 text-purple-800 border-purple-200",
  "Executive / L5 Approver": "bg-rose-50 text-rose-800 border-rose-200",
  "Elsa Workflow": "bg-violet-50 text-violet-800 border-violet-200",
  "UAE PASS": "bg-emerald-50 text-emerald-900 border-emerald-300",
  Firebase: "bg-orange-50 text-orange-800 border-orange-200",
  "Fazaa Unified": "bg-slate-100 text-slate-800 border-slate-300",
  "Website / App": "bg-sky-50 text-sky-900 border-sky-200",
};

export function AnimatedWorkflow({
  title,
  steps,
  lang,
  editMode,
  actors,
  onChangeSteps,
}: AnimatedWorkflowProps) {
  const t = UI_TEXT[lang];
  const isRtl = lang === "ar";
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!playing || steps.length === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  useEffect(() => {
    if (activeIndex >= steps.length && steps.length > 0) {
      setActiveIndex(steps.length - 1);
    }
  }, [steps.length, activeIndex]);

  const handleStepNext = () => {
    setPlaying(false);
    setActiveIndex((prev) => (prev < steps.length - 1 ? prev + 1 : 0));
  };

  const handleReset = () => {
    setPlaying(false);
    setActiveIndex(0);
  };

  const handleAddStep = () => {
    if (!onChangeSteps) return;
    const newStep: WorkflowStep = {
      id: `wf-${Date.now()}`,
      actor: actors[0] || "KAM",
      system: "Fazaa Unified",
      title: { en: "New Workflow Step", ar: "خطوة جديدة في المسار" },
      description: {
        en: "Describe the action performed in this step.",
        ar: "اشرح الإجراء الذي يتم في هذه الخطوة.",
      },
      badge: { en: "Step", ar: "خطوة" },
    };
    onChangeSteps([...steps, newStep]);
    setActiveIndex(steps.length);
  };

  const updateStep = (idx: number, patch: Partial<WorkflowStep>) => {
    if (!onChangeSteps) return;
    const next = steps.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    onChangeSteps(next);
  };

  const removeStep = (idx: number) => {
    if (!onChangeSteps) return;
    onChangeSteps(steps.filter((_, i) => i !== idx));
  };

  const moveStep = (idx: number, dir: -1 | 1) => {
    if (!onChangeSteps) return;
    const target = idx + dir;
    if (target < 0 || target >= steps.length) return;
    const copy = [...steps];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChangeSteps(copy);
  };

  if (steps.length === 0 && !editMode) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white via-[#F9FBFD] to-[#F1F6FC] p-5 shadow-sm print-break-avoid">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#061838] text-[#E5B94B] flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm sm:text-base text-[#061838]">
              {title || t.workflowTitle}
            </h4>
            <p className="text-[11px] text-slate-500">
              {steps.length > 0
                ? `${Math.min(activeIndex + 1, steps.length)} / ${steps.length}`
                : "0"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {steps.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => {
                  if (!playing && activeIndex >= steps.length - 1) setActiveIndex(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0046B8] hover:bg-[#003a99] text-white px-3 py-1.5 text-xs font-semibold transition"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? t.pauseFlow : t.playFlow}
              </button>
              <button
                type="button"
                onClick={handleStepNext}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 text-xs font-semibold transition"
              >
                <SkipForward className="w-3.5 h-3.5" />
                {t.stepNext}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 px-2.5 py-1.5 text-xs font-semibold transition"
                title={t.resetFlow}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          {editMode && onChangeSteps && (
            <button
              type="button"
              onClick={handleAddStep}
              className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[#0046B8] bg-blue-50/70 hover:bg-blue-100/70 text-[#0046B8] px-3 py-1.5 text-xs font-semibold transition"
            >
              <Plus className="w-3.5 h-3.5" />
              {lang === "ar" ? "إضافة خطوة" : "Add Step"}
            </button>
          )}
        </div>
      </div>

      {/* Visual Animated Pipeline */}
      {steps.length > 0 && (
        <div className="flex flex-col lg:flex-row lg:flex-wrap items-stretch gap-2">
          {steps.map((step, idx) => {
            const isCurrent = idx === activeIndex;
            const isPassed = idx < activeIndex;
            const actorTone =
              ACTOR_COLORS[step.actor] || "bg-slate-100 text-slate-700 border-slate-200";

            return (
              <React.Fragment key={step.id}>
                <div
                  onClick={() => {
                    setPlaying(false);
                    setActiveIndex(idx);
                  }}
                  className={`flex-1 min-w-[205px] rounded-xl border p-3.5 cursor-pointer transition-all duration-300 relative ${
                    isCurrent
                      ? "border-[#009CE6] bg-white shadow-md scale-[1.01] workflow-node-active"
                      : isPassed
                      ? "border-emerald-200 bg-emerald-50/35"
                      : "border-slate-200/80 bg-white/80 opacity-80 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full border ${actorTone}`}
                    >
                      {isPassed && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                      <span>{step.actor}</span>
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="text-xs font-bold text-[#061838] mb-1">
                    {pickText(step.title, lang)}
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-slate-600">
                    {pickText(step.description, lang)}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium text-slate-400 truncate">
                      {step.system}
                    </span>
                    {step.badge && pickText(step.badge, lang) && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#061838]/5 text-[#0046B8]">
                        {pickText(step.badge, lang)}
                      </span>
                    )}
                  </div>

                  {editMode && onChangeSteps && (
                    <div
                      className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5 no-print"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-1">
                        <select
                          value={step.actor}
                          onChange={(e) => updateStep(idx, { actor: e.target.value })}
                          className="flex-1 rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px]"
                        >
                          {Array.from(new Set([...actors, step.actor])).map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => moveStep(idx, -1)}
                          disabled={idx === 0}
                          className="p-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStep(idx, 1)}
                          disabled={idx === steps.length - 1}
                          className="p-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStep(idx)}
                          className="p-1 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={step.system}
                        onChange={(e) => updateStep(idx, { system: e.target.value })}
                        placeholder="System"
                        className="w-full rounded border border-slate-200 px-2 py-1 text-[11px]"
                      />
                      <input
                        type="text"
                        value={step.title[lang]}
                        onChange={(e) =>
                          updateStep(idx, {
                            title: { ...step.title, [lang]: e.target.value },
                          })
                        }
                        placeholder={lang === "ar" ? "عنوان الخطوة" : "Step title"}
                        className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={step.description[lang]}
                        onChange={(e) =>
                          updateStep(idx, {
                            description: { ...step.description, [lang]: e.target.value },
                          })
                        }
                        placeholder={lang === "ar" ? "وصف الخطوة" : "Step description"}
                        className="w-full rounded border border-slate-200 px-2 py-1 text-[11px]"
                      />
                    </div>
                  )}
                </div>

                {/* Animated Arrow between steps */}
                {idx < steps.length - 1 && (
                  <div className="flex items-center justify-center py-1 lg:py-0 lg:px-0.5 shrink-0">
                    <svg
                      className={`w-7 h-5 lg:w-8 lg:h-6 ${
                        isRtl ? "rotate-90 lg:rotate-180" : "rotate-90 lg:rotate-0"
                      }`}
                      viewBox="0 0 36 20"
                      fill="none"
                    >
                      <line
                        x1="2"
                        y1="10"
                        x2="28"
                        y2="10"
                        stroke={idx < activeIndex ? "#0D9488" : idx === activeIndex ? "#009CE6" : "#CBD5E1"}
                        strokeWidth="2.4"
                        className={idx === activeIndex ? "workflow-arrow-active" : ""}
                      />
                      <polyline
                        points="23,4 30,10 23,16"
                        stroke={idx < activeIndex ? "#0D9488" : idx === activeIndex ? "#009CE6" : "#CBD5E1"}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    </svg>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}
