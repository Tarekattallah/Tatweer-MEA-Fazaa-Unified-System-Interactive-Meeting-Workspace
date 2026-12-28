"use client";

import React, { useMemo, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  HelpCircle,
  ListTodo,
  Lock,
  MessageSquareText,
  Plus,
  Printer,
  Trash2,
  Users,
} from "lucide-react";
import type {
  ContextualNote,
  DecisionStatus,
  Lang,
  MeetingParticipant,
  MeetingRecord,
  MeetingStatus,
  NextAction,
  PublicUser,
  ResolvedAgendaTopic,
} from "@/types/meeting";
import {
  DECISION_META,
  DISCUSSION_META,
  MEETING_STATUS_META,
  pickText,
  UI_TEXT,
} from "@/lib/i18n";
import { exportNotesToExcel } from "@/lib/exportExcel";

interface MeetingSummarySectionProps {
  meeting: MeetingRecord;
  agenda: ResolvedAgendaTopic[];
  participants: MeetingParticipant[];
  notes: ContextualNote[];
  actions: NextAction[];
  currentUser: PublicUser;
  canManageMeeting: boolean;
  isReadOnly: boolean;
  lang: Lang;
  onJumpToRequirement: (topicId: string, reqId: string) => void;
  onDeepLinkNote: (note: ContextualNote) => void;
  onSaveAction: (action: Partial<NextAction>) => Promise<void>;
  onDeleteAction: (actionId: string) => Promise<void>;
  onUpdateMeetingStatus: (status: MeetingStatus) => Promise<void>;
  onUpdateRecommendations: (text: string) => Promise<void>;
  onDuplicateMeeting: () => Promise<void>;
}

