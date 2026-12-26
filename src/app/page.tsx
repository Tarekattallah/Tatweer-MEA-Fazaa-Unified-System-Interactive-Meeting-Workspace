"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  ListOrdered,
  FileSpreadsheet,
  GitBranch,
  CheckSquare,
  FileCheck2,
  Pencil,
  Presentation,
  Maximize2,
  Minimize2,
  Languages,
  Database,
  FolderKanban,
  Sliders,
  Plus,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import type {
  Lang,
  Meeting,
  Requirement,
  StorageHealth,
  Topic,
  WorkspaceSection,
} from "@/types/meeting";
import { createDefaultSeedMeeting, DEFAULT_CONFIG_LISTS } from "@/data/seedMeeting";
import { pickText, UI_TEXT } from "@/lib/i18n";
import { TatweerLogo } from "@/components/TatweerLogo";
import { OverviewSection } from "@/components/OverviewSection";
import { AgendaSection, renderTopicIcon } from "@/components/AgendaSection";
import { TopicWorkspace } from "@/components/TopicWorkspace";
import { ProcessLabSection } from "@/components/ProcessLabSection";
import { DecisionsBoard } from "@/components/DecisionsBoard";
import { MeetingSummarySection } from "@/components/MeetingSummarySection";
import { RequirementEditorModal } from "@/components/RequirementEditorModal";
import { TopicEditorModal } from "@/components/TopicEditorModal";
import { SettingsListsModal } from "@/components/SettingsListsModal";
import { MeetingsManagerModal } from "@/components/MeetingsManagerModal";

const LOCAL_CACHE_KEY = "fazaa_meeting_workspace_cache_v1";

