"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  ListTodo,
  Lock,
  MessageSquarePlus,
  Pencil,
  Search,
  Send,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type {
  ContextualNote,
  Lang,
  NoteCategory,
  NoteVisibility,
  PublicUser,
} from "@/types/meeting";
import type { NoteTargetContext } from "@/components/NoteTrigger";
import {
  NOTE_CATEGORY_META,
  NOTE_VISIBILITY_META,
  pickText,
  UI_TEXT,
} from "@/lib/i18n";

interface NotesDrawerProps {
  open: boolean;
  target: NoteTargetContext | null;
  notes: ContextualNote[];
  currentUser: PublicUser;
  canManageMeeting: boolean;
  lang: Lang;
  highlightedNoteId?: string | null;
  onClose: () => void;
  onDraftDirtyChange?: (dirty: boolean) => void;
  onCreateNote: (payload: {
    target: NoteTargetContext;
    content: string;
    category: NoteCategory;
    visibility: NoteVisibility;
  }) => Promise<boolean>;
  onUpdateNote: (
    noteId: string,
    patch: Partial<Pick<ContextualNote, "content" | "category" | "visibility" | "resolved">>
  ) => Promise<boolean>;
  onDeleteNote: (noteId: string) => Promise<boolean>;
  onConvertToAction?: (note: ContextualNote) => void;
}

const CATEGORIES: NoteCategory[] = [
  "general",
  "question",
  "feedback",
  "change_request",
  "concern",
  "action_item",
];

const VISIBILITIES: NoteVisibility[] = ["personal", "host_shared", "all_participants"];

