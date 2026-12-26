"use client";

import React from "react";
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Layers,
  Megaphone,
  CreditCard,
  GitBranch,
  ShieldCheck,
  Headphones,
  BarChart3,
  Sparkles,
} from "lucide-react";
import type { Lang, Meeting, Topic } from "@/types/meeting";
import { DECISION_META, pickText, UI_TEXT } from "@/lib/i18n";

interface AgendaSectionProps {
  meeting: Meeting;
  lang: Lang;
  editMode: boolean;
  onOpenTopic: (topicId: string) => void;
  onAddTopic: () => void;
  onEditTopic: (topic: Topic) => void;
  onDeleteTopic: (topicId: string) => void;
  onMoveTopic: (topicId: string, dir: -1 | 1) => void;
  onToggleTopicComplete: (topicId: string) => void;
}

export function renderTopicIcon(icon: string, className = "w-5 h-5") {
  switch (icon) {
    case "Layers":
      return <Layers className={className} />;
    case "Megaphone":
      return <Megaphone className={className} />;
    case "CreditCard":
      return <CreditCard className={className} />;
    case "GitBranch":
      return <GitBranch className={className} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} />;
    case "Headphones":
      return <Headphones className={className} />;
    case "BarChart3":
      return <BarChart3 className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function AgendaSection({
  meeting,
  lang,
  editMode,
  onOpenTopic,
  onAddTopic,
  onEditTopic,
  onDeleteTopic,
  onMoveTopic,
  onToggleTopicComplete,
}: AgendaSectionProps) {
  const t = UI_TEXT[lang];
  const isRtl = lang === "ar";
  const completedTopics = meeting.topics.filter((tp) => tp.completed).length;

  return (
    <div className="space-y-6 animate-reveal">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#061838]">
            {t.agendaTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{t.agendaSubtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#061838]/5 border border-slate-200 px-3.5 py-2 text-xs font-bold text-[#061838]">
            {completedTopics} / {meeting.topics.length} {t.topicsCount}
          </div>
          {editMode && (
            <button
              type="button"
              onClick={onAddTopic}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0046B8] hover:bg-[#003a99] text-white px-4 py-2 text-xs font-bold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              {t.addTopic}
            </button>
          )}
        </div>
      </div>

      {/* Interactive Tatweer Timeline Cards */}
      <div className="space-y-3.5">
        {meeting.topics.map((topic, idx) => {
          const decided = topic.requirements.filter((r) => r.decision !== "pending").length;
          return (
            <div
              key={topic.id}
              onClick={() => onOpenTopic(topic.id)}
              className={`group rounded-2xl border bg-white p-5 shadow-card hover:shadow-cardHover transition-all cursor-pointer relative overflow-hidden ${
                topic.completed
                  ? "border-emerald-200 bg-gradient-to-r from-emerald-50/35 to-white"
                  : "border-slate-200/90 hover:border-[#009CE6]/60"
              }`}
            >
              <div
                className={`absolute top-0 bottom-0 w-1.5 ${
                  topic.completed
                    ? "bg-[#0D9488]"
                    : "bg-[#0046B8] group-hover:bg-[#009CE6]"
                } ${isRtl ? "right-0" : "left-0"}`}
              />

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`h-12 w-12 shrink-0 rounded-2xl flex items-center justify-center text-white shadow-md ${
                      topic.completed
                        ? "bg-gradient-to-br from-[#0B7A70] to-[#10B981]"
                        : "bg-gradient-to-br from-[#061838] to-[#0046B8]"
                    }`}
                  >
                    {renderTopicIcon(topic.icon, "w-5 h-5")}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#0046B8]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[#C99A2E] font-bold">—</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                        {topic.moduleTag}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {topic.requirements.length} {t.requirementsCount} · {decided}{" "}
                        {t.decidedCount}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-extrabold text-[#061838] group-hover:text-[#0046B8] transition">
                      {pickText(topic.title, lang)}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500">
                      {pickText(topic.subtitle, lang)}
                    </p>

                    {/* Mini status pills for requirements in this topic */}
                    {topic.requirements.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {topic.requirements.map((r) => (
                          <span
                            key={r.id}
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                              DECISION_META[r.decision].badgeClass
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                DECISION_META[r.decision].dotClass
                              }`}
                            />
                            {r.code}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center gap-2 shrink-0 self-end md:self-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  {editMode && (
                    <div className="flex items-center gap-1 me-2 no-print">
                      <button
                        type="button"
                        onClick={() => onMoveTopic(topic.id, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-30"
                        title={t.moveUp}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveTopic(topic.id, 1)}
                        disabled={idx === meeting.topics.length - 1}
                        className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-30"
                        title={t.moveDown}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditTopic(topic)}
                        className="p-1.5 rounded-lg border border-blue-200 text-[#0046B8] hover:bg-blue-50"
                        title={t.editTopic}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTopic(topic.id)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                        title={t.deleteTopic}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleTopicComplete(topic.id)}
                    className={`h-9 w-9 rounded-full border-2 flex items-center justify-center transition ${
                      topic.completed
                        ? "bg-[#0D9488] border-[#0D9488] text-white"
                        : "border-slate-200 text-slate-300 hover:border-[#0046B8] hover:text-[#0046B8]"
                    }`}
                    title={t.markTopicDone}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenTopic(topic.id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 group-hover:bg-[#0046B8] text-slate-700 group-hover:text-white px-3 py-2 text-xs font-bold transition"
                  >
                    <span>{lang === "ar" ? "فتح" : "Open"}</span>
                    {isRtl ? (
                      <ChevronLeft className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
