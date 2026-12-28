"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  GripVertical,
  Link2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
  Wand2,
} from "lucide-react";
import type {
  ConfigLists,
  CoverageStat,
  Lang,
  MasterModule,
  MasterRequirement,
  MasterTopic,
  MeetingAgendaItem,
  MeetingParticipant,
  MeetingRecord,
  MeetingStatus,
  OverviewKpi,
  PublicUser,
  ResolvedAgendaTopic,
} from "@/types/meeting";
import { MEETING_STATUS_META, pickText, UI_TEXT } from "@/lib/i18n";
import { fromDateTimeLocalValue, toDateTimeLocalValue } from "@/lib/meetingVisibility";

interface AgendaBuilderSectionProps {
  meeting: MeetingRecord;
  agenda: ResolvedAgendaTopic[];
  participants: MeetingParticipant[];
  meetingsCount: number;
  isReadOnly: boolean;
  lang: Lang;
  onRefreshWorkspace: () => Promise<void>;
  onDuplicateMeeting: () => Promise<void>;
  onDeleteMeeting: () => Promise<void>;
  onPublishMeeting: (schedule: { startAt: string; endAt?: string }) => Promise<void>;
  onOpenSmartGenerator?: () => void;
  onCreateNewMeeting: (payload: {
    titleEn: string;
    titleAr: string;
    objectiveEn: string;
    meetingDate: string;
  }) => Promise<void>;
}

const LIFECYCLE_STATUSES: MeetingStatus[] = [
  "draft",
  "scheduled",
  "in_progress",
  "paused",
  "completed",
  "archived",
];

function buildCustomContentRequirement(
  meetingId: string,
  itemId: string,
  title: { en: string; ar: string },
  description: { en: string; ar: string }
): MasterRequirement {
  const now = new Date().toISOString();
  return {
    id: `custom-req-${meetingId}-${itemId}`,
    code: `SLIDE-${Date.now()}`,
    moduleId: "module-general",
    topicId: itemId,
    version: 1,
    title,
    requestedBy: { en: "Not Specified", ar: "غير محدد" },
    source: "Client Meeting",
    sources: ["Client Meeting"],
    sourceRef: "",
    relatedUserStoryIds: [],
    relatedBusinessRules: [],
    affectedModules: [],
    requirementType: "Presentation Content",
    currentState: description,
    requestedState: { en: "", ar: "" },
    proposedImplementation: { en: "", ar: "" },
    impactAnalysis: { en: "", ar: "" },
    dependencies: [],
    acceptanceCriteria: [],
    decisionQuestions: [],
    showBeforeAfter: false,
    beforeAfter: [],
    showWorkflow: false,
    workflowTitle: { en: "", ar: "" },
    workflow: [],
    storyOrigin: "master",
    updatedAt: now,
  };
}

