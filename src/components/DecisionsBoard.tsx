"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, History, ListTodo, Search } from "lucide-react";
import type {
  ConfigLists,
  DecisionStatus,
  DiscussionStatus,
  Lang,
  ResolvedAgendaTopic,
  ResolvedRequirement,
} from "@/types/meeting";
import { DECISION_META, DISCUSSION_META, pickText, UI_TEXT } from "@/lib/i18n";

interface DecisionsBoardProps {
  agenda: ResolvedAgendaTopic[];
  configLists: ConfigLists;
  canManageMeeting: boolean;
  isReadOnly: boolean;
  lang: Lang;
  onUpdateDecision: (
    req: ResolvedRequirement,
    patch: {
      discussionStatus?: DiscussionStatus;
      decision?: DecisionStatus;
      targetPhase?: string;
      decisionOwner?: string;
      supportingNotes?: string;
    }
  ) => Promise<void>;
  onJumpToRequirement: (topicId: string, reqId: string) => void;
  onConvertDecisionToAction: (req: ResolvedRequirement) => void;
}

export default function DecisionsBoard({
  agenda,
  configLists,
  canManageMeeting,
  isReadOnly,
  lang,
  onUpdateDecision,
  onJumpToRequirement,
  onConvertDecisionToAction,
}: DecisionsBoardProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";
  const [searchQ, setSearchQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  const flatRows = useMemo(
    () =>
      agenda.flatMap((tp) =>
        tp.requirements.map((req) => ({
          topic: tp,
          req,
        }))
      ),
    [agenda]
  );

  const counts = useMemo(() => {
    const out: Record<DecisionStatus, number> = {
      pending: 0,
      approved: 0,
      needs_clarification: 0,
      deferred: 0,
      rejected: 0,
    };
    flatRows.forEach(({ req }) => {
      out[req.decision] = (out[req.decision] || 0) + 1;
    });
    return out;
  }, [flatRows]);

  const filtered = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return flatRows.filter(({ topic, req }) => {
      if (statusFilter !== "all" && req.decision !== statusFilter) return false;
      if (sourceFilter !== "all") {
        const srcs = req.sources?.length ? req.sources : [req.source];
        if (!srcs.includes(sourceFilter)) return false;
      }
      if (q) {
        const hay = `${req.code} ${req.title.en} ${req.title.ar} ${topic.title.en} ${req.supportingNotes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [flatRows, searchQ, statusFilter, sourceFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
            {isAr ? "لوحة القرارات وتقدم النقاش" : "OFFICIAL DECISIONS & DISCUSSION TRACKER"}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A2558] mt-0.5">
            {t.decisionsTitle}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{t.decisionsSubtitle}</p>
        </div>

        {/* Status Summary Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {(Object.keys(DECISION_META) as DecisionStatus[]).map((st) => {
            const meta = DECISION_META[st];
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(active ? "all" : st)}
                className={`p-3 rounded-xl border text-start transition ${
                  active ? "border-[#0A2558] ring-2 ring-blue-100 bg-blue-50/40" : "border-slate-200 bg-slate-50/50 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
                  <span className="text-lg font-extrabold text-[#0A2558]">{counts[st]}</span>
                </div>
                <div className="text-xs font-semibold text-slate-700 mt-1">{meta[lang]}</div>
              </button>
            );
          })}
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="all">{t.allStatuses}</option>
            {(Object.keys(DECISION_META) as DecisionStatus[]).map((st) => (
              <option key={st} value={st}>
                {DECISION_META[st][lang]}
              </option>
            ))}
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="all">{t.allSources}</option>
            {(configLists.sources || []).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Responsive Decision Rows */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            {t.noItems}
          </div>
        ) : (
          filtered.map(({ topic, req }) => {
            const decMeta = DECISION_META[req.decision];
            const discMeta = DISCUSSION_META[req.discussionStatus];
            const showHist = expandedHistoryId === req.id;

            return (
              <div
                key={req.id}
                id={`el-dec-${req.id}`}
                data-note-type="decision"
                data-note-title-en={`Decision: ${req.code} — ${req.title.en}`}
                data-note-title-ar={`قرار: ${req.code} — ${req.title.ar}`}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#0A2558] text-white">
                        {req.code}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {pickText(topic.title, lang)}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${discMeta.badgeClass}`}>
                        {discMeta[lang]}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${decMeta.badgeClass}`}>
                        {decMeta[lang]}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToRequirement(topic.topicId, req.id)}
                      className="text-start mt-1.5 inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#0A2558] hover:text-[#1B6CD6] hover:underline"
                    >
                      <span>{pickText(req.title, lang)}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>

                  {/* Quick Inline Decision Controls for Host/Admin */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      disabled={!canManageMeeting || isReadOnly}
                      value={req.discussionStatus}
                      onChange={(e) =>
                        onUpdateDecision(req, {
                          discussionStatus: e.target.value as DiscussionStatus,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white disabled:bg-slate-100"
                    >
                      {(Object.keys(DISCUSSION_META) as DiscussionStatus[]).map((ds) => (
                        <option key={ds} value={ds}>
                          {DISCUSSION_META[ds][lang]}
                        </option>
                      ))}
                    </select>

                    <select
                      disabled={!canManageMeeting || isReadOnly}
                      value={req.decision}
                      onChange={(e) =>
                        onUpdateDecision(req, { decision: e.target.value as DecisionStatus })
                      }
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white disabled:bg-slate-100"
                    >
                      {(Object.keys(DECISION_META) as DecisionStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {DECISION_META[st][lang]}
                        </option>
                      ))}
                    </select>

                    <select
                      disabled={!canManageMeeting || isReadOnly}
                      value={req.targetPhase}
                      onChange={(e) => onUpdateDecision(req, { targetPhase: e.target.value })}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white disabled:bg-slate-100"
                    >
                      <option value="">{t.targetPhase}</option>
                      {(configLists.phases || []).map((ph) => (
                        <option key={ph} value={ph}>
                          {ph}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {req.supportingNotes && (
                  <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                    {req.supportingNotes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>
                      <strong>{t.decisionOwner}:</strong> {req.decisionOwner || "Joint"}
                    </span>
                    {req.decidedByName && (
                      <span>
                        <strong>{isAr ? "سُجِّل بواسطة" : "Decided by"}:</strong> {req.decidedByName}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setExpandedHistoryId(showHist ? null : req.id)}
                      className="inline-flex items-center gap-1 text-[#0F3E8C] font-semibold hover:underline"
                    >
                      <History className="w-3.5 h-3.5" />
                      {t.decisionHistory} ({req.decisionHistory.length})
                    </button>
                  </div>

                  {canManageMeeting && !isReadOnly && (
                    <button
                      type="button"
                      onClick={() => onConvertDecisionToAction(req)}
                      className="inline-flex items-center gap-1 text-[#0A2558] font-semibold hover:underline"
                    >
                      <ListTodo className="w-3.5 h-3.5" />
                      {t.convertToAction}
                    </button>
                  )}
                </div>

                {showHist && req.decisionHistory.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {req.decisionHistory.map((h) => (
                      <div
                        key={h.id}
                        className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] flex flex-wrap justify-between gap-2"
                      >
                        <span>
                          <strong>{h.decidedByName}</strong>:{" "}
                          {DECISION_META[h.previousDecision][lang]} →{" "}
                          <strong>{DECISION_META[h.newDecision][lang]}</strong>
                        </span>
                        <span className="text-slate-400">
                          {new Date(h.decidedAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
