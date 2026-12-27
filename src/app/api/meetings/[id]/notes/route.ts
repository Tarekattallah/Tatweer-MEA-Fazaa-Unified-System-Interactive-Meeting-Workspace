import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import {
  createContextualNote,
  listAuthorizedNotes,
} from "@/lib/v2Store";
import type {
  LocalizedText,
  NoteCategory,
  NoteTargetType,
  NoteVisibility,
  WorkspaceSection,
} from "@/types/meeting";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_CATEGORIES: NoteCategory[] = [
  "general",
  "question",
  "feedback",
  "change_request",
  "concern",
  "action_item",
];

const VALID_VISIBILITIES: NoteVisibility[] = [
  "personal",
  "host_shared",
  "all_participants",
];

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id);
  if (guard.error) return guard.error;

  const notes = await listAuthorizedNotes(id, guard.user, guard.isHost);
  return NextResponse.json({ notes });
}

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id);
  if (guard.error) return guard.error;

  try {
    const body = (await request.json()) as {
      moduleId?: string;
      topicId?: string;
      requirementId?: string;
      targetSection?: WorkspaceSection;
      selectedSnippet?: string;
      targetElementType?: NoteTargetType;
      targetElementId?: string;
      targetElementTitle?: LocalizedText;
      contextTrail?: LocalizedText;
      contentVersion?: number;
      content?: string;
      category?: NoteCategory;
      visibility?: NoteVisibility;
    };

    const content = (body.content || "").trim();
    if (!content) {
      return NextResponse.json({ error: "Note content cannot be empty" }, { status: 400 });
    }
    if (!body.targetElementType || !body.targetElementId) {
      return NextResponse.json(
        { error: "targetElementType and targetElementId are required" },
        { status: 400 }
      );
    }

    const category: NoteCategory =
      body.category && VALID_CATEGORIES.includes(body.category) ? body.category : "general";
    const visibility: NoteVisibility =
      body.visibility && VALID_VISIBILITIES.includes(body.visibility)
        ? body.visibility
        : "host_shared";

    const note = await createContextualNote({
      meetingId: id,
      // Always bind to authenticated user identity + visit session version & timestamp
      authorUserId: guard.user.id,
      authorName: guard.user.fullName,
      authorInitials: guard.user.initials,
      authorRole: guard.user.role,
      visitSessionId: guard.user.currentVisit?.sessionId,
      visitVersion: guard.user.currentVisit?.visitVersion || 1,
      visitStartedAt: guard.user.currentVisit?.joinedAt || new Date().toISOString(),
      noteVersion: 1,
      revisions: [],
      moduleId: body.moduleId,
      topicId: body.topicId,
      requirementId: body.requirementId,
      targetSection: body.targetSection,
      selectedSnippet: body.selectedSnippet?.trim().slice(0, 180) || undefined,
      targetElementType: body.targetElementType,
      targetElementId: body.targetElementId,
      targetElementTitle: body.targetElementTitle || {
        en: body.targetElementId,
        ar: body.targetElementId,
      },
      contextTrail: body.contextTrail || {
        en: body.targetElementTitle?.en || body.targetElementId,
        ar: body.targetElementTitle?.ar || body.targetElementId,
      },
      contentVersion: typeof body.contentVersion === "number" ? body.contentVersion : 1,
      content,
      category,
      visibility,
      resolved: false,
    });

    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meetings/[id]/notes error:", error);
    return NextResponse.json({ error: "Failed to save note" }, { status: 500 });
  }
}
