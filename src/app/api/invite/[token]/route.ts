import { NextResponse } from "next/server";
import { requireUser } from "@/lib/apiGuards";
import {
  addOrUpdateParticipant,
  getMeetingByInviteToken,
  logActivity,
} from "@/lib/v2Store";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ token: string }>;
}

// Public preview of ONLY the invited meeting (never exposes other meetings or requirements!)
export async function GET(_request: Request, context: RouteContext) {
  const { token } = await context.params;
  if (!token || token.length > 200) {
    return NextResponse.json({ error: "Invalid or expired invitation link" }, { status: 404 });
  }
  const meeting = await getMeetingByInviteToken(token);
  if (!meeting) {
    return NextResponse.json({ error: "Invalid or expired invitation link" }, { status: 404 });
  }

  return NextResponse.json({
    invite: {
      meetingId: meeting.id,
      title: meeting.title,
      subtitle: meeting.subtitle,
      meetingDate: meeting.meetingDate,
      facilitator: meeting.facilitator,
      status: meeting.status,
      clientName: meeting.clientName,
    },
  });
}

// Authenticated user joins ONLY this invited meeting
export async function POST(_request: Request, context: RouteContext) {
  const guard = await requireUser();
  if (guard.error) return guard.error;

  const { token } = await context.params;
  if (!token || token.length > 200) {
    return NextResponse.json({ error: "Invalid or expired invitation link" }, { status: 404 });
  }
  const meeting = await getMeetingByInviteToken(token);
  if (!meeting) {
    return NextResponse.json({ error: "Invalid or expired invitation link" }, { status: 404 });
  }

  const roleInMeeting: "host" | "participant" =
    meeting.hostUserId === guard.user.id || guard.user.role === "admin"
      ? "host"
      : "participant";

  await addOrUpdateParticipant(meeting.id, guard.user.id, roleInMeeting, "online");

  await logActivity({
    meetingId: meeting.id,
    actorUserId: guard.user.id,
    actorName: guard.user.fullName,
    action: "participant_joined_via_link",
    entityType: "participant",
    entityId: guard.user.id,
    summary: `${guard.user.fullName} joined via meeting invitation link.`,
  });

  return NextResponse.json({ meetingId: meeting.id, joined: true });
}
