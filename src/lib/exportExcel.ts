import * as XLSX from "xlsx";
import { NOTE_CATEGORY_META, NOTE_VISIBILITY_META, pickText } from "@/lib/i18n";
import type {
  ContextualNote,
  Lang,
  MeetingRecord,
  NextAction,
  ResolvedAgendaTopic,
} from "@/types/meeting";

export type ExcelExportScope =
  | "my_notes"
  | "all_notes"
  | "by_topic"
  | "unresolved_questions"
  | "action_items";

function formatDate(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-GB", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function exportNotesToExcel(params: {
  scope: ExcelExportScope;
  meeting: MeetingRecord;
  agenda: ResolvedAgendaTopic[];
  notes: ContextualNote[];
  actions: NextAction[];
  currentUserId: string;
  lang: Lang;
}): void {
  const { scope, meeting, agenda, notes, actions, currentUserId, lang } = params;
  const wb = XLSX.utils.book_new();
  const topicMap = new Map(agenda.map((t) => [t.topicId, pickText(t.title, lang)]));

  const mapNoteRow = (n: ContextualNote) => ({
    "Note ID": n.id,
    Author: n.authorName,
    Role: n.authorRole,
    "Visit Version": `v${n.visitVersion || 1}`,
    "Visit Entry Date & Time": formatDate(n.visitStartedAt || n.createdAt),
    "Note Edit Version": `v${n.noteVersion || 1}`,
    "Previous Versions": n.revisions?.length || 0,
    Category: NOTE_CATEGORY_META[n.category]?.[lang] || n.category,
    Visibility: NOTE_VISIBILITY_META[n.visibility]?.[lang] || n.visibility,
    Topic: n.topicId ? topicMap.get(n.topicId) || n.topicId : "General",
    "Element Type": n.targetElementType,
    "Element / Context": pickText(n.contextTrail, lang),
    Note: n.content,
    Resolved: n.resolved ? "Yes" : "No",
    "Note Created At": formatDate(n.createdAt),
    "Note Updated At": formatDate(n.updatedAt),
  });

  if (scope === "action_items") {
    const rows = actions.map((a) => ({
      "Action ID": a.id,
      Title: pickText(a.title, lang),
      Description: a.description ? pickText(a.description, lang) : "",
      Owner: a.owner,
      Priority: a.priority.toUpperCase(),
      Status: a.status,
      "Due Date": a.dueDate,
      "Related Requirement": a.relatedReqCode || "",
      "Related Note ID": a.relatedNoteId || "",
    }));
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Message: "No action items" }]);
    XLSX.utils.book_append_sheet(wb, ws, "Action Items");
  } else if (scope === "by_topic") {
    const grouped = new Map<string, ContextualNote[]>();
    notes.forEach((n) => {
      const key = n.topicId ? topicMap.get(n.topicId) || "Other" : "General";
      const list = grouped.get(key) || [];
      list.push(n);
      grouped.set(key, list);
    });
    if (grouped.size === 0) {
      const ws = XLSX.utils.json_to_sheet([{ Message: "No notes available" }]);
      XLSX.utils.book_append_sheet(wb, ws, "Notes by Topic");
    } else {
      let idx = 1;
      grouped.forEach((topicNotes, topicTitle) => {
        const safeName = `${idx}-${topicTitle.replace(/[\\/?*[\]:]/g, "")}`.slice(0, 31);
        const ws = XLSX.utils.json_to_sheet(topicNotes.map(mapNoteRow));
        XLSX.utils.book_append_sheet(wb, ws, safeName);
        idx++;
      });
    }
  } else {
    let filtered = notes;
    let sheetName = "All Authorized Notes";
    if (scope === "my_notes") {
      filtered = notes.filter((n) => n.authorUserId === currentUserId);
      sheetName = "My Notes";
    } else if (scope === "unresolved_questions") {
      filtered = notes.filter((n) => n.category === "question" && !n.resolved);
      sheetName = "Unresolved Questions";
    }
    const rows = filtered.map(mapNoteRow);
    const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ Message: "No matching notes" }]);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  const slug = (meeting.id || "fazaa-meeting").replace(/[^a-zA-Z0-9-_]/g, "-");
  XLSX.writeFile(wb, `${slug}-${scope}-${new Date().toISOString().slice(0, 10)}.xlsx`);
}
