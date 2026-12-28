"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Eye,
  FileCheck2,
  GitBranch,
  Globe,
  LayoutDashboard,
  ListChecks,
  Loader2,
  Lock,
  LogOut,
  Maximize2,
  Menu,
  MessageSquareText,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Presentation,
  Radio,
  SlidersHorizontal,
  Users,
  Wand2,
  Wifi,
  WifiOff,
  Workflow,
  X,
} from "lucide-react";
import type {
  ContextualNote,
  DecisionStatus,
  DiscussionStatus,
  Lang,
  MasterRequirement,
  MasterTopic,
  MeetingRecord,
  MeetingStatus,
  MeetingWorkspacePayload,
  NextAction,
  NoteCategory,
  NoteTargetType,
  NoteVisibility,
  PublicUser,
  ResolvedAgendaTopic,
  ResolvedRequirement,
  StorageHealth,
  WorkspaceSection,
} from "@/types/meeting";
import {
  MEETING_STATUS_META,
  pickText,
  ROLE_META,
  UI_TEXT,
} from "@/lib/i18n";
import { TatweerLogo } from "@/components/TatweerLogo";
import AuthGate from "@/components/AuthGate";
import OverviewSection from "@/components/OverviewSection";
import AgendaSection from "@/components/AgendaSection";
import TopicWorkspace from "@/components/TopicWorkspace";
import ProcessLabSection from "@/components/ProcessLabSection";
import PortalFlowsSection from "@/components/PortalFlowsSection";
import NotesHubSection from "@/components/NotesHubSection";
import DecisionsBoard from "@/components/DecisionsBoard";
import MeetingSummarySection from "@/components/MeetingSummarySection";
import AgendaBuilderSection from "@/components/AgendaBuilderSection";
import MasterLibrarySection from "@/components/MasterLibrarySection";
import NotesDrawer from "@/components/NotesDrawer";
import QuickTripleClickComposer from "@/components/QuickTripleClickComposer";
import InlineNoteCallout from "@/components/InlineNoteCallout";
import { RequirementEditorModal } from "@/components/RequirementEditorModal";
import SmartMeetingGeneratorModal from "@/components/SmartMeetingGeneratorModal";
import type { NoteTargetContext } from "@/components/NoteTrigger";
import { useMeetingSync } from "@/hooks/useMeetingSync";

function targetTypeToStep(type: NoteTargetType, targetElementId?: string): number {
  if (targetElementId?.startsWith("screen-")) return 0;
  switch (type) {
    case "current_state":
      return 0;
    case "requested_change":
      return 1;
    case "proposed_implementation":
    case "workflow_step":
    case "before_after":
    case "diagram":
      return 2;
    case "impact_analysis":
      return 3;
    case "decision":
    case "decision_question":
      return 4;
    default:
      return 0;
  }
}