export default function NotesDrawer({
  open,
  target,
  notes,
  currentUser,
  canManageMeeting,
  lang,
  highlightedNoteId,
  onClose,
  onDraftDirtyChange,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onConvertToAction,
}: NotesDrawerProps) {
  const t = UI_TEXT[lang];
  const isAr = lang === "ar";

  const [draft, setDraft] = useState("");
  const [category, setCategory] = useState<NoteCategory>("general");
  const [visibility, setVisibility] = useState<NoteVisibility>("host_shared");
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [filterQ, setFilterQ] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [editCategory, setEditCategory] = useState<NoteCategory>("general");
  const [editVisibility, setEditVisibility] = useState<NoteVisibility>("host_shared");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    onDraftDirtyChange?.(open && (draft.trim().length > 0 || editingId !== null));
  }, [open, draft, editingId, onDraftDirtyChange]);

  const elementNotes = useMemo(() => {
    if (!target) return [];
    const q = filterQ.trim().toLowerCase();
    return notes.filter((n) => {
      if (n.targetElementId !== target.targetElementId) return false;
      if (!q) return true;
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

  return (
        n.content.toLowerCase().includes(q) ||
        n.authorName.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
      );
    });
  }, [notes, target, filterQ]);

  if (!open || !target) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setSaving(true);
    setSaveFeedback(null);
    const ok = await onCreateNote({
      target,
      content: draft.trim(),
      category,
      visibility,
    });
    setSaving(false);
    if (ok) {
      setDraft("");
      setSaveFeedback(isAr ? "تم حفظ الملاحظة" : "Note saved");
      setTimeout(() => setSaveFeedback(null), 2500);
    } else {
      setSaveFeedback(isAr ? "تعذّر حفظ الملاحظة" : "Save failed — please retry");
    }
  };

  const handleSaveEdit = async (noteId: string) => {
    if (!editContent.trim()) return;
    setSaving(true);
    const ok = await onUpdateNote(noteId, {
      content: editContent.trim(),
      category: editCategory,
      visibility: editVisibility,
    });
    setSaving(false);
    if (ok) {
      setEditingId(null);
      setSaveFeedback(isAr ? "تم تحديث الملاحظة" : "Note updated");
      setTimeout(() => setSaveFeedback(null), 2200);
    }
  };

  const visIcon = (v: NoteVisibility) => {
    if (v === "personal") return <Lock className="w-3.5 h-3.5" />;
    if (v === "host_shared") return <Eye className="w-3.5 h-3.5" />;
    return <Users className="w-3.5 h-3.5" />;
  };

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-slate-950/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        dir={isAr ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:w-[440px] lg:w-[480px] max-h-[90vh] md:max-h-full bg-white shadow-2xl rounded-t-2xl md:rounded-none flex flex-col overflow-hidden border-t md:border-t-0 md:border-s border-slate-200"
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#0A2558] text-white flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#E5B94B]">
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>{t.notesPanelTitle}</span>
              <span className="px-1.5 py-0.5 rounded bg-white/15 text-white">
                {elementNotes.length}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold mt-1 truncate">
              {pickText(target.targetElementTitle, lang)}
            </h3>
            <p className="text-[11px] text-blue-200/85 mt-0.5 line-clamp-2">
              {pickText(target.contextTrail, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition shrink-0"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Note Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-b border-slate-200 bg-slate-50/80 space-y-3 shrink-0"
        >
          <textarea
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              isAr
                ? "اكتب ملاحظتك أو سؤالك هنا بدون مقاطعة العرض..."
                : "Write your contextual note, question, or feedback without interrupting the presentation..."
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B6CD6] resize-none"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {isAr ? "تصنيف الملاحظة" : "Category"}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoteCategory)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {NOTE_CATEGORY_META[c][lang]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                {isAr ? "خصوصية الظهور" : "Visibility"}
              </label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as NoteVisibility)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800"
              >
                {VISIBILITIES.map((v) => (
                  <option key={v} value={v}>
                    {NOTE_VISIBILITY_META[v][lang]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
            <div className="inline-flex items-center gap-1.5">
              {visIcon(visibility)}
              <span>
                {isAr
                  ? NOTE_VISIBILITY_META[visibility].descAr
                  : NOTE_VISIBILITY_META[visibility].descEn}
              </span>
            </div>
            <button
              type="submit"
              disabled={saving || !draft.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0A2558] hover:bg-[#0F3E8C] text-white text-xs font-semibold transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {saving ? t.saving : t.save}
            </button>
          </div>

          {saveFeedback && (
            <div className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{saveFeedback}</span>
            </div>
          )}
        </form>

        {/* Search existing notes on this element */}
        {notes.some((n) => n.targetElementId === target.targetElementId) && (
          <div className="px-4 py-2 border-b border-slate-100 bg-white shrink-0">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute top-2.5 start-2.5" />
              <input
                type="text"
                value={filterQ}
                onChange={(e) => setFilterQ(e.target.value)}
                placeholder={isAr ? "ابحث في ملاحظات هذا العنصر..." : "Filter notes on this element..."}
                className="w-full ps-8 pe-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1B6CD6]"
              />
            </div>
          </div>
        )}

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40">
          {elementNotes.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              {isAr
                ? "لا توجد ملاحظات على هذا العنصر بعد. أضف أول ملاحظة أعلاه."
                : "No notes on this element yet. Add your first note above."}
            </div>
          ) : (
            elementNotes.map((note) => {
              const isAuthor = note.authorUserId === currentUser.id;
              const isEditing = editingId === note.id;
              const isHighlighted = highlightedNoteId === note.id;
              const catMeta = NOTE_CATEGORY_META[note.category];
              const visMeta = NOTE_VISIBILITY_META[note.visibility];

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

  return (
                <div
                  key={note.id}
                  className={`p-3.5 rounded-xl bg-white border transition ${
                    isHighlighted
                      ? "border-[#1B6CD6] ring-2 ring-blue-200"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#0A2558] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        {note.authorInitials}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {note.authorName}
                          {isAuthor && (
                            <span className="ms-1.5 text-[10px] font-semibold text-blue-600">
                              ({isAr ? "أنت" : "You"})
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-800 font-bold">
                            {isAr ? `الزيارة v${note.visitVersion || 1}` : `Visit v${note.visitVersion || 1}`}
                          </span>
                          <span>{formatStamp(note.visitStartedAt || note.createdAt)}</span>
                          {(note.noteVersion || 1) > 1 && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                              {isAr ? `تعديل #${note.noteVersion}` : `Edit v${note.noteVersion}`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${catMeta.badgeClass}`}
                      >
                        {catMeta[lang]}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${visMeta.badgeClass}`}
                      >
                        {visIcon(note.visibility)}
                        {visMeta[lang]}
                      </span>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-3 space-y-2">
                      <textarea
                        rows={3}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value as NoteCategory)}
                          className="px-2 py-1 rounded-lg border border-slate-300 text-xs"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {NOTE_CATEGORY_META[c][lang]}
                            </option>
                          ))}
                        </select>
                        <select
                          value={editVisibility}
                          onChange={(e) => setEditVisibility(e.target.value as NoteVisibility)}
                          className="px-2 py-1 rounded-lg border border-slate-300 text-xs"
                        >
                          {VISIBILITIES.map((v) => (
                            <option key={v} value={v}>
                              {NOTE_VISIBILITY_META[v][lang]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-600"
                        >
                          {t.cancel}
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleSaveEdit(note.id)}
                          className="px-3 py-1 rounded-lg bg-[#0A2558] text-white text-xs font-semibold"
                        >
                          {t.save}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="mt-2.5 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                        {note.content}
                      </p>
                      {note.revisions && note.revisions.length > 0 && (
                        <details className="mt-2 text-[11px] text-slate-500 bg-slate-50 rounded-lg p-2 border border-slate-200/70">
                          <summary className="cursor-pointer font-semibold text-slate-600">
                            {isAr
                              ? `الإصدارات السابقة للملاحظة (${note.revisions.length})`
                              : `Previous Note Versions (${note.revisions.length})`}
                          </summary>
                          <div className="mt-1.5 space-y-1.5">
                            {note.revisions.map((rev, rIdx) => (
                              <div key={rIdx} className="pt-1 border-t border-slate-200/70">
                                <div className="text-[10px] font-bold text-slate-500">
                                  v{rev.version} · {formatStamp(rev.editedAt)}
                                </div>
                                <div className="text-slate-600">{rev.content}</div>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </>
                  )}

                  {note.resolved && (
                    <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>
                        {t.resolvedBadge}
                        {note.resolvedBy ? ` · ${note.resolvedBy}` : ""}
                      </span>
                    </div>
                  )}

                  {/* Footer Actions */}
                  {!isEditing && (
                    <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2">
                        {(isAuthor || canManageMeeting) && (
                          <button
                            type="button"
                            onClick={() => onUpdateNote(note.id, { resolved: !note.resolved })}
                            className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {note.resolved ? t.reopenQuestion : t.markResolved}
                          </button>
                        )}
                        {canManageMeeting && onConvertToAction && (
                          <button
                            type="button"
                            onClick={() => onConvertToAction(note)}
                            className="inline-flex items-center gap-1 text-[#0F3E8C] hover:underline font-medium"
                          >
                            <ListTodo className="w-3.5 h-3.5" />
                            {t.convertToAction}
                          </button>
                        )}
                      </div>

                      {isAuthor && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(note.id);
                              setEditContent(note.content);
                              setEditCategory(note.category);
                              setEditVisibility(note.visibility);
                            }}
                            className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteId === note.id ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={async () => {
                                  await onDeleteNote(note.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold"
                              >
                                {isAr ? "تأكيد الحذف" : "Confirm"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px]"
                              >
                                {t.cancel}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(note.id)}
                              className="p-1 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                              title="Delete"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