export default function MeetingSummarySection({
  meeting,
  agenda,
  participants,
  notes,
  actions,
  currentUser,
  canManageMeeting,
  isReadOnly,
  lang,
  onJumpToRequirement,
  onDeepLinkNote,
  onSaveAction,
  onDeleteAction,
  onUpdateMeetingStatus,
  onUpdateRecommendations,
  onDuplicateMeeting,
}: MeetingSummarySectionProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  const [newActTitle, setNewActTitle] = useState("");
  const [newActOwner, setNewActOwner] = useState(meeting.facilitator || currentUser.fullName);
  const [newActDue, setNewActDue] = useState(new Date().toISOString().slice(0, 10));
  const [newActPriority, setNewActPriority] = useState<"high" | "medium" | "low">("high");
  const [newActReqCode, setNewActReqCode] = useState("");
  const [recsDraft, setRecsDraft] = useState(pickText(meeting.nextMeetingRecommendations, lang));

  const flatReqs = useMemo(
    () => agenda.flatMap((tp) => tp.requirements.map((r) => ({ topic: tp, req: r }))),
    [agenda]
  );

  const byDecision = (st: DecisionStatus) => flatReqs.filter(({ req }) => req.decision === st);

  const unresolvedQuestions = useMemo(
    () => notes.filter((n) => n.category === "question" && !n.resolved),
    [notes]
  );

  const notesByAuthor = useMemo(() => {
    const map = new Map<string, ContextualNote[]>();
    notes.forEach((n) => {
      const list = map.get(n.authorName) || [];
      list.push(n);
      map.set(n.authorName, list);
    });
    return Array.from(map.entries());
  }, [notes]);

  const statusMeta = MEETING_STATUS_META[meeting.status];

  const handleAddAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActTitle.trim()) return;
    await onSaveAction({
      title: { en: newActTitle.trim(), ar: newActTitle.trim() },
      owner: newActOwner.trim() || currentUser.fullName,
      dueDate: newActDue,
      priority: newActPriority,
      status: "open",
      relatedReqCode: newActReqCode.trim() || undefined,
    });
    setNewActTitle("");
    setNewActReqCode("");
  };

  const renderDecisionGroup = (status: DecisionStatus, headingEn: string, headingAr: string) => {
    const list = byDecision(status);
    const meta = DECISION_META[status];
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${meta.dotClass}`} />
            <h3 className="text-sm font-bold text-[#0A2558]">{isAr ? headingAr : headingEn}</h3>
          </div>
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}>
            {list.length}
          </span>
        </div>

        {list.length === 0 ? (
          <p className="text-xs text-slate-400">{isAr ? "لا توجد بنود في هذه الفئة." : "None recorded."}</p>
        ) : (
          <div className="space-y-2">
            {list.map(({ topic, req }) => (
              <div
                key={req.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col gap-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onJumpToRequirement(topic.topicId, req.id)}
                    className="text-start inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0A2558] hover:text-[#1B6CD6] hover:underline"
                  >
                    <span className="font-mono text-[#1B6CD6]">{req.code}</span>
                    <span>{pickText(req.title, lang)}</span>
                    <ExternalLink className="w-3 h-3 shrink-0 no-print" />
                  </button>
                  {req.targetPhase && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600 shrink-0">
                      {req.targetPhase}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 flex flex-wrap gap-3">
                  <span>{pickText(topic.title, lang)}</span>
                  <span>
                    {t.decisionOwner}: <strong>{req.decisionOwner || "Joint"}</strong>
                  </span>
                  {req.decidedByName && (
                    <span>
                      {isAr ? "اعتمد بواسطة" : "Recorded by"}: {req.decidedByName}
                    </span>
                  )}
                </div>
                {req.supportingNotes && (
                  <p className="text-xs text-slate-600 mt-1">{req.supportingNotes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Executive Summary Header + Closure Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
                TATWEER · {pickText(meeting.clientName, lang)}
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
              >
                {statusMeta[lang]}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A2558] mt-1">
              {t.summaryTitle} — {pickText(meeting.title, lang)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {meeting.meetingDate} · {isAr ? "الميسّر" : "Facilitator"}: {meeting.facilitator}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A2558] hover:bg-[#0F3E8C] text-white text-xs font-semibold"
            >
              <Printer className="w-3.5 h-3.5" />
              {t.exportPdf}
            </button>
            <button
              type="button"
              onClick={() =>
                exportNotesToExcel({
                  scope: "all_notes",
                  meeting,
                  agenda,
                  notes,
                  actions,
                  currentUserId: currentUser.id,
                  lang,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              {t.exportExcel}
            </button>
            {(currentUser.role === "admin" || meeting.hostUserId === currentUser.id) && (
              <>
                {!isReadOnly ? (
                  <button
                    type="button"
                    onClick={() => onUpdateMeetingStatus("completed")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    {isAr ? "إغلاق وحفظ كسجل تاريخي" : "Complete & Lock Meeting"}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onUpdateMeetingStatus("in_progress")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isAr ? "إعادة فتح الاجتماع" : "Reopen Meeting"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateMeetingStatus("archived")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-slate-100 text-slate-700 text-xs font-semibold"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      {isAr ? "أرشفة" : "Archive"}
                    </button>
                    <button
                      type="button"
                      onClick={onDuplicateMeeting}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 text-[#0A2558] text-xs font-semibold"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {isAr ? "نسخ لاجتماع جديد" : "Duplicate into New Meeting"}
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
            <div className="text-xl font-extrabold text-[#0A2558]">{participants.length}</div>
            <div className="text-[11px] text-slate-500">{isAr ? "الحضور" : "Attendees"}</div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
            <div className="text-xl font-extrabold text-emerald-700">
              {byDecision("approved").length}
            </div>
            <div className="text-[11px] text-emerald-800">{DECISION_META.approved[lang]}</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
            <div className="text-xl font-extrabold text-amber-700">
              {byDecision("needs_clarification").length}
            </div>
            <div className="text-[11px] text-amber-800">
              {DECISION_META.needs_clarification[lang]}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-center">
            <div className="text-xl font-extrabold text-indigo-700">
              {byDecision("deferred").length}
            </div>
            <div className="text-[11px] text-indigo-800">{DECISION_META.deferred[lang]}</div>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-center">
            <div className="text-xl font-extrabold text-rose-700">
              {byDecision("rejected").length}
            </div>
            <div className="text-[11px] text-rose-800">{DECISION_META.rejected[lang]}</div>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-center">
            <div className="text-xl font-extrabold text-[#0A2558]">{actions.length}</div>
            <div className="text-[11px] text-[#0F3E8C]">{t.actionItemsTab}</div>
          </div>
        </div>
      </div>

      {/* Attendees & Agenda Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-[#0A2558] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1B6CD6]" />
            {isAr ? "الحضور والمشاركون" : "Attendees"} ({participants.length})
          </h3>
          <div className="space-y-2">
            {participants.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-7 h-7 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: p.user?.avatarColor || "#0A2558" }}
                  >
                    {p.user?.initials || "U"}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800 truncate">
                      {p.user?.fullName || p.userId}
                    </div>
                    <div className="text-[10px] text-slate-500 capitalize">{p.roleInMeeting}</div>
                  </div>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 capitalize">
                  {p.attendanceStatus}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-[#0A2558]">
            {isAr ? "تقدم الأجندة والنقاش" : "Agenda & Discussion Progress"}
          </h3>
          <div className="space-y-2">
            {agenda.map((tp, idx) => (
              <div
                key={tp.agendaItemId}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded bg-[#0A2558] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-slate-800 truncate">
                    {pickText(tp.title, lang)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${DISCUSSION_META[tp.discussionStatus].badgeClass}`}>
                    {DISCUSSION_META[tp.discussionStatus][lang]}
                  </span>
                  {tp.completed && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Decisions Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderDecisionGroup("approved", "Approved Requirements", "المتطلبات المعتمدة")}
        {renderDecisionGroup(
          "needs_clarification",
          "Needs Clarification",
          "متطلبات تحتاج توضيح"
        )}
        {renderDecisionGroup("deferred", "Deferred Requirements", "المتطلبات المؤجلة")}
        {renderDecisionGroup("rejected", "Rejected Requirements", "المتطلبات المرفوضة")}
      </div>

      {/* Unresolved Questions + Participant Notes Grouped by Author */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-[#0A2558] flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-amber-600" />
            {t.unresolvedQuestions} ({unresolvedQuestions.length})
          </h3>
          {unresolvedQuestions.length === 0 ? (
            <p className="text-xs text-slate-400">
              {isAr ? "لا توجد أسئلة مفتوحة." : "No unresolved questions."}
            </p>
          ) : (
            <div className="space-y-2">
              {unresolvedQuestions.map((q) => (
                <div
                  key={q.id}
                  className="p-3 rounded-xl bg-amber-50/50 border border-amber-200/80 space-y-1"
                >
                  <div className="text-xs font-bold text-slate-900">{q.authorName}</div>
                  <p className="text-xs text-slate-700">{q.content}</p>
                  <button
                    type="button"
                    onClick={() => onDeepLinkNote(q)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F3E8C] hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {pickText(q.contextTrail, lang)}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-[#0A2558] flex items-center gap-2">
            <MessageSquareText className="w-4 h-4 text-[#1B6CD6]" />
            {isAr ? "ملاحظات المشاركين حسب المؤلف" : "Participant Notes Grouped by Author"} (
            {notes.length})
          </h3>
          {notesByAuthor.length === 0 ? (
            <p className="text-xs text-slate-400">
              {isAr ? "لا توجد ملاحظات مسجلة." : "No authorized notes recorded."}
            </p>
          ) : (
            <div className="space-y-3">
              {notesByAuthor.map(([author, authorNotes]) => (
                <div key={author} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-xs font-bold text-[#0A2558] mb-2">
                    {author} ({authorNotes.length})
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {authorNotes.map((n) => (
                      <li key={n.id} className="flex flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-bold">
                            v{n.visitVersion || 1}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(n.visitStartedAt || n.createdAt).toLocaleString(
                              isAr ? "ar-EG" : "en-GB",
                              { month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" }
                            )}
                          </span>
                          <span className="text-slate-800">• {n.content}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeepLinkNote(n)}
                          className="text-start text-[10px] font-semibold text-[#1B6CD6] hover:underline"
                        >
                          {pickText(n.contextTrail, lang)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Action Items & Owners */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#0A2558] flex items-center gap-2">
          <ListTodo className="w-4 h-4 text-[#1B6CD6]" />
          {t.nextActionsTitle} ({actions.length})
        </h3>

        {canManageMeeting && !isReadOnly && (
          <form
            onSubmit={handleAddAction}
            className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
          >
            <input
              required
              placeholder={t.actionTitle}
              value={newActTitle}
              onChange={(e) => setNewActTitle(e.target.value)}
              className="lg:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <input
              placeholder={t.owner}
              value={newActOwner}
              onChange={(e) => setNewActOwner(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <input
              type="date"
              value={newActDue}
              onChange={(e) => setNewActDue(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            />
            <select
              value={newActPriority}
              onChange={(e) => setNewActPriority(e.target.value as "high" | "medium" | "low")}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
            >
              <option value="high">{isAr ? "عالية" : "High"}</option>
              <option value="medium">{isAr ? "متوسطة" : "Medium"}</option>
              <option value="low">{isAr ? "منخفضة" : "Low"}</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#0A2558] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.add}
            </button>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 text-start">{t.actionTitle}</th>
                <th className="py-2 text-start">{t.owner}</th>
                <th className="py-2 text-start">{t.dueDate}</th>
                <th className="py-2 text-start">{t.priority}</th>
                <th className="py-2 text-start">{t.status}</th>
                <th className="py-2 text-end no-print"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {actions.map((act) => (
                <tr key={act.id}>
                  <td className="py-2.5 font-semibold text-slate-800">
                    {pickText(act.title, lang)}
                    {act.relatedReqCode && (
                      <span className="ms-2 font-mono text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-[#0F3E8C]">
                        {act.relatedReqCode}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 text-slate-600">{act.owner}</td>
                  <td className="py-2.5 text-slate-600">{act.dueDate}</td>
                  <td className="py-2.5 uppercase font-bold text-[10px]">{act.priority}</td>
                  <td className="py-2.5">
                    <select
                      disabled={!canManageMeeting || isReadOnly}
                      value={act.status}
                      onChange={(e) =>
                        onSaveAction({
                          ...act,
                          status: e.target.value as NextAction["status"],
                        })
                      }
                      className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs disabled:bg-slate-100"
                    >
                      <option value="open">{isAr ? "مفتوحة" : "Open"}</option>
                      <option value="in_progress">{isAr ? "قيد التنفيذ" : "In Progress"}</option>
                      <option value="done">{isAr ? "مكتملة" : "Done"}</option>
                    </select>
                  </td>
                  <td className="py-2.5 text-end no-print">
                    {canManageMeeting && !isReadOnly && (
                      <button
                        type="button"
                        onClick={() => onDeleteAction(act.id)}
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Next Meeting Recommendations */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
        <h3 className="text-sm font-bold text-[#0A2558]">
          {isAr ? "توصيات الاجتماع القادم" : "Next Meeting Recommendations"}
        </h3>
        <textarea
          rows={3}
          disabled={!canManageMeeting || isReadOnly}
          value={recsDraft}
          onChange={(e) => setRecsDraft(e.target.value)}
          onBlur={() => onUpdateRecommendations(recsDraft)}
          placeholder={
            isAr
              ? "اكتب المحاور أو الموافقات المقترحة للاجتماع القادم..."
              : "Capture recommended follow-up topics, pending stakeholder sign-offs, and target next meeting dates..."
          }
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm disabled:bg-slate-50"
        />
      </div>
    </div>
  );
}
