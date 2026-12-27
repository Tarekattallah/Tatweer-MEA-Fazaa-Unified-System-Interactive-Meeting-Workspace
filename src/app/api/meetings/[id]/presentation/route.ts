import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import { getMeetingRecord, updatePresentationSession } from "@/lib/v2Store";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// Scoped Presenter Navigation State (EPIC 05 TASK 05.03 — host/admin ONLY)
export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const guard = await requireMeetingAccess(id, { hostOnly: true });
  if (guard.error) return guard.error;

  try {
    const meeting = await getMeetingRecord(id);
    if (!meeting) return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    if (meeting.status === "completed" || meeting.status === "archived") {
      return NextResponse.json(
        { error: "Completed or archived meetings are read-only" },
        { status: 409 }
      );
    }

    const body = (await request.json()) as {
      activeTopicId?: string;
      activeRequirementId?: string;
      activeStep?: number;
      expandAll?: boolean;
      activeWorkflowStep?: number;
    };

    const presentation = await updatePresentationSession(id, guard.user, {
      ...(body.activeTopicId !== undefined ? { activeTopicId: body.activeTopicId } : {}),
      ...(body.activeRequirementId !== undefined
        ? { activeRequirementId: body.activeRequirementId }
        : {}),
      ...(typeof body.activeStep === "number"
        ? { activeStep: Math.max(0, Math.min(4, body.activeStep)) }
        : {}),
      ...(typeof body.expandAll === "boolean" ? { expandAll: body.expandAll } : {}),
      ...(typeof body.activeWorkflowStep === "number"
        ? { activeWorkflowStep: Math.max(0, body.activeWorkflowStep) }
        : {}),
    });

    return NextResponse.json({ presentation });
  } catch (error) {
    console.error("PATCH /api/meetings/[id]/presentation error:", error);
    return NextResponse.json({ error: "Failed to sync presentation state" }, { status: 500 });
  }
}
