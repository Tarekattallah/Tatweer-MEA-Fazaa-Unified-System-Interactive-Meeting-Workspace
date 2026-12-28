import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import {
  getMeetingRecord,
  replaceMeetingAgenda,
  updateAgendaItemStatus,
} from "@/lib/v2Store";
import type { DiscussionStatus, MeetingAgendaItem } from "@/types/meeting";
import { isLocalizedText, isValidId, isOneOf, VALID_DISCUSSION_STATUSES } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, context: RouteContext) {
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

    const body = (await request.json()) as { items?: MeetingAgendaItem[] };
    if (!Array.isArray(body.items)) {
      return NextResponse.json({ error: "items array is required" }, { status: 400 });
    }
    if (
      body.items.length > 100 ||
      body.items.some(
        (item) =>
          !item ||
          (item.itemType !== "library_topic" && item.itemType !== "custom") ||
          !Array.isArray(item.selectedRequirementIds) ||
          item.selectedRequirementIds.length > 300 ||
          item.selectedRequirementIds.some((id) => !isValidId(id)) ||
          (item.itemType === "custom" &&
            (!isLocalizedText(item.customTitle, 500) || !isLocalizedText(item.customDescription, 5000)))
      )
    ) {
      return NextResponse.json({ error: "Invalid agenda items" }, { status: 400 });
    }

    const saved = await replaceMeetingAgenda(id, body.items, guard.user);
    return NextResponse.json({ items: saved });
  } catch (error) {
    console.error("PUT /api/meetings/[id]/agenda error:", error);
    return NextResponse.json({ error: "Failed to save agenda" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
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

    const body = (await request.json()) as {
      agendaItemId?: string;
      completed?: boolean;
      discussionStatus?: DiscussionStatus;
      estimatedMinutes?: number;
    };
    if (!body.agendaItemId) {
      return NextResponse.json({ error: "agendaItemId is required" }, { status: 400 });
    }
    if (body.discussionStatus && !isOneOf(body.discussionStatus, VALID_DISCUSSION_STATUSES)) {
      return NextResponse.json({ error: "Invalid discussionStatus" }, { status: 400 });
    }
    if (
      body.estimatedMinutes !== undefined &&
      (!Number.isFinite(body.estimatedMinutes) ||
        body.estimatedMinutes < 0 ||
        body.estimatedMinutes > 1440)
    ) {
      return NextResponse.json({ error: "Invalid estimatedMinutes" }, { status: 400 });
    }

    const updated = await updateAgendaItemStatus(id, body.agendaItemId, {
      ...(body.completed !== undefined ? { completed: body.completed } : {}),
      ...(body.discussionStatus !== undefined ? { discussionStatus: body.discussionStatus } : {}),
      ...(body.estimatedMinutes !== undefined ? { estimatedMinutes: body.estimatedMinutes } : {}),
    });
    if (!updated) {
      return NextResponse.json({ error: "Agenda item not found" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("PATCH /api/meetings/[id]/agenda error:", error);
    return NextResponse.json({ error: "Failed to update agenda item" }, { status: 500 });
  }
}
