"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  GitBranch,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  StickyNote,
} from "lucide-react";
import type { Lang, LocalizedText, ScreenAttachment, WorkflowStep } from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";
import NoteTrigger, { type NoteTargetContext } from "@/components/NoteTrigger";

interface AnimatedWorkflowProps {
  title?: LocalizedText;
  steps: WorkflowStep[];
  lang: Lang;
  presentationMode?: boolean;
  externalStep?: number;
  onStepChange?: (idx: number) => void;
  highlightedElementId?: string | null;
  noteCounts?: Record<string, number>;
  onOpenNote?: (target: NoteTargetContext) => void;
  contextMeta?: {
    moduleId?: string;
    topicId?: string;
    requirementId?: string;
    trailPrefix: LocalizedText;
    diagramId: string;
    contentVersion?: number;
  };
  stepEvidence?: Record<string, { screen: ScreenAttachment; calloutId?: string }>;
}

interface RenderStage {
  key: string;
  parallelGroup?: string;
  steps: Array<{ step: WorkflowStep; flatIndex: number }>;
}

const ACTOR_COLORS: Record<string, string> = {
  "Business User": "bg-blue-50 text-blue-800 border-blue-200",
  "Business Admin": "bg-indigo-50 text-indigo-800 border-indigo-200",
  "Tatweer Admin": "bg-slate-900 text-white border-slate-700",
  KAM: "bg-sky-50 text-sky-800 border-sky-200",
  "KAM Team": "bg-sky-50 text-sky-800 border-sky-200",
  Partner: "bg-amber-50 text-amber-800 border-amber-200",
  "Partner / Staff": "bg-amber-50 text-amber-800 border-amber-200",
  Legal: "bg-purple-50 text-purple-800 border-purple-200",
  Finance: "bg-emerald-50 text-emerald-800 border-emerald-200",
  "Payment Engine": "bg-teal-50 text-teal-800 border-teal-200",
  "System (Automated)": "bg-cyan-50 text-cyan-800 border-cyan-200",
  "External Entity": "bg-rose-50 text-rose-800 border-rose-200",
};

