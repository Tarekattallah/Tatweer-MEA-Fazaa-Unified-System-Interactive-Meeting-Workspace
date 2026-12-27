import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import {
  addOrUpdateParticipant,
  findUserByEmail,
  findUserById,
  getMeetingRecord,
  logActivity,
  removeParticipant,
} from "@/lib/v2Store";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id, { hostOnly: true });
  if (guard.error) return guard.error;

  const meeting = await getMeetingRecord(id);
  if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
  if (meeting.status === "completed" || meeting.status === "archived") {
    return NextResponse.json(
      { error: "Completed or archived meetings are read-only" },
      { status: 409 }
    );
  }

  try {
    const body = (await request.json()) as {
      userId?: string;
      email?: string;
      roleInMeeting?: "host" | "participant";
    };

    let targetUser = body.userId ? await findUserById(body.userId) : null;
    if (!targetUser && body.email) {
      targetUser = await findUserByEmail(body.email);
    }
    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found. Share the invite link so they can register and join." },
        { status: 404 }
      );
    }

    const roleInMeeting: "host" | "participant" =
      body.roleInMeeting === "host" && targetUser.role !== "participant"
        ? "host"
        : "participant";

    const participant = await addOrUpdateParticipant(
      id,
      targetUser.id,
      roleInMeeting,
      "invited"
    );

    await logActivity({
      meetingId: id,
      actorUserId: guard.user.id,
      actorName: guard.user.fullName,
      action: "participant_invited",
      entityType: "participant",
      entityId: targetUser.id,
      summary: `Invited ${targetUser.fullName} (${targetUser.email}) to meeting.`,
    });

    return NextResponse.json({ participant }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meetings/[id]/participants error:", error);
    return NextResponse.json({ error: "Failed to invite participant" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id, { hostOnly: true });
  if (guard.error) return guard.error;

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const meeting = await getMeetingRecord(id);
  if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
  if (meeting.status === "completed" || meeting.status === "archived") {
    return NextResponse.json(
      { error: "Completed or archived meetings are read-only" },
      { status: 409 }
    );
  }
  if (meeting.hostUserId === userId) {
    return NextResponse.json({ error: "The meeting host cannot be removed" }, { status: 400 });
  }

  await removeParticipant(id, userId);
  return NextResponse.json({ deleted: true, userId });
}
