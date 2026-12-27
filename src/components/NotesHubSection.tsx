"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  HelpCircle,
  ListTodo,
  Lock,
  MessageSquareText,
  Printer,
  Search,
  User,
  Users,
} from "lucide-react";
import type {
  ContextualNote,
  Lang,
  MeetingRecord,
  NextAction,
  NoteCategory,
  PublicUser,
  ResolvedAgendaTopic,
} from "@/types/meeting";
import {
  NOTE_CATEGORY_META,
  NOTE_VISIBILITY_META,
  pickText,
  UI_TEXT,
} from "@/lib/i18n";
import { exportNotesToExcel, type ExcelExportScope } from "@/lib/exportExcel";

type HubTab =
  | "my_notes"
  | "all_notes"
  | "by_participant"
  | "by_version"
  | "by_topic"
  | "unresolved_questions"
  | "action_items";

interface NotesHubSectionProps {
  meeting: MeetingRecord;
  agenda: ResolvedAgendaTopic[];
  notes: ContextualNote[];
  actions: NextAction[];
  currentUser: PublicUser;
  canManageMeeting: boolean;
  lang: Lang;
  initialTab?: HubTab;
  onDeepLinkNote: (note: ContextualNote) => void;
  onToggleResolved: (note: ContextualNote) => Promise<void>;
  onConvertToAction: (note: ContextualNote) => void;
}

