import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import {
  deleteMeetingCascade,
  recordParticipantHeartbeat,
  resolveMeetingWorkspace,
  updateMeetingRecord,
} from "@/lib/v2Store";
import type { MeetingRecord } from "@/types/meeting";
import {
  isLocalizedText,
  isOneOf,
  isValidDateString,
  isValidIsoDateTime,
  VALID_MEETING_STATUSES,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const MUTABLE_FIELDS = [
  "title",
  "subtitle",
  "objective",
  "description",
  "eyebrow",
  "clientName",
  "meetingDate",
  "facilitator",
  "status",
  "overviewSummary",
  "overviewKpis",
  "coverageStats",
  "configLists",
  "nextMeetingRecommendations",
  "scheduledStartAt",
  "scheduledEndAt",
] as const satisfies readonly (keyof MeetingRecord)[];

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id);
  if (guard.error) return guard.error;

  try {
    await recordParticipantHeartbeat(id, guard.user.id);
    const workspace = await resolveMeetingWorkspace(id, guard.user);
    if (!workspace) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }
    return NextResponse.json(workspace);
  } catch (error) {
    console.error("GET /api/meetings/[id] error:", error);
    return NextResponse.json({ error: "Failed to load meeting workspace" }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id, { hostOnly: true });
  if (guard.error) return guard.error;

  try {
    const existing = await resolveMeetingWorkspace(id, guard.user);
    if (!existing) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }
    if (existing.isReadOnly) {
      return NextResponse.json(
        { error: "Completed or archived meetings are read-only" },
        { status: 409 }
      );
    }

    const raw = (await request.json()) as Record<string, unknown>;
    const patch = Object.fromEntries(
      MUTABLE_FIELDS.filter((field) => Object.prototype.hasOwnProperty.call(raw, field)).map(
        (field) => [field, raw[field]]
      )
    ) as Partial<MeetingRecord>;
    if (patch.status && !isOneOf(patch.status, VALID_MEETING_STATUSES)) {
      return NextResponse.json({ error: "Invalid meeting status" }, { status: 400 });
    }
    if (patch.meetingDate !== undefined && !isValidDateString(patch.meetingDate)) {
      return NextResponse.json({ error: "meetingDate must use YYYY-MM-DD" }, { status: 400 });
    }
    if (patch.scheduledStartAt !== undefined && !isValidIsoDateTime(patch.scheduledStartAt)) {
      return NextResponse.json({ error: "Invalid scheduled start time" }, { status: 400 });
    }
    if (patch.scheduledEndAt !== undefined && !isValidIsoDateTime(patch.scheduledEndAt)) {
      return NextResponse.json({ error: "Invalid scheduled end time" }, { status: 400 });
    }
    if (
      patch.scheduledStartAt &&
      patch.scheduledEndAt &&
      Date.parse(patch.scheduledEndAt) <= Date.parse(patch.scheduledStartAt)
    ) {
      return NextResponse.json(
        { error: "Scheduled end time must be after the start time" },
        { status: 400 }
      );
    }
    for (const field of ["title", "subtitle", "objective", "description", "eyebrow", "clientName", "overviewSummary"] as const) {
      if (patch[field] !== undefined && !isLocalizedText(patch[field], 10000)) {
        return NextResponse.json({ error: `Invalid ${field}` }, { status: 400 });
      }
    }
    const updated = await updateMeetingRecord(id, patch, guard.user);
    if (!updated) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }
    return NextResponse.json({ meeting: updated });
  } catch (error) {
    console.error("PATCH /api/meetings/[id] error:", error);
    return NextResponse.json({ error: "Failed to update meeting" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  return PATCH(request, context);
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id, { hostOnly: true });
  if (guard.error) return guard.error;

  try {
    const deleted = await deleteMeetingCascade(id);
    if (!deleted) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error("DELETE /api/meetings/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete meeting" }, { status: 500 });
  }
}
