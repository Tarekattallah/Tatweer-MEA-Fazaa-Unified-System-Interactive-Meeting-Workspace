import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import { deleteContextualNote, updateContextualNote } from "@/lib/v2Store";
import type { NoteCategory, NoteVisibility } from "@/types/meeting";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string; noteId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id, noteId } = await context.params;
  const guard = await requireMeetingAccess(id);
  if (guard.error) return guard.error;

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
