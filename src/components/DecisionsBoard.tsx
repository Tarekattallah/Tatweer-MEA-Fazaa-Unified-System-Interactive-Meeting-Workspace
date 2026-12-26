"use client";

import React, { useState } from "react";
import { CheckSquare, Search, ExternalLink } from "lucide-react";
import type { DecisionStatus, Lang, Meeting, Requirement } from "@/types/meeting";
import { DECISION_META, pickText, UI_TEXT } from "@/lib/i18n";

interface DecisionsBoardProps {
  meeting: Meeting;
  lang: Lang;
  onUpdateRequirement: (
    topicId: string,
    reqId: string,
    patch: Partial<Requirement>
  ) => void;
  onJumpToRequirement: (topicId: string, reqId: string) => void;
}

const ALL_STATUSES: DecisionStatus[] = [
  "approved",
  "needs_clarification",
  "deferred",
  "rejected",
  "pending",
];

export function DecisionsBoard({
  meeting,
  lang,
  onUpdateRequirement,
  onJumpToRequirement,
}: DecisionsBoardProps) {
  const t = UI_TEXT[lang];
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");

  const rows = meeting.topics.flatMap((topic) =>
    topic.requirements.map((req) => ({ topic, req }))
  );

  const filtered = rows.filter(({ req, topic }) => {
    if (statusFilter !== "all" && req.decision !== statusFilter) return false;
    if (sourceFilter !== "all" && req.source !== sourceFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = [
        req.code,
        req.title.en,
        req.title.ar,
        topic.title.en,
        topic.title.ar,
        req.source,
        req.notes,
        ...req.affectedModules,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-5 animate-reveal">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#061838] text-[#E5B94B] flex items-center justify-center">
              <CheckSquare className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#061838]">{t.decisionsTitle}</h2>
              <p className="text-xs sm:text-sm text-slate-500">{t.decisionsSubtitle}</p>
            </div>
          </div>

          {/* Quick count chips */}
          <div className="flex flex-wrap gap-2">
            {ALL_STATUSES.map((st) => {
              const count = rows.filter((r) => r.req.decision === st).length;
              const meta = DECISION_META[st];
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter((prev) => (prev === st ? "all" : st))}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
                    statusFilter === st ? `${meta.badgeClass} ring-2 ring-[#061838]/20` : meta.badgeClass
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                  <span>{meta[lang]}</span>
                  <span className="tabular-nums opacity-80">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 ps-9 pe-3 py-2 text-xs font-medium focus:bg-white focus:border-[#009CE6] outline-none"
            />
          </div>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">{t.allSources}</option>
            {meeting.configLists.sources.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">{t.allStatuses}</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {DECISION_META[st][lang]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Decisions Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-[#061838] text-white text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 text-start font-bold">Code</th>
                <th className="py-3 px-4 text-start font-bold">
                  {lang === "ar" ? "المتطلب والمحور" : "Requirement & Topic"}
                </th>
                <th className="py-3 px-4 text-start font-bold">{t.source}</th>
                <th className="py-3 px-4 text-start font-bold">{t.liveDecisionTitle}</th>
                <th className="py-3 px-4 text-start font-bold">{t.targetPhase}</th>
                <th className="py-3 px-4 text-start font-bold">{t.meetingNotes}</th>
                <th className="py-3 px-3 text-center font-bold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    {t.noItems}
                  </td>
                </tr>
              ) : (
                filtered.map(({ topic, req }) => (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-[#0046B8] whitespace-nowrap">
                      {req.code}
                    </td>
                    <td className="py-3 px-4 min-w-[230px]">
                      <div className="font-bold text-[#061838]">
                        {pickText(req.title, lang)}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {pickText(topic.title, lang)} · {req.requirementType}
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {req.source}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={req.decision}
                        onChange={(e) =>
                          onUpdateRequirement(topic.id, req.id, {
                            decision: e.target.value as DecisionStatus,
                            discussed: e.target.value !== "pending",
                          })
                        }
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${
                          DECISION_META[req.decision].badgeClass
                        }`}
                      >
                        {ALL_STATUSES.map((st) => (
                          <option key={st} value={st} className="bg-white text-slate-800">
                            {DECISION_META[st][lang]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={req.targetPhase}
                        onChange={(e) =>
                          onUpdateRequirement(topic.id, req.id, {
                            targetPhase: e.target.value,
                          })
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700"
                      >
                        <option value="">—</option>
                        {meeting.configLists.phases.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 min-w-[200px]">
                      <input
                        type="text"
                        value={req.notes}
                        onChange={(e) =>
                          onUpdateRequirement(topic.id, req.id, { notes: e.target.value })
                        }
                        placeholder={lang === "ar" ? "إضافة ملاحظة..." : "Add note..."}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                      />
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => onJumpToRequirement(topic.id, req.id)}
                        className="p-1.5 rounded-lg text-[#0046B8] hover:bg-blue-50"
                        title={lang === "ar" ? "فتح المتطلب" : "Open requirement"}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
