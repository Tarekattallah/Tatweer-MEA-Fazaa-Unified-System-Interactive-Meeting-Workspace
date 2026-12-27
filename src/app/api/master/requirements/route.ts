import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { deleteMasterRequirement, logActivity, upsertMasterRequirement } from "@/lib/v2Store";
import type { MasterRequirement } from "@/types/meeting";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await requireRoles(["admin"]);
  if (guard.error) return guard.error;
  try {
    const body = (await request.json()) as Partial<MasterRequirement>;
    if (!body.code?.trim() || !body.title?.en?.trim() || !body.topicId) {
      return NextResponse.json(
        { error: "Requirement code, title, and topicId are required" },
        { status: 400 }
      );
    }
    const sources =
      Array.isArray(body.sources) && body.sources.length > 0
        ? body.sources
        : body.source
        ? [body.source]
        : ["Client Meeting"];

    const reqItem: MasterRequirement = {
      id: body.id || `req-${Date.now()}`,
      code: body.code.trim(),
      moduleId: body.moduleId || "mod-m01",
      topicId: body.topicId,
      version: body.version || 0,
      title: body.title,
      requestedBy:
        body.requestedBy?.en?.trim() || body.requestedBy?.ar?.trim()
          ? body.requestedBy
          : { en: "Not Specified", ar: "غير محدد" },
      source: sources[0],
      sources,
      sourceRef: body.sourceRef || "",
      relatedUserStoryIds: Array.isArray(body.relatedUserStoryIds) ? body.relatedUserStoryIds : [],
      relatedBusinessRules: Array.isArray(body.relatedBusinessRules) ? body.relatedBusinessRules : [],
      affectedModules: Array.isArray(body.affectedModules) ? body.affectedModules : [],
      requirementType: body.requirementType || "Change Request",
      currentState: body.currentState || { en: "", ar: "" },
      requestedState: body.requestedState || { en: "", ar: "" },
      proposedImplementation: body.proposedImplementation || { en: "", ar: "" },
      impactAnalysis: body.impactAnalysis || { en: "", ar: "" },
      dependencies: Array.isArray(body.dependencies) ? body.dependencies : [],
      acceptanceCriteria: Array.isArray(body.acceptanceCriteria) ? body.acceptanceCriteria : [],
      decisionQuestions: Array.isArray(body.decisionQuestions) ? body.decisionQuestions : [],
      showBeforeAfter: Boolean(body.showBeforeAfter),
      beforeAfter: Array.isArray(body.beforeAfter) ? body.beforeAfter : [],
      showWorkflow: Boolean(body.showWorkflow),
      workflowTitle: body.workflowTitle,
      workflow: Array.isArray(body.workflow) ? body.workflow : [],
      updatedAt: new Date().toISOString(),
    };
    const saved = await upsertMasterRequirement(reqItem);
    await logActivity({
      actorUserId: guard.user.id,
      actorName: guard.user.fullName,
      action: "master_requirement_saved",
      entityType: "master_requirement",
      entityId: saved.id,
      summary: `Saved master requirement ${saved.code} (${saved.title.en}).`,
    });
    return NextResponse.json({ requirement: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/master/requirements error:", error);
    return NextResponse.json({ error: "Failed to save requirement" }, { status: 500 });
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
  await deleteMasterRequirement(id);
  return NextResponse.json({ deleted: true, id });
}
