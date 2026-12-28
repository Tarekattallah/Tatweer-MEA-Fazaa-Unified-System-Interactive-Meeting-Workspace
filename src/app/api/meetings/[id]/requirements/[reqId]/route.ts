import { NextRequest, NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import {
  isUserAuthorizedForMeeting,
  updateMeetingScopedRequirement,
} from "@/lib/v2Store";
import type { MasterRequirement } from "@/types/meeting";
import { validateVisualRequirementData } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string; reqId: string }> }
) {
  const guard = await requireRoles(["admin", "presenter"]);
  if (guard.error) return guard.error;
  const session = guard.user;

  const { id: meetingId, reqId } = await context.params;
  const { authorized, isHost } = await isUserAuthorizedForMeeting(meetingId, session);
  if (!authorized || !isHost) {
    return NextResponse.json(
      { error: "Only the meeting host or admin can edit meeting-scoped content." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as MasterRequirement;
    const visualError = validateVisualRequirementData(body.screenshots, body.workflow);
    if (visualError) return NextResponse.json({ error: visualError }, { status: 400 });
    const saved = await updateMeetingScopedRequirement(
      meetingId,
      { ...body, id: reqId },
      session
    );
    if (!saved) {
      return NextResponse.json(
        { error: "Requirement not found in this meeting agenda" },
        { status: 404 }
      );
    }
    return NextResponse.json({ requirement: saved });
  } catch (err) {
    console.error("PUT /api/meetings/[id]/requirements/[reqId] error:", err);
    return NextResponse.json({ error: "Failed to update requirement" }, { status: 500 });
  }
}
