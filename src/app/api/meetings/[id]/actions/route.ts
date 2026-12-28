import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import {
  deleteActionItem,
  getMeetingRecord,
  logActivity,
  upsertActionItem,
} from "@/lib/v2Store";
import type { NextAction } from "@/types/meeting";
import { asTrimmedString, isOneOf, isValidDateString } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id, { hostOnly: true });
  if (guard.error) return guard.error;

  try {
    const meeting = await getMeetingRecord(id);
    if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    if (meeting.status === "completed" || meeting.status === "archived") {
      return NextResponse.json(
        { error: "Completed or archived meetings are read-only" },
        { status: 409 }
      );
    }

    const body = (await request.json()) as Partial<NextAction>;
    if (
      !body.title ||
      typeof body.title.en !== "string" ||
      typeof body.title.ar !== "string" ||
      (!body.title.en.trim() && !body.title.ar.trim()) ||
      body.title.en.length > 500 ||
      body.title.ar.length > 500
    ) {
      return NextResponse.json({ error: "Action item title is required" }, { status: 400 });
    }
    if (body.description !== undefined &&
      (typeof body.description.en !== "string" || typeof body.description.ar !== "string" ||
        body.description.en.length > 5000 || body.description.ar.length > 5000)) {
      return NextResponse.json({ error: "Invalid action description" }, { status: 400 });
    }
    if (body.owner !== undefined && !asTrimmedString(body.owner, 200)) {
      return NextResponse.json({ error: "Invalid action owner" }, { status: 400 });
    }
    if (body.dueDate !== undefined && !isValidDateString(body.dueDate)) {
      return NextResponse.json({ error: "dueDate must use YYYY-MM-DD" }, { status: 400 });
    }

    const now = new Date().toISOString();
    const action: NextAction = {
      id: body.id || `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      meetingId: id,
      title: {
        en: body.title?.en?.trim() || body.title?.ar?.trim() || "",
        ar: body.title?.ar?.trim() || body.title?.en?.trim() || "",
      },
      description: body.description,
      owner: body.owner?.trim() || guard.user.fullName,
      dueDate: body.dueDate || now.slice(0, 10),
      priority:
        isOneOf(body.priority, ["high", "medium", "low"] as const)
          ? body.priority
          : "medium",
      status:
        isOneOf(body.status, ["open", "in_progress", "done"] as const)
          ? body.status
          : "open",
      relatedReqId: body.relatedReqId,
      relatedReqCode: body.relatedReqCode,
      relatedNoteId: body.relatedNoteId,
      // The server is authoritative for audit identity and timestamps.
      createdByUserId: guard.user.id,
      createdAt: now,
      updatedAt: now,
    };

    const saved = await upsertActionItem(action);
    await logActivity({
      meetingId: id,
      actorUserId: guard.user.id,
      actorName: guard.user.fullName,
      action: "action_item_saved",
      entityType: "action_item",
      entityId: saved.id,
      summary: `Saved action item "${saved.title.en}" (${saved.status}).`,
    });
    return NextResponse.json({ action: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meetings/[id]/actions error:", error);
    return NextResponse.json({ error: "Failed to save action item" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  return POST(request, context);
}

export async function DELETE(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id, { hostOnly: true });
  if (guard.error) return guard.error;

  const { searchParams } = new URL(request.url);
  const actionId = searchParams.get("actionId");
  if (!actionId) {
    return NextResponse.json({ error: "actionId is required" }, { status: 400 });
  }

  const meeting = await getMeetingRecord(id);
  if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
  if (meeting.status === "completed" || meeting.status === "archived") {
    return NextResponse.json(
      { error: "Completed or archived meetings are read-only" },
      { status: 409 }
    );
  }

  await deleteActionItem(id, actionId);
  return NextResponse.json({ deleted: true, actionId });
}
