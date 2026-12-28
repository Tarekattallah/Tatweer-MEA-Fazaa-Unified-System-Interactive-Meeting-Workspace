import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/apiGuards";
import { deleteMasterRequirement, logActivity, upsertMasterRequirement } from "@/lib/v2Store";
import type { MasterRequirement } from "@/types/meeting";
import { asTrimmedString, isLocalizedText, validateVisualRequirementData } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await requireRoles(["admin"]);
  if (guard.error) return guard.error;
  try {
    const body = (await request.json()) as Partial<MasterRequirement>;
    const code = asTrimmedString(body.code, 60);
    const topicId = asTrimmedString(body.topicId, 200);
    if (!code || !isLocalizedText(body.title, 500) || !body.title.en.trim() || !topicId) {
      return NextResponse.json(
        { error: "Requirement code, title, and topicId are required" },
        { status: 400 }
      );
    }
    const visualError = validateVisualRequirementData(body.screenshots, body.workflow);
    if (visualError) return NextResponse.json({ error: visualError }, { status: 400 });
    for (const field of ["requestedBy", "currentState", "requestedState", "proposedImplementation", "impactAnalysis"] as const) {
      if (body[field] !== undefined && !isLocalizedText(body[field], 10000)) {
        return NextResponse.json({ error: `Invalid ${field}` }, { status: 400 });
      }
    }
    const sources =
      Array.isArray(body.sources) && body.sources.length > 0
        ? body.sources
        : body.source
        ? [body.source]
        : ["Client Meeting"];

    const reqItem: MasterRequirement = {
      id: body.id || `req-${Date.now()}`,
      code,
      moduleId: body.moduleId || "mod-m01",
      topicId,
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
      personaId: typeof body.personaId === "string" ? body.personaId : undefined,
      personaName: isLocalizedText(body.personaName) ? body.personaName : undefined,
      portal: typeof body.portal === "string" ? body.portal : undefined,
      epicTitle: typeof body.epicTitle === "string" ? body.epicTitle : undefined,
      featureTitle: typeof body.featureTitle === "string" ? body.featureTitle : undefined,
      inScope: Array.isArray(body.inScope) ? body.inScope : [],
      outScope: Array.isArray(body.outScope) ? body.outScope : [],
      validations: Array.isArray(body.validations) ? body.validations : [],
      testCases: Array.isArray(body.testCases) ? body.testCases : [],
      screenshots: Array.isArray(body.screenshots) ? body.screenshots : [],
      liveUrl: typeof body.liveUrl === "string" ? body.liveUrl : undefined,
      storyOrigin: body.storyOrigin,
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