export default function AgendaBuilderSection({
  meeting,
  agenda,
  participants,
  meetingsCount,
  isReadOnly,
  lang,
  onRefreshWorkspace,
  onDuplicateMeeting,
  onDeleteMeeting,
  onPublishMeeting,
  onOpenSmartGenerator,
  onCreateNewMeeting,
}: AgendaBuilderSectionProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  // Master library data (loaded for Admin/Presenter only)
  const [modules, setModules] = useState<MasterModule[]>([]);
  const [topics, setTopics] = useState<MasterTopic[]>([]);
  const [requirements, setRequirements] = useState<MasterRequirement[]>([]);
  const [allUsers, setAllUsers] = useState<PublicUser[]>([]);

  // Editable meeting metadata & presentation branding/KPIs/coverage/lists
  const [titleEn, setTitleEn] = useState(meeting.title.en);
  const [titleAr, setTitleAr] = useState(meeting.title.ar);
  const [subtitleEn, setSubtitleEn] = useState(meeting.subtitle?.en || "");
  const [subtitleAr, setSubtitleAr] = useState(meeting.subtitle?.ar || "");
  const [eyebrowEn, setEyebrowEn] = useState(meeting.eyebrow?.en || "");
  const [eyebrowAr, setEyebrowAr] = useState(meeting.eyebrow?.ar || "");
  const [clientEn, setClientEn] = useState(meeting.clientName?.en || "");
  const [clientAr, setClientAr] = useState(meeting.clientName?.ar || "");
  const [facilitator, setFacilitator] = useState(meeting.facilitator || "");
  const [objectiveEn, setObjectiveEn] = useState(meeting.objective?.en || "");
  const [objectiveAr, setObjectiveAr] = useState(meeting.objective?.ar || "");
  const [descEn, setDescEn] = useState(meeting.description?.en || "");
  const [descAr, setDescAr] = useState(meeting.description?.ar || "");
  const [summaryEn, setSummaryEn] = useState(meeting.overviewSummary?.en || "");
  const [summaryAr, setSummaryAr] = useState(meeting.overviewSummary?.ar || "");
  const [kpis, setKpis] = useState<OverviewKpi[]>(meeting.overviewKpis || []);
  const [coverage, setCoverage] = useState<CoverageStat>(
    meeting.coverageStats || { covered: 0, partlyCovered: 0, notCovered: 0, total: 0 }
  );
  const [lists, setLists] = useState<ConfigLists>(meeting.configLists);
  const [showPresentationConfig, setShowPresentationConfig] = useState(false);
  const [meetingDate, setMeetingDate] = useState(meeting.meetingDate);
  const [status, setStatus] = useState<MeetingStatus>(meeting.status);
  const [scheduledStartAt, setScheduledStartAt] = useState(
    toDateTimeLocalValue(meeting.scheduledStartAt)
  );
  const [scheduledEndAt, setScheduledEndAt] = useState(toDateTimeLocalValue(meeting.scheduledEndAt));

  // Local editable agenda items
  const [draftItems, setDraftItems] = useState<MeetingAgendaItem[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  // Custom item inputs
  const [customTitleEn, setCustomTitleEn] = useState("");
  const [customTitleAr, setCustomTitleAr] = useState("");
  const [customMinutes, setCustomMinutes] = useState(15);

  // Invite & New meeting UI
  const [inviteEmail, setInviteEmail] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitleEn, setNewTitleEn] = useState("");
  const [newTitleAr, setNewTitleAr] = useState("");
  const [newObjEn, setNewObjEn] = useState("");
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));

  useEffect(() => {
    setTitleEn(meeting.title.en);
    setTitleAr(meeting.title.ar);
    setSubtitleEn(meeting.subtitle?.en || "");
    setSubtitleAr(meeting.subtitle?.ar || "");
    setEyebrowEn(meeting.eyebrow?.en || "");
    setEyebrowAr(meeting.eyebrow?.ar || "");
    setClientEn(meeting.clientName?.en || "");
    setClientAr(meeting.clientName?.ar || "");
    setFacilitator(meeting.facilitator || "");
    setObjectiveEn(meeting.objective?.en || "");
    setObjectiveAr(meeting.objective?.ar || "");
    setDescEn(meeting.description?.en || "");
    setDescAr(meeting.description?.ar || "");
    setSummaryEn(meeting.overviewSummary?.en || "");
    setSummaryAr(meeting.overviewSummary?.ar || "");
    setKpis(meeting.overviewKpis || []);
    setCoverage(
      meeting.coverageStats || { covered: 0, partlyCovered: 0, notCovered: 0, total: 0 }
    );
    setLists(meeting.configLists);
    setMeetingDate(meeting.meetingDate);
    setStatus(meeting.status);
    setScheduledStartAt(toDateTimeLocalValue(meeting.scheduledStartAt));
    setScheduledEndAt(toDateTimeLocalValue(meeting.scheduledEndAt));
  }, [meeting]);

  useEffect(() => {
    setDraftItems(
      agenda.map((ag, idx) => ({
        id: ag.agendaItemId,
        meetingId: meeting.id,
        order: idx + 1,
        itemType: ag.itemType,
        moduleId: ag.moduleId,
        topicId: ag.itemType === "library_topic" ? ag.topicId : undefined,
        selectedRequirementIds: ag.requirements.map((r) => r.id),
        estimatedMinutes: ag.estimatedMinutes || 15,
        customTitle: ag.itemType === "custom" ? ag.title : undefined,
        customDescription: ag.itemType === "custom" ? ag.subtitle : undefined,
        requirementSnapshots: ag.itemType === "custom" ? ag.requirements : undefined,
        discussionStatus: ag.discussionStatus,
        completed: ag.completed,
        updatedAt: new Date().toISOString(),
      }))
    );
  }, [agenda, meeting.id]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [libRes, usrRes] = await Promise.all([
          fetch("/api/master"),
          fetch("/api/users"),
        ]);
        if (!active) return;
        if (libRes.ok) {
          const lib = await libRes.json();
          setModules(lib.modules || []);
          setTopics(lib.topics || []);
          setRequirements(lib.requirements || []);
        }
        if (usrRes.ok) {
          const u = await usrRes.json();
          setAllUsers(u.users || []);
        }
      } catch {
        // silent
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const topicMap = useMemo(() => new Map(topics.map((tp) => [tp.id, tp])), [topics]);
  const reqByTopic = useMemo(() => {
    const map = new Map<string, MasterRequirement[]>();
    requirements.forEach((r) => {
      const list = map.get(r.topicId) || [];
      list.push(r);
      map.set(r.topicId, list);
    });
    return map;
  }, [requirements]);

  const includedTopicIds = useMemo(
    () => new Set(draftItems.filter((i) => i.itemType === "library_topic").map((i) => i.topicId)),
    [draftItems]
  );

  const totalEstimatedMins = useMemo(
    () => draftItems.reduce((acc, i) => acc + (i.estimatedMinutes || 0), 0),
    [draftItems]
  );

  const toggleTopicInAgenda = (topic: MasterTopic) => {
    if (isReadOnly) return;
    if (includedTopicIds.has(topic.id)) {
      setDraftItems((prev) => prev.filter((i) => i.topicId !== topic.id));
    } else {
      const topicReqs = reqByTopic.get(topic.id) || [];
      setDraftItems((prev) => [
        ...prev,
        {
          id: `ag-${meeting.id}-${topic.id}-${Date.now()}`,
          meetingId: meeting.id,
          order: prev.length + 1,
          itemType: "library_topic",
          moduleId: topic.moduleId,
          topicId: topic.id,
          selectedRequirementIds: topicReqs.map((r) => r.id),
          estimatedMinutes: Math.max(10, topicReqs.length * 10),
          discussionStatus: "not_started",
          completed: false,
          updatedAt: new Date().toISOString(),
        },
      ]);
    }
  };

  const toggleRequirementInItem = (agendaItemId: string, reqId: string) => {
    if (isReadOnly) return;
    setDraftItems((prev) =>
      prev.map((item) => {
        if (item.id !== agendaItemId) return item;
        const exists = item.selectedRequirementIds.includes(reqId);
        return {
          ...item,
          selectedRequirementIds: exists
            ? item.selectedRequirementIds.filter((id) => id !== reqId)
            : [...item.selectedRequirementIds, reqId],
        };
      })
    );
  };

  const addCustomItem = () => {
    if (isReadOnly || (!customTitleEn.trim() && !customTitleAr.trim())) return;
    const en = customTitleEn.trim() || customTitleAr.trim();
    const ar = customTitleAr.trim() || customTitleEn.trim();
    const itemId = `ag-custom-${Date.now()}`;
    const customTitle = { en, ar };
    const customDescription = {
      en: "Custom presentation content",
      ar: "محتوى عرض تقديمي مخصص",
    };
    setDraftItems((prev) => [
      ...prev,
      {
        id: itemId,
        meetingId: meeting.id,
        order: prev.length + 1,
        itemType: "custom",
        selectedRequirementIds: [],
        estimatedMinutes: customMinutes || 15,
        customTitle,
        customDescription,
        requirementSnapshots: [
          buildCustomContentRequirement(meeting.id, itemId, customTitle, customDescription),
        ],
        discussionStatus: "not_started",
        completed: false,
        updatedAt: new Date().toISOString(),
      },
    ]);
    setCustomTitleEn("");
    setCustomTitleAr("");
  };

  const updateCustomContent = (
    itemId: string,
    field: "customTitle" | "customDescription",
    langKey: Lang,
    value: string
  ) => {
    setDraftItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId || item.itemType !== "custom") return item;
        const nextValue = {
          en: item[field]?.en || "",
          ar: item[field]?.ar || "",
          [langKey]: value,
        };
        const currentTitle = field === "customTitle" ? nextValue : item.customTitle || { en: "", ar: "" };
        const currentDescription =
          field === "customDescription"
            ? nextValue
            : item.customDescription || { en: "", ar: "" };
        const currentRequirement = item.requirementSnapshots?.[0] ||
          buildCustomContentRequirement(meeting.id, item.id, currentTitle, currentDescription);
        return {
          ...item,
          [field]: nextValue,
          requirementSnapshots: [
            {
              ...currentRequirement,
              title: currentTitle,
              currentState: currentDescription,
              updatedAt: new Date().toISOString(),
            },
          ],
        };
      })
    );
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    if (isReadOnly) return;
    const target = index + dir;
    if (target < 0 || target >= draftItems.length) return;
    setDraftItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((item, idx) => ({ ...item, order: idx + 1 }));
    });
  };

  const handleDrop = (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx || isReadOnly) return;
    setDraftItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIdx, 0, moved);
      return next.map((item, idx) => ({ ...item, order: idx + 1 }));
    });
    setDragIndex(null);
  };

  const handleSaveAll = async (): Promise<boolean> => {
    setSaving(true);
    setFeedback(null);
    try {
      const metaRes = await fetch(`/api/meetings/${encodeURIComponent(meeting.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: { en: titleEn, ar: titleAr },
          subtitle: { en: subtitleEn, ar: subtitleAr },
          eyebrow: { en: eyebrowEn, ar: eyebrowAr },
          clientName: { en: clientEn, ar: clientAr },
          facilitator,
          objective: { en: objectiveEn, ar: objectiveAr },
          description: { en: descEn, ar: descAr },
          overviewSummary: { en: summaryEn, ar: summaryAr },
          overviewKpis: kpis,
          coverageStats: {
            ...coverage,
            total:
              Number(coverage.covered || 0) +
              Number(coverage.partlyCovered || 0) +
              Number(coverage.notCovered || 0),
          },
          configLists: lists,
          meetingDate,
          status,
          ...(fromDateTimeLocalValue(scheduledStartAt)
            ? { scheduledStartAt: fromDateTimeLocalValue(scheduledStartAt) }
            : {}),
          ...(fromDateTimeLocalValue(scheduledEndAt)
            ? { scheduledEndAt: fromDateTimeLocalValue(scheduledEndAt) }
            : {}),
        }),
      });
      if (!metaRes.ok) {
        const err = await metaRes.json();
        setFeedback(err.error || "Failed to save meeting settings");
        setSaving(false);
        return false;
      }

      if (!isReadOnly && status !== "completed" && status !== "archived") {
        const agRes = await fetch(`/api/meetings/${encodeURIComponent(meeting.id)}/agenda`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: draftItems }),
        });
        if (!agRes.ok) {
          const err = await agRes.json();
          setFeedback(err.error || "Failed to save agenda");
          setSaving(false);
          return false;
        }
      }

      await onRefreshWorkspace();
      setFeedback(isAr ? "تم حفظ إعدادات وأجندة الاجتماع بنجاح" : "Meeting settings & agenda saved!");
      setTimeout(() => setFeedback(null), 3000);
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handlePublishMeeting = async () => {
    const startAt = fromDateTimeLocalValue(scheduledStartAt);
    const endAt = fromDateTimeLocalValue(scheduledEndAt);
    if (!startAt) {
      setFeedback(isAr ? "حدد موعد بداية الاجتماع قبل النشر" : "Set a start time before publishing");
      return;
    }
    const saved = await handleSaveAll();
    if (saved) await onPublishMeeting({ startAt, ...(endAt ? { endAt } : {}) });
  };

  const inviteLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/invite/${meeting.inviteToken}`
      : `/invite/${meeting.inviteToken}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleInviteUser = async (emailOrId: { email?: string; userId?: string }) => {
    const res = await fetch(`/api/meetings/${encodeURIComponent(meeting.id)}/participants`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(emailOrId),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not invite user");
      return;
    }
    setInviteEmail("");
    await onRefreshWorkspace();
    setFeedback(isAr ? "تمت دعوة المشارك للاجتماع" : "Participant invited to this meeting");
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleRemoveParticipant = async (userId: string) => {
    await fetch(
      `/api/meetings/${encodeURIComponent(meeting.id)}/participants?userId=${encodeURIComponent(userId)}`,
      { method: "DELETE" }
    );
    await onRefreshWorkspace();
  };

  const participantUserIds = new Set(participants.map((p) => p.userId));

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
            {isAr ? "مصمم الأجندة المستقل للاجتماع" : "DYNAMIC MEETING AGENDA BUILDER"}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A2558] mt-0.5">
            {t.nav.builder}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isAr
              ? "اختر المحاور والمتطلبات الخاصة بهذا الاجتماع فقط. لن تظهر أي عناصر غير مختارة للمشاركين."
              : "Curate this meeting's exact modules, topics, and requirements. Unselected master content stays strictly hidden from participants."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenSmartGenerator && (
            <button
              type="button"
              onClick={onOpenSmartGenerator}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#0A2558] to-[#1B6CD6] hover:opacity-95 text-white text-xs font-bold shadow-sm"
            >
              <Wand2 className="w-3.5 h-3.5 text-amber-300" />
              {isAr ? "توليد اجتماع ذكي (Personas & Stories)" : "Smart Story Meeting Generator"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#0A2558] text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            {isAr ? "اجتماع جديد" : "New Meeting"}
          </button>
          <button
            type="button"
            onClick={onDuplicateMeeting}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <Copy className="w-3.5 h-3.5" />
            {isAr ? "نسخ الاجتماع" : "Duplicate"}
          </button>
          {meetingsCount > 1 && (
            <button
              type="button"
              onClick={() => {
                if (confirm(t.confirmDelete)) onDeleteMeeting();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isAr ? "حذف الاجتماع" : "Delete"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold ${
              previewMode
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {previewMode
              ? isAr
                ? "العودة للتحرير"
                : "Back to Builder"
              : isAr
              ? "معاينة الأجندة"
              : "Preview Agenda"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A2558] hover:bg-[#0F3E8C] text-white text-xs font-semibold shadow-sm disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? t.saving : isAr ? "حفظ الأجندة والإعدادات" : "Save Agenda & Settings"}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Meeting Details & Lifecycle */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0A2558]">
            {isAr ? "بيانات الاجتماع ودورة حياته" : "Meeting Details & Lifecycle Status"}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {LIFECYCLE_STATUSES.map((st) => {
              const meta = MEETING_STATUS_META[st];
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                    status === st
                      ? "bg-[#0A2558] text-white border-[#0A2558]"
                      : `${meta.badgeClass} opacity-75 hover:opacity-100`
                  }`}
                >
                  {meta[lang]}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handlePublishMeeting}
              disabled={isReadOnly || saving}
              className="px-3 py-1 rounded-full text-[11px] font-extrabold border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
            >
              {meeting.isPublished
                ? isAr
                  ? "إعادة نشر النسخة الحالية"
                  : "Republish Current Version"
                : isAr
                  ? "نشر الاجتماع للمشاركين"
                  : "Publish to Participants"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Meeting Title (EN)
            </label>
            <input
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              <Clock className="w-3 h-3 inline me-1" />
              {isAr ? "موعد بداية العرض" : "Presentation Start"}
            </label>
            <input
              type="datetime-local"
              value={scheduledStartAt}
              onChange={(e) => setScheduledStartAt(e.target.value)}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              <Clock className="w-3 h-3 inline me-1" />
              {isAr ? "موعد نهاية العرض (اختياري)" : "Presentation End (optional)"}
            </label>
            <input
              type="datetime-local"
              value={scheduledEndAt}
              onChange={(e) => setScheduledEndAt(e.target.value)}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              عنوان الاجتماع (AR)
            </label>
            <input
              type="text"
              dir="rtl"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              <Calendar className="w-3 h-3 inline me-1" />
              {isAr ? "تاريخ الاجتماع" : "Meeting Date"}
            </label>
            <input
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Objective (EN)
            </label>
            <input
              type="text"
              value={objectiveEn}
              onChange={(e) => setObjectiveEn(e.target.value)}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              الهدف من الاجتماع (AR)
            </label>
            <input
              type="text"
              dir="rtl"
              value={objectiveAr}
              onChange={(e) => setObjectiveAr(e.target.value)}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              {isAr ? "وصف مختصر" : "Description (EN)"}
            </label>
            <input
              type="text"
              value={isAr ? descAr : descEn}
              onChange={(e) => (isAr ? setDescAr(e.target.value) : setDescEn(e.target.value))}
              disabled={isReadOnly}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        {/* Dynamic Presentation Branding, KPIs, Coverage & Dropdown Lists */}
        <div className="pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowPresentationConfig((v) => !v)}
            className="text-xs font-bold text-[#0052CC] hover:underline"
          >
            {showPresentationConfig
              ? isAr
                ? "▲ إخفاء إعدادات العرض والمؤشرات (KPIs) والقوائم"
                : "▲ Hide Presentation Overview, KPIs, Coverage & Dropdown Lists"
              : isAr
              ? "▼ تخصيص شاشة العرض والـ KPIs وإحصائيات التغطية وقوائم الاختيار"
              : "▼ Customize Presentation Header, Overview KPIs, Coverage & Dropdown Lists"}
          </button>

          {showPresentationConfig && (
            <div className="mt-4 space-y-5 pt-3 border-t border-slate-100 text-xs">
              {/* Presentation Header & Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">{isAr ? "العنوان التمهيدي (EN)" : "Eyebrow (EN)"}</label>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={eyebrowEn}
                    onChange={(e) => setEyebrowEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">العنوان المصغر (AR)</label>
                  <input
                    type="text"
                    dir="rtl"
                    disabled={isReadOnly}
                    value={eyebrowAr}
                    onChange={(e) => setEyebrowAr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">{isAr ? "مقدم الاجتماع" : "Facilitator"}</label>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={facilitator}
                    onChange={(e) => setFacilitator(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">{isAr ? "العنوان الفرعي (EN)" : "Subtitle (EN)"}</label>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={subtitleEn}
                    onChange={(e) => setSubtitleEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">العنوان الفرعي (AR)</label>
                  <input
                    type="text"
                    dir="rtl"
                    disabled={isReadOnly}
                    value={subtitleAr}
                    onChange={(e) => setSubtitleAr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">{isAr ? "اسم العميل / النظام" : "Client / System Name"}</label>
                  <input
                    type="text"
                    disabled={isReadOnly}
                    value={isAr ? clientAr : clientEn}
                    onChange={(e) =>
                      isAr ? setClientAr(e.target.value) : setClientEn(e.target.value)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">{isAr ? "ملخص النظرة العامة (EN)" : "Overview Summary (EN)"}</label>
                  <textarea
                    rows={2}
                    disabled={isReadOnly}
                    value={summaryEn}
                    onChange={(e) => setSummaryEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">ملخص النظرة العامة (AR)</label>
                  <textarea
                    rows={2}
                    dir="rtl"
                    disabled={isReadOnly}
                    value={summaryAr}
                    onChange={(e) => setSummaryAr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {/* Dynamic Overview KPI Cards */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0A2558]">
                    {isAr ? "بطاقات مؤشرات العرض (KPI Cards)" : "Overview KPI Cards"}
                  </span>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() =>
                        setKpis((prev) => [
                          ...prev,
                          {
                            id: `kpi-${Date.now()}`,
                            label: { en: "New KPI", ar: "مؤشر جديد" },
                            value: "0",
                            sublabel: { en: "Description", ar: "وصف" },
                            tone: "blue",
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-bold text-[#0A2558]"
                    >
                      <Plus className="w-3 h-3" /> {t.addKpi}
                    </button>
                  )}
                </div>
                {kpis.map((k, idx) => (
                  <div key={k.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      disabled={isReadOnly}
                      placeholder={isAr ? "القيمة (مثال: 174)" : "Value (e.g. 174)"}
                      value={k.value}
                      onChange={(e) =>
                        setKpis((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x))
                        )
                      }
                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                    />
                    <input
                      disabled={isReadOnly}
                      placeholder={isAr ? "العنوان (EN)" : "Label (EN)"}
                      value={k.label.en}
                      onChange={(e) =>
                        setKpis((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, label: { ...x.label, en: e.target.value } } : x
                          )
                        )
                      }
                      className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                    <input
                      disabled={isReadOnly}
                      dir="rtl"
                      placeholder="العنوان (AR)"
                      value={k.label.ar}
                      onChange={(e) =>
                        setKpis((prev) =>
                          prev.map((x, i) =>
                            i === idx ? { ...x, label: { ...x.label, ar: e.target.value } } : x
                          )
                        )
                      }
                      className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                    <input
                      disabled={isReadOnly}
                      placeholder={isAr ? "العنوان التوضيحي" : "Sublabel"}
                      value={isAr ? k.sublabel.ar : k.sublabel.en}
                      onChange={(e) =>
                        setKpis((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? {
                                  ...x,
                                  sublabel: isAr
                                    ? { ...x.sublabel, ar: e.target.value }
                                    : { ...x.sublabel, en: e.target.value },
                                }
                              : x
                          )
                        )
                      }
                      className="sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                    <button
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => setKpis((prev) => prev.filter((_, i) => i !== idx))}
                      className="sm:col-span-1 p-1.5 text-rose-600 justify-self-end"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Coverage Stats & Dropdown Lists */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-[#0A2558]">
                    {isAr ? "أرقام مخطط التغطية (Story Coverage)" : "Story Coverage Chart Numbers"}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-emerald-700">{t.covered}</label>
                      <input
                        type="number"
                        min={0}
                        disabled={isReadOnly}
                        value={coverage.covered}
                        onChange={(e) =>
                          setCoverage({ ...coverage, covered: Number(e.target.value) || 0 })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-amber-700">{t.partlyCovered}</label>
                      <input
                        type="number"
                        min={0}
                        disabled={isReadOnly}
                        value={coverage.partlyCovered}
                        onChange={(e) =>
                          setCoverage({ ...coverage, partlyCovered: Number(e.target.value) || 0 })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-rose-700">{t.notCovered}</label>
                      <input
                        type="number"
                        min={0}
                        disabled={isReadOnly}
                        value={coverage.notCovered}
                        onChange={(e) =>
                          setCoverage({ ...coverage, notCovered: Number(e.target.value) || 0 })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-[#0A2558]">
                    {isAr ? "القوائم المنسدلة (مفصولة بفاصلة)" : "Dropdown Lists (comma-separated)"}
                  </div>
                  <input
                    disabled={isReadOnly}
                    placeholder={isAr ? "مراحل التنفيذ (المرحلة 1، المرحلة 2...)" : "Implementation Phases (Phase 1, Phase 2...)"}
                    value={(lists.phases || []).join(", ")}
                    onChange={(e) =>
                      setLists({
                        ...lists,
                        phases: e.target.value
                          .split(",")
                          .map((x) => x.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    disabled={isReadOnly}
                    placeholder={isAr ? "الأدوار (KAM، القانوني، المالية، الشريك...)" : "Actors (KAM, Legal, Finance, Partner...)"}
                    value={(lists.actors || []).join(", ")}
                    onChange={(e) =>
                      setLists({
                        ...lists,
                        actors: e.target.value
                          .split(",")
                          .map((x) => x.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Preview Mode vs Builder Split */}
      {previewMode ? (
        <div className="bg-white rounded-2xl border-2 border-indigo-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase text-indigo-600">
                {isAr ? "معاينة أجندة المشاركين" : "PARTICIPANT AGENDA PREVIEW"}
              </span>
              <h3 className="text-lg font-bold text-[#0A2558]">
                {isAr ? titleAr : titleEn}
              </h3>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5 text-[#1B6CD6]" />
              <span>
                {draftItems.length} {t.topicsCount} · ~{totalEstimatedMins}{" "}
                {isAr ? "دقيقة" : "min"}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {draftItems.map((item, idx) => {
              const tp = item.topicId ? topicMap.get(item.topicId) : undefined;
              const title =
                item.itemType === "custom"
                  ? pickText(item.customTitle, lang)
                  : tp
                  ? pickText(tp.title, lang)
                  : item.topicId;
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#0A2558] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">{title}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.itemType === "custom"
                          ? isAr
                            ? "بند مخصص"
                            : "Custom Agenda Item"
                          : `${item.selectedRequirementIds.length} ${t.requirementsCount}`}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 shrink-0">
                    {item.estimatedMinutes || 15} {isAr ? "د" : "min"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left: Master Library Picker */}
          <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0A2558]">
                {isAr ? "1. اختر من المكتبة المركزية" : "1. Select from Master Library"}
              </h3>
              <span className="text-[11px] text-slate-500">
                {modules.length} {isAr ? "وحدات" : "Modules"} · {topics.length}{" "}
                {isAr ? "محاور" : "Topics"}
              </span>
            </div>

            <div className="space-y-3 max-h-[520px] overflow-y-auto pe-1">
              {modules.map((mod) => {
                const modTopics = topics.filter((tp) => tp.moduleId === mod.id);
                if (modTopics.length === 0) return null;
                return (
                  <div key={mod.id} className="rounded-xl border border-slate-200 overflow-hidden">
                    <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0A2558]">
                        {mod.code} · {pickText(mod.title, lang)}
                      </span>
                      <span className="text-[10px] text-slate-500">{modTopics.length}</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {modTopics.map((tp) => {
                        const included = includedTopicIds.has(tp.id);
                        const reqCount = (reqByTopic.get(tp.id) || []).length;
                        return (
                          <button
                            key={tp.id}
                            type="button"
                            disabled={isReadOnly}
                            onClick={() => toggleTopicInAgenda(tp)}
                            className={`w-full text-start px-3 py-2.5 flex items-center justify-between gap-2 transition ${
                              included ? "bg-blue-50/70" : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-800 truncate">
                                {pickText(tp.title, lang)}
                              </div>
                              <div className="text-[10px] text-slate-500">
                                {reqCount} {t.requirementsCount}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                included
                                  ? "bg-[#0A2558] text-white"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {included
                                ? isAr
                                  ? "مضاف ✓"
                                  : "Included ✓"
                                : isAr
                                ? "+ إضافة"
                                : "+ Add"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Custom Item */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#0A2558]">
                <Sparkles className="w-3.5 h-3.5 text-[#E5B94B]" />
                <span>{isAr ? "إضافة بند أجندة مخصص" : "Add Custom Agenda Item"}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customTitleEn}
                  onChange={(e) => setCustomTitleEn(e.target.value)}
                  disabled={isReadOnly}
                  placeholder={isAr ? "عنوان البند المخصص (EN)" : "Custom item title (EN)"}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={customTitleAr}
                  onChange={(e) => setCustomTitleAr(e.target.value)}
                  disabled={isReadOnly}
                  placeholder="عنوان البند (AR)"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <Clock className="w-3.5 h-3.5" />
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Number(e.target.value) || 15)}
                    disabled={isReadOnly}
                    className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs"
                  />
                  <span>{isAr ? "دقيقة" : "min"}</span>
                </div>
                <button
                  type="button"
                  disabled={isReadOnly || (!customTitleEn.trim() && !customTitleAr.trim())}
                  onClick={addCustomItem}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B6CD6] text-white text-xs font-semibold disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.add}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Active Meeting Agenda (Drag & Drop + Specific Requirement Selection) */}
          <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0A2558]">
                {isAr
                  ? "2. أجندة هذا الاجتماع (اسحب لإعادة الترتيب)"
                  : "2. Active Meeting Agenda (Drag to Reorder & Pick Requirements)"}
              </h3>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                {draftItems.length} {t.topicsCount} · ~{totalEstimatedMins}{" "}
                {isAr ? "دقيقة" : "min"}
              </span>
            </div>

            {draftItems.length === 0 ? (
              <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                {isAr
                  ? "الأجندة فارغة حالياً. اختر محاور من المكتبة المركزية أو أضف بنداً مخصصاً."
                  : "Agenda is currently empty. Select topics from the Master Library on the left or add a custom item."}
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pe-1">
                {draftItems.map((item, idx) => {
                  const tp = item.topicId ? topicMap.get(item.topicId) : undefined;
                  const topicReqs = item.topicId ? reqByTopic.get(item.topicId) || [] : [];
                  const title =
                    item.itemType === "custom"
                      ? pickText(item.customTitle, lang)
                      : tp
                      ? pickText(tp.title, lang)
                      : item.topicId || "Topic";

                  return (
                    <div
                      key={item.id}
                      draggable={!isReadOnly}
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDrop(idx)}
                      className={`rounded-xl border p-3.5 transition ${
                        dragIndex === idx
                          ? "border-[#1B6CD6] bg-blue-50/40"
                          : "border-slate-200 bg-slate-50/50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                          <span className="w-6 h-6 rounded-md bg-[#0A2558] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {title}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <div className="inline-flex items-center gap-1 text-[11px] text-slate-600 bg-white border border-slate-200 rounded-lg px-2 py-0.5">
                            <Clock className="w-3 h-3" />
                            <input
                              type="number"
                              min={5}
                              max={240}
                              disabled={isReadOnly}
                              value={item.estimatedMinutes || 15}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 15;
                                setDraftItems((prev) =>
                                  prev.map((x) =>
                                    x.id === item.id ? { ...x, estimatedMinutes: val } : x
                                  )
                                );
                              }}
                              className="w-10 text-center bg-transparent focus:outline-none"
                            />
                            <span>m</span>
                          </div>
                          <button
                            type="button"
                            disabled={isReadOnly || idx === 0}
                            onClick={() => moveItem(idx, -1)}
                            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                            title={t.moveUp}
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isReadOnly || idx === draftItems.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                            title={t.moveDown}
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isReadOnly}
                            onClick={() =>
                              setDraftItems((prev) => prev.filter((x) => x.id !== item.id))
                            }
                            className="p-1 rounded hover:bg-rose-100 text-rose-600 disabled:opacity-30"
                            title={isAr ? "إزالة" : "Remove"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Custom Item Inline Edit Fields */}
                      {item.itemType === "custom" && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            disabled={isReadOnly}
                            placeholder={isAr ? "العنوان المخصص (EN)" : "Custom Title (EN)"}
                            value={item.customTitle?.en || ""}
                            onChange={(e) => updateCustomContent(item.id, "customTitle", "en", e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                          />
                          <input
                            type="text"
                            dir="rtl"
                            disabled={isReadOnly}
                            placeholder="عنوان البند (AR)"
                            value={item.customTitle?.ar || ""}
                            onChange={(e) => updateCustomContent(item.id, "customTitle", "ar", e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                          />
                          <textarea
                            rows={2}
                            disabled={isReadOnly}
                            placeholder={isAr ? "محتوى العرض / الوصف (EN)" : "Presentation content / description (EN)"}
                            value={item.customDescription?.en || ""}
                            onChange={(e) => updateCustomContent(item.id, "customDescription", "en", e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs sm:col-span-1"
                          />
                          <textarea
                            rows={2}
                            dir="rtl"
                            disabled={isReadOnly}
                            placeholder="محتوى / وصف البند (AR)"
                            value={item.customDescription?.ar || ""}
                            onChange={(e) => updateCustomContent(item.id, "customDescription", "ar", e.target.value)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs sm:col-span-1"
                          />
                          <p className="text-[10px] text-slate-500 sm:col-span-2">
                            {isAr
                              ? "هذا بند عرض مستقل. استخدم المكتبة المركزية لإضافة Workflow أو User Story أو Persona أو Test Cases أو صور عند الحاجة."
                              : "This is a standalone presentation item. Use the Master Library when you need a workflow, user story, persona, test cases, or screens."}
                          </p>
                        </div>
                      )}

                      {/* Specific Requirement Checkboxes */}
                      {item.itemType === "library_topic" && topicReqs.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {topicReqs.map((r) => {
                            const checked = item.selectedRequirementIds.includes(r.id);
                            return (
                              <label
                                key={r.id}
                                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] cursor-pointer transition ${
                                  checked
                                    ? "bg-white border-blue-300 text-slate-900"
                                    : "bg-slate-100/60 border-transparent text-slate-500"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  disabled={isReadOnly}
                                  checked={checked}
                                  onChange={() => toggleRequirementInItem(item.id, r.id)}
                                  className="rounded text-[#0A2558]"
                                />
                                <span className="font-mono font-bold text-[#1B6CD6] shrink-0">
                                  {r.code}
                                </span>
                                <span className="truncate">{pickText(r.title, lang)}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* EPIC 02 TASK 02.03: Invitations & Participants */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0A2558] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1B6CD6]" />
              {t.inviteTitle}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAr
                ? "رابط الدعوة يمنح الوصول لهذا الاجتماع فقط دون كشف أي اجتماعات أخرى."
                : "This unique invitation link grants access strictly to this meeting and never exposes other meetings."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0A2558] text-xs font-semibold shrink-0"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5" />}
            {copiedLink ? t.copied : t.copyInviteLink}
          </button>
        </div>

        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 break-all">
          {inviteLink}
        </div>

        {/* Invite Existing User */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex gap-2">
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder={isAr ? "البريد الإلكتروني للمشارك..." : "Invite registered user by email..."}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="button"
              onClick={() => inviteEmail.trim() && handleInviteUser({ email: inviteEmail.trim() })}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A2558] text-white text-xs font-semibold"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {isAr ? "دعوة" : "Invite"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {allUsers
              .filter((u) => !participantUserIds.has(u.id))
              .slice(0, 4)
              .map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleInviteUser({ userId: u.id })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 border border-slate-200 text-[11px] font-medium text-slate-700"
                >
                  <Plus className="w-3 h-3 text-[#1B6CD6]" />
                  {u.fullName}
                </button>
              ))}
          </div>
        </div>

        {/* Participant Attendance Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-start">
                <th className="py-2 text-start font-semibold">{isAr ? "المشارك" : "Participant"}</th>
                <th className="py-2 text-start font-semibold">{isAr ? "الدور" : "Role"}</th>
                <th className="py-2 text-start font-semibold">{isAr ? "الحضور" : "Attendance"}</th>
                <th className="py-2 text-end font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {participants.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-7 h-7 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: p.user?.avatarColor || "#0A2558" }}
                      >
                        {p.user?.initials || "U"}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900">
                          {p.user?.fullName || p.userId}
                        </div>
                        <div className="text-[10px] text-slate-400">{p.user?.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 capitalize text-slate-600">{p.roleInMeeting}</td>
                  <td className="py-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.attendanceStatus === "online"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : p.attendanceStatus === "joined"
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          p.attendanceStatus === "online"
                            ? "bg-emerald-500"
                            : p.attendanceStatus === "joined"
                            ? "bg-blue-500"
                            : "bg-slate-400"
                        }`}
                      />
                      {p.attendanceStatus}
                    </span>
                  </td>
                  <td className="py-2.5 text-end">
                    {p.userId !== meeting.hostUserId && (
                      <button
                        type="button"
                        onClick={() => handleRemoveParticipant(p.userId)}
                        className="text-rose-600 hover:underline text-[11px]"
                      >
                        {isAr ? "إزالة" : "Remove"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create New Meeting Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          onClick={() => setShowNewModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-[#0A2558]">
              {isAr ? "إنشاء اجتماع جديد مستقل" : "Create Independent Meeting"}
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder={isAr ? "عنوان الاجتماع (EN)" : "Meeting Title (EN)"}
                value={newTitleEn}
                onChange={(e) => setNewTitleEn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <input
                type="text"
                dir="rtl"
                placeholder="عنوان الاجتماع (AR)"
                value={newTitleAr}
                onChange={(e) => setNewTitleAr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <input
                type="text"
                placeholder={isAr ? "هدف الاجتماع (EN)" : "Meeting Objective (EN)"}
                value={newObjEn}
                onChange={(e) => setNewObjEn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!newTitleEn.trim() && !newTitleAr.trim()) return;
                  await onCreateNewMeeting({
                    titleEn: newTitleEn.trim() || newTitleAr.trim(),
                    titleAr: newTitleAr.trim() || newTitleEn.trim(),
                    objectiveEn: newObjEn.trim(),
                    meetingDate: newDate,
                  });
                  setNewTitleEn("");
                  setNewTitleAr("");
                  setNewObjEn("");
                  setShowNewModal(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#0A2558] text-white text-xs font-semibold"
              >
                {isAr ? "إنشاء الاجتماع" : "Create Meeting"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
