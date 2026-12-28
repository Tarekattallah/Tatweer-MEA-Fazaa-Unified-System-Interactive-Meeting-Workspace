import { NextResponse } from "next/server";
import {
  computeInitials,
  setSessionCookie,
  toPublicUser,
} from "@/lib/auth";
import {
  addOrUpdateParticipant,
  findParticipantByName,
  getMeetingByInviteToken,
  listActiveMeetingsForGuestJoin,
  logActivity,
  upsertUser,
} from "@/lib/v2Store";
import type { User, VisitSession } from "@/types/meeting";
import { checkRateLimit, getRequestIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const AVATAR_COLORS = [
  "#0D9488",
  "#2563EB",
  "#B45309",
  "#4F46E5",
  "#047857",
  "#0F3E8C",
];

// Name-only Participant Entry with Automatic Day/Time Capture & Visit Versioning (v1, v2, v3...)
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fullName?: string;
      inviteToken?: string;
    };

    const fullName = (body.fullName || "").trim().replace(/\s+/g, " ");
    const limit = await checkRateLimit(`guest:${getRequestIp(request)}`, {
      limit: 12,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }
    if (fullName.length < 2 || fullName.length > 120) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)" },
        { status: 400 }
      );
    }

    const inviteToken = body.inviteToken?.trim();
    if (inviteToken && inviteToken.length > 200) {
      return NextResponse.json({ error: "Invalid invitation token" }, { status: 400 });
    }
    if (
      !inviteToken &&
      process.env.NODE_ENV === "production" &&
      process.env.ALLOW_NAME_ONLY_GUEST !== "true"
    ) {
      return NextResponse.json(
        { error: "A meeting invitation link is required to join." },
        { status: 400 }
      );
    }
    const invitedMeeting = inviteToken ? await getMeetingByInviteToken(inviteToken) : null;
    if (inviteToken && !invitedMeeting) {
      return NextResponse.json({ error: "Invalid or expired invitation link" }, { status: 404 });
    }
    const activeMeeting = inviteToken ? undefined : (await listActiveMeetingsForGuestJoin())[0];

    const now = new Date().toISOString();
    const existing = await findParticipantByName(fullName);

    let savedUser: User;
    let visit: VisitSession;

    if (existing) {
      const nextVersion =
        Math.max(existing.visitCount || 0, existing.visitSessions?.length || 0) + 1;
      visit = {
        sessionId: `vis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        visitVersion: nextVersion,
        joinedAt: now,
      };
      savedUser = await upsertUser({
        ...existing,
        fullName, // keep latest casing
        visitCount: nextVersion,
        visitSessions: [...(existing.visitSessions || []), visit],
        updatedAt: now,
      });
    } else {
      const uid = `usr-guest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      visit = {
        sessionId: `vis-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        visitVersion: 1,
        joinedAt: now,
      };
      const newUser: User = {
        id: uid,
        fullName,
        email: `${uid}@participant.local`,
        role: "participant",
        initials: computeInitials(fullName),
        avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        visitCount: 1,
        visitSessions: [visit],
        createdAt: now,
        updatedAt: now,
      };
      savedUser = await upsertUser(newUser);
    }

    // Grant access to the invited meeting (if token provided) or the one currently live meeting.
    // If there is no live meeting, the participant session is still valid but the workspace stays empty.
    let joinedMeetingId: string | undefined;
    if (invitedMeeting) {
      await addOrUpdateParticipant(invitedMeeting.id, savedUser.id, "participant", "online");
      joinedMeetingId = invitedMeeting.id;
    } else if (activeMeeting) {
      await addOrUpdateParticipant(activeMeeting.id, savedUser.id, "participant", "online");
      joinedMeetingId = activeMeeting.id;
    }

    await setSessionCookie(savedUser, visit);

    await logActivity({
      meetingId: joinedMeetingId,
      actorUserId: savedUser.id,
      actorName: savedUser.fullName,
      action: "participant_visit_started",
      entityType: "participant",
      entityId: savedUser.id,
      summary: `${savedUser.fullName} entered meeting (Visit v${visit.visitVersion} at ${now}).`,
    });

    return NextResponse.json(
      {
        user: toPublicUser(savedUser, visit),
        visit,
        joinedMeetingId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/auth/guest error:", error);
    return NextResponse.json({ error: "Failed to enter meeting" }, { status: 500 });
  }
}
