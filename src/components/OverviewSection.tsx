"use client";

import React from "react";
import {
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileStack,
} from "lucide-react";
import type { Lang, Meeting, OverviewKpi } from "@/types/meeting";
import { pickText, UI_TEXT } from "@/lib/i18n";

interface OverviewSectionProps {
  meeting: Meeting;
  lang: Lang;
  editMode: boolean;
  onStartAgenda: () => void;
  onUpdateMeeting: (updater: (m: Meeting) => Meeting) => void;
}

const TONE_STYLES: Record<OverviewKpi["tone"], string> = {
  navy: "border-t-[#061838] bg-white",
  blue: "border-t-[#0046B8] bg-white",
  emerald: "border-t-[#0D9488] bg-white",
  gold: "border-t-[#C99A2E] bg-white",
  amber: "border-t-amber-500 bg-white",
};

export function OverviewSection({
  meeting,
  lang,
  editMode,
  onStartAgenda,
  onUpdateMeeting,
}: OverviewSectionProps) {
  const t = UI_TEXT[lang];
  const isRtl = lang === "ar";
  const allReqs = meeting.topics.flatMap((tp) => tp.requirements);

  // Source breakdown
  const sourceCounts = allReqs.reduce<Record<string, number>>((acc, r) => {
    acc[r.source] = (acc[r.source] || 0) + 1;
    return acc;
  }, {});

  // Decision counts
  const decisionCounts = {
    approved: allReqs.filter((r) => r.decision === "approved").length,
    needs_clarification: allReqs.filter((r) => r.decision === "needs_clarification").length,
    deferred: allReqs.filter((r) => r.decision === "deferred").length,
    rejected: allReqs.filter((r) => r.decision === "rejected").length,
    pending: allReqs.filter((r) => r.decision === "pending").length,
  };

  const { covered, partlyCovered, notCovered, total } = meeting.coverageStats;
  const safeTotal = Math.max(total, 1);

  const addKpi = () => {
    onUpdateMeeting((m) => ({
      ...m,
      overviewKpis: [
        ...m.overviewKpis,
        {
          id: `kpi-${Date.now()}`,
          label: { en: "New Metric", ar: "مؤشر جديد" },
          value: "0",
          sublabel: { en: "Description", ar: "وصف المؤشر" },
          tone: "blue",
        },
      ],
    }));
  };

  const updateKpi = (id: string, patch: Partial<OverviewKpi>) => {
    onUpdateMeeting((m) => ({
      ...m,
      overviewKpis: m.overviewKpis.map((k) => (k.id === id ? { ...k, ...patch } : k)),
    }));
  };

  const deleteKpi = (id: string) => {
    onUpdateMeeting((m) => ({
      ...m,
      overviewKpis: m.overviewKpis.filter((k) => k.id !== id),
    }));
  };

  return (
    <div className="space-y-6 animate-reveal">
      {/* Executive Navy Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#061838] via-[#0B2559] to-[#0046B8] p-6 sm:p-9 text-white shadow-hero">
        <div
          className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full border border-[#009CE6]/25"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full border border-[#E5B94B]/20"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-[#7DD3FC] uppercase mb-3">
              <span className="h-2 w-2 rounded-full bg-[#E5B94B]" />
              {pickText(meeting.eyebrow, lang)}
            </div>

            {editMode ? (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={meeting.title[lang]}
                  onChange={(e) =>
                    onUpdateMeeting((m) => ({
                      ...m,
                      title: { ...m.title, [lang]: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3 py-2 text-2xl sm:text-3xl font-extrabold text-white placeholder-white/50"
                />
                <input
                  type="text"
                  value={meeting.subtitle[lang]}
                  onChange={(e) =>
                    onUpdateMeeting((m) => ({
                      ...m,
                      subtitle: { ...m.subtitle, [lang]: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3 py-1.5 text-sm text-sky-100"
                />
                <textarea
                  rows={3}
                  value={meeting.overviewSummary[lang]}
                  onChange={(e) =>
                    onUpdateMeeting((m) => ({
                      ...m,
                      overviewSummary: { ...m.overviewSummary, [lang]: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl bg-white/10 border border-white/25 px-3 py-2 text-xs sm:text-sm text-slate-100"
                />
              </div>
            ) : (
              <>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  {pickText(meeting.title, lang)}
                </h1>
                <p className="text-sky-200 text-sm sm:text-base font-medium mt-1.5">
                  {pickText(meeting.subtitle, lang)}
                </p>
                <p className="text-slate-200/90 text-xs sm:text-sm leading-relaxed mt-4 max-w-2xl">
                  {pickText(meeting.overviewSummary, lang)}
                </p>
              </>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartAgenda}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E5B94B] hover:bg-[#d8aa39] text-[#061838] font-bold px-5 py-2.5 text-sm shadow-lg transition"
              >
                <span>{t.startMeetingBtn}</span>
                {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
              <div className="text-xs text-slate-300 flex items-center gap-3 px-2">
                <span>{meeting.meetingDate}</span>
                <span>·</span>
                <span>{meeting.facilitator}</span>
              </div>
            </div>
          </div>

          {/* Live Decision Pulse Box */}
          <div className="shrink-0 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5 min-w-[235px]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-200 mb-3">
              {t.liveDecisionTitle}
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 p-2.5">
                <div className="text-xl font-extrabold text-emerald-200 tabular-nums">
                  {decisionCounts.approved}
                </div>
                <div className="text-[11px] text-emerald-100">
                  {lang === "ar" ? "معتمد" : "Approved"}
                </div>
              </div>
              <div className="rounded-xl bg-amber-500/20 border border-amber-400/30 p-2.5">
                <div className="text-xl font-extrabold text-amber-200 tabular-nums">
                  {decisionCounts.needs_clarification}
                </div>
                <div className="text-[11px] text-amber-100">
                  {lang === "ar" ? "يحتاج توضيح" : "Clarification"}
                </div>
              </div>
              <div className="rounded-xl bg-indigo-500/20 border border-indigo-400/30 p-2.5">
                <div className="text-xl font-extrabold text-indigo-200 tabular-nums">
                  {decisionCounts.deferred}
                </div>
                <div className="text-[11px] text-indigo-100">
                  {lang === "ar" ? "مؤجل" : "Deferred"}
                </div>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 p-2.5">
                <div className="text-xl font-extrabold text-white tabular-nums">
                  {decisionCounts.pending}
                </div>
                <div className="text-[11px] text-slate-200">
                  {lang === "ar" ? "بانتظار النقاش" : "Pending"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editable KPI Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            {t.overviewTitle}
          </h2>
          {editMode && (
            <button
              type="button"
              onClick={addKpi}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#0046B8] bg-blue-50/70 hover:bg-blue-100/70 text-[#0046B8] px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.addKpi}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {meeting.overviewKpis.map((kpi) => (
            <div
              key={kpi.id}
              className={`rounded-2xl border border-slate-200/90 border-t-4 p-4 shadow-card ${
                TONE_STYLES[kpi.tone]
              }`}
            >
              {editMode ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <select
                      value={kpi.tone}
                      onChange={(e) =>
                        updateKpi(kpi.id, { tone: e.target.value as OverviewKpi["tone"] })
                      }
                      className="rounded border border-slate-200 text-[11px] px-1.5 py-0.5"
                    >
                      <option value="navy">Navy</option>
                      <option value="blue">Blue</option>
                      <option value="emerald">Emerald</option>
                      <option value="gold">Gold</option>
                      <option value="amber">Amber</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteKpi(kpi.id)}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={kpi.value}
                    onChange={(e) => updateKpi(kpi.id, { value: e.target.value })}
                    className="w-full rounded border border-slate-200 px-2 py-1 text-xl font-extrabold text-[#061838]"
                  />
                  <input
                    type="text"
                    value={kpi.label[lang]}
                    onChange={(e) =>
                      updateKpi(kpi.id, { label: { ...kpi.label, [lang]: e.target.value } })
                    }
                    className="w-full rounded border border-slate-200 px-2 py-1 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={kpi.sublabel[lang]}
                    onChange={(e) =>
                      updateKpi(kpi.id, {
                        sublabel: { ...kpi.sublabel, [lang]: e.target.value },
                      })
                    }
                    className="w-full rounded border border-slate-200 px-2 py-1 text-[11px] text-slate-600"
                  />
                </div>
              ) : (
                <>
                  <div className="text-3xl font-extrabold text-[#061838] tabular-nums">
                    {kpi.value}
                  </div>
                  <div className="text-xs font-bold text-slate-700 mt-1">
                    {pickText(kpi.label, lang)}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {pickText(kpi.sublabel, lang)}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Story Coverage Bar + Source Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <FileStack className="w-4 h-4 text-[#0046B8]" />
              <h3 className="font-bold text-sm sm:text-base text-[#061838]">
                {t.storyCoverageTitle}
              </h3>
            </div>
            <span className="text-xs font-bold text-slate-500 tabular-nums">
              {total} {t.totalStories}
            </span>
          </div>

          <div className="h-5 w-full rounded-full overflow-hidden flex bg-slate-100 mb-4">
            <div
              style={{ width: `${(covered / safeTotal) * 100}%` }}
              className="bg-[#0D9488] transition-all duration-500"
              title={`${t.covered}: ${covered}`}
            />
            <div
              style={{ width: `${(partlyCovered / safeTotal) * 100}%` }}
              className="bg-[#E5B94B] transition-all duration-500"
              title={`${t.partlyCovered}: ${partlyCovered}`}
            />
            <div
              style={{ width: `${(notCovered / safeTotal) * 100}%` }}
              className="bg-rose-500 transition-all duration-500"
              title={`${t.notCovered}: ${notCovered}`}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3">
              <div className="flex items-center justify-center gap-1 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t.covered}
              </div>
              {editMode ? (
                <input
                  type="number"
                  value={covered}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    onUpdateMeeting((m) => ({
                      ...m,
                      coverageStats: {
                        ...m.coverageStats,
                        covered: val,
                        total: val + m.coverageStats.partlyCovered + m.coverageStats.notCovered,
                      },
                    }));
                  }}
                  className="mt-1 w-20 text-center rounded border border-emerald-300 bg-white font-extrabold text-lg"
                />
              ) : (
                <div className="text-2xl font-extrabold text-emerald-800 mt-1 tabular-nums">
                  {covered}
                </div>
              )}
              <div className="text-[11px] text-emerald-600">
                {Math.round((covered / safeTotal) * 100)}%
              </div>
            </div>

            <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3">
              <div className="flex items-center justify-center gap-1 text-amber-800 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                {t.partlyCovered}
              </div>
              {editMode ? (
                <input
                  type="number"
                  value={partlyCovered}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    onUpdateMeeting((m) => ({
                      ...m,
                      coverageStats: {
                        ...m.coverageStats,
                        partlyCovered: val,
                        total: m.coverageStats.covered + val + m.coverageStats.notCovered,
                      },
                    }));
                  }}
                  className="mt-1 w-20 text-center rounded border border-amber-300 bg-white font-extrabold text-lg"
                />
              ) : (
                <div className="text-2xl font-extrabold text-amber-800 mt-1 tabular-nums">
                  {partlyCovered}
                </div>
              )}
              <div className="text-[11px] text-amber-700">
                {Math.round((partlyCovered / safeTotal) * 100)}%
              </div>
            </div>

            <div className="rounded-xl bg-rose-50/70 border border-rose-200/80 p-3">
              <div className="flex items-center justify-center gap-1 text-rose-700 text-xs font-bold">
                <AlertCircle className="w-3.5 h-3.5" />
                {t.notCovered}
              </div>
              {editMode ? (
                <input
                  type="number"
                  value={notCovered}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    onUpdateMeeting((m) => ({
                      ...m,
                      coverageStats: {
                        ...m.coverageStats,
                        notCovered: val,
                        total: m.coverageStats.covered + m.coverageStats.partlyCovered + val,
                      },
                    }));
                  }}
                  className="mt-1 w-20 text-center rounded border border-rose-300 bg-white font-extrabold text-lg"
                />
              ) : (
                <div className="text-2xl font-extrabold text-rose-800 mt-1 tabular-nums">
                  {notCovered}
                </div>
              )}
              <div className="text-[11px] text-rose-600">
                {Math.round((notCovered / safeTotal) * 100)}%
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <Pencil className="w-4 h-4 text-[#C99A2E]" />
            <h3 className="font-bold text-sm sm:text-base text-[#061838]">
              {t.sourceBreakdown}
            </h3>
          </div>
          <div className="space-y-3">
            {Object.entries(sourceCounts).map(([src, count]) => {
              const pct = allReqs.length ? Math.round((count / allReqs.length) * 100) : 0;
              return (
                <div key={src}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700">{src}</span>
                    <span className="font-bold text-[#061838] tabular-nums">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#061838] to-[#009CE6]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
