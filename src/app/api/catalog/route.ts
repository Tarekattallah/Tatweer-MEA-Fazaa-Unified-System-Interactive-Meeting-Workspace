import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { FAZAA_STORIES_CATALOG } from "@/lib/storyCatalog";
import { LIVE_SCREENSHOTS } from "@/data/liveScreenshots";

export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await requireRoles(["admin", "presenter"]);
  if (guard.error) return guard.error;

  return NextResponse.json({
    ...FAZAA_STORIES_CATALOG,
    screenshots: LIVE_SCREENSHOTS,
  });
}