export default function FazaaWorkspacePage() {
  const [lang, setLang] = useState<Lang>("en");
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [health, setHealth] = useState<StorageHealth | null>(null);

  // Meetings & Active Workspace
  const [meetings, setMeetings] = useState<MeetingRecord[]>([]);
  const [activeMeetingId, setActiveMeetingId] = useState<string>("");
  const activeMeetingIdRef = useRef<string>("");
  const workspaceRequestRef = useRef(0);
  const activeTopicIdRef = useRef<string>("");
  const [workspace, setWorkspace] = useState<MeetingWorkspacePayload | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [connectionOk, setConnectionOk] = useState(true);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Navigation & Presentation State
  const [section, setSection] = useState<WorkspaceSection>("overview");
  const [activeTopicId, setActiveTopicId] = useState<string>("");
  const [activeReqId, setActiveReqId] = useState<string>("");
  const [activeStep, setActiveStep] = useState<number>(0);
  const [expandAll, setExpandAll] = useState<boolean>(false);
  const [activeWorkflowStep, setActiveWorkflowStep] = useState<number>(0);
  const [presentationMode, setPresentationMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mainScrollRef = useRef<HTMLElement | null>(null);

  // Follow Presenter vs Independent View (EPIC 05 TASK 05.03)
  const [followPresenter, setFollowPresenter] = useState(true);
  const [presenterMovedWhileDrafting, setPresenterMovedWhileDrafting] = useState(false);
  const noteDraftDirtyRef = useRef(false);
  const lastAppliedPresTimestampRef = useRef<string>("");

  // Contextual Notes Drawer, Triple-Click Quick Composer & Anchored Inline Callout
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTarget, setDrawerTarget] = useState<NoteTargetContext | null>(null);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickTarget, setQuickTarget] = useState<NoteTargetContext | null>(null);
  const [quickAnchor, setQuickAnchor] = useState<{ x: number; y: number } | null>(null);
  const [pinnedNoteId, setPinnedNoteId] = useState<string | null>(null);
  const [notesHubKey, setNotesHubKey] = useState(0);
  const [notesHubInitialTab, setNotesHubInitialTab] = useState<"my_notes" | "all_notes" | undefined>(
    undefined
  );
  const [highlightedElementId, setHighlightedElementId] = useState<string | null>(null);
  const [highlightedNoteId, setHighlightedNoteId] = useState<string | null>(null);
  const [editingLiveReq, setEditingLiveReq] = useState<MasterRequirement | null>(null);
  const [masterTopicsCache, setMasterTopicsCache] = useState<MasterTopic[]>([]);
  const [showSmartGenerator, setShowSmartGenerator] = useState(false);
  const [generatingFuAudit, setGeneratingFuAudit] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  }, []);

  // Sync HTML dir/lang
  useEffect(() => {
    document.documentElement.dir = isAr ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang, isAr]);

  // Reset independent workspace scroll cleanly when changing top-level section
  useEffect(() => {
    if (highlightedElementId) return;
    mainScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [section, highlightedElementId]);

  // Initial auth & health check
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [meRes, healthRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/health"),
        ]);
        if (!mounted) return;
        if (meRes.ok) {
          const data = await meRes.json();
          setUser(data.user || null);
        }
        if (healthRes.ok) {
          setHealth(await healthRes.json());
        }
      } catch {
        // ignore
      } finally {
        if (mounted) setAuthChecked(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    activeMeetingIdRef.current = activeMeetingId;
  }, [activeMeetingId]);

  useEffect(() => {
    activeTopicIdRef.current = activeTopicId;
  }, [activeTopicId]);

  // Load authorized meetings list once authenticated
  const loadMeetings = useCallback(async (preferredMeetingId?: string) => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch("/api/meetings", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!res.ok) {
        setConnectionOk(false);
        return;
      }
      const data = await res.json();
      const list: MeetingRecord[] = Array.isArray(data.meetings) ? data.meetings : [];
      setMeetings(list);
      setConnectionOk(true);

      const urlMeeting =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("meeting") || undefined
          : undefined;
      const currentId = activeMeetingIdRef.current;
      const targetId =
        preferredMeetingId ||
        (currentId && list.some((m) => m.id === currentId) ? currentId : undefined) ||
        (urlMeeting && list.some((m) => m.id === urlMeeting) ? urlMeeting : undefined) ||
        list[0]?.id ||
        "";
      setActiveMeetingId(targetId);
      if (!targetId) {
        setWorkspace(null);
        setSection("overview");
      }
    } catch (error) {
      // Network failures are expected when the local Next.js process is
      // stopped/restarted. Keep the last workspace visible and avoid an
      // unhandled browser TypeError from the polling loop.
      if ((error as { name?: string })?.name !== "AbortError") {
        console.warn("Unable to load authorized meetings", error);
      }
      setConnectionOk(false);
    } finally {
      window.clearTimeout(timeoutId);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadMeetings();
    }
  }, [user, loadMeetings]);

  // Participants stay on an empty lobby until the admin opens the exclusive audit room,
  // then automatically leave it when the admin ends the meeting.
  useEffect(() => {
    if (!user || user.role !== "participant") return;
    const timer = setInterval(() => {
      void loadMeetings();
    }, 2500);
    return () => clearInterval(timer);
  }, [user, loadMeetings]);

  // Load full scoped workspace for activeMeetingId
  const loadWorkspace = useCallback(
    async (meetingId: string, silent = false) => {
      if (!meetingId) return;
      const requestId = ++workspaceRequestRef.current;
      if (!silent) setLoadingWorkspace(true);
      try {
        const res = await fetch(`/api/meetings/${encodeURIComponent(meetingId)}`);
        if (requestId !== workspaceRequestRef.current || activeMeetingIdRef.current !== meetingId) return;
        if (!res.ok) {
          setConnectionOk(false);
          return;
        }
        const data: MeetingWorkspacePayload = await res.json();
        if (requestId !== workspaceRequestRef.current || activeMeetingIdRef.current !== meetingId) return;
        setWorkspace(data);
        setConnectionOk(true);

        // Initialize topic & requirement from presentation session or URL deep link
        const params =
          typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
        const urlTopic = params?.get("topic");
        const urlReq = params?.get("req");
        const urlStep = params?.get("step");
        const urlEl = params?.get("el");
        const urlNote = params?.get("note");

        const firstTopic = data.agenda[0];
        const initTopicId =
          (urlTopic && data.agenda.some((a) => a.topicId === urlTopic) ? urlTopic : "") ||
          (data.presentation.activeTopicId &&
          data.agenda.some((a) => a.topicId === data.presentation.activeTopicId)
            ? data.presentation.activeTopicId
            : "") ||
          firstTopic?.topicId ||
          "";

        const initTopic = data.agenda.find((a) => a.topicId === initTopicId) || firstTopic;
        const initReqId =
          (urlReq && initTopic?.requirements.some((r) => r.id === urlReq) ? urlReq : "") ||
          (data.presentation.activeRequirementId &&
          initTopic?.requirements.some((r) => r.id === data.presentation.activeRequirementId)
            ? data.presentation.activeRequirementId
            : "") ||
          initTopic?.requirements[0]?.id ||
          "";

        if (!silent) {
          setActiveTopicId(initTopicId);
          setActiveReqId(initReqId);
          setActiveStep(urlStep ? Number(urlStep) || 0 : data.presentation.activeStep || 0);
          setExpandAll(Boolean(data.presentation.expandAll));
          setActiveWorkflowStep(data.presentation.activeWorkflowStep || 0);
          lastAppliedPresTimestampRef.current = data.presentation.updatedAt;
        } else if (
          (!activeTopicIdRef.current ||
            !data.agenda.some((a) => a.topicId === activeTopicIdRef.current)) &&
          initTopicId
        ) {
          setActiveTopicId(initTopicId);
          setActiveReqId(initReqId);
        }

        if (!silent) {

          // If deep-link URL params are present, jump straight to target section & show note beside element!
          if (urlTopic || urlReq || urlEl || urlNote) {
            const found = urlNote ? data.notes.find((n) => n.id === urlNote) : undefined;
            setSection(found?.targetSection || "requirements");
            if (urlEl) {
              setHighlightedElementId(urlEl);
              setTimeout(() => {
                document
                  .getElementById(`el-${urlEl}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "center" });
              }, 350);
              setTimeout(() => setHighlightedElementId(null), 5500);
            }
            if (found) {
              setHighlightedNoteId(found.id);
              setPinnedNoteId(found.id);
            }
          }
        }
      } catch {
        if (requestId === workspaceRequestRef.current && activeMeetingIdRef.current === meetingId) {
          setConnectionOk(false);
        }
      } finally {
        if (!silent && requestId === workspaceRequestRef.current) setLoadingWorkspace(false);
      }
    },
    []
  );

  useEffect(() => {
    if (user && activeMeetingId) {
      loadWorkspace(activeMeetingId, false);
    }
  }, [user, activeMeetingId, loadWorkspace]);

  useMeetingSync({
    user,
    activeMeetingId,
    followPresenter,
    activeMeetingIdRef,
    noteDraftDirtyRef,
    lastAppliedPresentationTimestampRef: lastAppliedPresTimestampRef,
    setConnectionOk,
    setWorkspace,
    setActiveMeetingId,
    setActiveTopicId,
    setActiveRequirementId: setActiveReqId,
    setActiveStep,
    setExpandAll,
    setActiveWorkflowStep,
    setPresenterMovedWhileDrafting,
  });

  // Scoped Presenter Sync Push (only host/admin pushes live presentation state)
  const pushPresentationState = useCallback(
    async (patch: {
      activeTopicId?: string;
      activeRequirementId?: string;
      activeStep?: number;
      expandAll?: boolean;
      activeWorkflowStep?: number;
    }) => {
      if (!workspace?.canControlPresentation || !activeMeetingId) return;
      try {
        const res = await fetch(
          `/api/meetings/${encodeURIComponent(activeMeetingId)}/presentation`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patch),
          }
        );
        if (res.ok) {
          const data = await res.json();
          lastAppliedPresTimestampRef.current = data.presentation.updatedAt;
        }
      } catch {
        // silent retry on next action
      }
    },
    [workspace?.canControlPresentation, activeMeetingId]
  );

  // Navigation wrappers respecting Host Broadcast vs Participant Independent View
  const navigateToTopic = useCallback(
    (topicId: string, reqId?: string, step = 0, userInitiated = true) => {
      const tp = workspace?.agenda.find((a) => a.topicId === topicId);
      const nextReq = reqId || tp?.requirements[0]?.id || "";
      setActiveTopicId(topicId);
      setActiveReqId(nextReq);
      setActiveStep(step);
      setSection("requirements");
      setMobileMenuOpen(false);

      if (workspace?.canControlPresentation) {
        pushPresentationState({
          activeTopicId: topicId,
          activeRequirementId: nextReq,
          activeStep: step,
        });
      } else if (userInitiated) {
        setFollowPresenter(false);
      }
    },
    [workspace, pushPresentationState]
  );

  const handleSelectReq = useCallback(
    (reqId: string) => {
      setActiveReqId(reqId);
      setActiveStep(0);
      if (workspace?.canControlPresentation) {
        pushPresentationState({
          activeTopicId,
          activeRequirementId: reqId,
          activeStep: 0,
        });
      } else {
        setFollowPresenter(false);
      }
    },
    [workspace?.canControlPresentation, activeTopicId, pushPresentationState]
  );

  const handleActiveStepChange = useCallback(
    (step: number) => {
      setActiveStep(step);
      if (workspace?.canControlPresentation) {
        pushPresentationState({ activeStep: step });
      } else {
        setFollowPresenter(false);
      }
    },
    [workspace?.canControlPresentation, pushPresentationState]
  );

  const handleReturnToLive = () => {
    if (!workspace) return;
    const pres = workspace.presentation;
    setFollowPresenter(true);
    setPresenterMovedWhileDrafting(false);
    if (pres.activeTopicId) setActiveTopicId(pres.activeTopicId);
    if (pres.activeRequirementId) setActiveReqId(pres.activeRequirementId);
    setActiveStep(pres.activeStep || 0);
    setExpandAll(Boolean(pres.expandAll));
    setActiveWorkflowStep(pres.activeWorkflowStep || 0);
    setSection("requirements");
    showToast(t.presenterSyncedToast);
  };

  // Keyboard shortcuts for Presenter Mode (EPIC 05 TASK 05.01)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Escape" && presentationMode) {
        setPresentationMode(false);
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      } else if (e.key.toLowerCase() === "f" && presentationMode) {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      } else if (section === "requirements" && workspace) {
        if (e.key === " " && !expandAll) {
          e.preventDefault();
          handleActiveStepChange(Math.min(4, activeStep + 1));
        } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const forward = isAr ? e.key === "ArrowLeft" : e.key === "ArrowRight";
          const tpIdx = workspace.agenda.findIndex((a) => a.topicId === activeTopicId);
          const tp = workspace.agenda[tpIdx];
          if (!tp) return;
          const rIdx = tp.requirements.findIndex((r) => r.id === activeReqId);
          if (forward) {
            if (rIdx < tp.requirements.length - 1) handleSelectReq(tp.requirements[rIdx + 1].id);
            else if (tpIdx < workspace.agenda.length - 1)
              navigateToTopic(workspace.agenda[tpIdx + 1].topicId);
          } else {
            if (rIdx > 0) handleSelectReq(tp.requirements[rIdx - 1].id);
            else if (tpIdx > 0) navigateToTopic(workspace.agenda[tpIdx - 1].topicId);
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    presentationMode,
    section,
    workspace,
    expandAll,
    activeStep,
    activeTopicId,
    activeReqId,
    isAr,
    handleActiveStepChange,
    handleSelectReq,
    navigateToTopic,
  ]);

  // Precompute note counts per targetElementId
  const noteCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    (workspace?.notes || []).forEach((n) => {
      counts[n.targetElementId] = (counts[n.targetElementId] || 0) + 1;
    });
    return counts;
  }, [workspace?.notes]);

  // Scoped API Mutations (never saves entire meeting blob!)
  const handleCreateNote = async (payload: {
    target: NoteTargetContext;
    content: string;
    category: NoteCategory;
    visibility: NoteVisibility;
  }): Promise<ContextualNote | null> => {
    if (!activeMeetingId) return null;
    setSaveState("saving");
    try {
      const res = await fetch(`/api/meetings/${encodeURIComponent(activeMeetingId)}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload.target,
          targetSection: payload.target.targetSection || section,
          content: payload.content,
          category: payload.category,
          visibility: payload.visibility,
        }),
      });
      if (!res.ok) {
        setSaveState("error");
        return null;
      }
      const data = await res.json();
      setWorkspace((prev) =>
        prev ? { ...prev, notes: [data.note, ...prev.notes] } : prev
      );
      setSaveState("saved");
      return data.note as ContextualNote;
    } catch {
      setSaveState("error");
      return null;
    }
  };

  const handleUpdateNote = async (
    noteId: string,
    patch: Partial<Pick<ContextualNote, "content" | "category" | "visibility" | "resolved">>
  ): Promise<boolean> => {
    if (!activeMeetingId) return false;
    setSaveState("saving");
    try {
      const res = await fetch(
        `/api/meetings/${encodeURIComponent(activeMeetingId)}/notes/${encodeURIComponent(noteId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }
      );
      if (!res.ok) {
        setSaveState("error");
        return false;
      }
      const data = await res.json();
      setWorkspace((prev) =>
        prev
          ? { ...prev, notes: prev.notes.map((n) => (n.id === noteId ? data.note : n)) }
          : prev
      );
      setSaveState("saved");
      return true;
    } catch {
      setSaveState("error");
      return false;
    }
  };

  const handleDeleteNote = async (noteId: string): Promise<boolean> => {
    if (!activeMeetingId) return false;
    setSaveState("saving");
    try {
      const res = await fetch(
        `/api/meetings/${encodeURIComponent(activeMeetingId)}/notes/${encodeURIComponent(noteId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) {
        setSaveState("error");
        return false;
      }
      setWorkspace((prev) =>
        prev ? { ...prev, notes: prev.notes.filter((n) => n.id !== noteId) } : prev
      );
      setSaveState("saved");
      return true;
    } catch {
      setSaveState("error");
      return false;
    }
  };

  const handleUpdateDecision = async (
    req: ResolvedRequirement,
    patch: {
      discussionStatus?: DiscussionStatus;
      decision?: DecisionStatus;
      targetPhase?: string;
      decisionOwner?: string;
      supportingNotes?: string;
    }
  ) => {
    if (!activeMeetingId) return;
    setSaveState("saving");
    try {
      const res = await fetch(`/api/meetings/${encodeURIComponent(activeMeetingId)}/decisions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirementId: req.id,
          requirementCode: req.code,
          requirementTitle: req.title,
          topicId: req.topicId,
          ...patch,
        }),
      });
      if (!res.ok) {
        setSaveState("error");
        return;
      }
      await loadWorkspace(activeMeetingId, true);
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  };

  const handleToggleTopicComplete = async (topic: ResolvedAgendaTopic) => {
    if (!activeMeetingId) return;
    setSaveState("saving");
    const nextCompleted = !topic.completed;
    const res = await fetch(`/api/meetings/${encodeURIComponent(activeMeetingId)}/agenda`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        agendaItemId: topic.agendaItemId,
        completed: nextCompleted,
        discussionStatus: nextCompleted ? "discussed" : "in_progress",
      }),
    });
    if (res.ok) {
      await loadWorkspace(activeMeetingId, true);
      setSaveState("saved");
    } else {
      setSaveState("error");
    }
  };

  const handleSaveAction = async (action: Partial<NextAction>) => {
    if (!activeMeetingId) return;
    setSaveState("saving");
    const res = await fetch(`/api/meetings/${encodeURIComponent(activeMeetingId)}/actions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(action),
    });
    if (res.ok) {
      await loadWorkspace(activeMeetingId, true);
      setSaveState("saved");
      showToast(isAr ? "تم حفظ مهمة المتابعة" : "Action item saved");
    } else {
      setSaveState("error");
    }
  };

  const handleDeleteAction = async (actionId: string) => {
    if (!activeMeetingId) return;
    await fetch(
      `/api/meetings/${encodeURIComponent(activeMeetingId)}/actions?actionId=${encodeURIComponent(actionId)}`,
      { method: "DELETE" }
    );
    await loadWorkspace(activeMeetingId, true);
  };

  const handleConvertNoteToAction = async (note: ContextualNote) => {
    await handleSaveAction({
      title: { en: note.content.slice(0, 120), ar: note.content.slice(0, 120) },
      description: {
        en: `From ${note.authorName}'s note (${note.contextTrail.en})`,
        ar: `من ملاحظة ${note.authorName} (${note.contextTrail.ar})`,
      },
      owner: note.authorName,
      priority: note.category === "concern" ? "high" : "medium",
      status: "open",
      relatedReqId: note.requirementId,
      relatedNoteId: note.id,
    });
  };

  const handleConvertDecisionToAction = async (req: ResolvedRequirement) => {
    await handleSaveAction({
      title: {
        en: `Follow up ${req.code}: ${req.title.en}`,
        ar: `متابعة ${req.code}: ${req.title.ar}`,
      },
      description: {
        en: req.supportingNotes || `Official decision: ${req.decision}`,
        ar: req.supportingNotes || `القرار الرسمي: ${req.decision}`,
      },
      owner: req.decisionOwner || user?.fullName || "Joint",
      priority: "high",
      status: "open",
      relatedReqId: req.id,
      relatedReqCode: req.code,
    });
  };

  // Triple-Click Anywhere in Workspace Content -> Open Quick Note Composer at Exact Location!
  const handleWorkspaceTripleClick = (e: React.MouseEvent<HTMLElement>) => {
    if (e.detail !== 3 || !workspace) return;
    if (section === "notes" || section === "builder" || section === "library") return;

    const rawTarget = e.target as HTMLElement | null;
    if (!rawTarget) return;
    if (
      rawTarget.closest(
        "input, textarea, select, button, a, [contenteditable='true'], [data-ignore-triple-click='true']"
      )
    ) {
      return;
    }

    // Clear accidental browser triple-click selection highlight
    window.getSelection()?.removeAllRanges();

    const annotatedEl = rawTarget.closest("[id^='el-']") as HTMLElement | null;
    const rawSnippet = (rawTarget.innerText || rawTarget.textContent || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);

    const currTopic = workspace.agenda.find((a) => a.topicId === activeTopicId);
    const currReq = currTopic?.requirements.find((r) => r.id === activeReqId);

    let targetElementId = annotatedEl ? annotatedEl.id.replace(/^el-/, "") : "";
    let targetElementType: NoteTargetType =
      (annotatedEl?.dataset.noteType as NoteTargetType) || "requirement";
    let titleEn = annotatedEl?.dataset.noteTitleEn || "";
    let titleAr = annotatedEl?.dataset.noteTitleAr || "";

    if (!targetElementId) {
      if (section === "requirements" && currReq) {
        targetElementId = `req-${currReq.id}`;
        targetElementType = "requirement";
        titleEn = `${currReq.code}: ${currReq.title.en}`;
        titleAr = `${currReq.code}: ${currReq.title.ar}`;
      } else {
        targetElementId = `overview-hero`;
        targetElementType = "module";
        titleEn = `Section: ${section}`;
        titleAr = `القسم: ${section}`;
      }
    }

    // Derive human-friendly title if element is one of the known step/req/workflow IDs
    if (!titleEn) {
      if (targetElementId.endsWith("-current-state")) {
        targetElementType = "current_state";
        titleEn = "Current State";
        titleAr = "الوضع الحالي";
      } else if (targetElementId.endsWith("-requested-change")) {
        targetElementType = "requested_change";
        titleEn = "Requested Change";
        titleAr = "التعديل المطلوب";
      } else if (targetElementId.endsWith("-proposed-implementation")) {
        targetElementType = "proposed_implementation";
        titleEn = "Proposed Implementation";
        titleAr = "التصور المقترح";
      } else if (targetElementId.endsWith("-impact-analysis")) {
        targetElementType = "impact_analysis";
        titleEn = "Impact Analysis";
        titleAr = "تحليل الأثر";
      } else if (targetElementId.endsWith("-decision")) {
        targetElementType = "decision";
        titleEn = "Business Decision";
        titleAr = "القرار المطلوب";
      } else if (targetElementId.includes("-wf-")) {
        targetElementType = "workflow_step";
        titleEn = rawSnippet.slice(0, 60) || "Workflow Step";
        titleAr = rawSnippet.slice(0, 60) || "خطوة مسار عمل";
      } else if (targetElementId.includes("-q-")) {
        targetElementType = "decision_question";
        titleEn = "Decision Question";
        titleAr = "سؤال قرار";
      } else if (targetElementId.includes("-ba-")) {
        targetElementType = "before_after";
        titleEn = "Before vs. After";
        titleAr = "مقارنة قبل وبعد";
      } else if (targetElementId.startsWith("agenda-")) {
        targetElementType = "agenda_item";
        const ag = workspace.agenda.find((a) => `agenda-${a.agendaItemId}` === targetElementId);
        titleEn = ag?.title.en || "Agenda Item";
        titleAr = ag?.title.ar || "بند أجندة";
      } else if (targetElementId.startsWith("topic-")) {
        targetElementType = "topic";
        titleEn = currTopic?.title.en || "Topic";
        titleAr = currTopic?.title.ar || "المحور";
      } else if (currReq) {
        targetElementType = "requirement";
        titleEn = `${currReq.code}: ${currReq.title.en}`;
        titleAr = `${currReq.code}: ${currReq.title.ar}`;
      } else {
        titleEn = rawSnippet.slice(0, 60) || "Meeting Content";
        titleAr = rawSnippet.slice(0, 60) || "محتوى الاجتماع";
      }
    }

    const trailEn =
      section === "requirements" && currTopic && currReq
        ? `${currTopic.moduleTag} → ${currTopic.title.en} → ${currReq.code}: ${currReq.title.en} → ${titleEn}`
        : `${UI_TEXT.en.nav[section]} → ${titleEn}`;
    const trailAr =
      section === "requirements" && currTopic && currReq
        ? `${currTopic.moduleTag} ← ${currTopic.title.ar} ← ${currReq.code}: ${currReq.title.ar} ← ${titleAr}`
        : `${UI_TEXT.ar.nav[section]} ← ${titleAr}`;

    setPinnedNoteId(null);
    setQuickTarget({
      moduleId: currReq?.moduleId || currTopic?.moduleId,
      topicId: section === "requirements" || section === "workflows" ? currTopic?.topicId : undefined,
      requirementId: section === "requirements" || section === "workflows" ? currReq?.id : undefined,
      targetSection: section,
      selectedSnippet: rawSnippet || undefined,
      targetElementType,
      targetElementId,
      targetElementTitle: { en: titleEn, ar: titleAr },
      contextTrail: { en: trailEn, ar: trailAr },
      contentVersion: currReq?.version || 1,
    });
    setQuickAnchor({ x: e.clientX, y: e.clientY });
    setQuickOpen(true);
  };

  // EPIC 04 TASK 04.03: Clickable Deep Linking -> Jumps straight to element & displays Note RIGHT BESIDE IT!
  const handleDeepLinkNote = (note: ContextualNote) => {
    if (!workspace) return;
    if (!workspace.canControlPresentation) setFollowPresenter(false);

    const step = targetTypeToStep(note.targetElementType, note.targetElementId);
    const resolvedSection: WorkspaceSection =
      note.targetSection ||
      (note.targetElementType === "agenda_item"
        ? "agenda"
        : note.targetElementId.startsWith("overview-")
        ? "overview"
        : note.targetElementId.startsWith("dec-")
        ? "decisions"
        : note.topicId && workspace.agenda.some((a) => a.topicId === note.topicId)
        ? "requirements"
        : "agenda");

    if (note.topicId && workspace.agenda.some((a) => a.topicId === note.topicId)) {
      setActiveTopicId(note.topicId);
      if (note.requirementId) setActiveReqId(note.requirementId);
      setActiveStep(step);
    }
    setSection(resolvedSection);

    // Update shareable URL deep link cleanly
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("meeting", activeMeetingId);
      if (note.topicId) url.searchParams.set("topic", note.topicId);
      if (note.requirementId) url.searchParams.set("req", note.requirementId);
      url.searchParams.set("step", String(step));
      url.searchParams.set("el", note.targetElementId);
      url.searchParams.set("note", note.id);
      window.history.replaceState({}, "", url.toString());
    }

    setDrawerOpen(false);
    setHighlightedElementId(note.targetElementId);
    setHighlightedNoteId(note.id);
    setPinnedNoteId(note.id);

    setTimeout(() => {
      document
        .getElementById(`el-${note.targetElementId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 240);
    setTimeout(() => setHighlightedElementId(null), 5500);
  };

  const handleDuplicateMeeting = async () => {
    if (!activeMeetingId) return;
    const res = await fetch(
      `/api/meetings/${encodeURIComponent(activeMeetingId)}/duplicate`,
      { method: "POST" }
    );
    if (res.ok) {
      const data = await res.json();
      await loadMeetings(data.meeting.id);
      showToast(isAr ? "تم إنشاء نسخة جديدة من الاجتماع" : "Meeting duplicated as new Draft!");
    }
  };

  const handleCreateNewMeeting = async (payload: {
    titleEn: string;
    titleAr: string;
    objectiveEn: string;
    meetingDate: string;
  }) => {
    const res = await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        meeting: {
          title: { en: payload.titleEn, ar: payload.titleAr },
          objective: { en: payload.objectiveEn, ar: payload.objectiveEn },
          meetingDate: payload.meetingDate,
          status: "draft",
        },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      await loadMeetings(data.meeting.id);
      setSection("builder");
      showToast(isAr ? "تم إنشاء الاجتماع الجديد" : "New meeting created!");
    }
  };

  const handleGenerateFuAudit = async () => {
    if (generatingFuAudit) return;
    setGeneratingFuAudit(true);
    try {
      const res = await fetch("/api/meetings/generate-fu-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publishToday: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || (isAr ? "تعذر تجهيز عرض التدقيق" : "Failed to prepare the audit presentation"));
        return;
      }
      await loadMeetings(data.meeting.id);
      setSection("agenda");
      showToast(
        isAr
          ? `تم تجهيز ونشر عرض التدقيق اليومي: ${data.summary.requirementsCount} خطوة`
          : `Today's audit presentation is ready: ${data.summary.requirementsCount} steps`
      );
    } catch {
      showToast(isAr ? "تعذر الاتصال بالخادم" : "Unable to reach the server");
    } finally {
      setGeneratingFuAudit(false);
    }
  };

  const handleUpdateMeetingStatus = async (status: MeetingStatus) => {
    if (!activeMeetingId) return;
    const res = await fetch(`/api/meetings/${encodeURIComponent(activeMeetingId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadWorkspace(activeMeetingId, true);
      await loadMeetings(activeMeetingId);
      showToast(
        isAr
          ? `تم تحديث حالة الاجتماع إلى ${MEETING_STATUS_META[status].ar}`
          : `Meeting status updated to ${MEETING_STATUS_META[status].en}`
      );
    }
  };

  const handlePublishMeeting = async (schedule: { startAt: string; endAt?: string }) => {
    if (!activeMeetingId) return;
    try {
      const res = await fetch(`/api/meetings/${encodeURIComponent(activeMeetingId)}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(schedule),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || (isAr ? "تعذر نشر الاجتماع" : "Failed to publish meeting"));
        return;
      }
      await loadWorkspace(activeMeetingId, true);
      await loadMeetings(activeMeetingId);
      showToast(isAr ? "تم نشر الاجتماع للمشاركين" : "Meeting published to participants");
    } catch {
      showToast(isAr ? "تعذر الاتصال بالخادم" : "Unable to reach server");
    }
  };

  const handleDeleteCurrentMeeting = async () => {
    if (!activeMeetingId || meetings.length <= 1) return;
    const res = await fetch(`/api/meetings/${encodeURIComponent(activeMeetingId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const remaining = meetings.filter((m) => m.id !== activeMeetingId);
      await loadMeetings(remaining[0]?.id);
      showToast(isAr ? "تم حذف الاجتماع" : "Meeting deleted");
    }
  };

  const handleOpenLiveReqEditor = async (req: ResolvedRequirement) => {
    try {
      const res = await fetch("/api/master");
      if (res.ok) {
        const lib = await res.json();
        setMasterTopicsCache(lib.topics || []);
      }
    } catch {
      // fallback to agenda topics
    }
    setEditingLiveReq(req);
  };

  const handleSaveLiveReq = async (reqObj: MasterRequirement) => {
    const isMeetingScoped = reqObj.id.startsWith("gen-req-");
    const url = isMeetingScoped
      ? `/api/meetings/${encodeURIComponent(activeMeetingId)}/requirements/${encodeURIComponent(reqObj.id)}`
      : "/api/master/requirements";
    const res = await fetch(url, {
      method: isMeetingScoped ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reqObj),
    });
    if (res.ok) {
      setEditingLiveReq(null);
      await loadWorkspace(activeMeetingId, true);
      showToast(isAr ? "تم تحديث المتطلب مباشرة في العرض" : "Requirement updated live!");
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setWorkspace(null);
    setMeetings([]);
  };

  // Auth loading state
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#071936] text-white flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#00A8E8]" />
      </div>
    );
  }

  // Require authenticated user (EPIC 02)
  if (!user) {
    return (
      <AuthGate
        lang={lang}
        onToggleLang={() => setLang((l) => (l === "en" ? "ar" : "en"))}
        onAuthenticated={(u, joinedId) => {
          setUser(u);
          if (joinedId) setActiveMeetingId(joinedId);
        }}
      />
    );
  }

  const currentTopicIndex = workspace
    ? Math.max(
        0,
        workspace.agenda.findIndex((a) => a.topicId === activeTopicId)
      )
    : 0;
  const currentTopic = workspace?.agenda[currentTopicIndex];
  const isHostOrAdmin = user.role === "admin" || user.role === "presenter";
  const onlineCount = (workspace?.participants || []).filter(
    (p) => p.attendanceStatus === "online"
  ).length;
  const completedTopics = (workspace?.agenda || []).filter((a) => a.completed).length;

  const navItems: Array<{
    id: WorkspaceSection;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    hostOnly?: boolean;
  }> = [
    { id: "overview", label: t.nav.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: "agenda",
      label: t.nav.agenda,
      icon: <ListChecks className="w-4 h-4" />,
      badge: workspace?.agenda.length,
    },
    { id: "requirements", label: t.nav.requirements, icon: <BookOpen className="w-4 h-4" /> },
    { id: "workflows", label: t.nav.workflows, icon: <GitBranch className="w-4 h-4" /> },
    {
      id: "flows",
      label: t.nav.flows,
      icon: <Workflow className="w-4 h-4" />,
      hostOnly: true,
    },
    {
      id: "notes",
      label: t.nav.notes,
      icon: <MessageSquareText className="w-4 h-4" />,
      badge: workspace?.notes.length,
    },
    { id: "decisions", label: t.nav.decisions, icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: "summary", label: t.nav.summary, icon: <FileCheck2 className="w-4 h-4" /> },
    // Strictly hidden from Participants & Presenter Mode! (EPIC 02 & 09)
    {
      id: "builder",
      label: t.nav.builder,
      icon: <SlidersHorizontal className="w-4 h-4" />,
      hostOnly: true,
    },
    {
      id: "library",
      label: t.nav.library,
      icon: <Database className="w-4 h-4" />,
      hostOnly: true,
    },
  ];

  const visibleNavItems = navItems.filter((item) => {
    if (presentationMode && item.hostOnly) return false;
    if (item.hostOnly && !isHostOrAdmin) return false;
    return true;
  });

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#061838] text-white">
      {/* Brand */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between gap-2">
        <TatweerLogo />
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
          aria-label={t.closeNavigation}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Authorized Meeting Switcher */}
      {meetings.length > 0 && !presentationMode && (
        <div className="px-4 py-3 border-b border-white/10">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-200/70 mb-1">
            {t.meetings} ({meetings.length})
          </label>
          <select
            value={activeMeetingId}
            onChange={(e) => {
              const nextId = e.target.value;
              setActiveMeetingId(nextId);
              if (typeof window !== "undefined") {
                const url = new URL(window.location.href);
                url.searchParams.set("meeting", nextId);
                url.searchParams.delete("topic");
                url.searchParams.delete("req");
                url.searchParams.delete("el");
                url.searchParams.delete("note");
                window.history.replaceState({}, "", url.toString());
              }
            }}
            className="w-full px-2.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-white focus:outline-none"
          >
            {meetings.map((m) => (
              <option key={m.id} value={m.id} className="text-slate-900">
                {pickText(m.title, lang)} ({MEETING_STATUS_META[m.status][lang]})
              </option>
            ))}
          </select>

          {isHostOrAdmin && (
            <button
              type="button"
              onClick={() => {
                setShowSmartGenerator(true);
                setMobileMenuOpen(false);
              }}
              className="mt-2.5 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#E5B94B] to-amber-400 hover:brightness-105 text-[#061838] text-xs font-extrabold shadow-sm transition"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>
                {isAr
                  ? "توليد اجتماع ذكي (Personas)"
                  : t.smartGenerator}
              </span>
            </button>
          )}

          {isHostOrAdmin && (
            <button
              type="button"
              disabled={generatingFuAudit}
              onClick={handleGenerateFuAudit}
              className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-amber-300/40 bg-white/10 hover:bg-white/15 disabled:opacity-60 text-amber-100 text-[11px] font-bold transition"
            >
              <Workflow className="w-3.5 h-3.5" />
              <span>
                {generatingFuAudit
                  ? isAr
                    ? "جاري تجهيز التدقيق..."
                    : t.preparingAudit
                  : isAr
                  ? "تجهيز Full FU Audit اليوم"
                  : t.prepareAudit}
              </span>
            </button>
          )}
        </div>
      )}

      {meetings.length === 0 && isHostOrAdmin && !presentationMode && (
        <div className="px-4 py-3 border-b border-white/10">
          <button
            type="button"
            disabled={generatingFuAudit}
            onClick={handleGenerateFuAudit}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#E5B94B] to-amber-400 hover:brightness-105 disabled:opacity-60 text-[#061838] text-[11px] font-extrabold shadow-sm transition"
          >
            <Workflow className="w-3.5 h-3.5" />
            <span>{generatingFuAudit ? (isAr ? "جاري التجهيز..." : t.preparingAudit) : (isAr ? "فتح تدقيق FU الكامل اليوم" : t.prepareAudit)}</span>
          </button>
        </div>
      )}

      {/* Main Nav Links */}
      <nav className="sidebar-scroll flex-1 min-h-0 overflow-y-auto p-3 space-y-1">
        {visibleNavItems.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
                active
                  ? "bg-[#1B6CD6] text-white shadow-sm"
                  : "text-blue-100/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {typeof item.badge === "number" && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Active Meeting Agenda Quick Jump */}
        {workspace && workspace.agenda.length > 0 && (
          <div className="pt-4 mt-3 border-t border-white/10 space-y-1">
            <div className="px-3 pb-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-blue-200/70">
              <span>{t.meetingProgress}</span>
              <span className="text-[#E5B94B]">
                {completedTopics}/{workspace.agenda.length}
              </span>
            </div>
            {workspace.agenda.map((tp, idx) => {
              const isCurrent = section === "requirements" && tp.topicId === activeTopicId;
              return (
                <button
                  key={tp.agendaItemId}
                  type="button"
                  onClick={() => navigateToTopic(tp.topicId)}
                  className={`w-full text-start px-3 py-2 rounded-xl text-[11px] flex items-center justify-between gap-2 transition ${
                    isCurrent
                      ? "bg-white/15 text-white font-bold"
                      : "text-blue-100/75 hover:bg-white/10"
                  }`}
                >
                  <span className="truncate">
                    {idx + 1}. {pickText(tp.title, lang)}
                  </span>
                  {tp.completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* Authenticated User Footer */}
      <div className="shrink-0 p-3.5 border-t border-white/10 bg-black/15 space-y-2.5">
        <div className="flex items-center gap-2.5">
          <span
            className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.initials}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-white truncate">{user.fullName}</div>
            <div className="flex flex-wrap items-center gap-1 mt-0.5">
              <span
                className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${ROLE_META[user.role].badgeClass}`}
              >
                {ROLE_META[user.role][lang]}
              </span>
              {user.currentVisit && (
                <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-300/40 text-indigo-100">
                  v{user.currentVisit.visitVersion}
                </span>
              )}
            </div>
            {user.currentVisit && (
              <div className="text-[9px] text-blue-200/70 mt-0.5 truncate">
                {new Date(user.currentVisit.joinedAt).toLocaleString(
                  isAr ? "ar-EG" : "en-GB",
                  { weekday: "short", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" }
                )}
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 text-[10px] text-blue-200/70">
          <span>
            {health?.mode === "mongodb" ? t.mongoConnected : t.localMode}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1 text-rose-300 hover:text-rose-200 font-semibold"
          >
            <LogOut className="w-3 h-3" />
            {t.signOut}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="workspace-shell min-h-screen lg:h-screen lg:overflow-hidden bg-[#F3F6FB] text-slate-900 flex"
    >
      {/* Fixed Full-Height Desktop Sidebar (hidden in Presenter Mode or when collapsed) */}
      {!presentationMode && !sidebarCollapsed && (
        <aside className="no-print hidden lg:flex lg:flex-col w-72 shrink-0 h-screen overflow-hidden border-e border-white/10 shadow-xl z-20">
          {renderSidebarContent()}
        </aside>
      )}

      {/* Mobile Collapsible Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden bg-slate-950/50 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full shadow-2xl"
          >
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area — Top Bar Fixed, Only Main Body Scrolls */}
      <div className="workspace-pane flex-1 min-w-0 flex flex-col lg:h-screen lg:overflow-hidden">
        {/* Top Utility & Live Sync Header (Always Pinned) */}
        <header className="no-print shrink-0 sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {!presentationMode && (
              <>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100"
                  aria-label={t.openMenu}
                >
                  <Menu className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarCollapsed((c) => !c)}
                  className="hidden lg:inline-flex p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-[#0A2558] transition"
                  title={
                    sidebarCollapsed
                      ? isAr
                        ? "إظهار القائمة الجانبية"
                        : t.showSidebar
                      : isAr
                      ? "إخفاء القائمة الجانبية لتوسيع العرض"
                      : t.collapseSidebar
                  }
                  aria-label={t.toggleSidebar}
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen className="w-4 h-4" />
                  ) : (
                    <PanelLeftClose className="w-4 h-4" />
                  )}
                </button>
              </>
            )}
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-[#0A2558] truncate">
                {workspace ? pickText(workspace.meeting.title, lang) : t.workspaceName}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    connectionOk ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {connectionOk ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {connectionOk ? t.online : t.offline}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#1B6CD6]" />
                  {onlineCount} {isAr ? "متصل" : t.onlineUsers}
                </span>
                {saveState === "saving" && (
                  <span className="text-blue-600 font-semibold">{t.saving}</span>
                )}
                {saveState === "saved" && (
                  <span className="text-emerald-600 font-semibold">✓ {t.saved}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* One-click My Notes Report button */}
            {workspace && (
              <button
                type="button"
                onClick={() => {
                  setPinnedNoteId(null);
                  setNotesHubInitialTab("my_notes");
                  setNotesHubKey((k) => k + 1);
                  setSection("notes");
                }}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold transition"
                title={isAr ? "عرض تقرير كل الملاحظات التي كتبتها وأماكنها" : "View report of all notes you wrote and their exact locations"}
              >
                <MessageSquareText className="w-3.5 h-3.5 text-amber-700" />
                <span>{isAr ? "تقرير ملاحظاتي" : "My Notes Report"}</span>
                <span className="px-1.5 py-0.2 rounded-full bg-amber-600 text-white text-[10px] font-extrabold">
                  {workspace.notes.filter((n) => n.authorUserId === user.id).length}
                </span>
              </button>
            )}

            {/* Follow Presenter vs Independent View Controls for Participants */}
            {workspace && !workspace.canControlPresentation && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    followPresenter ? setFollowPresenter(false) : handleReturnToLive()
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    followPresenter
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-amber-50 text-amber-900 border-amber-300"
                  }`}
                >
                  {followPresenter ? (
                    <Radio className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-amber-600" />
                  )}
                  <span className="hidden sm:inline">
                    {followPresenter ? t.followPresenter : t.independentView}
                  </span>
                </button>

                {(!followPresenter || presenterMovedWhileDrafting) && (
                  <button
                    type="button"
                    onClick={handleReturnToLive}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B6CD6] hover:bg-[#0F3E8C] text-white text-xs font-bold shadow-sm"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    <span>{t.returnToLive}</span>
                  </button>
                )}
              </>
            )}

            {/* Presenter Mode Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !presentationMode;
                setPresentationMode(next);
                if (next) {
                  setSection("requirements");
                } else if (document.fullscreenElement) {
                  document.exitFullscreen().catch(() => {});
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                presentationMode
                  ? "bg-[#0A2558] text-white border-[#0A2558]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {presentationMode ? t.exitPresent : t.presentMode}
              </span>
            </button>

            {presentationMode && (
              <button
                type="button"
                onClick={() => {
                  if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                  } else {
                    document.exitFullscreen().catch(() => {});
                  }
                }}
                className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                title={t.fullscreen}
              >
                {typeof document !== "undefined" && document.fullscreenElement ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Bilingual EN / AR Toggle */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === "en" ? "ar" : "en"))}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#0A2558]"
            >
              <Globe className="w-3.5 h-3.5 text-[#1B6CD6]" />
              <span>{isAr ? "EN" : "عربي"}</span>
            </button>
          </div>
        </header>

        {/* Presenter Mode Compact Agenda Strip */}
        {presentationMode && workspace && (
          <div className="no-print shrink-0 bg-[#071936] text-white px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 overflow-x-auto">
            <div className="flex items-center gap-2 shrink-0">
              {workspace.agenda.map((tp, idx) => (
                <button
                  key={tp.agendaItemId}
                  type="button"
                  onClick={() => navigateToTopic(tp.topicId)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition whitespace-nowrap ${
                    tp.topicId === activeTopicId
                      ? "bg-[#E5B94B] text-[#071936] font-bold"
                      : "bg-white/10 text-blue-100 hover:bg-white/20"
                  }`}
                >
                  {idx + 1}. {pickText(tp.title, lang)}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-blue-200/80 whitespace-nowrap shrink-0">
              {completedTopics}/{workspace.agenda.length} {t.topicsCount}
            </span>
          </div>
        )}

        {/* Historical Read-Only Banner */}
        {workspace?.isReadOnly && (
          <div className="no-print shrink-0 bg-indigo-50 border-b border-indigo-200 px-4 sm:px-6 lg:px-8 py-2 text-xs font-semibold text-indigo-900 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              {t.readOnlyBanner}
            </span>
            {isHostOrAdmin && (
              <button
                type="button"
                onClick={handleDuplicateMeeting}
                className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-bold"
              >
                {isAr ? "نسخ كاجتماع جديد" : t.duplicateMeeting}
              </button>
            )}
          </div>
        )}

        {/* Toast Notification */}
        {toastMsg && (
          <div className="no-print fixed bottom-4 end-4 z-50 px-4 py-2.5 rounded-xl bg-[#0A2558] text-white text-xs font-semibold shadow-xl">
            {toastMsg}
          </div>
        )}

        {/* Main Workspace Body — Independent Smooth Scroll + Full-Width Fluid Canvas */}
        <main
          ref={mainScrollRef}
          onClick={handleWorkspaceTripleClick}
          className="workspace-scroll flex-1 min-h-0 overflow-y-auto scroll-smooth w-full tatweer-lattice"
        >
          {/* Subtle Triple-Click Hint Strip (scrolls away naturally so it never steals sticky viewport space) */}
          {workspace && section !== "notes" && section !== "builder" && section !== "library" && (
            <div className="no-print bg-blue-50/75 border-b border-blue-100 px-4 sm:px-6 lg:px-8 xl:px-10 py-1.5 text-[11px] text-[#0A2558] flex flex-wrap items-center justify-between gap-2">
              <span>
                💡{" "}
                {isAr
                  ? "اضغط 3 مرات سريعة (Triple-Click) على أي نص أو عنصر لفتح ملاحظة فورية في مكانه."
                  : "Tip: Triple-click any text or section to drop an instant contextual note right on that spot."}
              </span>
              {user.currentVisit && (
                <span className="font-bold text-indigo-800">
                  {user.fullName} · {isAr ? `الزيارة v${user.currentVisit.visitVersion}` : `Visit v${user.currentVisit.visitVersion}`}
                </span>
              )}
            </div>
          )}

          <div
            className={`w-full ${
              presentationMode
                ? "px-5 sm:px-8 lg:px-12 py-6 sm:py-8"
                : "px-4 sm:px-6 lg:px-8 xl:px-10 py-4 sm:py-6"
            }`}
          >
          {loadingWorkspace || !workspace ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              {loadingWorkspace ? (
                <div className="inline-flex items-center gap-2 text-sm text-slate-600">
                  <Loader2 className="w-5 h-5 animate-spin text-[#1B6CD6]" />
                  <span>{t.loadingWorkspace}</span>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-700">
                    {!connectionOk
                      ? t.serverUnavailable
                      : user.role === "participant"
                      ? isAr
                        ? "لا يوجد اجتماع منشور ومفتوح الآن. ستظهر الأجندة تلقائياً عند بدء موعد الاجتماع."
                        : t.noLiveMeeting
                      : isAr
                        ? "لا توجد اجتماعات متاحة لهذا الحساب حالياً."
                        : t.noMeetings}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <>
              {section === "overview" && (
                <OverviewSection
                  meeting={workspace.meeting}
                  agenda={workspace.agenda}
                  participants={workspace.participants}
                  notes={workspace.notes}
                  lang={lang}
                  onStartAgenda={() => {
                    if (workspace.agenda[0]) {
                      navigateToTopic(workspace.agenda[0].topicId);
                    } else {
                      setSection("agenda");
                    }
                  }}
                  onOpenTopic={(tid) => navigateToTopic(tid)}
                />
              )}

              {section === "agenda" && (
                <AgendaSection
                  agenda={workspace.agenda}
                  activeTopicId={activeTopicId}
                  lang={lang}
                  noteCounts={noteCounts}
                  onOpenTopic={(tid) => navigateToTopic(tid)}
                  onOpenNote={(target) => {
                    setDrawerTarget(target);
                    setHighlightedNoteId(null);
                    setDrawerOpen(true);
                  }}
                />
              )}

              {section === "requirements" && currentTopic && (
                <TopicWorkspace
                  topic={currentTopic}
                  topicIndex={currentTopicIndex}
                  totalTopics={workspace.agenda.length}
                  selectedReqId={activeReqId}
                  onSelectReq={handleSelectReq}
                  activeStep={activeStep}
                  onActiveStepChange={handleActiveStepChange}
                  expandAll={expandAll}
                  onExpandAllChange={(val) => {
                    setExpandAll(val);
                    if (workspace.canControlPresentation) {
                      pushPresentationState({ expandAll: val });
                    }
                  }}
                  activeWorkflowStep={activeWorkflowStep}
                  onWorkflowStepChange={(idx) => {
                    setActiveWorkflowStep(idx);
                    if (workspace.canControlPresentation) {
                      pushPresentationState({ activeWorkflowStep: idx });
                    }
                  }}
                  lang={lang}
                  presentationMode={presentationMode}
                  canManageMeeting={workspace.canManageMeeting}
                  isReadOnly={workspace.isReadOnly}
                  configLists={workspace.meeting.configLists}
                  noteCounts={noteCounts}
                  highlightedElementId={highlightedElementId}
                  onOpenNote={(target) => {
                    setDrawerTarget(target);
                    setHighlightedNoteId(null);
                    setDrawerOpen(true);
                  }}
                  onUpdateDecision={handleUpdateDecision}
                  onToggleTopicComplete={handleToggleTopicComplete}
                  onNextTopic={() => {
                    if (currentTopicIndex < workspace.agenda.length - 1) {
                      navigateToTopic(workspace.agenda[currentTopicIndex + 1].topicId);
                    }
                  }}
                  onPrevTopic={() => {
                    if (currentTopicIndex > 0) {
                      navigateToTopic(workspace.agenda[currentTopicIndex - 1].topicId);
                    }
                  }}
                  onConvertDecisionToAction={handleConvertDecisionToAction}
                  onEditRequirement={
                    user.role === "admin" ? handleOpenLiveReqEditor : undefined
                  }
                />
              )}

              {section === "workflows" && (
                <ProcessLabSection
                  agenda={workspace.agenda}
                  lang={lang}
                  noteCounts={noteCounts}
                  highlightedElementId={highlightedElementId}
                  onOpenNote={(target) => {
                    setDrawerTarget(target);
                    setHighlightedNoteId(null);
                    setDrawerOpen(true);
                  }}
                  onJumpToRequirement={(tid, rid) => navigateToTopic(tid, rid, 2)}
                />
              )}

              {section === "flows" && isHostOrAdmin && <PortalFlowsSection lang={lang} />}

              {section === "notes" && (
                <NotesHubSection
                  key={notesHubKey}
                  meeting={workspace.meeting}
                  agenda={workspace.agenda}
                  notes={workspace.notes}
                  actions={workspace.actions}
                  currentUser={user}
                  canManageMeeting={workspace.canManageMeeting}
                  lang={lang}
                  initialTab={notesHubInitialTab}
                  onDeepLinkNote={handleDeepLinkNote}
                  onToggleResolved={async (note) => {
                    await handleUpdateNote(note.id, { resolved: !note.resolved });
                  }}
                  onConvertToAction={handleConvertNoteToAction}
                />
              )}

              {section === "decisions" && (
                <DecisionsBoard
                  agenda={workspace.agenda}
                  configLists={workspace.meeting.configLists}
                  canManageMeeting={workspace.canManageMeeting}
                  isReadOnly={workspace.isReadOnly}
                  lang={lang}
                  onUpdateDecision={handleUpdateDecision}
                  onJumpToRequirement={(tid, rid) => navigateToTopic(tid, rid, 4)}
                  onConvertDecisionToAction={handleConvertDecisionToAction}
                />
              )}

              {section === "summary" && (
                <MeetingSummarySection
                  meeting={workspace.meeting}
                  agenda={workspace.agenda}
                  participants={workspace.participants}
                  notes={workspace.notes}
                  actions={workspace.actions}
                  currentUser={user}
                  canManageMeeting={workspace.canManageMeeting}
                  isReadOnly={workspace.isReadOnly}
                  lang={lang}
                  onJumpToRequirement={(tid, rid) => navigateToTopic(tid, rid, 4)}
                  onDeepLinkNote={handleDeepLinkNote}
                  onSaveAction={handleSaveAction}
                  onDeleteAction={handleDeleteAction}
                  onUpdateMeetingStatus={handleUpdateMeetingStatus}
                  onUpdateRecommendations={async (text) => {
                    await fetch(`/api/meetings/${encodeURIComponent(activeMeetingId)}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        nextMeetingRecommendations: {
                          en: isAr ? workspace.meeting.nextMeetingRecommendations.en : text,
                          ar: isAr ? text : workspace.meeting.nextMeetingRecommendations.ar,
                        },
                      }),
                    });
                  }}
                  onDuplicateMeeting={handleDuplicateMeeting}
                />
              )}

              {section === "builder" && isHostOrAdmin && (
                <AgendaBuilderSection
                  meeting={workspace.meeting}
                  agenda={workspace.agenda}
                  participants={workspace.participants}
                  meetingsCount={meetings.length}
                  isReadOnly={workspace.isReadOnly}
                  lang={lang}
                  onRefreshWorkspace={() => loadWorkspace(activeMeetingId, true)}
                  onDuplicateMeeting={handleDuplicateMeeting}
                  onDeleteMeeting={handleDeleteCurrentMeeting}
                  onPublishMeeting={handlePublishMeeting}
                  onOpenSmartGenerator={() => setShowSmartGenerator(true)}
                  onCreateNewMeeting={handleCreateNewMeeting}
                />
              )}

              {section === "library" && isHostOrAdmin && (
                <MasterLibrarySection
                  currentUser={user}
                  configLists={workspace.meeting.configLists}
                  lang={lang}
                  onRefreshWorkspace={() => loadWorkspace(activeMeetingId, true)}
                />
              )}
            </>
          )}
          </div>
        </main>
      </div>

      {/* Quick Triple-Click Floating Note Composer */}
      {workspace && (
        <QuickTripleClickComposer
          open={quickOpen}
          target={quickTarget}
          anchorPoint={quickAnchor}
          currentUser={user}
          lang={lang}
          onClose={() => {
            setQuickOpen(false);
            noteDraftDirtyRef.current = false;
          }}
          onDraftDirtyChange={(dirty) => {
            noteDraftDirtyRef.current = dirty;
          }}
          onSubmitNote={async (payload) => {
            const created = await handleCreateNote(payload);
            if (created) {
              setPinnedNoteId(created.id);
              setHighlightedElementId(created.targetElementId);
              setTimeout(() => setHighlightedElementId(null), 4000);
              showToast(
                isAr
                  ? `تم حفظ ملاحظتك (v${created.visitVersion || 1}) بجانب العنصر`
                  : `Note saved (v${created.visitVersion || 1}) beside this element`
              );
              return true;
            }
            return false;
          }}
        />
      )}

      {/* Anchored Inline Note Callout (Shows Note RIGHT BESIDE the Target Element!) */}
      {workspace && pinnedNoteId && (() => {
        const pinned = workspace.notes.find((n) => n.id === pinnedNoteId) || null;
        if (!pinned) return null;
        const siblings = workspace.notes.filter(
          (n) => n.targetElementId === pinned.targetElementId
        );
        return (
          <InlineNoteCallout
            note={pinned}
            siblingNotes={siblings}
            lang={lang}
            onClose={() => setPinnedNoteId(null)}
            onSelectSibling={(nextNote) => setPinnedNoteId(nextNote.id)}
            onOpenDrawer={(targetNote) => {
              setPinnedNoteId(null);
              setHighlightedNoteId(targetNote.id);
              setDrawerTarget({
                moduleId: targetNote.moduleId,
                topicId: targetNote.topicId,
                requirementId: targetNote.requirementId,
                targetSection: targetNote.targetSection,
                selectedSnippet: targetNote.selectedSnippet,
                targetElementType: targetNote.targetElementType,
                targetElementId: targetNote.targetElementId,
                targetElementTitle: targetNote.targetElementTitle,
                contextTrail: targetNote.contextTrail,
                contentVersion: targetNote.contentVersion,
              });
              setDrawerOpen(true);
            }}
          />
        );
      })()}

      {/* Smart Persona & User Story Meeting Generator Modal */}
      {isHostOrAdmin && (
        <SmartMeetingGeneratorModal
          open={showSmartGenerator}
          lang={lang}
          onClose={() => setShowSmartGenerator(false)}
          onGenerated={async (newMeeting, summary) => {
            await loadMeetings(newMeeting.id);
            setSection("requirements");
            showToast(
              isAr
                ? `تم إنشاء اجتماع مخصص: ${summary.topicsCount} محاور · ${summary.requirementsCount} قصة · ${summary.screenshotsCount} لقطة شاشة`
                : `Dedicated meeting ready: ${summary.topicsCount} topics · ${summary.requirementsCount} stories · ${summary.screenshotsCount} annotated screens`
            );
          }}
        />
      )}

      {/* Live Admin Requirement / Workflow / Before-After Editor Modal */}
      {workspace && editingLiveReq && (
        <RequirementEditorModal
          initial={editingLiveReq}
          topics={
            masterTopicsCache.length > 0
              ? masterTopicsCache
              : workspace.agenda.map((a, i) => ({
                  id: a.topicId,
                  moduleId: a.moduleId || "mod-m01",
                  title: a.title,
                  subtitle: a.subtitle,
                  moduleTag: a.moduleTag,
                  icon: a.icon,
                  accent: a.accent,
                  order: i + 1,
                  version: 1,
                  updatedAt: new Date().toISOString(),
                }))
          }
          nextCode={editingLiveReq.code}
          configLists={workspace.meeting.configLists}
          lang={lang}
          onSave={handleSaveLiveReq}
          onClose={() => setEditingLiveReq(null)}
        />
      )}

      {/* Contextual Notes Side Panel / Mobile Bottom Sheet */}
      {workspace && (
        <NotesDrawer
          open={drawerOpen}
          target={drawerTarget}
          notes={workspace.notes}
          currentUser={user}
          canManageMeeting={workspace.canManageMeeting}
          lang={lang}
          highlightedNoteId={highlightedNoteId}
          onClose={() => {
            setDrawerOpen(false);
            noteDraftDirtyRef.current = false;
          }}
          onDraftDirtyChange={(dirty) => {
            noteDraftDirtyRef.current = dirty;
          }}
          onCreateNote={async (payload) => Boolean(await handleCreateNote(payload))}
          onUpdateNote={handleUpdateNote}
          onDeleteNote={handleDeleteNote}
          onConvertToAction={handleConvertNoteToAction}
        />
      )}
    </div>
  );
}
