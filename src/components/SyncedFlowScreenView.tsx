"use client";

import React, { useMemo } from "react";
import type { Lang, LocalizedText, ScreenAttachment, WorkflowStep } from "@/types/meeting";
import AnimatedWorkflow from "@/components/AnimatedWorkflow";
import type { NoteTargetContext } from "@/components/NoteTrigger";

interface SyncedFlowScreenViewProps {
  workflowTitle?: LocalizedText;
  steps: WorkflowStep[];
  screenshots: ScreenAttachment[];
  lang: Lang;
  presentationMode?: boolean;
  activeWorkflowStep?: number;
  onWorkflowStepChange?: (idx: number) => void;
  meetingContext?: { moduleId?: string; topicId?: string; requirementId?: string; contextTrail: LocalizedText; contentVersion: number };
  noteCounts?: Record<string, number>;
  highlightedElementId?: string | null;
  onOpenNote?: (target: NoteTargetContext) => void;
}

export default function SyncedFlowScreenView({
  workflowTitle, steps, screenshots, lang, presentationMode = false, activeWorkflowStep = 0,
  onWorkflowStepChange, meetingContext, noteCounts, highlightedElementId, onOpenNote,
}: SyncedFlowScreenViewProps) {
  const activeIndex = Math.max(0, Math.min(activeWorkflowStep, Math.max(steps.length - 1, 0)));
  const stepEvidence = useMemo(() => {
    const out: Record<string, { screen: ScreenAttachment; calloutId?: string }> = {};
    for (const step of steps) {
      // Only use the exact screen linked by the story. Falling back to the
      // first image would make a valid-looking but incorrect evidence link.
      const screen = step.linkedScreenId
        ? screenshots.find((candidate) => candidate.id === step.linkedScreenId)
        : undefined;
      if (!screen) continue;
      const calloutId =
        step.linkedCalloutId && screen.callouts?.some((pin) => pin.id === step.linkedCalloutId)
          ? step.linkedCalloutId
          : screen.callouts?.[0]?.id;
      out[step.id] = { screen, calloutId };
    }
    return out;
  }, [screenshots, steps]);
  const workflow = (
    <AnimatedWorkflow
      title={workflowTitle}
      steps={steps}
      lang={lang}
      presentationMode={presentationMode}
      externalStep={activeIndex}
      onStepChange={onWorkflowStepChange}
      highlightedElementId={highlightedElementId}
      noteCounts={noteCounts}
      onOpenNote={onOpenNote}
      stepEvidence={stepEvidence}
      contextMeta={meetingContext ? { ...meetingContext, trailPrefix: meetingContext.contextTrail, diagramId: `${meetingContext.requirementId || "flow"}-diagram` } : undefined}
    />
  );

  return (
    <div className="space-y-3 rounded-2xl border border-blue-100 bg-blue-50/30 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
          {lang === "ar" ? "مسار متزامن مع الشاشة المشروحة" : "Synchronized workflow + annotated screen"}
        </div>
        <div className={`text-[10px] font-bold ${Object.keys(stepEvidence).length === steps.length ? "text-emerald-700" : "text-amber-700"}`}>
          {lang === "ar"
            ? `${Object.keys(stepEvidence).length}/${steps.length} خطوات لها لقطة مطابقة`
            : `${Object.keys(stepEvidence).length}/${steps.length} steps have an exact screenshot`}
        </div>
      </div>
      <div>{workflow}</div>
    </div>
  );
}
