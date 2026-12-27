import { NextResponse } from "next/server";
import { getSessionPayload, toPublicUser } from "@/lib/auth";
import { findUserById, isUserAuthorizedForMeeting } from "@/lib/v2Store";
import type { PublicUser, UserRole } from "@/types/meeting";

export async function getAuthenticatedUser(): Promise<PublicUser | null> {
  const payload = await getSessionPayload();
  if (!payload?.uid) return null;
  const user = await findUserById(payload.uid);
  if (!user) return null;
  return toPublicUser(user, payload.visit);
}

export async function requireUser(): Promise<
  { user: PublicUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  return { user };
}

export async function requireRoles(
  allowed: UserRole[]
): Promise<{ user: PublicUser; error?: never } | { user?: never; error: NextResponse }> {
  const res = await requireUser();
  if (res.error) return res;
  if (!allowed.includes(res.user.role)) {
    return {
      error: NextResponse.json(
        { error: "Insufficient permissions for this action" },
        { status: 403 }
      ),
    };
  }
  return { user: res.user };
}

export async function requireMeetingAccess(
  meetingId: string,
  opts?: { hostOnly?: boolean }
): Promise<
  | { user: PublicUser; isHost: boolean; error?: never }
  | { user?: never; isHost?: never; error: NextResponse }
> {
  const res = await requireUser();
  if (res.error) return res;

  const access = await isUserAuthorizedForMeeting(meetingId, res.user);
  if (!access.authorized) {
    return {
      error: NextResponse.json(
        { error: "You do not have access to this meeting" },
        { status: 403 }
      ),
    };
  }

  if (opts?.hostOnly && !access.isHost) {
    return {
      error: NextResponse.json(
        { error: "Only the meeting host or administrator can perform this action" },
        { status: 403 }
      ),
    };
  }

  return { user: res.user, isHost: access.isHost };
}
