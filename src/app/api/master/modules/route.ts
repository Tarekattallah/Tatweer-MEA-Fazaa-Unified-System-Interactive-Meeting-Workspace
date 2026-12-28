import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { deleteMasterModule, logActivity, upsertMasterModule } from "@/lib/v2Store";
import type { MasterModule } from "@/types/meeting";
import { asTrimmedString, isLocalizedText } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await requireRoles(["admin"]);
  if (guard.error) return guard.error;
  try {
    const body = (await request.json()) as Partial<MasterModule>;
    const code = asTrimmedString(body.code, 30);
    if (!code || !isLocalizedText(body.title, 500) || !body.title.en.trim()) {
      return NextResponse.json({ error: "Module code and English title are required" }, { status: 400 });
    }
    if (body.description !== undefined && !isLocalizedText(body.description, 2000)) {
      return NextResponse.json({ error: "Invalid module description" }, { status: 400 });
    }
    if (body.order !== undefined && (!Number.isInteger(body.order) || body.order < 0 || body.order > 10000)) {
      return NextResponse.json({ error: "Invalid module order" }, { status: 400 });
    }
    const mod: MasterModule = {
      id: body.id || `mod-${Date.now()}`,
      code,
      title: body.title,
      description: body.description || { en: "", ar: "" },
      icon: body.icon || "Layers",
      order: typeof body.order === "number" ? body.order : 99,
      version: body.version || 0,
      updatedAt: new Date().toISOString(),
    };
    const saved = await upsertMasterModule(mod);
    await logActivity({
      actorUserId: guard.user.id,
      actorName: guard.user.fullName,
      action: "master_module_saved",
      entityType: "master_module",
      entityId: saved.id,
      summary: `Saved master module ${saved.code} (${saved.title.en}).`,
    });
    return NextResponse.json({ module: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/master/modules error:", error);
    return NextResponse.json({ error: "Failed to save module" }, { status: 500 });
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
  await deleteMasterModule(id);
  return NextResponse.json({ deleted: true, id });
}
