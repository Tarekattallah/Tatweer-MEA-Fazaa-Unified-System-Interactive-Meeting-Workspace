import { NextResponse } from "next/server";
import {
  computeInitials,
  getConfiguredAdminCredentials,
  hashPassword,
  setSessionCookie,
  toPublicUser,
  verifyPassword,
} from "@/lib/auth";
import { findUserByEmail, upsertUser } from "@/lib/v2Store";
import type { User } from "@/types/meeting";
import { checkRateLimit, getRequestIp } from "@/lib/rateLimit";
import { isValidEmail } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";

    const limit = await checkRateLimit(`login:${getRequestIp(request)}:${email}`, {
      limit: 8,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    if (!isValidEmail(email) || !password || password.length > 200) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const adminCfg = getConfiguredAdminCredentials();

    // Authoritative configured Admin login (ADMIN_EMAIL / ADMIN_PASSWORD)
    if (email === adminCfg.email) {
      if (password !== adminCfg.password) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 }
        );
      }

      let adminUser = await findUserByEmail(adminCfg.email);
      const now = new Date().toISOString();
      if (!adminUser) {
        const created: User = {
          id: "usr-admin-owner",
          fullName: adminCfg.fullName,
          email: adminCfg.email,
          role: "admin",
          initials: computeInitials(adminCfg.fullName),
          avatarColor: "#0A2558",
          passwordHash: hashPassword(adminCfg.password),
          createdAt: now,
          updatedAt: now,
        };
        adminUser = await upsertUser(created);
      } else {
        adminUser = await upsertUser({
          ...adminUser,
          fullName: adminCfg.fullName,
          initials: computeInitials(adminCfg.fullName),
          role: "admin",
          passwordHash: hashPassword(adminCfg.password),
        });
      }

      await setSessionCookie(adminUser);
      return NextResponse.json({ user: toPublicUser(adminUser) });
    }

    // Allow any other Admin/Presenter account explicitly created by the Admin
    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (user.role === "participant") {
      return NextResponse.json(
        { error: "Participants should sign in using their Name on the Participant Entry tab." },
        { status: 403 }
      );
    }

    await setSessionCookie(user);
    return NextResponse.json({ user: toPublicUser(user) });
  } catch (error) {
    console.error("POST /api/auth/login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