export default function AnimatedWorkflow({
  title,
  steps,
  lang,
  presentationMode = false,
  externalStep,
  onStepChange,
  highlightedElementId,
  noteCounts = {},
  onOpenNote,
  contextMeta,
  stepEvidence = {},
}: AnimatedWorkflowProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Respect prefers-reduced-motion
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (typeof externalStep === "number" && externalStep >= 0 && externalStep < steps.length) {
      setActiveIndex(externalStep);
    }
  }, [externalStep, steps.length]);

  useEffect(() => {
    setActiveIndex(0);
    setIsPlaying(false);
  }, [steps]);

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          onStepChange?.(0);
          return 0;
        }
        const next = prev + 1;
        onStepChange?.(next);
        return next;
      });
    }, prefersReducedMotion ? 2800 : 2100);
    return () => clearInterval(interval);
  }, [isPlaying, steps.length, onStepChange, prefersReducedMotion]);

  // Group consecutive steps sharing the same parallelGroup into side-by-side stages (TASK 05.04)
  const stages = useMemo<RenderStage[]>(() => {
    const out: RenderStage[] = [];
    steps.forEach((step, idx) => {
      const prev = out[out.length - 1];
      if (step.parallelGroup && prev && prev.parallelGroup === step.parallelGroup) {
        prev.steps.push({ step, flatIndex: idx });
      } else {
        out.push({
          key: step.parallelGroup ? `pg-${step.parallelGroup}-${idx}` : `s-${step.id}-${idx}`,
          parallelGroup: step.parallelGroup,
          steps: [{ step, flatIndex: idx }],
        });
      }
    });
    return out;
  }, [steps]);

  const setStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, idx));
    setIsPlaying(false);
    setActiveIndex(clamped);
    onStepChange?.(clamped);
  };

  if (!steps.length) return null;

  const diagramTarget: NoteTargetContext | null = contextMeta
    ? {
        moduleId: contextMeta.moduleId,
        topicId: contextMeta.topicId,
        requirementId: contextMeta.requirementId,
        targetElementType: "diagram",
        targetElementId: contextMeta.diagramId,
        targetElementTitle: title || { en: "Process Workflow Diagram", ar: "مخطط مسار العمل" },
        contextTrail: {
          en: `${contextMeta.trailPrefix.en} → Workflow Diagram`,
          ar: `${contextMeta.trailPrefix.ar} ← مخطط مسار العمل`,
        },
        contentVersion: contextMeta.contentVersion,
      }
    : null;

  return (
    <div
      id={contextMeta ? `el-${contextMeta.diagramId}` : undefined}
      className={`rounded-2xl border bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-4 sm:p-5 transition ${
        highlightedElementId && contextMeta?.diagramId === highlightedElementId
          ? "border-[#1B6CD6] ring-4 ring-blue-200"
          : "border-slate-200"
      }`}
    >
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
            {t.workflowTitle}
          </div>
          {title && (
            <h4
              className={`font-bold text-[#0A2558] mt-0.5 ${
                presentationMode ? "text-lg" : "text-sm sm:text-base"
              }`}
            >
              {pickText(title, lang)}
            </h4>
          )}
        </div>

        <div className="no-print flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStep(activeIndex - 1)}
            disabled={activeIndex === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            <SkipBack className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.stepPrev}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (activeIndex >= steps.length - 1) setActiveIndex(0);
              setIsPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A2558] hover:bg-[#0F3E8C] text-white text-xs font-semibold shadow-sm"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? t.pauseFlow : t.playFlow}</span>
          </button>

          <button
            type="button"
            onClick={() => setStep(activeIndex + 1)}
            disabled={activeIndex >= steps.length - 1}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            <span className="hidden sm:inline">{t.stepNext}</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setStep(0)}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600"
            title={t.resetFlow}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {diagramTarget && onOpenNote && (
            <NoteTrigger
              target={diagramTarget}
              count={noteCounts[diagramTarget.targetElementId] || 0}
              lang={lang}
              onOpen={onOpenNote}
              compact
            />
          )}
        </div>
      </div>

      {/* Progress Strip */}
      <div className="mb-4 flex items-center gap-2 text-[11px] text-slate-500">
        <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0A2558] to-[#00A8E8] transition-all duration-300 motion-reduce:transition-none"
            style={{ width: `${((activeIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
        <span className="font-mono font-bold text-[#0A2558] shrink-0">
          {activeIndex + 1} / {steps.length}
        </span>
      </div>

      {/* Responsive Stages Flow (Supports Sequential, Parallel Lanes & Decision Branches) */}
      <div className="flex flex-col lg:flex-row lg:flex-wrap items-stretch gap-3">
        {stages.map((stage, sIdx) => {
          const isParallel = stage.steps.length > 1;
          const stageActive = stage.steps.some((x) => x.flatIndex === activeIndex);
          const stageDone = stage.steps.every((x) => x.flatIndex < activeIndex);

          return (
            <React.Fragment key={stage.key}>
              <div
                className={`flex-1 min-w-[210px] ${
                  isParallel
                    ? "rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/40 p-2.5 space-y-2"
                    : "flex flex-col"
                }`}
              >
                {isParallel && (
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[10px] font-bold">
                    <Layers className="w-3 h-3" />
                    <span>{isAr ? "مسار موافقة متوازي" : "Parallel Approval Path"}</span>
                  </div>
                )}

                <div className={isParallel ? "grid grid-cols-1 sm:grid-cols-2 gap-2" : "flex-1 flex flex-col"}>
                  {stage.steps.map(({ step, flatIndex }) => {
                    const isCurrent = flatIndex === activeIndex;
                    const isVisited = flatIndex < activeIndex;
                    const stepElementId = contextMeta
                      ? `${contextMeta.requirementId || "wf"}-wf-${step.id}`
                      : `wf-${step.id}`;
                    const isDeepHighlighted = highlightedElementId === stepElementId;
                    const evidence = stepEvidence[step.id];
                    const actorBadge =
                      ACTOR_COLORS[step.actor] || "bg-slate-100 text-slate-700 border-slate-200";

                    const stepNoteTarget: NoteTargetContext | null = contextMeta
                      ? {
                          moduleId: contextMeta.moduleId,
                          topicId: contextMeta.topicId,
                          requirementId: contextMeta.requirementId,
                          targetElementType: "workflow_step",
                          targetElementId: stepElementId,
                          targetElementTitle: step.title,
                          contextTrail: {
                            en: `${contextMeta.trailPrefix.en} → Workflow Step ${flatIndex + 1}: ${step.title.en}`,
                            ar: `${contextMeta.trailPrefix.ar} ← خطوة ${flatIndex + 1}: ${step.title.ar}`,
                          },
                          contentVersion: contextMeta.contentVersion,
                        }
                      : null;

                    return (
                      <div
                        key={step.id}
                        id={`el-${stepElementId}`}
                        onClick={() => setStep(flatIndex)}
                        className={`cursor-pointer rounded-xl border p-3.5 flex flex-col justify-between transition-all duration-300 motion-reduce:transition-none ${
                          isDeepHighlighted
                            ? "bg-blue-50 border-[#1B6CD6] ring-4 ring-blue-200"
                            : isCurrent
                            ? "bg-white border-[#1B6CD6] shadow-md ring-2 ring-[#1B6CD6]/25 scale-[1.01] motion-reduce:scale-100"
                            : isVisited
                            ? "bg-emerald-50/40 border-emerald-200"
                            : "bg-white/90 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                                isCurrent
                                  ? "bg-[#1B6CD6] text-white"
                                  : isVisited
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {flatIndex + 1}
                            </span>
                            <div className="flex items-center gap-1 min-w-0">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border truncate ${actorBadge}`}
                              >
                                {step.actor}
                              </span>
                              {stepNoteTarget && onOpenNote && (
                                <NoteTrigger
                                  target={stepNoteTarget}
                                  count={noteCounts[stepElementId] || 0}
                                  lang={lang}
                                  onOpen={onOpenNote}
                                  compact
                                />
                              )}
                            </div>
                          </div>

                          <div
                            className={`font-bold text-[#0A2558] ${
                              presentationMode ? "text-base" : "text-xs sm:text-sm"
                            }`}
                          >
                            {pickText(step.title, lang)}
                          </div>
                          <p
                            className={`text-slate-600 mt-1 leading-relaxed ${
                              presentationMode ? "text-sm" : "text-xs"
                            }`}
                          >
                            {pickText(step.description, lang)}
                          </p>
                        </div>

                        <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-[10px] font-semibold text-slate-500">
                            {step.system}
                          </span>
                          {step.badge && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#0F3E8C]">
                              {pickText(step.badge, lang)}
                            </span>
                          )}
                        </div>

                        {step.branchLabel && (
                          <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-semibold">
                            <GitBranch className="w-3 h-3 shrink-0" />
                            <span>{pickText(step.branchLabel, lang)}</span>
                          </div>
                        )}

                        {isCurrent && evidence && (
                          <div className="mt-3 overflow-hidden rounded-xl border border-blue-200 bg-blue-50/50">
                            <div className="flex items-center justify-between gap-2 border-b border-blue-100 bg-white/80 px-2.5 py-2">
                              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1B6CD6]">
                                {isAr ? "الشاشة المرتبطة بهذه الخطوة" : "Screen for this step"}
                              </span>
                              <span className="max-w-[65%] truncate text-[10px] font-semibold text-slate-500">
                                {evidence.screen.portal}
                              </span>
                            </div>
                            <div className="relative bg-slate-950/5 p-2" dir="ltr">
                              <Image
                                src={evidence.screen.imageUrl}
                                alt={evidence.screen.title[lang] || evidence.screen.title.en}
                                width={960}
                                height={600}
                                unoptimized
                                className="h-auto max-h-[300px] w-full rounded-lg border border-slate-200 object-contain"
                              />
                              <div className="pointer-events-none absolute bottom-4 start-4 rounded-lg bg-slate-950/80 px-2 py-1 text-[10px] font-bold text-white">
                                {isAr ? `الخطوة ${flatIndex + 1}` : `Step ${flatIndex + 1}`}
                              </div>
                            </div>
                            {step.screenNote && (
                              <div className="flex items-start gap-2 border-t border-blue-100 bg-amber-50/80 px-2.5 py-2 text-[11px] leading-relaxed text-amber-950">
                                <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                                <div>
                                  <div className="font-extrabold">{isAr ? "ملاحظة الخطوة" : "Step note"}</div>
                                  <div>{step.screenNote[lang] || step.screenNote.en}</div>
                                </div>
                              </div>
                            )}
                            {stepNoteTarget && onOpenNote && (
                              <div className="border-t border-blue-100 bg-white px-2.5 py-2">
                                <NoteTrigger
                                  target={stepNoteTarget}
                                  count={noteCounts[stepElementId] || 0}
                                  lang={lang}
                                  onOpen={onOpenNote}
                                  compact
                                />
                              </div>
                            )}
                          </div>
                        )}
                        {isCurrent && !evidence && (
                          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-950">
                            <div className="font-extrabold">
                              {isAr ? "لا توجد لقطة شاشة مطابقة لهذه الخطوة" : "No exact screenshot is attached to this step"}
                            </div>
                            <div className="mt-0.5">
                              {isAr
                                ? "يجب التقاط شاشة هذه الخطوة قبل العرض؛ لن يتم استخدام لقطة من خطوة أخرى."
                                : "Capture this step before presenting it. A screenshot from another step is never substituted."}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Animated Connector Arrow between Stages */}
              {sIdx < stages.length - 1 && (
                <div className="hidden lg:flex items-center justify-center shrink-0 px-0.5">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border transition ${
                      stageActive || stageDone
                        ? "bg-[#1B6CD6] text-white border-[#1B6CD6] animate-pulse motion-reduce:animate-none"
                        : "bg-white text-slate-400 border-slate-200"
                    }`}
                  >
                    {isAr ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
