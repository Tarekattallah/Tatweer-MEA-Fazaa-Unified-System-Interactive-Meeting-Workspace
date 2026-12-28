import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { computeInitials, hashPassword, toPublicUser } from "@/lib/auth";
import { findUserByEmail, findUserById, listUsers, upsertUser } from "@/lib/v2Store";
import type { User, UserRole } from "@/types/meeting";
import { asTrimmedString, isOneOf, isValidEmail, VALID_USER_ROLES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireRoles(["admin", "presenter"]);
  if (guard.error) return guard.error;
  const users = await listUsers();
  return NextResponse.json({ users: users.map((u) => toPublicUser(u)) });
}

export async function POST(request: Request) {
  const guard = await requireRoles(["admin"]);
  if (guard.error) return guard.error;
  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
      role?: UserRole;
      avatarColor?: string;
    };
    const fullName = asTrimmedString(body.fullName, 120) || "";
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const role: UserRole = isOneOf(body.role, VALID_USER_ROLES) ? body.role : "participant";

    if (!fullName || !isValidEmail(email)) {
      return NextResponse.json({ error: "Valid name and email are required" }, { status: 400 });
    }
    if (password.length < 8 || password.length > 200) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }
    if (await findUserByEmail(email)) {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }

    const now = new Date().toISOString();
    const user: User = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      fullName,
      email,
      role,
      initials: computeInitials(fullName),
      avatarColor: body.avatarColor || "#0F3E8C",
      passwordHash: hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };
    const saved = await upsertUser(user);
    return NextResponse.json({ user: toPublicUser(saved) }, { status: 201 });
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const guard = await requireRoles(["admin"]);
  if (guard.error) return guard.error;
  try {
    const body = (await request.json()) as { id?: string; role?: UserRole; fullName?: string };
    if (!body.id) {
      return NextResponse.json({ error: "User id is required" }, { status: 400 });
    }
    const existing = await findUserById(body.id);
    if (!existing) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (body.fullName !== undefined && !asTrimmedString(body.fullName, 120)) {
      return NextResponse.json({ error: "Invalid full name" }, { status: 400 });
    }
    if (body.role !== undefined && !isOneOf(body.role, VALID_USER_ROLES)) {
      return NextResponse.json({ error: "Invalid user role" }, { status: 400 });
    }
    if (body.id === guard.user.id && body.role && body.role !== "admin") {
      return NextResponse.json({ error: "You cannot remove your own administrator role" }, { status: 400 });
    }
    const updated: User = {
      ...existing,
      fullName: body.fullName?.trim() || existing.fullName,
      initials: body.fullName?.trim() ? computeInitials(body.fullName) : existing.initials,
      role:
        body.role === "admin" || body.role === "presenter" || body.role === "participant"
          ? body.role
          : existing.role,
    };
    const saved = await upsertUser(updated);
    return NextResponse.json({ user: toPublicUser(saved) });
  } catch (error) {
    console.error("PATCH /api/users error:", error);
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
