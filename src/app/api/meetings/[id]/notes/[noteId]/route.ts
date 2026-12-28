import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import { deleteContextualNote, getMeetingRecord, updateContextualNote } from "@/lib/v2Store";
import type { NoteCategory, NoteVisibility } from "@/types/meeting";
import { isOneOf, VALID_NOTE_CATEGORIES, VALID_NOTE_VISIBILITIES } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string; noteId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id, noteId } = await context.params;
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
      content?: string;
      category?: NoteCategory;
      visibility?: NoteVisibility;
      resolved?: boolean;
    };

    if (body.content !== undefined && !body.content.trim()) {
      return NextResponse.json({ error: "Note content cannot be empty" }, { status: 400 });
    }
    if (body.content !== undefined && body.content.trim().length > 10000) {
      return NextResponse.json({ error: "Note content is too long" }, { status: 400 });
    }
    if (body.category !== undefined && !isOneOf(body.category, VALID_NOTE_CATEGORIES)) {
      return NextResponse.json({ error: "Invalid note category" }, { status: 400 });
    }
    if (body.visibility !== undefined && !isOneOf(body.visibility, VALID_NOTE_VISIBILITIES)) {
      return NextResponse.json({ error: "Invalid note visibility" }, { status: 400 });
    }

    const res = await updateContextualNote(id, noteId, guard.user, guard.isHost, {
      ...(body.content !== undefined ? { content: body.content.trim() } : {}),
      ...(body.category !== undefined ? { category: body.category } : {}),
      ...(body.visibility !== undefined ? { visibility: body.visibility } : {}),
      ...(body.resolved !== undefined ? { resolved: body.resolved } : {}),
    });

    if (res.error) {
      return NextResponse.json({ error: res.error }, { status: res.status || 400 });
    }
    return NextResponse.json({ note: res.note });
  } catch (error) {
    console.error("PATCH /api/meetings/[id]/notes/[noteId] error:", error);
    return NextResponse.json({ error: "Failed to update note" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id, noteId } = await context.params;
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
    const res = await deleteContextualNote(id, noteId, guard.user);
    if (res.error) {
      return NextResponse.json({ error: res.error }, { status: res.status || 400 });
    }
    return NextResponse.json({ deleted: true, noteId });
  } catch (error) {
    console.error("DELETE /api/meetings/[id]/notes/[noteId] error:", error);
    return NextResponse.json({ error: "Failed to delete note" }, { status: 500 });
  }
}
