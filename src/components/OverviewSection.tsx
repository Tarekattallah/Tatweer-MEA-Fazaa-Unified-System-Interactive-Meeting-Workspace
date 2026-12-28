"use client";

import React from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MessageSquareText,
  Users,
} from "lucide-react";
import type {
  ContextualNote,
  Lang,
  MeetingParticipant,
  MeetingRecord,
  ResolvedAgendaTopic,
} from "@/types/meeting";
import { MEETING_STATUS_META, pickText, UI_TEXT } from "@/lib/i18n";

interface OverviewSectionProps {
  meeting: MeetingRecord;
  agenda: ResolvedAgendaTopic[];
  participants: MeetingParticipant[];
  notes: ContextualNote[];
  lang: Lang;
  onStartAgenda: () => void;
  onOpenTopic: (topicId: string) => void;
}

export default function OverviewSection({
  meeting,
  agenda,
  participants,
  notes,
  lang,
  onStartAgenda,
  onOpenTopic,
}: OverviewSectionProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";
  const allReqs = agenda.flatMap((a) => a.requirements);
  const decidedCount = allReqs.filter((r) => r.decision !== "pending").length;
  const discussedCount = allReqs.filter((r) => r.discussionStatus === "discussed").length;
  const onlineCount = participants.filter((p) => p.attendanceStatus === "online").length;
  const statusMeta = MEETING_STATUS_META[meeting.status];

  const sourceCounts = allReqs.reduce<Record<string, number>>((acc, r) => {
    const srcs = r.sources?.length ? r.sources : [r.source];
    srcs.forEach((s) => {
      acc[s] = (acc[s] || 0) + 1;
    });
    return acc;
  }, {});

  const { covered, partlyCovered, notCovered, total } = meeting.coverageStats;
  const safeTotal = Math.max(total, 1);

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner with Smart City Background */}
      <div
        id="el-overview-hero"
        data-note-type="module"
        data-note-title-en="Meeting Overview"
        data-note-title-ar="نظرة عامة على الاجتماع"
        className="rounded-3xl bg-[#040d21] border border-sky-300/20 text-white p-6 sm:p-8 lg:p-9 shadow-xl relative overflow-hidden"
      >
        {/* Panoramic Smart City & Blueprint Backdrop */}
        <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 z-0">
          <Image
            src="/images/tatweer-smart-city-bg.webp"
            alt=""
            fill
            priority
            unoptimized
            className="object-cover object-[center_58%] scale-[1.01]"
          />
          <div
            className="absolute inset-0"
            style={{
              background: isAr
                ? "linear-gradient(270deg, rgba(4, 13, 33, 0.92) 0%, rgba(6, 20, 48, 0.78) 46%, rgba(6, 22, 52, 0.36) 78%, rgba(4, 13, 33, 0.54) 100%)"
                : "linear-gradient(90deg, rgba(4, 13, 33, 0.92) 0%, rgba(6, 20, 48, 0.78) 46%, rgba(6, 22, 52, 0.36) 78%, rgba(4, 13, 33, 0.54) 100%)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040d21]/75 via-transparent to-[#040d21]/40" />
        </div>

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold tracking-[0.2em] text-[#f4cd6d] uppercase drop-shadow-[0_1px_8px_rgba(4,12,31,0.9)]">
                {pickText(meeting.eyebrow, lang)}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border shadow-sm ${statusMeta.badgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                {statusMeta[lang]}
              </span>
            </div>

            <div className="inline-flex flex-wrap items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#05122b]/75 backdrop-blur-md border border-white/20 text-xs text-slate-100 shadow-md">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#f4cd6d]" />
                {meeting.meetingDate}
              </span>
              <span className="h-3.5 w-px bg-white/20" />
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                {onlineCount}/{participants.length} {isAr ? "متصل الآن" : "Online"}
              </span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight max-w-4xl drop-shadow-[0_2px_16px_rgba(4,12,31,0.92)]">
            {pickText(meeting.title, lang)}
          </h1>
          <p className="text-sm sm:text-base text-slate-100/90 mt-2.5 max-w-3xl leading-relaxed drop-shadow-[0_1px_10px_rgba(4,12,31,0.92)]">
            {pickText(meeting.objective, lang) || pickText(meeting.overviewSummary, lang)}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartAgenda}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E5B94B] hover:bg-[#f0c55b] text-[#05122b] font-extrabold text-sm shadow-[0_10px_28px_rgba(229,185,75,0.32)] transition"
            >
              <span>{t.startMeetingBtn}</span>
              {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1.5 rounded-xl bg-[#05122b]/75 backdrop-blur-md border border-white/20 text-slate-100 shadow-sm">
                <strong className="text-white">{agenda.length}</strong> {t.topicsCount}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#05122b]/75 backdrop-blur-md border border-white/20 text-slate-100 shadow-sm">
                <strong className="text-white">{allReqs.length}</strong> {t.requirementsCount}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#05122b]/75 backdrop-blur-md border border-white/20 text-slate-100 shadow-sm">
                <strong className="text-white">{discussedCount}</strong> {isAr ? "تم نقاشها" : "Discussed"}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#05122b]/75 backdrop-blur-md border border-white/20 text-slate-100 shadow-sm">
                <strong className="text-white">{decidedCount}</strong> {t.decidedCount}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#05122b]/75 backdrop-blur-md border border-[#E5B94B]/35 text-amber-100 shadow-sm inline-flex items-center gap-1">
                <MessageSquareText className="w-3.5 h-3.5 text-[#f4cd6d]" />
                <strong className="text-white">{notes.length}</strong> {isAr ? "ملاحظات" : "Notes"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      {meeting.overviewKpis.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {meeting.overviewKpis.map((kpi) => (
            <div
              key={kpi.id}
              id={`el-overview-${kpi.id}`}
              data-note-type="module"
              data-note-title-en={kpi.label.en}
              data-note-title-ar={kpi.label.ar}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {pickText(kpi.label, lang)}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0A2558] mt-1">
                {kpi.value}
              </div>
              <div className="text-xs text-slate-500 mt-1">{pickText(kpi.sublabel, lang)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Story Coverage + Source Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div
          id="el-overview-coverage"
          data-note-type="diagram"
          data-note-title-en="User Stories Coverage"
          data-note-title-ar="تغطية قصص المستخدمين"
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
        >
          <h3 className="text-sm font-bold text-[#0A2558]">{t.storyCoverageTitle}</h3>
          <div className="h-4 rounded-full overflow-hidden flex bg-slate-100">
            <div
              className="bg-emerald-500 h-full"
              style={{ width: `${(covered / safeTotal) * 100}%` }}
            />
            <div
              className="bg-amber-400 h-full"
              style={{ width: `${(partlyCovered / safeTotal) * 100}%` }}
            />
            <div
              className="bg-rose-500 h-full"
              style={{ width: `${(notCovered / safeTotal) * 100}%` }}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/70">
              <div className="text-xl font-extrabold text-emerald-700">{covered}</div>
              <div className="text-[11px] font-semibold text-emerald-800">{t.covered}</div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/70">
              <div className="text-xl font-extrabold text-amber-700">{partlyCovered}</div>
              <div className="text-[11px] font-semibold text-amber-800">{t.partlyCovered}</div>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200/70">
              <div className="text-xl font-extrabold text-rose-700">{notCovered}</div>
              <div className="text-[11px] font-semibold text-rose-800">{t.notCovered}</div>
            </div>
          </div>
        </div>

        <div
          id="el-overview-sources"
          data-note-type="diagram"
          data-note-title-en="Requirements by Source"
          data-note-title-ar="المتطلبات حسب المصدر"
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
        >
          <h3 className="text-sm font-bold text-[#0A2558]">{t.sourceBreakdown}</h3>
          <div className="space-y-2.5">
            {Object.entries(sourceCounts).map(([src, cnt]) => (
              <div key={src} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{src}</span>
                  <span className="font-mono font-bold text-[#0A2558]">{cnt}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#1B6CD6] rounded-full"
                    style={{
                      width: `${Math.min(100, (cnt / Math.max(allReqs.length, 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Jump into Scoped Agenda Topics */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-bold text-[#0A2558]">{t.agendaTitle}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {agenda.map((tp, idx) => (
            <button
              key={tp.agendaItemId}
              type="button"
              onClick={() => onOpenTopic(tp.topicId)}
              className="text-start p-3.5 rounded-xl border border-slate-200 hover:border-[#1B6CD6] hover:bg-blue-50/40 transition flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase text-[#1B6CD6]">
                  {idx + 1}. {tp.moduleTag}
                </div>
                <div className="text-sm font-bold text-[#0A2558] mt-0.5 truncate">
                  {pickText(tp.title, lang)}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {tp.requirements.length} {t.requirementsCount}
                </div>
              </div>
              {tp.completed && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
