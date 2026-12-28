import { NextResponse } from "next/server";
import { requireRoles, requireUser } from "@/lib/apiGuards";
import {
  createMeetingRecord,
  listAuthorizedMeetings,
  replaceMeetingAgenda,
  resetDefaultSeedV2,
} from "@/lib/v2Store";
import type { MeetingAgendaItem, MeetingRecord } from "@/types/meeting";
import {
  isLocalizedText,
  isValidDateString,
  isValidIsoDateTime,
  isOneOf,
  VALID_MEETING_STATUSES,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireUser();
  if (guard.error) return guard.error;
  try {
    const meetings = await listAuthorizedMeetings(guard.user);
    return NextResponse.json({ meetings });
  } catch (error) {
    console.error("GET /api/meetings error:", error);
    return NextResponse.json({ error: "Failed to load meetings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const guard = await requireRoles(["admin", "presenter"]);
  if (guard.error) return guard.error;
  try {
    const body = (await request.json()) as {
      action?: string;
      meeting?: Partial<MeetingRecord>;
      agendaItems?: MeetingAgendaItem[];
    };

    if (body?.action === "reset-seed") {
      if (guard.user.role !== "admin") {
        return NextResponse.json({ error: "Only administrators can reset seed data" }, { status: 403 });
      }
      await resetDefaultSeedV2();
      const meetings = await listAuthorizedMeetings(guard.user);
      return NextResponse.json({ meetings }, { status: 201 });
    }

    const input = body.meeting || (body as unknown as Partial<MeetingRecord>);
    if (!isLocalizedText(input.title, 500) || !input.title.en.trim() && !input.title.ar.trim()) {
      return NextResponse.json({ error: "Meeting title is required" }, { status: 400 });
    }
    if (input.meetingDate !== undefined && !isValidDateString(input.meetingDate)) {
      return NextResponse.json({ error: "meetingDate must use YYYY-MM-DD" }, { status: 400 });
    }
    if (input.status !== undefined && !isOneOf(input.status, VALID_MEETING_STATUSES)) {
      return NextResponse.json({ error: "Invalid meeting status" }, { status: 400 });
    }
    if (input.scheduledStartAt !== undefined && !isValidIsoDateTime(input.scheduledStartAt)) {
      return NextResponse.json({ error: "Invalid scheduled start time" }, { status: 400 });
    }
    if (input.scheduledEndAt !== undefined && !isValidIsoDateTime(input.scheduledEndAt)) {
      return NextResponse.json({ error: "Invalid scheduled end time" }, { status: 400 });
    }
    if (
      input.scheduledStartAt &&
      input.scheduledEndAt &&
      Date.parse(input.scheduledEndAt) <= Date.parse(input.scheduledStartAt)
    ) {
      return NextResponse.json(
        { error: "Scheduled end time must be after the start time" },
        { status: 400 }
      );
    }
    for (const field of ["subtitle", "objective", "description", "eyebrow", "clientName", "overviewSummary"] as const) {
      if (input[field] !== undefined && !isLocalizedText(input[field], 10000)) {
        return NextResponse.json({ error: `Invalid ${field}` }, { status: 400 });
      }
    }

    const created = await createMeetingRecord(input, guard.user);

    if (Array.isArray(body.agendaItems) && body.agendaItems.length > 0) {
      await replaceMeetingAgenda(created.id, body.agendaItems, guard.user);
    }

    return NextResponse.json({ meeting: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meetings error:", error);
    return NextResponse.json({ error: "Failed to create meeting" }, { status: 500 });
  }
}
