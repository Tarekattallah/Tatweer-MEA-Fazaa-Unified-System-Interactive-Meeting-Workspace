import { NextResponse } from "next/server";
import {
  computeInitials,
  hashPassword,
  setSessionCookie,
  toPublicUser,
} from "@/lib/auth";
import {
  addOrUpdateParticipant,
  findUserByEmail,
  getMeetingByInviteToken,
  upsertUser,
} from "@/lib/v2Store";
import type { User } from "@/types/meeting";
import { checkRateLimit, getRequestIp } from "@/lib/rateLimit";
import { isValidEmail } from "@/lib/validation";

export const dynamic = "force-dynamic";

const AVATAR_COLORS = ["#0F3E8C", "#0D9488", "#2563EB", "#B45309", "#4F46E5", "#047857"];

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
      inviteToken?: string;
    };
    const fullName = (body.fullName || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    const limit = await checkRateLimit(`register:${getRequestIp(request)}:${email}`, {
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    if (fullName.length < 2 || fullName.length > 120) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters" },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }
    if (password.length < 8 || password.length > 200) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const inviteToken = body.inviteToken?.trim();
    if (!inviteToken) {
      return NextResponse.json(
        { error: "An invitation link is required to register" },
        { status: 400 }
      );
    }
    const invitedMeeting = await getMeetingByInviteToken(inviteToken);
    if (!invitedMeeting) {
      return NextResponse.json({ error: "Invalid or expired invitation link" }, { status: 404 });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const newUser: User = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName,
      email,
      role: "participant",
      initials: computeInitials(fullName),
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      passwordHash: hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };

    const saved = await upsertUser(newUser);
    await setSessionCookie(saved);

    const joinedMeetingId = invitedMeeting.id;
    await addOrUpdateParticipant(invitedMeeting.id, saved.id, "participant", "online");

    return NextResponse.json(
      { user: toPublicUser(saved), joinedMeetingId },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
