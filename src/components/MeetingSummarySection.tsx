"use client";

import React from "react";
import { Printer, Plus, Trash2, FileCheck2, ListChecks } from "lucide-react";
import type { DecisionStatus, Lang, Meeting, NextAction } from "@/types/meeting";
import { DECISION_META, pickText, UI_TEXT } from "@/lib/i18n";
import { TatweerLogo } from "./TatweerLogo";

interface MeetingSummarySectionProps {
  meeting: Meeting;
  lang: Lang;
  editMode: boolean;
  onUpdateMeeting: (updater: (m: Meeting) => Meeting) => void;
}

const GROUPS: DecisionStatus[] = [
  "approved",
  "needs_clarification",
  "deferred",
  "rejected",
  "pending",
];

export function MeetingSummarySection({
  meeting,
  lang,
  editMode,
  onUpdateMeeting,
}: MeetingSummarySectionProps) {
  const t = UI_TEXT[lang];
  const allRows = meeting.topics.flatMap((topic) =>
    topic.requirements.map((req) => ({ topic, req }))
  );

  const addAction = () => {
    const item: NextAction = {
      id: `act-${Date.now()}`,
      title: { en: "New follow-up action item", ar: "مهمة متابعة جديدة" },
      owner: "Joint",
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      priority: "medium",
      status: "open",
    };
    onUpdateMeeting((m) => ({ ...m, nextActions: [...m.nextActions, item] }));
  };

  const updateAction = (id: string, patch: Partial<NextAction>) => {
    onUpdateMeeting((m) => ({
      ...m,
      nextActions: m.nextActions.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  };

  const deleteAction = (id: string) => {
    onUpdateMeeting((m) => ({
      ...m,
      nextActions: m.nextActions.filter((a) => a.id !== id),
    }));
  };

  return (
    <div className="space-y-6 animate-reveal">
      {/* Print-Only Branded Header */}
      <div className="hidden print-only rounded-2xl bg-[#061838] text-white p-5 mb-4">
        <div className="flex items-center justify-between">
          <TatweerLogo />
          <div className="text-end">
            <div className="text-xs font-bold text-[#E5B94B] uppercase tracking-wider">
              {pickText(meeting.clientName, lang)}
            </div>
            <div className="text-lg font-extrabold">{pickText(meeting.title, lang)}</div>
            <div className="text-xs text-slate-300">
              {meeting.meetingDate} · {meeting.facilitator}
            </div>
          </div>
        </div>
      </div>

      {/* Screen Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card print-card flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#061838] text-[#E5B94B] flex items-center justify-center">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#061838]">{t.summaryTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-500">{t.summarySubtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#061838] hover:bg-[#0A2351] text-white font-bold px-4 py-2.5 text-xs sm:text-sm shadow transition no-print"
        >
          <Printer className="w-4 h-4 text-[#E5B94B]" />
          {t.exportPdf}
        </button>
      </div>

      {/* Summary Stat Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {GROUPS.map((status) => {
          const meta = DECISION_META[status];
          const count = allRows.filter((r) => r.req.decision === status).length;
          return (
            <div
              key={status}
              className={`rounded-2xl border p-4 print-card ${meta.badgeClass}`}
            >
              <div className="text-2xl font-extrabold tabular-nums">{count}</div>
              <div className="text-xs font-bold mt-1">{meta[lang]}</div>
            </div>
          );
        })}
      </div>

      {/* Decisions Grouped by Status */}
      <div className="space-y-4">
        {GROUPS.map((status) => {
          const items = allRows.filter((r) => r.req.decision === status);
          if (items.length === 0) return null;
          const meta = DECISION_META[status];
          return (
            <div
              key={status}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card print-card print-break-avoid"
            >
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                  <h3 className="font-extrabold text-sm sm:text-base text-[#061838]">
                    {meta[lang]}
                  </h3>
                </div>
                <span className="text-xs font-bold text-slate-500 tabular-nums">
                  {items.length}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {items.map(({ topic, req }) => (
                  <div key={req.id} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0046B8]">
                          {req.code}
                        </span>
                        <span className="font-bold text-sm text-[#061838]">
                          {pickText(req.title, lang)}
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {req.source}
                        </span>
                        <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0046B8]">
                          {req.requirementType}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500">
                        {pickText(topic.title, lang)} · {t.requestedBy}:{" "}
                        {pickText(req.requestedBy, lang)}
                      </div>
                      {req.notes && (
                        <div className="text-xs text-slate-700 bg-amber-50/70 border border-amber-200/80 rounded-lg px-3 py-1.5 mt-1">
                          <strong>{t.meetingNotes}:</strong> {req.notes}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0 flex flex-wrap sm:flex-col items-end gap-1 text-[11px]">
                      {req.targetPhase && (
                        <span className="rounded-full bg-[#061838] text-white px-2.5 py-0.5 font-bold">
                          {req.targetPhase}
                        </span>
                      )}
                      {req.decisionOwner && (
                        <span className="text-slate-500 font-semibold">
                          {t.owner}: {req.decisionOwner}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Next Actions Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card print-card print-break-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-[#0046B8]" />
            <h3 className="font-extrabold text-base text-[#061838]">
              {t.nextActionsTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={addAction}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0046B8] hover:bg-[#003a99] text-white px-3.5 py-2 text-xs font-bold transition no-print"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.addAction}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px]">
                <th className="py-2.5 px-3 text-start">{t.actionTitle}</th>
                <th className="py-2.5 px-3 text-start">{t.owner}</th>
                <th className="py-2.5 px-3 text-start">{t.dueDate}</th>
                <th className="py-2.5 px-3 text-start">{t.priority}</th>
                <th className="py-2.5 px-3 text-start">{t.status}</th>
                <th className="py-2.5 px-2 no-print"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meeting.nextActions.map((act) => (
                <tr key={act.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-3 min-w-[260px]">
                    {editMode ? (
                      <input
                        type="text"
                        value={act.title[lang]}
                        onChange={(e) =>
                          updateAction(act.id, {
                            title: { ...act.title, [lang]: e.target.value },
                          })
                        }
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
                      />
                    ) : (
                      <div className="font-semibold text-[#061838]">
                        {pickText(act.title, lang)}
                        {act.relatedReqCode && (
                          <span className="ms-2 font-mono text-[10px] text-[#0046B8] bg-blue-50 px-1.5 py-0.5 rounded">
                            {act.relatedReqCode}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      value={act.owner}
                      onChange={(e) => updateAction(act.id, { owner: e.target.value })}
                      className="w-28 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <input
                      type="date"
                      value={act.dueDate}
                      onChange={(e) => updateAction(act.id, { dueDate: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="py-2.5 px-3">
                    <select
                      value={act.priority}
                      onChange={(e) =>
                        updateAction(act.id, {
                          priority: e.target.value as NextAction["priority"],
                        })
                      }
                      className={`rounded-lg border px-2 py-1 text-xs font-bold ${
                        act.priority === "high"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : act.priority === "medium"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      <option value="high">{lang === "ar" ? "عالية" : "High"}</option>
                      <option value="medium">{lang === "ar" ? "متوسطة" : "Medium"}</option>
                      <option value="low">{lang === "ar" ? "منخفضة" : "Low"}</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-3">
                    <select
                      value={act.status}
                      onChange={(e) =>
                        updateAction(act.id, {
                          status: e.target.value as NextAction["status"],
                        })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                    >
                      <option value="open">{lang === "ar" ? "مفتوح" : "Open"}</option>
                      <option value="in_progress">
                        {lang === "ar" ? "قيد التنفيذ" : "In Progress"}
                      </option>
                      <option value="done">{lang === "ar" ? "مكتمل" : "Done"}</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-2 text-end no-print">
                    <button
                      type="button"
                      onClick={() => deleteAction(act.id)}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print Footer */}
      <div className="hidden print-only text-[10px] text-slate-500 text-center pt-4 border-t border-slate-200">
        {t.printFooter}
      </div>
    </div>
  );
}
