"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Eye,
  Layers,
  Pencil,
  Copy,
  Trash2,
  Plus,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  MessageSquare,
  UserCheck,
  FileText,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import type {
  DecisionStatus,
  Lang,
  Meeting,
  Requirement,
  Topic,
} from "@/types/meeting";
import { DECISION_META, pickText, UI_TEXT } from "@/lib/i18n";
import { AnimatedWorkflow } from "./AnimatedWorkflow";
import { BeforeAfterPanel } from "./BeforeAfterPanel";

interface TopicWorkspaceProps {
  meeting: Meeting;
  topic: Topic;
  activeReqId: string | null;
  lang: Lang;
  editMode: boolean;
  presentMode: boolean;
  onSelectReq: (reqId: string) => void;
  onNextTopic: () => void;
  onToggleTopicComplete: (topicId: string) => void;
  onUpdateRequirement: (
    topicId: string,
    reqId: string,
    patch: Partial<Requirement>
  ) => void;
  onOpenAddReq: (topicId: string) => void;
  onOpenEditReq: (topicId: string, req: Requirement) => void;
  onDuplicateReq: (topicId: string, req: Requirement) => void;
  onDeleteReq: (topicId: string, reqId: string) => void;
  onMoveReq: (topicId: string, reqId: string, dir: -1 | 1) => void;
}

const DECISION_OPTIONS: DecisionStatus[] = [
  "approved",
  "needs_clarification",
  "deferred",
  "rejected",
  "pending",
];