export default function FazaaMeetingWorkspacePage() {
  const [lang, setLang] = useState<Lang>("en");
  const [meetings, setMeetings] = useState<Meeting[]>(() => [createDefaultSeedMeeting()]);
  const [activeMeetingId, setActiveMeetingId] = useState<string>(
    "fazaa-post-demo-review-2026"
  );
  const [section, setSection] = useState<WorkspaceSection>("overview");
  const [activeTopicId, setActiveTopicId] = useState<string>("");
  const [activeReqId, setActiveReqId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [presentMode, setPresentMode] = useState<boolean>(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [storageHealth, setStorageHealth] = useState<StorageHealth>({
    mode: "local-json",
    connected: true,
  });
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Modals
  const [reqModal, setReqModal] = useState<{
    topicId: string;
    editing: Requirement | null;
  } | null>(null);
  const [topicModal, setTopicModal] = useState<{ editing: Topic | null } | null>(null);
  const [listsModalOpen, setListsModalOpen] = useState<boolean>(false);
  const [meetingsModalOpen, setMeetingsModalOpen] = useState<boolean>(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const t = UI_TEXT[lang];
  const isRtl = lang === "ar";

  const activeMeeting = useMemo(() => {
    return meetings.find((m) => m.id === activeMeetingId) || meetings[0];
  }, [meetings, activeMeetingId]);

  const activeTopic = useMemo(() => {
    if (!activeMeeting) return null;
    return (
      activeMeeting.topics.find((tp) => tp.id === activeTopicId) ||
      activeMeeting.topics[0] ||
      null
    );
  }, [activeMeeting, activeTopicId]);

  // Apply dir & lang on <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [lang, isRtl]);

  // Load initial data from API (MongoDB Atlas or Local JSON) + check health
  useEffect(() => {
    let cancelled = false;
    async function boot() {
      try {
        const [healthRes, meetingsRes] = await Promise.all([
          fetch("/api/health", { cache: "no-store" }),
          fetch("/api/meetings", { cache: "no-store" }),
        ]);

        if (!cancelled && healthRes.ok) {
          const h = (await healthRes.json()) as StorageHealth;
          setStorageHealth(h);
        }

        if (!cancelled && meetingsRes.ok) {
          const data = (await meetingsRes.json()) as { meetings?: Meeting[] };
          if (data.meetings && data.meetings.length > 0) {
            setMeetings(data.meetings);
            setActiveMeetingId(data.meetings[0].id);
            setActiveTopicId(data.meetings[0].topics[0]?.id || "");
            setActiveReqId(data.meetings[0].topics[0]?.requirements[0]?.id || null);
            setHydrated(true);
            return;
          }
        }
      } catch {
        // fallback to localStorage cache if API unreachable
        try {
          const cached = localStorage.getItem(LOCAL_CACHE_KEY);
          if (cached && !cancelled) {
            const parsed = JSON.parse(cached) as Meeting[];
            if (Array.isArray(parsed) && parsed.length > 0) {
              setMeetings(parsed);
              setActiveMeetingId(parsed[0].id);
              setActiveTopicId(parsed[0].topics[0]?.id || "");
            }
          }
        } catch {
          // ignore
        }
      }
      if (!cancelled) setHydrated(true);
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist active meeting to API + localStorage (debounced)
  const persistMeeting = useCallback((updated: Meeting) => {
    setSaveState("saving");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

    saveTimerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/meetings/${encodeURIComponent(updated.id)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated),
        });
        if (res.ok) {
          setSaveState("saved");
        } else {
          setSaveState("error");
        }
      } catch {
        setSaveState("error");
      }
    }, 450);
  }, []);

  // Keep localStorage mirror fresh
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(meetings));
    } catch {
      // ignore quota
    }
  }, [meetings, hydrated]);

  const updateActiveMeeting = useCallback(
    (updater: (m: Meeting) => Meeting) => {
      setMeetings((prev) =>
        prev.map((m) => {
          if (m.id !== activeMeetingId) return m;
          const next = { ...updater(m), updatedAt: new Date().toISOString() };
          persistMeeting(next);
          return next;
        })
      );
    },
    [activeMeetingId, persistMeeting]
  );

  // Fullscreen toggle for Presentation Mode
  const togglePresentMode = useCallback(async () => {
    setPresentMode((prev) => {
      const next = !prev;
      if (next) {
        setEditMode(false);
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setPresentMode(false);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Global keyboard shortcuts (E = edit mode, F = presentation mode, Arrows = topic navigation)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (reqModal || topicModal || listsModalOpen || meetingsModalOpen) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "e" || e.key === "E") {
        setEditMode((v) => !v);
      } else if (e.key === "f" || e.key === "F") {
        togglePresentMode();
      } else if (
        (e.key === "ArrowRight" || e.key === "ArrowLeft") &&
        section === "requirements" &&
        activeMeeting &&
        activeTopic
      ) {
        const topics = activeMeeting.topics;
        const idx = topics.findIndex((tp) => tp.id === activeTopic.id);
        const forward = isRtl ? e.key === "ArrowLeft" : e.key === "ArrowRight";
        const nextIdx = forward ? idx + 1 : idx - 1;
        if (nextIdx >= 0 && nextIdx < topics.length) {
          e.preventDefault();
          setActiveTopicId(topics[nextIdx].id);
          setActiveReqId(topics[nextIdx].requirements[0]?.id || null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    reqModal,
    topicModal,
    listsModalOpen,
    meetingsModalOpen,
    section,
    activeMeeting,
    activeTopic,
    isRtl,
    togglePresentMode,
  ]);

  // Topic & Requirement CRUD helpers
  const handleOpenTopic = (topicId: string, reqId?: string) => {
    setActiveTopicId(topicId);
    const tp = activeMeeting?.topics.find((item) => item.id === topicId);
    setActiveReqId(reqId || tp?.requirements[0]?.id || null);
    setSection("requirements");
  };

  const handleToggleTopicComplete = (topicId: string) => {
    updateActiveMeeting((m) => ({
      ...m,
      topics: m.topics.map((tp) =>
        tp.id === topicId ? { ...tp, completed: !tp.completed } : tp
      ),
    }));
  };

  const handleMoveTopic = (topicId: string, dir: -1 | 1) => {
    updateActiveMeeting((m) => {
      const idx = m.topics.findIndex((tp) => tp.id === topicId);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= m.topics.length) return m;
      const copy = [...m.topics];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...m, topics: copy };
    });
  };

  const handleDeleteTopic = (topicId: string) => {
    if (!window.confirm(t.confirmDelete)) return;
    updateActiveMeeting((m) => ({
      ...m,
      topics: m.topics.filter((tp) => tp.id !== topicId),
    }));
  };

  const handleSaveTopic = (savedTopic: Topic) => {
    updateActiveMeeting((m) => {
      const exists = m.topics.some((tp) => tp.id === savedTopic.id);
      return {
        ...m,
        topics: exists
          ? m.topics.map((tp) => (tp.id === savedTopic.id ? savedTopic : tp))
          : [...m.topics, savedTopic],
      };
    });
    setTopicModal(null);
  };

  const handleUpdateRequirement = (
    topicId: string,
    reqId: string,
    patch: Partial<Requirement>
  ) => {
    updateActiveMeeting((m) => ({
      ...m,
      topics: m.topics.map((tp) =>
        tp.id !== topicId
          ? tp
          : {
              ...tp,
              requirements: tp.requirements.map((r) =>
                r.id === reqId
                  ? { ...r, ...patch, updatedAt: new Date().toISOString() }
                  : r
              ),
            }
      ),
    }));
  };

  const handleSaveRequirement = (topicId: string, savedReq: Requirement) => {
    updateActiveMeeting((m) => ({
      ...m,
      topics: m.topics.map((tp) => {
        if (tp.id !== topicId) return tp;
        const exists = tp.requirements.some((r) => r.id === savedReq.id);
        return {
          ...tp,
          requirements: exists
            ? tp.requirements.map((r) => (r.id === savedReq.id ? savedReq : r))
            : [...tp.requirements, savedReq],
        };
      }),
    }));
    setActiveReqId(savedReq.id);
    setReqModal(null);
  };

  const handleDuplicateReq = (topicId: string, req: Requirement) => {
    const copy: Requirement = {
      ...JSON.parse(JSON.stringify(req)),
      id: `req-${Date.now()}`,
      code: `${req.code}-COPY`,
      title: {
        en: `${req.title.en} (Copy)`,
        ar: `${req.title.ar} (نسخة)`,
      },
      decision: "pending",
      updatedAt: new Date().toISOString(),
    };
    updateActiveMeeting((m) => ({
      ...m,
      topics: m.topics.map((tp) =>
        tp.id === topicId
          ? { ...tp, requirements: [...tp.requirements, copy] }
          : tp
      ),
    }));
    setActiveReqId(copy.id);
  };

  const handleDeleteReq = (topicId: string, reqId: string) => {
    if (!window.confirm(t.confirmDelete)) return;
    updateActiveMeeting((m) => ({
      ...m,
      topics: m.topics.map((tp) =>
        tp.id === topicId
          ? { ...tp, requirements: tp.requirements.filter((r) => r.id !== reqId) }
          : tp
      ),
    }));
    setActiveReqId(null);
  };

  const handleMoveReq = (topicId: string, reqId: string, dir: -1 | 1) => {
    updateActiveMeeting((m) => ({
      ...m,
      topics: m.topics.map((tp) => {
        if (tp.id !== topicId) return tp;
        const idx = tp.requirements.findIndex((r) => r.id === reqId);
        const target = idx + dir;
        if (idx < 0 || target < 0 || target >= tp.requirements.length) return tp;
        const copy = [...tp.requirements];
        const [item] = copy.splice(idx, 1);
        copy.splice(target, 0, item);
        return { ...tp, requirements: copy };
      }),
    }));
  };

  // Multi-meeting actions
  const handleCreateBlankMeeting = async () => {
    const now = new Date().toISOString();
    const blank: Meeting = {
      id: `meeting-${Date.now()}`,
      eyebrow: { en: "MEETING WORKSPACE · TATWEER MEA", ar: "مساحة عمل الاجتماع · تطوير" },
      title: { en: "New Fazaa Review Meeting", ar: "اجتماع مراجعة فزعة جديد" },
      subtitle: {
        en: "Interactive Agenda & Live Decisions",
        ar: "أجندة تفاعلية وقرارات مباشرة",
      },
      clientName: { en: "Fazaa Unified System", ar: "نظام فزعة الموحّد" },
      meetingDate: now.slice(0, 10),
      facilitator: "Tatweer Team",
      overviewSummary: {
        en: "Add meeting context and objectives here.",
        ar: "أضف ملخص وأهداف الاجتماع هنا.",
      },
      overviewKpis: [],
      coverageStats: { covered: 0, partlyCovered: 0, notCovered: 0, total: 0 },
      topics: [
        {
          id: `topic-${Date.now()}`,
          title: { en: "First Topic", ar: "المحور الأول" },
          subtitle: { en: "Describe the topic scope", ar: "وصف نطاق المحور" },
          moduleTag: "General",
          icon: "Layers",
          accent: "blue",
          completed: false,
          requirements: [],
        },
      ],
      nextActions: [],
      configLists: DEFAULT_CONFIG_LISTS,
      createdAt: now,
      updatedAt: now,
    };
    setMeetings((prev) => [blank, ...prev]);
    setActiveMeetingId(blank.id);
    setActiveTopicId(blank.topics[0].id);
    setActiveReqId(null);
    setEditMode(true);
    setMeetingsModalOpen(false);
    await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(blank),
    }).catch(() => {});
  };

  const handleCloneMeeting = async (src: Meeting) => {
    const now = new Date().toISOString();
    const cloned: Meeting = {
      ...JSON.parse(JSON.stringify(src)),
      id: `meeting-${Date.now()}`,
      title: {
        en: `${src.title.en} (Copy)`,
        ar: `${src.title.ar} (نسخة)`,
      },
      meetingDate: now.slice(0, 10),
      createdAt: now,
      updatedAt: now,
    };
    setMeetings((prev) => [cloned, ...prev]);
    setActiveMeetingId(cloned.id);
    setMeetingsModalOpen(false);
    await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cloned),
    }).catch(() => {});
  };

  const handleDeleteMeeting = async (id: string) => {
    setMeetings((prev) => {
      const next = prev.filter((m) => m.id !== id);
      if (next.length > 0 && activeMeetingId === id) {
        setActiveMeetingId(next[0].id);
      }
      return next;
    });
    await fetch(`/api/meetings/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).catch(() => {});
  };

  const handleExportJson = (m: Meeting) => {
    const blob = new Blob([JSON.stringify(m, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${m.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (imported: Meeting) => {
    setMeetings((prev) => {
      const exists = prev.some((m) => m.id === imported.id);
      return exists
        ? prev.map((m) => (m.id === imported.id ? imported : m))
        : [imported, ...prev];
    });
    setActiveMeetingId(imported.id);
    setActiveTopicId(imported.topics[0]?.id || "");
    setMeetingsModalOpen(false);
    await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(imported),
    }).catch(() => {});
  };

  const handleResetSeed = async () => {
    if (!window.confirm(t.confirmDelete)) return;
    const fresh = createDefaultSeedMeeting();
    setMeetings((prev) => {
      const exists = prev.some((m) => m.id === fresh.id);
      return exists ? prev.map((m) => (m.id === fresh.id ? fresh : m)) : [fresh, ...prev];
    });
    setActiveMeetingId(fresh.id);
    setActiveTopicId(fresh.topics[0]?.id || "");
    setActiveReqId(fresh.topics[0]?.requirements[0]?.id || null);
    setMeetingsModalOpen(false);
    await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset-seed" }),
    }).catch(() => {});
  };

  // Progress calculations
  const totalTopics = activeMeeting?.topics.length || 0;
  const completedTopics =
    activeMeeting?.topics.filter((tp) => tp.completed).length || 0;
  const progressPct = totalTopics
    ? Math.round((completedTopics / totalTopics) * 100)
    : 0;
  const totalReqs =
    activeMeeting?.topics.reduce((acc, tp) => acc + tp.requirements.length, 0) || 0;
  const nextReqCode = `REQ-${String(totalReqs + 1).padStart(2, "0")}`;

  const navItems: {
    id: WorkspaceSection;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: "overview", label: t.nav.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "agenda", label: t.nav.agenda, icon: <ListOrdered className="w-4 h-4" /> },
    { id: "requirements", label: t.nav.requirements, icon: <FileSpreadsheet className="w-4 h-4" /> },
    { id: "workflows", label: t.nav.workflows, icon: <GitBranch className="w-4 h-4" /> },
    { id: "decisions", label: t.nav.decisions, icon: <CheckSquare className="w-4 h-4" /> },
    { id: "summary", label: t.nav.summary, icon: <FileCheck2 className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col tatweer-lattice">
      {/* Top Tatweer Executive Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#05132E] via-[#061838] to-[#0A2351] border-b-[2.5px] border-[#C99A2E] text-white shadow-md no-print">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Tatweer + Fazaa Brand */}
          <div className="flex items-center gap-3.5">
            <TatweerLogo compact={presentMode} />
            <div className="hidden sm:block h-7 w-[1.5px] bg-gradient-to-b from-transparent via-[#E5B94B] to-transparent" />
            <div className="hidden sm:block">
              <div className="text-[11px] font-extrabold tracking-[0.12em] text-[#7DD3FC] uppercase">
                {t.brandSubtitle}
              </div>
              <div className="text-xs text-slate-200 font-semibold max-w-[240px] truncate">
                {pickText(activeMeeting?.title, lang)}
              </div>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Storage Status Pill */}
            <div
              className={`hidden md:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold border ${
                storageHealth.mode === "mongodb"
                  ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"
                  : "bg-sky-500/15 border-sky-400/35 text-sky-200"
              }`}
              title={storageHealth.dbName}
            >
              <Database className="w-3 h-3" />
              <span>
                {storageHealth.mode === "mongodb" ? t.mongoConnected : t.localMode}
              </span>
            </div>

            {/* Save State Indicator */}
            {saveState !== "idle" && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300 px-1.5">
                {saveState === "saving" && (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-[#009CE6]" />
                    {t.saving}
                  </>
                )}
                {saveState === "saved" && (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {t.saved}
                  </>
                )}
                {saveState === "error" && (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    {t.saveError}
                  </>
                )}
              </span>
            )}

            {/* Meetings Switcher */}
            {!presentMode && (
              <button
                type="button"
                onClick={() => setMeetingsModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-xs font-bold transition"
              >
                <FolderKanban className="w-3.5 h-3.5 text-[#E5B94B]" />
                <span className="hidden sm:inline">{t.meetings}</span>
              </button>
            )}

            {/* Dynamic Lists Config */}
            {!presentMode && editMode && (
              <button
                type="button"
                onClick={() => setListsModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-xs font-bold transition"
              >
                <Sliders className="w-3.5 h-3.5 text-[#7DD3FC]" />
                <span className="hidden sm:inline">{t.settingsLists}</span>
              </button>
            )}

            {/* Edit / Meeting Mode Switch */}
            {!presentMode && (
              <button
                type="button"
                onClick={() => setEditMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition ${
                  editMode
                    ? "bg-[#E5B94B] text-[#061838] border-[#E5B94B]"
                    : "bg-white/10 hover:bg-white/15 text-white border-white/15"
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{editMode ? t.editMode : t.meetingMode}</span>
              </button>
            )}

            {/* Language Switcher AR / EN */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === "en" ? "ar" : "en"))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-xs font-extrabold transition"
            >
              <Languages className="w-3.5 h-3.5 text-[#7DD3FC]" />
              <span>{lang === "en" ? "العربية" : "EN"}</span>
            </button>

            {/* Presentation Fullscreen Toggle */}
            <button
              type="button"
              onClick={togglePresentMode}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                presentMode
                  ? "bg-rose-600 hover:bg-rose-700 text-white"
                  : "bg-[#0046B8] hover:bg-[#0052CC] text-white"
              }`}
            >
              {presentMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>{t.exitPresent}</span>
                </>
              ) : (
                <>
                  <Presentation className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.presentMode}</span>
                  <Maximize2 className="w-3 h-3 opacity-75 hidden sm:inline" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* 6-Section Sub Navigation Bar */}
        <div className="bg-[#081D46]/95 border-t border-white/10">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto py-1.5">
            {navItems.map((item) => {
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition ${
                    isActive
                      ? "bg-white text-[#061838] shadow-sm"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Shell */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6">
        <div
          className={`grid gap-6 items-start ${
            presentMode
              ? "grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)]"
              : "grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)]"
          }`}
        >
          {/* Left/Start Sidebar: Meeting Progress + Dynamic Topics Map */}
          <aside className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card lg:sticky lg:top-[122px] space-y-5 no-print">
            {/* Progress Ring Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#061838] to-[#0B2559] p-4 text-white flex items-center gap-4">
              <div
                className="h-16 w-16 shrink-0 rounded-full grid place-items-center relative"
                style={{
                  background: `conic-gradient(#009CE6 ${progressPct}%, rgba(255,255,255,0.16) 0)`,
                }}
              >
                <div className="h-12 w-12 rounded-full bg-[#081D46] grid place-items-center">
                  <span className="text-sm font-extrabold tabular-nums">
                    {progressPct}%
                  </span>
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  {t.meetingProgress}
                </div>
                <div className="text-lg font-extrabold tabular-nums">
                  {completedTopics} / {totalTopics} {t.topicsCount}
                </div>
                <div className="text-[11px] text-slate-300">
                  {totalReqs} {t.requirementsCount}
                </div>
              </div>
            </div>

            {/* Topics List */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  {t.nav.agenda}
                </span>
                {editMode && (
                  <button
                    type="button"
                    onClick={() => setTopicModal({ editing: null })}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0046B8] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.addTopic}
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                {activeMeeting?.topics.map((tp, idx) => {
                  const isSelected =
                    section === "requirements" && activeTopic?.id === tp.id;
                  const decided = tp.requirements.filter(
                    (r) => r.decision !== "pending"
                  ).length;
                  return (
                    <button
                      key={tp.id}
                      type="button"
                      onClick={() => handleOpenTopic(tp.id)}
                      className={`w-full text-start rounded-xl px-3 py-2.5 flex items-center gap-2.5 transition-all border ${
                        isSelected
                          ? "bg-[#EAF3FF] border-[#0046B8]/30 shadow-sm"
                          : "bg-white border-transparent hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`h-8 w-8 shrink-0 rounded-lg flex items-center justify-center text-xs font-extrabold ${
                          tp.completed
                            ? "bg-emerald-100 text-emerald-700"
                            : isSelected
                            ? "bg-[#0046B8] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {tp.completed ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          renderTopicIcon(tp.icon, "w-4 h-4")
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#061838] truncate">
                          {String(idx + 1).padStart(2, "0")} · {pickText(tp.title, lang)}
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center justify-between mt-0.5">
                          <span className="truncate">{tp.moduleTag}</span>
                          <span className="tabular-nums font-semibold">
                            {decided}/{tp.requirements.length}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-[10.5px] text-slate-400 leading-relaxed">
              {t.keyboardHint}
            </div>
          </aside>

          {/* Main Active View */}
          <main className="min-w-0">
            {activeMeeting && section === "overview" && (
              <OverviewSection
                meeting={activeMeeting}
                lang={lang}
                editMode={editMode}
                onStartAgenda={() => setSection("agenda")}
                onUpdateMeeting={updateActiveMeeting}
              />
            )}

            {activeMeeting && section === "agenda" && (
              <AgendaSection
                meeting={activeMeeting}
                lang={lang}
                editMode={editMode}
                onOpenTopic={(id) => handleOpenTopic(id)}
                onAddTopic={() => setTopicModal({ editing: null })}
                onEditTopic={(tp) => setTopicModal({ editing: tp })}
                onDeleteTopic={handleDeleteTopic}
                onMoveTopic={handleMoveTopic}
                onToggleTopicComplete={handleToggleTopicComplete}
              />
            )}

            {activeMeeting && section === "requirements" && activeTopic && (
              <TopicWorkspace
                meeting={activeMeeting}
                topic={activeTopic}
                activeReqId={activeReqId}
                lang={lang}
                editMode={editMode}
                presentMode={presentMode}
                onSelectReq={(id) => setActiveReqId(id)}
                onNextTopic={() => {
                  const idx = activeMeeting.topics.findIndex(
                    (tp) => tp.id === activeTopic.id
                  );
                  if (idx < activeMeeting.topics.length - 1) {
                    const nextTp = activeMeeting.topics[idx + 1];
                    setActiveTopicId(nextTp.id);
                    setActiveReqId(nextTp.requirements[0]?.id || null);
                  } else {
                    setSection("summary");
                  }
                }}
                onToggleTopicComplete={handleToggleTopicComplete}
                onUpdateRequirement={handleUpdateRequirement}
                onOpenAddReq={(topicId) => setReqModal({ topicId, editing: null })}
                onOpenEditReq={(topicId, req) =>
                  setReqModal({ topicId, editing: req })
                }
                onDuplicateReq={handleDuplicateReq}
                onDeleteReq={handleDeleteReq}
                onMoveReq={handleMoveReq}
              />
            )}

            {activeMeeting && section === "workflows" && (
              <ProcessLabSection
                meeting={activeMeeting}
                lang={lang}
                editMode={editMode}
                onUpdateRequirement={handleUpdateRequirement}
              />
            )}

            {activeMeeting && section === "decisions" && (
              <DecisionsBoard
                meeting={activeMeeting}
                lang={lang}
                onUpdateRequirement={handleUpdateRequirement}
                onJumpToRequirement={(topicId, reqId) =>
                  handleOpenTopic(topicId, reqId)
                }
              />
            )}

            {activeMeeting && section === "summary" && (
              <MeetingSummarySection
                meeting={activeMeeting}
                lang={lang}
                editMode={editMode}
                onUpdateMeeting={updateActiveMeeting}
              />
            )}
          </main>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-[#061838] text-slate-300 text-[11px] py-3 px-6 mt-8 no-print">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 Tatweer MEA · Fazaa Unified Digital Ecosystem</span>
          <span className="text-[#E5B94B] font-semibold">
            {lang === "ar"
              ? "جميع التصورات المقترحة تخضع لاعتماد العميل النهائي"
              : "All Proposed Implementations are Proposals pending client sign-off"}
          </span>
        </div>
      </footer>

      {/* Modals */}
      {reqModal && activeMeeting && (
        <RequirementEditorModal
          initial={reqModal.editing}
          nextCode={nextReqCode}
          configLists={activeMeeting.configLists}
          lang={lang}
          onSave={(r) => handleSaveRequirement(reqModal.topicId, r)}
          onClose={() => setReqModal(null)}
        />
      )}

      {topicModal && (
        <TopicEditorModal
          initial={topicModal.editing}
          lang={lang}
          onSave={handleSaveTopic}
          onClose={() => setTopicModal(null)}
        />
      )}

      {listsModalOpen && activeMeeting && (
        <SettingsListsModal
          lists={activeMeeting.configLists}
          lang={lang}
          onSave={(lists) =>
            updateActiveMeeting((m) => ({ ...m, configLists: lists }))
          }
          onClose={() => setListsModalOpen(false)}
        />
      )}

      {meetingsModalOpen && (
        <MeetingsManagerModal
          meetings={meetings}
          activeMeetingId={activeMeetingId}
          lang={lang}
          onSelect={(id) => {
            setActiveMeetingId(id);
            const target = meetings.find((m) => m.id === id);
            setActiveTopicId(target?.topics[0]?.id || "");
            setActiveReqId(target?.topics[0]?.requirements[0]?.id || null);
          }}
          onCreateBlank={handleCreateBlankMeeting}
          onClone={handleCloneMeeting}
          onDelete={handleDeleteMeeting}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onResetSeed={handleResetSeed}
          onClose={() => setMeetingsModalOpen(false)}
        />
      )}
    </div>
  );
}
