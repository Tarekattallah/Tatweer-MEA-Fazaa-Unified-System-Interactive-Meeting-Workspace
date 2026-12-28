import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import {
  createContextualNote,
  getMeetingRecord,
  listAuthorizedNotes,
} from "@/lib/v2Store";
import type {
  LocalizedText,
  NoteCategory,
  NoteTargetType,
  NoteVisibility,
  WorkspaceSection,
} from "@/types/meeting";
import { isLocalizedText, isOneOf, isValidId, VALID_NOTE_CATEGORIES, VALID_NOTE_TARGET_TYPES, VALID_NOTE_VISIBILITIES } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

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

  const meeting = await getMeetingRecord(id);
  if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
  if (meeting.status === "completed" || meeting.status === "archived") {
    return NextResponse.json(
      { error: "Completed or archived meetings are read-only" },
      { status: 409 }
    );
  }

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
    if (content.length > 10000) {
      return NextResponse.json({ error: "Note content is too long" }, { status: 400 });
    }
    if (!isOneOf(body.targetElementType, VALID_NOTE_TARGET_TYPES) || !isValidId(body.targetElementId)) {
      return NextResponse.json(
        { error: "targetElementType and targetElementId are required" },
        { status: 400 }
      );
    }
    if (body.targetElementId.length > 200) {
      return NextResponse.json({ error: "Invalid target element" }, { status: 400 });
    }
    if (body.targetElementTitle !== undefined && !isLocalizedText(body.targetElementTitle, 500)) {
      return NextResponse.json({ error: "Invalid targetElementTitle" }, { status: 400 });
    }
    if (body.contextTrail !== undefined && !isLocalizedText(body.contextTrail, 2000)) {
      return NextResponse.json({ error: "Invalid contextTrail" }, { status: 400 });
    }

    const category: NoteCategory =
      isOneOf(body.category, VALID_NOTE_CATEGORIES) ? body.category : "general";
    const visibility: NoteVisibility =
      isOneOf(body.visibility, VALID_NOTE_VISIBILITIES)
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
