"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ExternalLink, GitBranch } from "lucide-react";
import type { Lang, ResolvedAgendaTopic } from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";
import BeforeAfterPanel from "@/components/BeforeAfterPanel";
import SyncedFlowScreenView from "@/components/SyncedFlowScreenView";
import ScreenGallery from "@/components/ScreenGallery";
import type { NoteTargetContext } from "@/components/NoteTrigger";

interface ProcessLabSectionProps {
  agenda: ResolvedAgendaTopic[];
  lang: Lang;
  noteCounts: Record<string, number>;
  highlightedElementId?: string | null;
  onOpenNote: (target: NoteTargetContext) => void;
  onJumpToRequirement: (topicId: string, reqId: string) => void;
}

export default function ProcessLabSection({
  agenda,
  lang,
  noteCounts,
  highlightedElementId,
  onOpenNote,
  onJumpToRequirement,
}: ProcessLabSectionProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  const items = useMemo(
    () =>
      agenda.flatMap((tp) =>
        tp.requirements
          .filter((r) => (r.showWorkflow && r.workflow.length > 0) || (r.showBeforeAfter && r.beforeAfter.length > 0) || (r.screenshots && r.screenshots.length > 0))
          .map((req) => ({ topic: tp, req }))
      ),
    [agenda]
  );

  const [selectedReqId, setSelectedReqId] = useState<string>(items[0]?.req.id || "");
  const [activeWorkflowStep, setActiveWorkflowStep] = useState(0);
  const activeItem = items.find((i) => i.req.id === selectedReqId) || items[0];

  useEffect(() => {
    setActiveWorkflowStep(0);
  }, [activeItem?.req.id]);

  if (!activeItem) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
        {t.noItems}
      </div>
    );
  }

  const trailPrefix = {
    en: `${activeItem.topic.title.en} → ${activeItem.req.code}: ${activeItem.req.title.en}`,
    ar: `${activeItem.topic.title.ar} ← ${activeItem.req.code}: ${activeItem.req.title.ar}`,
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
          {isAr ? "مختبر مسارات العمل والعمليات" : "INTERACTIVE PROCESS & WORKFLOW LAB"}
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-[#0A2558] mt-0.5">
          {t.processLabTitle}
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{t.processLabSubtitle}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {items.map(({ req }) => (
            <button
              key={req.id}
              type="button"
              onClick={() => setSelectedReqId(req.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                activeItem.req.id === req.id
                  ? "bg-[#0A2558] text-white border-[#0A2558]"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50"
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span className="font-mono font-bold">{req.code}</span>
              <span className="truncate max-w-[200px]">{pickText(req.title, lang)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span className="font-mono text-xs font-bold text-[#1B6CD6]">
              {activeItem.req.code} · {pickText(activeItem.topic.title, lang)}
            </span>
            <h3 className="text-lg font-bold text-[#0A2558]">
              {pickText(activeItem.req.title, lang)}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onJumpToRequirement(activeItem.topic.topicId, activeItem.req.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0A2558] text-xs font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {isAr ? "فتح تفاصيل المتطلب" : "Open Requirement Details"}
          </button>
        </div>

        {activeItem.req.showWorkflow && activeItem.req.workflow.length > 0 ? (
          <SyncedFlowScreenView
            workflowTitle={activeItem.req.workflowTitle}
            steps={activeItem.req.workflow}
            screenshots={activeItem.req.screenshots || []}
            lang={lang}
            activeWorkflowStep={activeWorkflowStep}
            onWorkflowStepChange={setActiveWorkflowStep}
            highlightedElementId={highlightedElementId}
            noteCounts={noteCounts}
            onOpenNote={onOpenNote}
            meetingContext={{
              moduleId: activeItem.req.moduleId || activeItem.topic.moduleId,
              topicId: activeItem.topic.topicId,
              requirementId: activeItem.req.id,
              contextTrail: trailPrefix,
              contentVersion: activeItem.req.version,
            }}
          />
        ) : null}

        {!(activeItem.req.showWorkflow && activeItem.req.workflow.length > 0) && activeItem.req.screenshots && activeItem.req.screenshots.length > 0 && (
          <ScreenGallery
            screenshots={activeItem.req.screenshots}
            lang={lang}
            highlightedElementId={highlightedElementId}
            noteCounts={noteCounts}
            onOpenNote={onOpenNote}
            meetingContext={{ moduleId: activeItem.req.moduleId || activeItem.topic.moduleId, topicId: activeItem.topic.topicId, requirementId: activeItem.req.id, contextTrail: trailPrefix, contentVersion: activeItem.req.version }}
          />
        )}

        {activeItem.req.showBeforeAfter && activeItem.req.beforeAfter.length > 0 && (
          <BeforeAfterPanel
            items={activeItem.req.beforeAfter}
            lang={lang}
            highlightedElementId={highlightedElementId}
            noteCounts={noteCounts}
            onOpenNote={onOpenNote}
            contextMeta={{
              moduleId: activeItem.req.moduleId || activeItem.topic.moduleId,
              topicId: activeItem.topic.topicId,
              requirementId: activeItem.req.id,
              trailPrefix,
              contentVersion: activeItem.req.version,
            }}
          />
        )}
      </div>
    </div>
  );
}
