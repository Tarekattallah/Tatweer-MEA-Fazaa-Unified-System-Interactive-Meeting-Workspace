import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import { getMeetingRecord, publishMeetingRecord } from "@/lib/v2Store";
import { isValidIsoDateTime } from "@/lib/validation";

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
        { error: "Completed or archived meetings cannot be published" },
        { status: 409 }
      );
    }

    const body = (await request.json()) as { startAt?: string; endAt?: string };
    if (!isValidIsoDateTime(body.startAt)) {
      return NextResponse.json(
        { error: "A valid scheduled start time is required before publishing" },
        { status: 400 }
      );
    }
    if (body.endAt !== undefined && !isValidIsoDateTime(body.endAt)) {
      return NextResponse.json({ error: "Invalid scheduled end time" }, { status: 400 });
    }
    if (body.endAt && Date.parse(body.endAt) <= Date.parse(body.startAt)) {
      return NextResponse.json(
        { error: "Scheduled end time must be after the start time" },
        { status: 400 }
      );
    }

    const published = await publishMeetingRecord(id, guard.user, {
      startAt: body.startAt,
      endAt: body.endAt,
    });
    if (!published) {
      return NextResponse.json(
        { error: "Add at least one agenda item before publishing the meeting" },
        { status: 400 }
      );
    }
    return NextResponse.json({ meeting: published.meeting, agenda: published.agenda });
  } catch (error) {
    console.error("POST /api/meetings/[id]/publish error:", error);
    return NextResponse.json({ error: "Failed to publish meeting" }, { status: 500 });
  }
}
