import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { getMasterLibrary } from "@/lib/v2Store";

export const dynamic = "force-dynamic";

// EPIC 01 TASK 01.03: Never expose the complete master content library to participants!
export async function GET() {
  const guard = await requireRoles(["admin", "presenter"]);
  if (guard.error) return guard.error;
  const library = await getMasterLibrary();
  return NextResponse.json(library);
}
