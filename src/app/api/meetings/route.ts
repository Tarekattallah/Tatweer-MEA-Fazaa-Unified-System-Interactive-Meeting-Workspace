import { NextRequest, NextResponse } from "next/server";
import { listMeetings, resetDefaultMeeting, saveMeeting } from "@/lib/storage";
import type { Meeting } from "@/types/meeting";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const meetings = await listMeetings();
    return NextResponse.json({ meetings });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load meetings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (body?.action === "reset-seed") {
      const meeting = await resetDefaultMeeting();
      return NextResponse.json({ meeting });
    }
    const meeting = body as Meeting;
    if (!meeting?.id) {
      return NextResponse.json({ error: "Meeting id is required" }, { status: 400 });
    }
    const saved = await saveMeeting(meeting);
    return NextResponse.json({ meeting: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save meeting" },
      { status: 500 }
    );
  }
}
