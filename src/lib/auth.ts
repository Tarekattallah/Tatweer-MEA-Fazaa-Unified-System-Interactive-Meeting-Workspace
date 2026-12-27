import crypto from "crypto";
import { cookies } from "next/headers";
import type { PublicUser, User, UserRole, VisitSession } from "@/types/meeting";

const SESSION_COOKIE = "fazaa_ws_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  return (
    process.env.SESSION_SECRET?.trim() ||
    "fazaa-tatweer-dev-session-secret-change-in-production-2026"
  );
}

export function getConfiguredAdminCredentials(): {
  email: string;
  password: string;
  fullName: string;
} {
  return {
    email: (process.env.ADMIN_EMAIL || "altarek@tatweer.com").trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "tatweer@12345",
    fullName: (process.env.ADMIN_NAME || "Ahmed Tarek").trim(),
  };
}

function shouldUseSecureCookie(): boolean {
  if (process.env.VERCEL === "1" || process.env.RENDER === "true") return true;
  if (process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://")) return true;
  return false;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash?: string): boolean {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function toPublicUser(user: User, currentVisit?: VisitSession): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    initials: user.initials,
    avatarColor: user.avatarColor,
    visitCount: user.visitCount,
    visitSessions: user.visitSessions,
    currentVisit: currentVisit || user.currentVisit,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function computeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export interface SessionPayload {
  uid: string;
  role: UserRole;
  exp: number;
  visit?: VisitSession;
}

export function signSessionToken(
  user: Pick<User, "id" | "role">,
  visit?: VisitSession
): string {
  const payload: SessionPayload = {
    uid: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC,
    ...(visit ? { visit } : {}),
  };
  const body = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf-8")
    ) as SessionPayload;
    if (!parsed.uid || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionPayload(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function getSessionUserId(): Promise<string | null> {
  const payload = await getSessionPayload();
  return payload?.uid ?? null;
}

export async function setSessionCookie(
  user: Pick<User, "id" | "role">,
  visit?: VisitSession
): Promise<void> {
  const token = signSessionToken(user, visit);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: 0,
  });
}

export function canManageMasterLibrary(role: UserRole): boolean {
  return role === "admin";
}

export function canAccessMasterLibrary(role: UserRole): boolean {
  return role === "admin" || role === "presenter";
}

export function canHostMeetings(role: UserRole): boolean {
  return role === "admin" || role === "presenter";
}
