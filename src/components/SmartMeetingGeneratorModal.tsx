"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckSquare,
  FlaskConical,
  Layers,
  Loader2,
  Monitor,
  Search,
  Sparkles,
  Square,
  Users,
  Wand2,
  X,
} from "lucide-react";
import type { Lang, MeetingRecord } from "@/types/meeting";
import type { CatalogPersona, CatalogStory } from "@/lib/storyCatalog";

interface CatalogResponse {
  stats: {
    excelStories: number;
    liveDiscoveries: number;
    totalStories: number;
    totalTestCases: number;
    totalRules: number;
    totalPersonas: number;
  };
  personas: CatalogPersona[];
  epics: string[];
  modules: string[];
  stories: CatalogStory[];
}

interface SmartMeetingGeneratorModalProps {
  open: boolean;
  lang: Lang;
  onClose: () => void;
  onGenerated: (meeting: MeetingRecord, summary: {
    topicsCount: number;
    requirementsCount: number;
    personasCount: number;
    testCasesCount: number;
    screenshotsCount: number;
  }) => Promise<void>;
}

export default function SmartMeetingGeneratorModal({
  open,
  lang,
  onClose,
  onGenerated,
}: SmartMeetingGeneratorModalProps) {
  const isAr = lang === "ar";
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [activePersonaFilter, setActivePersonaFilter] = useState<string>("all");
  const [activeModuleFilter, setActiveModuleFilter] = useState<string>("all");
  const [onlyLiveFilter, setOnlyLiveFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Selected story IDs
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Meeting packaging options
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [objectiveEn, setObjectiveEn] = useState("");
  const [meetingDate, setMeetingDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [groupBy, setGroupBy] = useState<"persona" | "feature" | "module">(
    "persona"
  );
  const [includeScreenshots, setIncludeScreenshots] = useState(true);
  const [includeTestCases, setIncludeTestCases] = useState(true);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (catalog) return;
    let active = true;
    setLoading(true);
    fetch("/api/catalog", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Failed to load catalog");
        }
        return res.json();
      })
      .then((data: CatalogResponse) => {
        if (active) setCatalog(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load catalog");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, catalog]);

  const filteredStories = useMemo(() => {
    if (!catalog) return [];
    const q = searchQuery.trim().toLowerCase();
    return catalog.stories.filter((s) => {
      if (onlyLiveFilter && s.origin !== "live_discovery") return false;
      if (activePersonaFilter !== "all" && s.personaId !== activePersonaFilter) {
        return false;
      }
      if (activeModuleFilter !== "all" && s.moduleTag !== activeModuleFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${s.storyId} ${s.title} ${s.personaNameEn} ${s.personaNameAr} ${s.moduleTag} ${s.feature} ${s.epic} ${s.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    catalog,
    activePersonaFilter,
    activeModuleFilter,
    onlyLiveFilter,
    searchQuery,
  ]);

  const selectedSummary = useMemo(() => {
    if (!catalog) {
      return { count: 0, personas: 0, testCases: 0, liveCount: 0, modules: [] as string[] };
    }
    const chosen = catalog.stories.filter((s) => selectedIds.has(s.storyId));
    return {
      count: chosen.length,
      personas: new Set(chosen.map((s) => s.personaId)).size,
      testCases: chosen.reduce((acc, s) => acc + s.testCases.length, 0),
      liveCount: chosen.filter((s) => s.origin === "live_discovery").length,
      modules: Array.from(new Set(chosen.map((s) => s.moduleTag))),
    };
  }, [catalog, selectedIds]);

  if (!open) return null;

  const toggleStory = (storyId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(storyId)) next.delete(storyId);
      else next.add(storyId);
      return next;
    });
  };

  const selectPersonaAll = (personaId: string) => {
    if (!catalog) return;
    const matching = catalog.stories.filter((s) => s.personaId === personaId);
    const allSelected = matching.every((s) => selectedIds.has(s.storyId));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const s of matching) {
        if (allSelected) next.delete(s.storyId);
        else next.add(s.storyId);
      }
      return next;
    });
  };

  const selectFilteredAll = () => {
    const allSelected =
      filteredStories.length > 0 &&
      filteredStories.every((s) => selectedIds.has(s.storyId));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const s of filteredStories) {
        if (allSelected) next.delete(s.storyId);
        else next.add(s.storyId);
      }
      return next;
    });
  };

  const selectAllStories = () => {
    if (!catalog) return;
    setOnlyLiveFilter(false);
    setActivePersonaFilter("all");
    setActiveModuleFilter("all");
    setSearchQuery("");
    setSelectedIds(new Set(catalog.stories.map((story) => story.storyId)));
  };

  const selectLiveDiscoveries = () => {
    if (!catalog) return;
    setOnlyLiveFilter(true);
    setActivePersonaFilter("all");
    setActiveModuleFilter("all");
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const s of catalog.stories) {
        if (s.origin === "live_discovery") next.add(s.storyId);
      }
      return next;
    });
  };

  const handleGenerate = async () => {
    if (selectedIds.size === 0) {
      setError(
        isAr
          ? "اختر قصة مستخدم واحدة على الأقل أو دور (Persona) قبل توليد الاجتماع."
          : "Select at least one User Story or Persona before generating the meeting."
      );
      return;
    }
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/meetings/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleEn: titleEn.trim() || undefined,
          titleAr: titleAr.trim() || undefined,
          objectiveEn: objectiveEn.trim() || undefined,
          meetingDate,
          selectedStoryIds: Array.from(selectedIds),
          groupBy,
          includeScreenshots,
          includeTestCases,
          // New packages stay private until the admin reviews and publishes them.
          status: "draft",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate meeting");
      }
      await onGenerated(data.meeting, data.summary);
      setSelectedIds(new Set());
      setTitleEn("");
      setTitleAr("");
      setObjectiveEn("");
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate meeting");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-5 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-gradient-to-r from-[#0d1f3c] via-[#132c52] to-[#1a56db] px-5 py-4 text-white">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Wand2 className="h-4 w-4" />
              <span>
                {isAr
                  ? "مولّد الاجتماعات الذكي حسب الـ Personas و User Stories"
                  : "Smart Persona & User Story Meeting Generator"}
              </span>
            </div>
            <h2 className="mt-1 text-lg font-extrabold">
              {isAr
                ? "اختر الأدوار أو قصص المستخدم لإنشاء اجتماع مستقل ومجهز بالكامل"
                : "Select Personas, Modules, or User Stories to Auto-Build an Isolated Meeting"}
            </h2>
            {catalog && (
              <p className="mt-0.5 text-xs text-blue-100/90">
                {isAr
                  ? `الكتالوج المحدّث: ${catalog.stats.excelStories} قصة من الإكسيل + ${catalog.stats.liveDiscoveries} اكتشافات حيّة بالموقع • ${catalog.stats.totalTestCases} Test Case • ${catalog.stats.totalRules} قاعدة عمل • ${catalog.stats.totalPersonas} Persona`
                  : `Loaded Catalog: ${catalog.stats.excelStories} Excel Stories + ${catalog.stats.liveDiscoveries} Live Portal Discoveries · ${catalog.stats.totalTestCases} Test Cases · ${catalog.stats.totalRules} Rules · ${catalog.stats.totalPersonas} Personas`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Meeting Metadata & Packaging Controls */}
        <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "عنوان الاجتماع (اختياري — يُولَّد تلقائياً)" : "Meeting Title (EN — auto if blank)"}
            </label>
            <input
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder={isAr ? "مثال: مراجعة مسار التاجر والعروض" : "e.g. Merchant Onboarding & Offers Flow Review"}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#1a56db] focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "العنوان بالعربية (اختياري)" : "Meeting Title (AR — optional)"}
            </label>
            <input
              dir="rtl"
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: مراجعة مسار التاجر والعروض"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#1a56db] focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "تاريخ الاجتماع" : "Meeting Date"}
            </label>
            <input
              type="date"
              value={meetingDate}
              onChange={(e) => setMeetingDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
            />
          </div>
          <div className="md:col-span-3">
            <label className="mb-1 block text-[11px] font-bold text-slate-600">
              {isAr ? "تجميع محاور الأجندة حسب" : "Group Agenda Topics By"}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 rounded-lg bg-white p-1 border border-slate-200">
              {(
                [
                  { id: "persona", en: "Persona", ar: "الدور" },
                  { id: "feature", en: "Flow", ar: "المسار" },
                  { id: "module", en: "Module", ar: "الوحدة" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGroupBy(opt.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-bold transition ${
                    groupBy === opt.id
                      ? "bg-[#0d1f3c] text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {isAr ? opt.ar : opt.en}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={includeScreenshots}
                  onChange={(e) => setIncludeScreenshots(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#1a56db]"
                />
                <Monitor className="h-3.5 w-3.5 text-[#1a56db]" />
                <span>
                  {isAr
                    ? "إرفاق لقطات الشاشة الحية المشروحة تلقائياً"
                    : "Auto-attach annotated live portal screenshots"}
                </span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={includeTestCases}
                  onChange={(e) => setIncludeTestCases(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#1a56db]"
                />
                <FlaskConical className="h-3.5 w-3.5 text-emerald-600" />
                <span>
                  {isAr
                    ? "تضمين حالات الاختبار (Test Cases) وقواعد العمل"
                    : "Include linked Test Cases & Business Rules"}
                </span>
              </label>
            </div>

            <button
              type="button"
              onClick={selectLiveDiscoveries}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {isAr
                  ? "+ تحديد الاكتشافات الحية وملاحظات الـ QA (6)"
                  : "+ Pick Live Site Discoveries & QA Findings (6)"}
              </span>
            </button>
          </div>
        </div>

        {/* Main Body: Left Personas Sidebar + Right Story Checklist */}
        {loading ? (
          <div className="flex flex-1 items-center justify-center py-16 text-slate-500">
            <Loader2 className="me-2 h-5 w-5 animate-spin text-[#1a56db]" />
            <span className="text-sm font-semibold">
              {isAr ? "جاري تحميل كتالوج قصص فزعة..." : "Loading Fazaa User Stories catalog..."}
            </span>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
            {/* Left: Personas Panel */}
            <div className="flex flex-col border-b border-slate-200 bg-slate-50/70 lg:col-span-4 lg:border-b-0 lg:border-e overflow-y-auto max-h-[34vh] lg:max-h-none p-3 space-y-2">
              <div className="flex items-center justify-between px-1">
                <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  <Users className="h-3.5 w-3.5 text-[#1a56db]" />
                  {isAr ? "الأدوار (Personas)" : "Personas & Roles"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActivePersonaFilter("all");
                    setOnlyLiveFilter(false);
                  }}
                  className="text-[11px] font-bold text-[#1a56db] hover:underline"
                >
                  {isAr ? "عرض الكل" : "Show All"}
                </button>
              </div>

              {(catalog?.personas || []).map((p) => {
                const personaStories = (catalog?.stories || []).filter(
                  (s) => s.personaId === p.id
                );
                const selectedInPersona = personaStories.filter((s) =>
                  selectedIds.has(s.storyId)
                ).length;
                const isActive = activePersonaFilter === p.id && !onlyLiveFilter;

                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border p-2.5 transition ${
                      isActive
                        ? "border-[#1a56db] bg-blue-50/80 shadow-sm"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOnlyLiveFilter(false);
                          setActivePersonaFilter(isActive ? "all" : p.id);
                        }}
                        className="min-w-0 flex-1 text-start"
                      >
                        <div className="text-xs font-bold text-[#0d1f3c] leading-snug">
                          {isAr ? p.nameAr : p.nameEn}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {p.portal} · {p.storyCount} {isAr ? "قصة" : "stories"}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => selectPersonaAll(p.id)}
                        className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                          selectedInPersona === personaStories.length &&
                          personaStories.length > 0
                            ? "bg-emerald-600 text-white"
                            : selectedInPersona > 0
                            ? "bg-[#1a56db] text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {selectedInPersona > 0
                          ? `${selectedInPersona}/${personaStories.length}`
                          : isAr
                          ? "+ الكل"
                          : "+ All"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: Modules + Search + Stories List */}
            <div className="flex min-h-0 flex-col lg:col-span-8">
              {/* Filter Bar */}
              <div className="space-y-2 border-b border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        isAr
                          ? "ابحث برقم القصة (US-M01-01) أو اسم المسار أو القاعدة..."
                          : "Search by Story ID (US-M01-01, LIVE-QA-01), feature, or keyword..."
                      }
                      className="w-full rounded-lg border border-slate-300 py-1.5 ps-9 pe-3 text-xs text-slate-900 focus:border-[#1a56db] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={selectFilteredAll}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1a56db]/30 bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1a56db] hover:bg-blue-100"
                  >
                    <CheckSquare className="h-3.5 w-3.5" />
                    <span>
                      {isAr
                        ? `تحديد/إلغاء الظاهر (${filteredStories.length})`
                        : `Toggle Visible (${filteredStories.length})`}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={selectAllStories}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>
                      {isAr
                        ? `تحديد كل القصص (${catalog?.stories.length || 0})`
                        : `Select All Stories (${catalog?.stories.length || 0})`}
                    </span>
                  </button>
                  {selectedIds.size > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedIds(new Set())}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      {isAr ? "مسح التحديد" : "Clear"}
                    </button>
                  )}
                </div>

                {/* Module Chips */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModuleFilter("all");
                      setOnlyLiveFilter(false);
                    }}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                      activeModuleFilter === "all" && !onlyLiveFilter
                        ? "bg-[#0d1f3c] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {isAr ? "كل الوحدات" : "All Modules"}
                  </button>
                  {(catalog?.modules || []).map((mod) => (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => {
                        setOnlyLiveFilter(false);
                        setActiveModuleFilter(
                          activeModuleFilter === mod ? "all" : mod
                        );
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                        activeModuleFilter === mod
                          ? "bg-[#1a56db] text-white"
                          : mod.startsWith("LIVE")
                          ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {mod}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stories List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {filteredStories.map((story) => {
                  const checked = selectedIds.has(story.storyId);
                  return (
                    <button
                      key={story.storyId}
                      type="button"
                      onClick={() => toggleStory(story.storyId)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3 text-start transition ${
                        checked
                          ? "border-[#1a56db] bg-blue-50/60 shadow-sm"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div className="mt-0.5 shrink-0 text-[#1a56db]">
                        {checked ? (
                          <CheckSquare className="h-4 w-4" />
                        ) : (
                          <Square className="h-4 w-4 text-slate-300" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-[#0d1f3c] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                            {story.storyId}
                          </span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                            {story.moduleTag}
                          </span>
                          <span className="rounded bg-blue-100/80 px-1.5 py-0.5 text-[10px] font-semibold text-[#1a56db]">
                            {isAr ? story.personaNameAr : story.personaNameEn}
                          </span>
                          {story.origin === "live_discovery" && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              {isAr ? "اكتشاف حي" : "Live Site"}
                            </span>
                          )}
                          {story.testCases.length > 0 && (
                            <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                              {story.testCases.length} TCs
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs font-bold text-[#0d1f3c]">
                          {story.title}
                        </div>
                        <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                          {story.description}
                        </div>
                        {story.feature && (
                          <div className="mt-1 flex items-center gap-1 text-[10px] font-medium text-slate-400">
                            <Layers className="h-3 w-3" />
                            <span>{story.feature}</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
                {filteredStories.length === 0 && (
                  <div className="py-10 text-center text-xs text-slate-500">
                    {isAr
                      ? "لا توجد قصص مطابقة للفلتر الحالي."
                      : "No stories match the current filter."}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3">
          <div className="text-xs">
            {error ? (
              <span className="font-bold text-rose-600">{error}</span>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-slate-700">
                <span className="rounded-full bg-[#0d1f3c] px-2.5 py-0.5 font-bold text-white">
                  {selectedSummary.count} {isAr ? "قصة مختارة" : "Stories"}
                </span>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 font-semibold text-[#1a56db]">
                  {selectedSummary.personas} {isAr ? "Persona" : "Personas"}
                </span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-700">
                  {selectedSummary.testCases} {isAr ? "Test Case" : "Test Cases"}
                </span>
                {selectedSummary.liveCount > 0 && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                    {selectedSummary.liveCount} {isAr ? "اكتشاف حي" : "Live"}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              {isAr ? "إلغاء" : "Cancel"}
            </button>
            <button
              type="button"
              disabled={generating || selectedIds.size === 0}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#0d1f3c] to-[#1a56db] px-5 py-2 text-xs font-extrabold text-white shadow-md hover:opacity-95 disabled:opacity-50"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              <span>
                {generating
                  ? isAr
                    ? "جاري إنشاء حزمة الاجتماع..."
                    : "Generating Meeting Package..."
                  : isAr
                  ? "إنشاء اجتماع مخصص بهذه الأجندة"
                  : "Create Dedicated Meeting Package"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
