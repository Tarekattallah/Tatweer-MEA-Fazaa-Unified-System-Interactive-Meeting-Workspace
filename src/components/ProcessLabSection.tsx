"use client";

import React from "react";
import { GitBranch, ArrowRightLeft } from "lucide-react";
import type { Lang, Meeting, Requirement } from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";
import { AnimatedWorkflow } from "./AnimatedWorkflow";
import { BeforeAfterPanel } from "./BeforeAfterPanel";

interface ProcessLabSectionProps {
  meeting: Meeting;
  lang: Lang;
  editMode: boolean;
  onUpdateRequirement: (
    topicId: string,
    reqId: string,
    patch: Partial<Requirement>
  ) => void;
}

export function ProcessLabSection({
  meeting,
  lang,
  editMode,
  onUpdateRequirement,
}: ProcessLabSectionProps) {
  const t = UI_TEXT[lang];

  const visualItems = meeting.topics.flatMap((topic) =>
    topic.requirements
      .filter((r) => r.workflow.length > 0 || r.beforeAfter.length > 0)
      .map((req) => ({ topic, req }))
  );

  return (
    <div className="space-y-6 animate-reveal">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="h-9 w-9 rounded-xl bg-[#061838] text-[#E5B94B] flex items-center justify-center">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#061838]">{t.processLabTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-500">{t.processLabSubtitle}</p>
          </div>
        </div>
      </div>

      {visualItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          {t.noItems}
        </div>
      ) : (
        <div className="space-y-6">
          {visualItems.map(({ topic, req }) => (
            <div
              key={req.id}
              className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="rounded bg-[#061838] text-[#E5B94B] px-2 py-0.5 text-[10px] font-bold">
                      {req.code}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {pickText(topic.title, lang)}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#061838]">
                    {pickText(req.title, lang)}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 text-[10px] font-extrabold uppercase">
                  <ArrowRightLeft className="w-3 h-3" />
                  {t.proposalBadge}
                </span>
              </div>

              {req.workflow.length > 0 && (
                <AnimatedWorkflow
                  title={pickText(req.workflowTitle, lang) || undefined}
                  steps={req.workflow}
                  lang={lang}
                  editMode={editMode}
                  actors={meeting.configLists.actors}
                  onChangeSteps={(steps) =>
                    onUpdateRequirement(topic.id, req.id, {
                      workflow: steps,
                      showWorkflow: steps.length > 0,
                    })
                  }
                />
              )}

              {req.beforeAfter.length > 0 && (
                <BeforeAfterPanel
                  items={req.beforeAfter}
                  lang={lang}
                  editMode={editMode}
                  onChange={(items) =>
                    onUpdateRequirement(topic.id, req.id, {
                      beforeAfter: items,
                      showBeforeAfter: items.length > 0,
                    })
                  }
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
