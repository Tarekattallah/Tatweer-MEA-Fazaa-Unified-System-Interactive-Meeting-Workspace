import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { deleteMasterTopic, logActivity, upsertMasterTopic } from "@/lib/v2Store";
import type { MasterTopic } from "@/types/meeting";
import { asTrimmedString, isLocalizedText, isOneOf } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await requireRoles(["admin"]);
  if (guard.error) return guard.error;
  try {
    const body = (await request.json()) as Partial<MasterTopic>;
    const moduleId = asTrimmedString(body.moduleId, 200);
    if (!isLocalizedText(body.title, 500) || !body.title.en.trim() || !moduleId) {
      return NextResponse.json({ error: "Topic title and moduleId are required" }, { status: 400 });
    }
    if (body.subtitle !== undefined && !isLocalizedText(body.subtitle, 1000)) {
      return NextResponse.json({ error: "Invalid topic subtitle" }, { status: 400 });
    }
    if (body.accent !== undefined && !isOneOf(body.accent, ["blue", "cyan", "gold", "emerald", "indigo", "amber"] as const)) {
      return NextResponse.json({ error: "Invalid topic accent" }, { status: 400 });
    }
    const topic: MasterTopic = {
      id: body.id || `topic-${Date.now()}`,
      moduleId,
      title: body.title,
      subtitle: body.subtitle || { en: "", ar: "" },
      moduleTag: body.moduleTag || "General",
      icon: body.icon || "Layers",
      accent: body.accent || "blue",
      order: typeof body.order === "number" ? body.order : 99,
      version: body.version || 0,
      updatedAt: new Date().toISOString(),
    };
    const saved = await upsertMasterTopic(topic);
    await logActivity({
      actorUserId: guard.user.id,
      actorName: guard.user.fullName,
      action: "master_topic_saved",
      entityType: "master_topic",
      entityId: saved.id,
      summary: `Saved master topic "${saved.title.en}".`,
    });
    return NextResponse.json({ topic: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/master/topics error:", error);
    return NextResponse.json({ error: "Failed to save topic" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  return POST(request);
}

export async function DELETE(request: Request) {
  const guard = await requireRoles(["admin"]);
  if (guard.error) return guard.error;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
  await deleteMasterTopic(id);
  return NextResponse.json({ deleted: true, id });
}
