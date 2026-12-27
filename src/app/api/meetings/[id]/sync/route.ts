import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import {
  recordParticipantHeartbeat,
  resolveMeetingWorkspace,
} from "@/lib/v2Store";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// Lightweight multi-user sync endpoint (EPIC 10 TASK 10.02)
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

    return NextResponse.json({
      meetingStatus: workspace.meeting.status,
      presentation: workspace.presentation,
      participants: workspace.participants,
      notes: workspace.notes,
      decisions: workspace.decisions,
      actions: workspace.actions,
      agenda: workspace.agenda,
      isReadOnly: workspace.isReadOnly,
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    console.error("GET /api/meetings/[id]/sync error:", error);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