export default function NotesHubSection({
  meeting,
  agenda,
  notes,
  actions,
  currentUser,
  canManageMeeting,
  lang,
  initialTab,
  onDeepLinkNote,
  onToggleResolved,
  onConvertToAction,
}: NotesHubSectionProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  const [activeTab, setActiveTab] = useState<HubTab>(
    initialTab || (currentUser.role === "participant" ? "my_notes" : "all_notes")
  );
  const [searchQ, setSearchQ] = useState("");
  const [filterTopicId, setFilterTopicId] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterAuthorId, setFilterAuthorId] = useState<string>("all");
  const [filterVersion, setFilterVersion] = useState<string>("all");

  const availableVersions = useMemo(() => {
    const set = new Set<number>();
    notes.forEach((n) => set.add(n.visitVersion || 1));
    return Array.from(set).sort((a, b) => a - b);
  }, [notes]);

  const formatStamp = (iso?: string) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString(isAr ? "ar-EG" : "en-GB", {
        weekday: "short",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  // Build lookup sets so we can detect orphaned/removed elements (TASK 04.03)
  const validTopicIds = useMemo(() => new Set(agenda.map((a) => a.topicId)), [agenda]);
  const validReqIds = useMemo(
    () => new Set(agenda.flatMap((a) => a.requirements.map((r) => r.id))),
    [agenda]
  );

  const authors = useMemo(() => {
    const map = new Map<string, string>();
    notes.forEach((n) => map.set(n.authorUserId, n.authorName));
    return Array.from(map.entries());
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return notes.filter((n) => {
      if (activeTab === "my_notes" && n.authorUserId !== currentUser.id) return false;
      if (
        activeTab === "unresolved_questions" &&
        !(n.category === "question" && !n.resolved)
      ) {
        return false;
      }
      if (filterTopicId !== "all" && n.topicId !== filterTopicId) return false;
      if (filterCategory !== "all" && n.category !== filterCategory) return false;
      if (filterAuthorId !== "all" && n.authorUserId !== filterAuthorId) return false;
      if (filterVersion !== "all" && String(n.visitVersion || 1) !== filterVersion) return false;
      if (q) {
        const trail = `${n.contextTrail.en} ${n.contextTrail.ar}`.toLowerCase();
        if (
          !n.content.toLowerCase().includes(q) &&
          !n.authorName.toLowerCase().includes(q) &&
          !trail.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [notes, activeTab, currentUser.id, filterTopicId, filterCategory, filterAuthorId, filterVersion, searchQ]);

  const isOrphaned = (n: ContextualNote): boolean => {
    if (n.requirementId && !validReqIds.has(n.requirementId)) return true;
    if (n.topicId && !validTopicIds.has(n.topicId)) return true;
    return false;
  };

  const handleExcelExport = (scope: ExcelExportScope) => {
    exportNotesToExcel({
      scope,
      meeting,
      agenda,
      notes,
      actions,
      currentUserId: currentUser.id,
      lang,
    });
  };

  const renderNoteCard = (note: ContextualNote) => {
    const catMeta = NOTE_CATEGORY_META[note.category];
    const visMeta = NOTE_VISIBILITY_META[note.visibility];
    const orphaned = isOrphaned(note);

    return (
      <div
        key={note.id}
        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-[#1B6CD6]/60 transition"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#0A2558] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {note.authorInitials}
            </span>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">
                {note.authorName}
              </div>
              <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-800 font-bold text-[10px]">
                  {isAr ? `الزيارة v${note.visitVersion || 1}` : `Visit v${note.visitVersion || 1}`}
                </span>
                <span>
                  {isAr ? "دخول:" : "Session:"} {formatStamp(note.visitStartedAt || note.createdAt)}
                </span>
                <span>·</span>
                <span>{formatStamp(note.createdAt)}</span>
                {(note.noteVersion || 1) > 1 && (
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                    {isAr ? `تعديل v${note.noteVersion}` : `Edit v${note.noteVersion}`}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${catMeta.badgeClass}`}
            >
              {catMeta[lang]}
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${visMeta.badgeClass}`}
            >
              {visMeta[lang]}
            </span>
            {note.resolved && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                <CheckCircle2 className="w-3 h-3" />
                {t.resolvedBadge}
              </span>
            )}
          </div>
        </div>

        {note.selectedSnippet && (
          <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-blue-50/70 border border-blue-200/70 text-xs text-[#0A2558] line-clamp-2">
            “{note.selectedSnippet}”
          </div>
        )}

        <p className="mt-3 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
          {note.content}
        </p>

        {/* Clickable Context Deep-Link Bar (TASK 04.02 & 04.03) */}
        <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onDeepLinkNote(note)}
            className="text-start inline-flex items-center gap-1.5 text-xs font-bold text-[#0052CC] hover:text-[#061838] hover:underline min-w-0"
          >
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{pickText(note.contextTrail, lang)}</span>
            <span className="no-print shrink-0 px-2 py-0.5 rounded-full bg-blue-100 text-[#061838] text-[10px] font-bold">
              {isAr ? "اذهب للمكان" : "Show Beside"}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {(note.authorUserId === currentUser.id || canManageMeeting) && (
              <button
                type="button"
                onClick={() => onToggleResolved(note)}
                className="px-2 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold hover:bg-emerald-100"
              >
                {note.resolved ? t.reopenQuestion : t.markResolved}
              </button>
            )}
            {canManageMeeting && (
              <button
                type="button"
                onClick={() => onConvertToAction(note)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-blue-200 bg-blue-50 text-[#0A2558] font-semibold hover:bg-blue-100"
              >
                <ListTodo className="w-3 h-3" />
                {t.convertToAction}
              </button>
            )}
          </div>
        </div>

        {orphaned && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{t.archivedRefWarning}</span>
          </div>
        )}
      </div>
    );
  };

  const tabs: Array<{ id: HubTab; label: string; count: number; icon: React.ReactNode }> = [
    {
      id: "my_notes",
      label: t.myNotes,
      count: notes.filter((n) => n.authorUserId === currentUser.id).length,
      icon: <Lock className="w-3.5 h-3.5" />,
    },
    {
      id: "all_notes",
      label: t.allAuthorizedNotes,
      count: notes.length,
      icon: <MessageSquareText className="w-3.5 h-3.5" />,
    },
    {
      id: "by_participant",
      label: t.notesByParticipant,
      count: authors.length,
      icon: <Users className="w-3.5 h-3.5" />,
    },
    {
      id: "by_version",
      label: isAr ? "حسب الإصدار / الزيارة" : "By Visit Version",
      count: availableVersions.length,
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
    {
      id: "by_topic",
      label: t.notesByTopic,
      count: agenda.length,
      icon: <User className="w-3.5 h-3.5" />,
    },
    {
      id: "unresolved_questions",
      label: t.unresolvedQuestions,
      count: notes.filter((n) => n.category === "question" && !n.resolved).length,
      icon: <HelpCircle className="w-3.5 h-3.5" />,
    },
    {
      id: "action_items",
      label: t.actionItemsTab,
      count: actions.length,
      icon: <ListTodo className="w-3.5 h-3.5" />,
    },
  ];

  // Groupings
  const groupedByAuthor = useMemo(() => {
    const map = new Map<string, ContextualNote[]>();
    filteredNotes.forEach((n) => {
      const list = map.get(n.authorName) || [];
      list.push(n);
      map.set(n.authorName, list);
    });
    return Array.from(map.entries());
  }, [filteredNotes]);

  const groupedByVersion = useMemo(() => {
    const map = new Map<string, ContextualNote[]>();
    filteredNotes.forEach((n) => {
      const v = n.visitVersion || 1;
      const stamp = formatStamp(n.visitStartedAt || n.createdAt);
      const key = `${n.authorName} — ${isAr ? `الزيارة v${v}` : `Visit v${v}`} (${stamp})`;
      const list = map.get(key) || [];
      list.push(n);
      map.set(key, list);
    });
    return Array.from(map.entries());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredNotes, isAr]);

  const groupedByTopic = useMemo(() => {
    const topicTitleMap = new Map(agenda.map((a) => [a.topicId, pickText(a.title, lang)]));
    const map = new Map<string, ContextualNote[]>();
    filteredNotes.forEach((n) => {
      const title = n.topicId
        ? topicTitleMap.get(n.topicId) || (isAr ? "محور مؤرشف" : "Archived Topic")
        : isAr
        ? "ملاحظات عامة للاجتماع"
        : "General Meeting Notes";
      const list = map.get(title) || [];
      list.push(n);
      map.set(title, list);
    });
    return Array.from(map.entries());
  }, [filteredNotes, agenda, lang, isAr]);

  return (
    <div className="space-y-6">
      {/* Header & Exports */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6CD6]">
            {isAr ? "مركز الملاحظات التعاوني" : "CENTRALIZED MEETING NOTES HUB"}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A2558] mt-0.5">
            {t.nav.notes}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isAr
              ? "اضغط على سياق أي ملاحظة للانتقال مباشرةً إلى المحور والمتطلب والخطوة المحددة."
              : "Click any note context trail to jump straight to the exact topic, requirement, and section."}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExcelExport("my_notes")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            {isAr ? "ملاحظاتي (Excel)" : "My Notes (.xlsx)"}
          </button>
          <button
            type="button"
            onClick={() => handleExcelExport("all_notes")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800"
          >
            <Download className="w-3.5 h-3.5" />
            {isAr ? "كل الملاحظات (Excel)" : "All Notes (.xlsx)"}
          </button>
          <button
            type="button"
            onClick={() => handleExcelExport("by_topic")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
            {isAr ? "حسب المحور (.xlsx)" : "By Topic (.xlsx)"}
          </button>
          <button
            type="button"
            onClick={() => handleExcelExport("unresolved_questions")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-800"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {isAr ? "الأسئلة (.xlsx)" : "Questions (.xlsx)"}
          </button>
          <button
            type="button"
            onClick={() => handleExcelExport("action_items")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-800"
          >
            <ListTodo className="w-3.5 h-3.5" />
            {isAr ? "المهام (.xlsx)" : "Actions (.xlsx)"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A2558] hover:bg-[#0F3E8C] text-white text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" />
            PDF
          </button>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              activeTab === tab.id
                ? "bg-[#0A2558] text-white border-[#0A2558] shadow-sm"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Filters (hidden on Action Items tab) */}
      {activeTab !== "action_items" && (
        <div className="no-print bg-white rounded-2xl border border-slate-200 p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute top-2.5 start-3" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1B6CD6]"
            />
          </div>
          <select
            value={filterTopicId}
            onChange={(e) => setFilterTopicId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="all">{isAr ? "كل المحاور" : "All Topics"}</option>
            {agenda.map((a) => (
              <option key={a.topicId} value={a.topicId}>
                {pickText(a.title, lang)}
              </option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="all">{isAr ? "كل التصنيفات" : "All Categories"}</option>
            {(Object.keys(NOTE_CATEGORY_META) as NoteCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {NOTE_CATEGORY_META[cat][lang]}
              </option>
            ))}
          </select>
          <select
            value={filterAuthorId}
            onChange={(e) => setFilterAuthorId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="all">{isAr ? "كل المشاركين" : "All Participants"}</option>
            {authors.map(([uid, name]) => (
              <option key={uid} value={uid}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={filterVersion}
            onChange={(e) => setFilterVersion(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            <option value="all">{isAr ? "كل الإصدارات / الزيارات" : "All Visit Versions"}</option>
            {availableVersions.map((v) => (
              <option key={v} value={String(v)}>
                {isAr ? `الزيارة v${v}` : `Visit v${v}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Content Views */}
      {activeTab === "action_items" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actions.length === 0 ? (
            <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.noItems}
            </div>
          ) : (
            actions.map((act) => (
              <div
                key={act.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#0A2558]">
                    {pickText(act.title, lang)}
                  </h4>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                      act.priority === "high"
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : act.priority === "medium"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {act.priority}
                  </span>
                </div>
                {act.description && (
                  <p className="text-xs text-slate-600 mt-1.5">
                    {pickText(act.description, lang)}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                  <span>
                    <strong>{t.owner}:</strong> {act.owner}
                  </span>
                  <span>
                    <strong>{t.dueDate}:</strong> {act.dueDate}
                  </span>
                  {act.relatedReqCode && (
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0F3E8C] font-mono font-bold">
                      {act.relatedReqCode}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : activeTab === "by_participant" ? (
        <div className="space-y-5">
          {groupedByAuthor.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.noItems}
            </div>
          ) : (
            groupedByAuthor.map(([authorName, authorNotes]) => (
              <div key={authorName} className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#0A2558]">{authorName}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
                    {authorNotes.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {authorNotes.map(renderNoteCard)}
                </div>
              </div>
            ))
          )}
        </div>
      ) : activeTab === "by_version" ? (
        <div className="space-y-5">
          {groupedByVersion.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.noItems}
            </div>
          ) : (
            groupedByVersion.map(([versionLabel, verNotes]) => (
              <div key={versionLabel} className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#0A2558]">{versionLabel}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-semibold">
                    {verNotes.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {verNotes.map(renderNoteCard)}
                </div>
              </div>
            ))
          )}
        </div>
      ) : activeTab === "by_topic" ? (
        <div className="space-y-5">
          {groupedByTopic.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.noItems}
            </div>
          ) : (
            groupedByTopic.map(([topicTitle, topicNotes]) => (
              <div key={topicTitle} className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#0A2558]">{topicTitle}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-[#0A2558] font-semibold">
                    {topicNotes.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {topicNotes.map(renderNoteCard)}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredNotes.length === 0 ? (
            <div className="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              {t.noItems}
            </div>
          ) : (
            filteredNotes.map(renderNoteCard)
          )}
        </div>
      )}
    </div>
  );
}
