import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import { duplicateMeetingRecord } from "@/lib/v2Store";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id, { hostOnly: true });
  if (guard.error) return guard.error;

  try {
    const copy = await duplicateMeetingRecord(id, guard.user);
    if (!copy) {
      return NextResponse.json({ error: "Source meeting not found" }, { status: 404 });
    }
    return NextResponse.json({ meeting: copy }, { status: 201 });
  } catch (error) {
    console.error("POST /api/meetings/[id]/duplicate error:", error);
    return NextResponse.json({ error: "Failed to duplicate meeting" }, { status: 500 });
  }
}
