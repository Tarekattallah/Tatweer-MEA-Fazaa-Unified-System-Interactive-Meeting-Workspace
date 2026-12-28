"use client";

import React from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Layers } from "lucide-react";
import type { Lang, ResolvedAgendaTopic } from "@/types/meeting";
import { DISCUSSION_META, pickText, UI_TEXT } from "@/lib/i18n";
import NoteTrigger, { type NoteTargetContext } from "@/components/NoteTrigger";

interface AgendaSectionProps {
  agenda: ResolvedAgendaTopic[];
  activeTopicId: string;
  lang: Lang;
  noteCounts: Record<string, number>;
  onOpenTopic: (topicId: string) => void;
  onOpenNote: (target: NoteTargetContext) => void;
}

export default function AgendaSection({
  agenda,
  activeTopicId,
  lang,
  noteCounts,
  onOpenTopic,
  onOpenNote,
}: AgendaSectionProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
            {isAr ? "الأجندة المعتمدة لهذا الاجتماع" : "ACTIVE MEETING AGENDA"}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A2558] mt-0.5">
            {t.agendaTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{t.agendaSubtitle}</p>
        </div>
        <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
          {agenda.filter((a) => a.completed).length} / {agenda.length} {t.topicsCount}
        </div>
      </div>

      {agenda.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          {t.noItems}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
          {agenda.map((tp, idx) => {
            const isLive = tp.topicId === activeTopicId;
            const decidedCount = tp.requirements.filter((r) => r.decision !== "pending").length;
            const discussedCount = tp.requirements.filter(
              (r) => r.discussionStatus === "discussed"
            ).length;
            const discMeta = DISCUSSION_META[tp.discussionStatus];
            const elId = `agenda-${tp.agendaItemId}`;

            return (
              <div
                key={tp.agendaItemId}
                id={`el-${elId}`}
                onClick={() => onOpenTopic(tp.topicId)}
                className={`cursor-pointer bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4 ${
                  isLive
                    ? "border-[#1B6CD6] ring-2 ring-blue-100"
                    : "border-slate-200 hover:border-[#1B6CD6]/60"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#0A2558] text-white text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0F3E8C]">
                        <Layers className="w-3 h-3" />
                        {tp.moduleTag}
                      </span>
                      {tp.estimatedMinutes && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                          <Clock className="w-3 h-3" />
                          {tp.estimatedMinutes}m
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <NoteTrigger
                        target={{
                          moduleId: tp.moduleId,
                          topicId: tp.topicId,
                          targetElementType: "agenda_item",
                          targetElementId: elId,
                          targetElementTitle: tp.title,
                          contextTrail: {
                            en: `Agenda → ${tp.title.en}`,
                            ar: `الأجندة ← ${tp.title.ar}`,
                          },
                        }}
                        count={noteCounts[elId] || 0}
                        lang={lang}
                        onOpen={onOpenNote}
                        compact
                      />
                      {tp.completed && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-[#0A2558] mt-3">
                    {pickText(tp.title, lang)}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    {pickText(tp.subtitle, lang)}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${discMeta.badgeClass}`}>
                      {discMeta[lang]}
                    </span>
                    <span className="text-slate-600">
                      <strong>{tp.requirements.length}</strong> {t.requirementsCount}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-teal-700 font-medium">
                      {discussedCount} {isAr ? "نوقش" : "discussed"}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-emerald-700 font-semibold">
                      {decidedCount} {t.decidedCount}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[#1B6CD6] font-semibold">
                    <span>{isAr ? "فتح" : "Open"}</span>
                    {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
