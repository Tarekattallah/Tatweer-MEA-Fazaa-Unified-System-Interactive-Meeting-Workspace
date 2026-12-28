import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import { getMeetingRecord, resolveMeetingWorkspace, updateMeetingDecision } from "@/lib/v2Store";
import type { DecisionStatus, DiscussionStatus, LocalizedText } from "@/types/meeting";
import { asTrimmedString, isOneOf, VALID_DECISION_STATUSES, VALID_DISCUSSION_STATUSES } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// Scoped Decision & Discussion Status Update (EPIC 06 — Host/Admin ONLY)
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
      requirementId?: string;
      requirementCode?: string;
      requirementTitle?: LocalizedText;
      topicId?: string;
      discussionStatus?: DiscussionStatus;
      decision?: DecisionStatus;
      decisionOwner?: string;
      targetPhase?: string;
      supportingNotes?: string;
    };

    if (!body.requirementId) {
      return NextResponse.json({ error: "requirementId is required" }, { status: 400 });
    }
    if (body.discussionStatus && !isOneOf(body.discussionStatus, VALID_DISCUSSION_STATUSES)) {
      return NextResponse.json({ error: "Invalid discussionStatus" }, { status: 400 });
    }
    if (body.decision && !isOneOf(body.decision, VALID_DECISION_STATUSES)) {
      return NextResponse.json({ error: "Invalid decision status" }, { status: 400 });
    }

    const workspace = await resolveMeetingWorkspace(id, guard.user);
    const requirement = workspace?.agenda
      .flatMap((topic) => topic.requirements)
      .find((item) => item.id === body.requirementId);
    if (!requirement) {
      return NextResponse.json({ error: "Requirement is not part of this meeting agenda" }, { status: 404 });
    }
    if (body.decisionOwner !== undefined && !asTrimmedString(body.decisionOwner, 200)) {
      return NextResponse.json({ error: "Invalid decision owner" }, { status: 400 });
    }
    if (body.targetPhase !== undefined && !asTrimmedString(body.targetPhase, 200)) {
      return NextResponse.json({ error: "Invalid target phase" }, { status: 400 });
    }
    if (body.supportingNotes !== undefined && typeof body.supportingNotes !== "string") {
      return NextResponse.json({ error: "Invalid supporting notes" }, { status: 400 });
    }

    const decision = await updateMeetingDecision(id, body.requirementId, guard.user, {
      requirementCode: requirement.code,
      requirementTitle: requirement.title,
      topicId: requirement.topicId,
      discussionStatus: body.discussionStatus,
      decision: body.decision,
      decisionOwner: body.decisionOwner,
      targetPhase: body.targetPhase,
      supportingNotes: body.supportingNotes,
    });

    return NextResponse.json({ decision });
  } catch (error) {
    console.error("PATCH /api/meetings/[id]/decisions error:", error);
    return NextResponse.json({ error: "Failed to save decision" }, { status: 500 });
  }
}