export function TopicWorkspace({
  meeting,
  topic,
  activeReqId,
  lang,
  editMode,
  presentMode,
  onSelectReq,
  onNextTopic,
  onToggleTopicComplete,
  onUpdateRequirement,
  onOpenAddReq,
  onOpenEditReq,
  onDuplicateReq,
  onDeleteReq,
  onMoveReq,
}: TopicWorkspaceProps) {
  const t = UI_TEXT[lang];
  const isRtl = lang === "ar";

  const req =
    topic.requirements.find((r) => r.id === activeReqId) ||
    topic.requirements[0] ||
    null;

  // Progressive disclosure step (0..4):
  // 0 = Current State, 1 = Requested Change, 2 = Proposed Implementation (+Before/After & Workflow),
  // 3 = Impact Analysis, 4 = Business Decision & Live Notes
  const [revealedStep, setRevealedStep] = useState<number>(0);

  useEffect(() => {
    setRevealedStep(editMode ? 4 : 0);
  }, [req?.id, editMode]);

  // Keyboard Space to reveal next progressive block in Presentation/Meeting mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(tag)) return;
      if (e.code === "Space" && req) {
        e.preventDefault();
        setRevealedStep((prev) => Math.min(4, prev + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [req]);

  const currentReqIdx = req
    ? topic.requirements.findIndex((r) => r.id === req.id)
    : -1;

  const handleCompleteAndContinue = () => {
    if (!req) return;
    if (revealedStep < 4) {
      setRevealedStep((s) => s + 1);
      return;
    }
    // Mark current requirement discussed & move to next requirement or next topic
    onUpdateRequirement(topic.id, req.id, { discussed: true });
    if (currentReqIdx < topic.requirements.length - 1) {
      onSelectReq(topic.requirements[currentReqIdx + 1].id);
      setRevealedStep(0);
    } else {
      if (!topic.completed) {
        onToggleTopicComplete(topic.id);
      }
      onNextTopic();
    }
  };

  return (
    <div className="space-y-5 animate-reveal">
      {/* Topic Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card relative overflow-hidden">
        <div
          className={`absolute top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#0046B8] to-[#009CE6] ${
            isRtl ? "right-0" : "left-0"
          }`}
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#061838] text-[#E5B94B] px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase">
                <Layers className="w-3 h-3" />
                {topic.moduleTag}
              </span>
              {topic.completed && (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t.topicCompleted}
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#061838]">
              {pickText(topic.title, lang)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {pickText(topic.subtitle, lang)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => onToggleTopicComplete(topic.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition ${
                topic.completed
                  ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {topic.completed ? t.topicCompleted : t.markTopicDone}
            </button>

            {editMode && (
              <button
                type="button"
                onClick={() => onOpenAddReq(topic.id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0046B8] hover:bg-[#003999] text-white px-3.5 py-2 text-xs font-bold transition"
              >
                <Plus className="w-4 h-4" />
                {t.addRequirement}
              </button>
            )}
          </div>
        </div>

        {/* Requirement Selector Pills within this Topic */}
        {topic.requirements.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
            {topic.requirements.map((item, idx) => {
              const isSelected = req?.id === item.id;
              const dec = DECISION_META[item.decision];
              return (
                <div key={item.id} className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onSelectReq(item.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold border transition-all ${
                      isSelected
                        ? "bg-[#061838] text-white border-[#061838] shadow-sm"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${dec.dotClass}`} />
                    <span className="opacity-75 font-mono text-[11px]">{item.code}</span>
                    <span className="max-w-[210px] truncate">{pickText(item.title, lang)}</span>
                  </button>
                  {editMode && (
                    <div className="inline-flex items-center gap-0.5 no-print">
                      <button
                        type="button"
                        onClick={() => onMoveReq(topic.id, item.id, -1)}
                        disabled={idx === 0}
                        title={t.moveUp}
                        className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveReq(topic.id, item.id, 1)}
                        disabled={idx === topic.requirements.length - 1}
                        title={t.moveDown}
                        className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty state if topic has no requirements */}
      {!req ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm text-slate-500 mb-3">
            {lang === "ar"
              ? "لا توجد متطلبات في هذا المحور بعد."
              : "No requirements in this topic yet."}
          </p>
          <button
            type="button"
            onClick={() => onOpenAddReq(topic.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0046B8] text-white px-4 py-2 text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            {t.addRequirement}
          </button>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-8 shadow-card space-y-6">
          {/* Requirement Header + Badges + Edit Actions */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-2.5 flex-1 min-w-[260px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-blue-50 text-[#0046B8] border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold">
                  {req.requirementType}
                </span>
                <span className="rounded-md bg-slate-100 text-slate-700 px-2.5 py-0.5 text-[11px] font-mono font-bold">
                  {req.code}
                </span>
                <span className="rounded-md bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold">
                  {req.source}
                </span>
                <span
                  className={`rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${
                    DECISION_META[req.decision].badgeClass
                  }`}
                >
                  {DECISION_META[req.decision][lang]}
                </span>
              </div>

              <h3
                className={`font-extrabold text-[#061838] leading-snug ${
                  presentMode ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
                }`}
              >
                {pickText(req.title, lang)}
              </h3>

              {/* Metadata strip: Requested By + Affected Modules */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 pt-1">
                <div className="inline-flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#0046B8]" />
                  <span className="font-semibold text-slate-500">{t.requestedBy}:</span>
                  <span className="font-bold text-[#061838]">
                    {pickText(req.requestedBy, lang)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-slate-500">{t.affectedModules}:</span>
                  {req.affectedModules.map((mod) => (
                    <span
                      key={mod}
                      className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                    >
                      {mod}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                type="button"
                onClick={() => setRevealedStep((prev) => (prev < 4 ? 4 : 0))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700"
              >
                <Eye className="w-3.5 h-3.5" />
                {revealedStep < 4 ? t.showAllSteps : t.collapseSteps}
              </button>

              {editMode && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenEditReq(topic.id, req)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#0046B8] px-3 py-1.5 text-xs font-bold"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {t.editRequirement}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateReq(topic.id, req)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-3 py-1.5 text-xs font-bold"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {t.duplicateRequirement}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReq(topic.id, req.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 text-xs font-bold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.deleteRequirement}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Interactive Stepper Navigation (Click any step to jump OR follow Complete & Continue) */}
          <div className="flex flex-wrap items-center gap-2 no-print">
            {t.stepLabels.map((label, idx) => {
              const isOpen = idx <= revealedStep;
              const isCurrent = idx === revealedStep;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setRevealedStep(idx)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold border transition-all ${
                    isCurrent
                      ? "bg-[#0046B8] text-white border-[#0046B8] shadow-sm"
                      : isOpen
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full text-[10px] flex items-center justify-center font-extrabold ${
                      isCurrent
                        ? "bg-white/20 text-white"
                        : isOpen
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isOpen && !isCurrent ? "✓" : idx + 1}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* STEP 1: Current Implementation */}
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFD] p-5 animate-reveal">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              <FileText className="w-4 h-4 text-[#0046B8]" />
              <span>
                01 · {t.currentState}
              </span>
            </div>
            <p
              className={`text-slate-700 leading-relaxed whitespace-pre-line ${
                presentMode ? "text-base sm:text-lg" : "text-sm"
              }`}
            >
              {pickText(req.currentState, lang)}
            </p>
          </div>

          {/* STEP 2: Requested Change */}
          {revealedStep >= 1 && (
            <div className="rounded-2xl border border-blue-200/90 bg-blue-50/40 p-5 animate-reveal">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0046B8] mb-2">
                <Sparkles className="w-4 h-4" />
                <span>
                  02 · {t.requestedState}
                </span>
              </div>
              <p
                className={`text-[#061838] font-medium leading-relaxed whitespace-pre-line ${
                  presentMode ? "text-base sm:text-lg" : "text-sm"
                }`}
              >
                {pickText(req.requestedState, lang)}
              </p>
            </div>
          )}

          {/* STEP 3: Proposed Implementation + Before/After + Animated Workflow */}
          {revealedStep >= 2 && (
            <div className="space-y-4 animate-reveal">
              <div className="rounded-2xl border border-[#C99A2E]/45 bg-gradient-to-br from-amber-50/60 via-white to-sky-50/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#061838]">
                    03 · {t.proposedFlow}
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#061838] text-[#E5B94B] px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase">
                    {t.proposalBadge}
                  </span>
                </div>
                <p
                  className={`text-slate-800 leading-relaxed whitespace-pre-line ${
                    presentMode ? "text-base sm:text-lg" : "text-sm"
                  }`}
                >
                  {pickText(req.proposedImplementation, lang)}
                </p>
              </div>

              {(req.showBeforeAfter || editMode) && (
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

              {(req.showWorkflow || editMode) && (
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
            </div>
          )}

          {/* STEP 4: Impact Analysis */}
          {revealedStep >= 3 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5 animate-reveal">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800 mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span>
                  04 · {t.impactAnalysis}
                </span>
              </div>
              <p
                className={`text-slate-800 leading-relaxed whitespace-pre-line ${
                  presentMode ? "text-base sm:text-lg" : "text-sm"
                }`}
              >
                {pickText(req.impactAnalysis, lang)}
              </p>
            </div>
          )}

          {/* STEP 5: Business Decision + Live Decision Tracking + Meeting Notes */}
          {revealedStep >= 4 && (
            <div className="rounded-2xl border-2 border-[#061838]/15 bg-[#F7FAFE] p-5 sm:p-6 space-y-5 animate-reveal">
              <div>
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#061838] mb-3">
                  <HelpCircle className="w-4 h-4 text-[#0046B8]" />
                  <span>
                    05 · {t.decisionRequired}
                  </span>
                </div>
                <ul className="space-y-2">
                  {req.decisionQuestions.map((q, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl bg-white border border-slate-200/80 p-3 text-sm text-[#061838] font-medium"
                    >
                      <span className="h-5 w-5 shrink-0 rounded-full bg-[#0046B8]/10 text-[#0046B8] text-xs font-extrabold flex items-center justify-center mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{pickText(q, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Live Decision Selector */}
              <div className="pt-4 border-t border-slate-200/80">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2.5">
                  {t.liveDecisionTitle}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {DECISION_OPTIONS.map((status) => {
                    const meta = DECISION_META[status];
                    const active = req.decision === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() =>
                          onUpdateRequirement(topic.id, req.id, {
                            decision: status,
                            discussed: status !== "pending",
                          })
                        }
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                          active
                            ? `${meta.badgeClass} ring-2 ring-[#061838]/25 shadow-sm scale-[1.02]`
                            : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                        <span>{meta[lang]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Phase & Owner quick selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      {t.targetPhase}
                    </label>
                    <select
                      value={req.targetPhase}
                      onChange={(e) =>
                        onUpdateRequirement(topic.id, req.id, {
                          targetPhase: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#061838]"
                    >
                      <option value="">
                        {lang === "ar" ? "— اختر المرحلة —" : "— Select Phase —"}
                      </option>
                      {meeting.configLists.phases.map((ph) => (
                        <option key={ph} value={ph}>
                          {ph}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      {t.decisionOwner}
                    </label>
                    <input
                      type="text"
                      value={req.decisionOwner}
                      onChange={(e) =>
                        onUpdateRequirement(topic.id, req.id, {
                          decisionOwner: e.target.value,
                        })
                      }
                      placeholder={lang === "ar" ? "فزعة / تطوير / مشترك" : "Fazaa / Tatweer / Joint"}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#061838]"
                    />
                  </div>
                </div>
              </div>

              {/* Live Meeting Notes */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-2">
                  <MessageSquare className="w-3.5 h-3.5 text-[#0046B8]" />
                  {t.meetingNotes}
                </label>
                <textarea
                  rows={3}
                  value={req.notes}
                  onChange={(e) =>
                    onUpdateRequirement(topic.id, req.id, { notes: e.target.value })
                  }
                  placeholder={t.notesPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#061838] placeholder-slate-400 focus:border-[#009CE6] focus:ring-2 focus:ring-[#009CE6]/20 outline-none"
                />
              </div>
            </div>
          )}

          {/* Progressive Action Bar */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="text-xs text-slate-500">
              {revealedStep < 4
                ? `${lang === "ar" ? "الخطوة القادمة:" : "Up next:"} ${
                    t.stepLabels[revealedStep + 1]
                  }`
                : currentReqIdx < topic.requirements.length - 1
                ? `${t.nextRequirement}: ${topic.requirements[currentReqIdx + 1].code}`
                : t.nextTopic}
            </div>

            <button
              type="button"
              onClick={handleCompleteAndContinue}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0046B8] to-[#0077D6] hover:from-[#003a99] hover:to-[#0062b5] text-white font-bold px-5 py-2.5 text-sm shadow-md transition"
            >
              <span>
                {revealedStep < 4
                  ? t.completeAndContinue
                  : currentReqIdx < topic.requirements.length - 1
                  ? t.nextRequirement
                  : t.nextTopic}
              </span>
              {isRtl ? (
                <ChevronLeft className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
