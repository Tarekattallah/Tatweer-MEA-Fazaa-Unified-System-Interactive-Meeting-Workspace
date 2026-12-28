"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  FlaskConical,
  History,
  Layers,
  ListChecks,
  ListTodo,
  Lock,
  Pencil,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import type {
  ConfigLists,
  DecisionStatus,
  DiscussionStatus,
  Lang,
  ResolvedAgendaTopic,
  ResolvedRequirement,
} from "@/types/meeting";
import {
  DECISION_META,
  DISCUSSION_META,
  pickText,
  UI_TEXT,
} from "@/lib/i18n";
import BeforeAfterPanel from "@/components/BeforeAfterPanel";
import ScreenGallery from "@/components/ScreenGallery";
import { safePortalUrl } from "@/lib/portalLinks";
import SyncedFlowScreenView from "@/components/SyncedFlowScreenView";
import NoteTrigger, { type NoteTargetContext } from "@/components/NoteTrigger";

interface TopicWorkspaceProps {
  topic: ResolvedAgendaTopic;
  topicIndex: number;
  totalTopics: number;
  selectedReqId: string;
  onSelectReq: (reqId: string) => void;
  activeStep: number;
  onActiveStepChange: (step: number) => void;
  expandAll: boolean;
  onExpandAllChange: (val: boolean) => void;
  activeWorkflowStep?: number;
  onWorkflowStepChange?: (idx: number) => void;
  lang: Lang;
  presentationMode: boolean;
  canManageMeeting: boolean;
  isReadOnly: boolean;
  configLists: ConfigLists;
  noteCounts: Record<string, number>;
  highlightedElementId?: string | null;
  onOpenNote: (target: NoteTargetContext) => void;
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
  onToggleTopicComplete: (topic: ResolvedAgendaTopic) => Promise<void>;
  onNextTopic: () => void;
  onPrevTopic: () => void;
  onConvertDecisionToAction?: (req: ResolvedRequirement) => void;
  onEditRequirement?: (req: ResolvedRequirement) => void;
}

const DISCUSSION_OPTIONS: DiscussionStatus[] = [
  "not_started",
  "in_progress",
  "discussed",
  "skipped",
];

const DECISION_OPTIONS: DecisionStatus[] = [
  "pending",
  "approved",
  "needs_clarification",
  "deferred",
  "rejected",
];

