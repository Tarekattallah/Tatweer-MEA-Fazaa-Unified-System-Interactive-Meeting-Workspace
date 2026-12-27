import { NextResponse } from "next/server";
import { requireRoles, requireUser } from "@/lib/apiGuards";
import {
  createMeetingRecord,
  listAuthorizedMeetings,
  replaceMeetingAgenda,
  resetDefaultSeedV2,
} from "@/lib/v2Store";
import type { MeetingAgendaItem, MeetingRecord } from "@/types/meeting";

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
    if (!input.title?.en?.trim() && !input.title?.ar?.trim()) {
      return NextResponse.json({ error: "Meeting title is required" }, { status: 400 });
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