export default function TopicWorkspace({
  topic,
  topicIndex,
  totalTopics,
  selectedReqId,
  onSelectReq,
  activeStep,
  onActiveStepChange,
  expandAll,
  onExpandAllChange,
  activeWorkflowStep,
  onWorkflowStepChange,
  lang,
  presentationMode,
  canManageMeeting,
  isReadOnly,
  configLists,
  noteCounts,
  highlightedElementId,
  onOpenNote,
  onUpdateDecision,
  onToggleTopicComplete,
  onNextTopic,
  onPrevTopic,
  onConvertDecisionToAction,
  onEditRequirement,
}: TopicWorkspaceProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  const req: ResolvedRequirement | undefined =
    topic.requirements.find((r) => r.id === selectedReqId) || topic.requirements[0];
  const reqIdx = req ? topic.requirements.findIndex((r) => r.id === req.id) : -1;
  const reqLiveUrl = safePortalUrl(req?.liveUrl);

  // Track which steps (0..4) have been completed/collapsed per requirement
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [notesDraft, setNotesDraft] = useState(req?.supportingNotes || "");
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    setCompletedSteps([]);
  }, [req?.id]);

  useEffect(() => {
    setNotesDraft(req?.supportingNotes || "");
  }, [req?.id, req?.supportingNotes]);

  const handleCompleteStep = (stepIdx: number) => {
    setCompletedSteps((prev) => (prev.includes(stepIdx) ? prev : [...prev, stepIdx]));
    if (stepIdx < 4) {
      onActiveStepChange(stepIdx + 1);
    }
  };

  // Custom agenda item without a detailed content record
  if (!req) {
    const topicElId = `topic-${topic.topicId}`;
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B6CD6]">
              {topic.moduleTag}
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0A2558] mt-1">
              {pickText(topic.title, lang)}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{pickText(topic.subtitle, lang)}</p>
          </div>
          <NoteTrigger
            target={{
              moduleId: topic.moduleId,
              topicId: topic.topicId,
              targetElementType: "agenda_item",
              targetElementId: topicElId,
              targetElementTitle: topic.title,
              contextTrail: topic.title,
            }}
            count={noteCounts[topicElId] || 0}
            lang={lang}
            onOpen={onOpenNote}
          />
        </div>
        {canManageMeeting && !isReadOnly && (
          <button
            type="button"
            onClick={() => onToggleTopicComplete(topic)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition ${
              topic.completed
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-[#0A2558] border-slate-300 hover:bg-slate-50"
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {topic.completed ? t.topicCompleted : t.markTopicDone}
          </button>
        )}
      </div>
    );
  }

  const trailBase = {
    en: `${topic.moduleTitle?.en || topic.moduleTag} → ${topic.title.en} → ${req.code}: ${req.title.en}`,
    ar: `${topic.moduleTitle?.ar || topic.moduleTag} ← ${topic.title.ar} ← ${req.code}: ${req.title.ar}`,
  };

  const makeTarget = (
    type: NoteTargetContext["targetElementType"],
    suffix: string,
    titleObj: { en: string; ar: string }
  ): NoteTargetContext => ({
    moduleId: req.moduleId || topic.moduleId,
    topicId: topic.topicId,
    requirementId: req.id,
    targetElementType: type,
    targetElementId: `${req.id}-${suffix}`,
    targetElementTitle: titleObj,
    contextTrail: {
      en: `${trailBase.en} → ${titleObj.en}`,
      ar: `${trailBase.ar} ← ${titleObj.ar}`,
    },
    contentVersion: req.version,
  });

  const isStepOpen = (idx: number) => expandAll || activeStep === idx;

  const stepConfigs = [
    {
      idx: 0,
      label: t.stepLabels[0],
      type: "current_state" as const,
      suffix: "current-state",
      titleObj: { en: "Current State", ar: "الوضع الحالي" },
    },
    {
      idx: 1,
      label: t.stepLabels[1],
      type: "requested_change" as const,
      suffix: "requested-change",
      titleObj: { en: "Requested Change", ar: "التعديل المطلوب" },
    },
    {
      idx: 2,
      label: t.stepLabels[2],
      type: "proposed_implementation" as const,
      suffix: "proposed-implementation",
      titleObj: { en: "Proposed Implementation", ar: "التصور المقترح" },
    },
    {
      idx: 3,
      label: t.stepLabels[3],
      type: "impact_analysis" as const,
      suffix: "impact-analysis",
      titleObj: { en: "Impact Analysis", ar: "تحليل الأثر" },
    },
    {
      idx: 4,
      label: t.stepLabels[4],
      type: "decision" as const,
      suffix: "decision",
      titleObj: { en: "Business Decision", ar: "القرار المطلوب" },
    },
  ];

  const decMeta = DECISION_META[req.decision];
  const discMeta = DISCUSSION_META[req.discussionStatus];

  return (
    <div className="space-y-5">
      {/* Topic Banner */}
      <div
        id={`el-topic-${topic.topicId}`}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0F3E8C] border border-blue-200">
                <Layers className="w-3 h-3" />
                {topic.moduleTag}
              </span>
              {topic.estimatedMinutes && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                  <Clock className="w-3 h-3" />
                  {topic.estimatedMinutes} {isAr ? "د" : "min"}
                </span>
              )}
              <span className="text-[11px] font-semibold text-slate-400">
                {topicIndex + 1} / {totalTopics}
              </span>
            </div>
            <h2
              className={`font-extrabold text-[#0A2558] mt-1.5 ${
                presentationMode ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
              }`}
            >
              {pickText(topic.title, lang)}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {pickText(topic.subtitle, lang)}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <NoteTrigger
              target={{
                moduleId: topic.moduleId,
                topicId: topic.topicId,
                targetElementType: "topic",
                targetElementId: `topic-${topic.topicId}`,
                targetElementTitle: topic.title,
                contextTrail: {
                  en: `${topic.moduleTag} → ${topic.title.en}`,
                  ar: `${topic.moduleTag} ← ${topic.title.ar}`,
                },
              }}
              count={noteCounts[`topic-${topic.topicId}`] || 0}
              lang={lang}
              onOpen={onOpenNote}
              compact
            />

            {/* Explicit manual topic completion — never auto-completed on last requirement! */}
            {canManageMeeting && !isReadOnly && (
              <button
                type="button"
                onClick={() => onToggleTopicComplete(topic)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  topic.completed
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {topic.completed ? t.topicCompleted : t.markTopicDone}
              </button>
            )}
          </div>
        </div>

        {/* Requirement Selector Pills within Topic */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap gap-2">
          {topic.requirements.map((item) => {
            const active = item.id === req.id;
            const dMeta = DECISION_META[item.decision];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectReq(item.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition max-w-full ${
                  active
                    ? "bg-[#0A2558] text-white border-[#0A2558] shadow-sm"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50"
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${dMeta.dotClass}`} />
                <span className="font-mono font-bold shrink-0">{item.code}</span>
                <span className="truncate max-w-[180px] sm:max-w-[240px]">
                  {pickText(item.title, lang)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Requirement Card Header & Full Traceability (EPIC 06 TASK 06.01) */}
      <div
        id={`el-req-${req.id}`}
        className={`bg-white rounded-2xl border p-4 sm:p-6 shadow-sm space-y-4 transition ${
          highlightedElementId === `req-${req.id}`
            ? "border-[#1B6CD6] ring-4 ring-blue-200"
            : "border-slate-200"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#0A2558] text-white">
                {req.code}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                {req.requirementType}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${discMeta.badgeClass}`}
              >
                {t.discussionProgress}: {discMeta[lang]}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${decMeta.badgeClass}`}
              >
                {decMeta[lang]}
              </span>
              {req.personaName && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[#0F3E8C]">
                  <Users className="w-3 h-3" />
                  {pickText(req.personaName, lang)}
                </span>
              )}
              {req.portal && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700">
                  {req.portal}
                </span>
              )}
              {req.storyOrigin === "live_discovery" && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900">
                  <Sparkles className="w-3 h-3" />
                  {isAr ? "اكتشاف حي بالموقع" : "Live Portal Discovery"}
                </span>
              )}
              {reqLiveUrl && (
                <a
                  href={reqLiveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="no-print inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>{isAr ? "فتح الشاشة الحية" : "Open Live Screen"}</span>
                </a>
              )}
              {req.isArchivedSnapshot && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800">
                  {isAr ? "لقطة تاريخية محفوظة" : "Historical Snapshot"}
                </span>
              )}
            </div>

            <h3
              className={`font-extrabold text-[#0A2558] mt-2 ${
                presentationMode ? "text-2xl sm:text-3xl" : "text-lg sm:text-2xl"
              }`}
            >
              {pickText(req.title, lang)}
            </h3>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            {canManageMeeting && !isReadOnly && !presentationMode && onEditRequirement && (
              <button
                type="button"
                onClick={() => onEditRequirement(req)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs font-bold text-[#0A2558]"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{isAr ? "تعديل المحتوى" : "Edit Content"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onExpandAllChange(!expandAll)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700"
            >
              {expandAll ? t.collapseSteps : t.showAllSteps}
            </button>
            <NoteTrigger
              target={{
                moduleId: req.moduleId || topic.moduleId,
                topicId: topic.topicId,
                requirementId: req.id,
                targetElementType: "requirement",
                targetElementId: `req-${req.id}`,
                targetElementTitle: req.title,
                contextTrail: trailBase,
                contentVersion: req.version,
              }}
              count={noteCounts[`req-${req.id}`] || 0}
              lang={lang}
              onOpen={onOpenNote}
            />
          </div>
        </div>

        {/* Traceability Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="text-[10px] font-bold uppercase text-slate-400">{t.requestedBy}</div>
            <div className="font-semibold text-slate-800 mt-0.5">
              {pickText(req.requestedBy, lang) || (isAr ? "غير محدد" : "Not Specified")}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="text-[10px] font-bold uppercase text-slate-400">{t.source}</div>
            <div className="font-semibold text-slate-800 mt-0.5">
              {(req.sources && req.sources.length ? req.sources : [req.source]).join(" · ")}
            </div>
            {req.sourceRef && (
              <div className="text-[10px] text-slate-500 mt-0.5 truncate" title={req.sourceRef}>
                {req.sourceRef}
              </div>
            )}
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              {t.affectedModules}
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              {(req.affectedModules || []).slice(0, 3).map((mod, modIndex) => (
                <span
                  key={`${req.id}-affected-module-${mod}-${modIndex}`}
                  className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-slate-700"
                >
                  {mod}
                </span>
              ))}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="text-[10px] font-bold uppercase text-slate-400">
              {t.relatedStories} & {t.businessRules}
            </div>
            <div className="flex flex-wrap gap-1 mt-1">
              {(req.relatedUserStoryIds || []).map((us, usIndex) => (
                <span
                  key={`${req.id}-related-story-${us}-${usIndex}`}
                  className="px-1.5 py-0.5 rounded bg-blue-50 text-[#0F3E8C] font-mono text-[10px] font-bold"
                >
                  {us}
                </span>
              ))}
              {(req.relatedBusinessRules || []).map((br, brIndex) => {
                const brElId = `${req.id}-br-${br}-${brIndex}`;
                return (
                  <span
                    key={brElId}
                    id={`el-${brElId}`}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 font-mono text-[10px] font-bold"
                  >
                    {br}
                    <button
                      type="button"
                      onClick={() =>
                        onOpenNote(
                          makeTarget("business_rule", `br-${br}`, {
                            en: `Business Rule ${br}`,
                            ar: `قاعدة عمل ${br}`,
                          })
                        )
                      }
                      title={t.addNote}
                      className="no-print hover:text-[#0A2558]"
                    >
                      +{noteCounts[brElId] || ""}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Progressive Step Bar */}
        <div className="no-print flex flex-wrap items-center gap-1.5 pt-1">
          {stepConfigs.map((st) => {
            const isCurrent = !expandAll && activeStep === st.idx;
            const isDone = completedSteps.includes(st.idx) || st.idx < activeStep;
            return (
              <button
                key={st.idx}
                type="button"
                onClick={() => onActiveStepChange(st.idx)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  isCurrent
                    ? "bg-[#1B6CD6] text-white border-[#1B6CD6] shadow-sm"
                    : isDone
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-black/10 flex items-center justify-center text-[10px] font-bold">
                  {isDone && !isCurrent ? <Check className="w-2.5 h-2.5" /> : st.idx + 1}
                </span>
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Progressive Disclosure Accordion Steps (TASK 05.02: Auto-collapse completed + Reopenable!) */}
      <div className="space-y-3">
        {stepConfigs.map((st) => {
          const open = isStepOpen(st.idx);
          const isDone = completedSteps.includes(st.idx) || (!expandAll && st.idx < activeStep);
          const targetCtx = makeTarget(st.type, st.suffix, st.titleObj);
          const isDeepHighlighted = highlightedElementId === targetCtx.targetElementId;

          return (
            <div
              key={st.idx}
              id={`el-${targetCtx.targetElementId}`}
              className={`rounded-2xl border bg-white overflow-hidden transition-all duration-300 motion-reduce:transition-none ${
                isDeepHighlighted
                  ? "border-[#1B6CD6] ring-4 ring-blue-200 shadow-md"
                  : open
                  ? "border-[#1B6CD6]/60 shadow-sm"
                  : isDone
                  ? "border-emerald-200 bg-emerald-50/20"
                  : "border-slate-200 opacity-85"
              }`}
            >
              {/* Collapsible Header Bar */}
              <div
                onClick={() => onActiveStepChange(st.idx)}
                className="cursor-pointer px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      open
                        ? "bg-[#0A2558] text-white"
                        : isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isDone && !open ? <Check className="w-4 h-4" /> : st.idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-bold text-[#0A2558] ${
                          presentationMode ? "text-base sm:text-lg" : "text-sm sm:text-base"
                        }`}
                      >
                        {st.label}
                      </span>
                      {st.idx === 2 && (
                        <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E5B94B]/20 text-[#926B08] text-[10px] font-bold">
                          <Sparkles className="w-3 h-3" />
                          {t.proposalBadge}
                        </span>
                      )}
                      {isDone && !open && (
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {isAr ? "مكتمل — اضغط للفتح" : "Completed · Click to reopen"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <NoteTrigger
                    target={targetCtx}
                    count={noteCounts[targetCtx.targetElementId] || 0}
                    lang={lang}
                    onOpen={onOpenNote}
                    compact
                  />
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      open ? "rotate-180 text-[#0A2558]" : ""
                    }`}
                  />
                </div>
              </div>

              {/* Expanded Step Content */}
              {open && (
                <div className="px-4 sm:px-6 pb-5 pt-2 border-t border-slate-100 space-y-4">
                  {/* Step 0: Current State + Live Annotated Portal Screenshots */}
                  {st.idx === 0 && (
                    <div className="space-y-4">
                      <p
                        className={`text-slate-700 leading-relaxed whitespace-pre-line ${
                          presentationMode ? "text-base sm:text-lg" : "text-sm"
                        }`}
                      >
                        {pickText(req.currentState, lang)}
                      </p>

                      {req.screenshots && req.screenshots.length > 0 && (
                        <ScreenGallery
                          screenshots={req.screenshots}
                          lang={lang}
                          presentationMode={presentationMode}
                          meetingContext={{
                            moduleId: req.moduleId || topic.moduleId,
                            topicId: topic.topicId,
                            requirementId: req.id,
                            contextTrail: trailBase,
                            contentVersion: req.version,
                          }}
                          noteCounts={noteCounts}
                          highlightedElementId={highlightedElementId}
                          onOpenNote={onOpenNote}
                        />
                      )}
                    </div>
                  )}

                  {/* Step 1: Requested Change */}
                  {st.idx === 1 && (
                    <div className="space-y-3">
                      <p
                        className={`text-slate-800 leading-relaxed whitespace-pre-line ${
                          presentationMode ? "text-base sm:text-lg" : "text-sm"
                        }`}
                      >
                        {pickText(req.requestedState, lang)}
                      </p>
                      {req.acceptanceCriteria?.length > 0 && (
                        <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200/70">
                          <div className="text-xs font-bold text-[#0A2558] flex items-center gap-1.5 mb-2">
                            <ListChecks className="w-4 h-4 text-[#1B6CD6]" />
                            {t.acceptanceCriteria}
                          </div>
                          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc ps-5">
                            {req.acceptanceCriteria.map((ac, i) => (
                              <li key={i}>{pickText(ac, lang)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Step 2: Proposed Implementation + Before/After + Animated Workflow */}
                  {st.idx === 2 && (
                    <div className="space-y-4">
                      <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/80 text-xs text-amber-900 font-semibold flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{t.proposalBadge}</span>
                      </div>
                      <p
                        className={`text-slate-800 leading-relaxed whitespace-pre-line ${
                          presentationMode ? "text-base sm:text-lg" : "text-sm"
                        }`}
                      >
                        {pickText(req.proposedImplementation, lang)}
                      </p>

                      {req.showBeforeAfter && req.beforeAfter.length > 0 && (
                        <BeforeAfterPanel
                          items={req.beforeAfter}
                          lang={lang}
                          presentationMode={presentationMode}
                          highlightedElementId={highlightedElementId}
                          noteCounts={noteCounts}
                          onOpenNote={onOpenNote}
                          contextMeta={{
                            moduleId: req.moduleId || topic.moduleId,
                            topicId: topic.topicId,
                            requirementId: req.id,
                            trailPrefix: trailBase,
                            contentVersion: req.version,
                          }}
                        />
                      )}

                      {req.showWorkflow && req.workflow.length > 0 ? (
                        <SyncedFlowScreenView
                          workflowTitle={req.workflowTitle}
                          steps={req.workflow}
                          screenshots={req.screenshots || []}
                          lang={lang}
                          presentationMode={presentationMode}
                          activeWorkflowStep={activeWorkflowStep}
                          onWorkflowStepChange={onWorkflowStepChange}
                          highlightedElementId={highlightedElementId}
                          noteCounts={noteCounts}
                          onOpenNote={onOpenNote}
                          meetingContext={{
                            moduleId: req.moduleId || topic.moduleId,
                            topicId: topic.topicId,
                            requirementId: req.id,
                            contextTrail: trailBase,
                            contentVersion: req.version,
                          }}
                        />
                      ) : null}
                    </div>
                  )}

                  {/* Step 3: Impact Analysis + Dependencies */}
                  {st.idx === 3 && (
                    <div className="space-y-4">
                      <p
                        className={`text-slate-800 leading-relaxed whitespace-pre-line ${
                          presentationMode ? "text-base sm:text-lg" : "text-sm"
                        }`}
                      >
                        {pickText(req.impactAnalysis, lang)}
                      </p>

                      {req.dependencies?.length > 0 && (
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <div className="text-xs font-bold text-[#0A2558] flex items-center gap-1.5 mb-2">
                            <Tag className="w-3.5 h-3.5 text-[#1B6CD6]" />
                            {t.dependencies}
                          </div>
                          <ul className="space-y-1 text-xs sm:text-sm text-slate-700 list-disc ps-5">
                            {req.dependencies.map((dep, i) => (
                              <li key={i}>{pickText(dep, lang)}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {req.validations && req.validations.length > 0 && (
                        <div className="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200/80">
                          <div className="text-xs font-bold text-[#0A2558] flex items-center gap-1.5 mb-2">
                            <ShieldCheck className="w-4 h-4 text-indigo-600" />
                            {isAr
                              ? `قواعد التحقق (Validations · ${req.validations.length})`
                              : `System Validations (${req.validations.length})`}
                          </div>
                          <ul className="space-y-1 text-xs sm:text-sm text-slate-700 list-disc ps-5">
                            {req.validations.map((val, i) => (
                              <li key={i}>{val}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {req.testCases && req.testCases.length > 0 && (
                        <details className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
                          <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-bold text-emerald-900">
                            <span className="inline-flex items-center gap-1.5">
                              <FlaskConical className="w-4 h-4 text-emerald-600" />
                              {isAr
                                ? `حالات الاختبار المرتبطة (Test Cases · ${req.testCases.length})`
                                : `Linked Test Cases (${req.testCases.length}) — Click to expand`}
                            </span>
                            <ChevronDown className="w-4 h-4 text-emerald-700" />
                          </summary>
                          <div className="mt-3 space-y-2">
                            {req.testCases.map((tc) => (
                              <div
                                key={tc.id}
                                className="rounded-lg border border-emerald-200/70 bg-white p-2.5 text-xs space-y-1"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-700 text-white">
                                    {tc.id}
                                  </span>
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                                    {tc.type}
                                  </span>
                                  <span className="font-bold text-[#0A2558]">
                                    {tc.title}
                                  </span>
                                </div>
                                {tc.precondition && (
                                  <div className="text-[11px] text-slate-500">
                                    <strong>{isAr ? "الشرط المسبق:" : "Precondition:"}</strong>{" "}
                                    {tc.precondition}
                                  </div>
                                )}
                                {tc.steps && (
                                  <div className="text-[11px] text-slate-700">
                                    <strong>{isAr ? "الخطوات:" : "Steps:"}</strong> {tc.steps}
                                  </div>
                                )}
                                {tc.expected && (
                                  <div className="text-[11px] text-emerald-800">
                                    <strong>{isAr ? "النتيجة المتوقعة:" : "Expected:"}</strong>{" "}
                                    {tc.expected}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </div>
                  )}

                  {/* Step 4: Business Questions + Separate Discussion Progress & Official Decision (EPIC 06) */}
                  {st.idx === 4 && (
                    <div className="space-y-5">
                      {/* Business Questions — each with its own NoteTrigger! */}
                      {req.decisionQuestions.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                            {t.decisionRequired}
                          </div>
                          <div className="space-y-2">
                            {req.decisionQuestions.map((q, qIdx) => {
                              const qTarget = makeTarget("decision_question", `q-${qIdx}`, {
                                en: `Decision Question #${qIdx + 1}`,
                                ar: `سؤال قرار #${qIdx + 1}`,
                              });
                              const qHigh = highlightedElementId === qTarget.targetElementId;
                              return (
                                <div
                                  key={qIdx}
                                  id={`el-${qTarget.targetElementId}`}
                                  className={`p-3 rounded-xl border flex items-start justify-between gap-3 ${
                                    qHigh
                                      ? "bg-blue-50 border-[#1B6CD6] ring-2 ring-blue-200"
                                      : "bg-amber-50/50 border-amber-200/80"
                                  }`}
                                >
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                      {qIdx + 1}
                                    </span>
                                    <p
                                      className={`text-slate-800 font-medium ${
                                        presentationMode ? "text-base" : "text-xs sm:text-sm"
                                      }`}
                                    >
                                      {pickText(q, lang)}
                                    </p>
                                  </div>
                                  <NoteTrigger
                                    target={qTarget}
                                    count={noteCounts[qTarget.targetElementId] || 0}
                                    lang={lang}
                                    onOpen={onOpenNote}
                                    compact
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Official Discussion Progress vs Official Decision Panel */}
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-bold uppercase tracking-wider text-[#0A2558] flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4 text-[#1B6CD6]" />
                            {t.liveDecisionTitle}
                          </div>
                          {(!canManageMeeting || isReadOnly) && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                              <Lock className="w-3 h-3" />
                              {isReadOnly
                                ? isAr
                                  ? "سجل مغلق للقراءة فقط"
                                  : "Read-Only Record"
                                : isAr
                                ? "القرار الرسمي يُسجَّل بواسطة المضيف فقط"
                                : "Official decisions are managed by the Host"}
                            </span>
                          )}
                        </div>

                        {/* 1. Discussion Progress (strictly separate from Decision!) */}
                        <div>
                          <div className="text-[11px] font-bold text-slate-600 mb-1.5">
                            {t.discussionProgress}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {DISCUSSION_OPTIONS.map((ds) => {
                              const meta = DISCUSSION_META[ds];
                              const active = req.discussionStatus === ds;
                              return (
                                <button
                                  key={ds}
                                  type="button"
                                  disabled={!canManageMeeting || isReadOnly}
                                  onClick={() => onUpdateDecision(req, { discussionStatus: ds })}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                                    active
                                      ? "bg-[#0A2558] text-white border-[#0A2558]"
                                      : `${meta.badgeClass} opacity-80 hover:opacity-100`
                                  } disabled:cursor-default`}
                                >
                                  {meta[lang]}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 2. Official Decision Status */}
                        <div>
                          <div className="text-[11px] font-bold text-slate-600 mb-1.5">
                            {t.liveDecisionTitle}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {DECISION_OPTIONS.map((stOpt) => {
                              const meta = DECISION_META[stOpt];
                              const active = req.decision === stOpt;
                              return (
                                <button
                                  key={stOpt}
                                  type="button"
                                  disabled={!canManageMeeting || isReadOnly}
                                  onClick={() => onUpdateDecision(req, { decision: stOpt })}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                                    active
                                      ? "bg-[#0A2558] text-white border-[#0A2558] shadow-sm"
                                      : meta.ringClass
                                  } disabled:cursor-default`}
                                >
                                  <span className={`w-2 h-2 rounded-full ${meta.dotClass}`} />
                                  {meta[lang]}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Owner, Target Phase & Official Supporting Notes */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              {t.targetPhase}
                            </label>
                            <select
                              disabled={!canManageMeeting || isReadOnly}
                              value={req.targetPhase}
                              onChange={(e) =>
                                onUpdateDecision(req, { targetPhase: e.target.value })
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs disabled:bg-slate-100"
                            >
                              <option value="">{isAr ? "— اختر المرحلة —" : "— Select Phase —"}</option>
                              {(configLists.phases || []).map((ph) => (
                                <option key={ph} value={ph}>
                                  {ph}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              {t.decisionOwner}
                            </label>
                            <input
                              type="text"
                              disabled={!canManageMeeting || isReadOnly}
                              defaultValue={req.decisionOwner}
                              key={`${req.id}-${req.decisionOwner}`}
                              onBlur={(e) => {
                                if (e.target.value !== req.decisionOwner) {
                                  onUpdateDecision(req, { decisionOwner: e.target.value });
                                }
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs disabled:bg-slate-100"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            <FileText className="w-3 h-3 inline me-1" />
                            {t.meetingNotes}
                          </label>
                          <textarea
                            rows={2}
                            disabled={!canManageMeeting || isReadOnly}
                            value={notesDraft}
                            onChange={(e) => setNotesDraft(e.target.value)}
                            onBlur={() => {
                              if (notesDraft !== req.supportingNotes) {
                                onUpdateDecision(req, { supportingNotes: notesDraft });
                              }
                            }}
                            placeholder={t.notesPlaceholder}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs disabled:bg-slate-100"
                          />
                        </div>

                        {/* Decision History & Convert to Action */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-xs">
                          <button
                            type="button"
                            onClick={() => setShowHistory((h) => !h)}
                            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0A2558] font-semibold"
                          >
                            <History className="w-3.5 h-3.5" />
                            <span>
                              {t.decisionHistory} ({req.decisionHistory.length})
                            </span>
                          </button>

                          {canManageMeeting && !isReadOnly && onConvertDecisionToAction && (
                            <button
                              type="button"
                              onClick={() => onConvertDecisionToAction(req)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0A2558] font-semibold"
                            >
                              <ListTodo className="w-3.5 h-3.5" />
                              {t.convertToAction}
                            </button>
                          )}
                        </div>

                        {showHistory && (
                          <div className="space-y-2 pt-2">
                            {req.decisionHistory.length === 0 ? (
                              <div className="text-[11px] text-slate-500">
                                {isAr ? "لا يوجد تغييرات مسجلة بعد." : "No decision changes recorded yet."}
                              </div>
                            ) : (
                              req.decisionHistory.map((h) => (
                                <div
                                  key={h.id}
                                  className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] flex flex-wrap items-center justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-[#0A2558]">
                                      {h.decidedByName}
                                    </span>{" "}
                                    <span className="text-slate-500">
                                      {DECISION_META[h.previousDecision][lang]} →{" "}
                                      <strong>{DECISION_META[h.newDecision][lang]}</strong>
                                    </span>
                                    {h.supportingNotes && (
                                      <div className="text-slate-600 mt-0.5">
                                        {h.supportingNotes}
                                      </div>
                                    )}
                                  </div>
                                  <span className="text-slate-400">
                                    {new Date(h.decidedAt).toLocaleString()}
                                  </span>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Step Action Footer (Complete Step & Continue) */}
                  {!expandAll && st.idx < 4 && (
                    <div className="no-print pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleCompleteStep(st.idx)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A2558] hover:bg-[#0F3E8C] text-white text-xs font-semibold shadow-sm transition"
                      >
                        <span>{t.completeAndContinue}</span>
                        {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Requirement / Topic Navigation Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => {
            if (reqIdx > 0) {
              onSelectReq(topic.requirements[reqIdx - 1].id);
            } else {
              onPrevTopic();
            }
          }}
          disabled={topicIndex === 0 && reqIdx === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40"
        >
          {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          <span>{isAr ? "السابق" : "Previous"}</span>
        </button>

        <div className="text-xs text-slate-500 font-medium">
          {req.code} · {reqIdx + 1} / {topic.requirements.length}
        </div>

        <button
          type="button"
          onClick={() => {
            if (reqIdx < topic.requirements.length - 1) {
              onSelectReq(topic.requirements[reqIdx + 1].id);
            } else {
              onNextTopic();
            }
          }}
          disabled={topicIndex >= totalTopics - 1 && reqIdx >= topic.requirements.length - 1}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A2558] hover:bg-[#0F3E8C] text-white text-xs font-semibold shadow-sm disabled:opacity-40"
        >
          <span>
            {reqIdx < topic.requirements.length - 1 ? t.nextRequirement : t.nextTopic}
          </span>
          {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
