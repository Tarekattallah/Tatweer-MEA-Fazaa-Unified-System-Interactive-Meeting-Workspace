import { NextResponse } from "next/server";
import { requireMeetingAccess } from "@/lib/apiGuards";
import { getMeetingRecord, updateMeetingDecision } from "@/lib/v2Store";
import type { DecisionStatus, DiscussionStatus, LocalizedText } from "@/types/meeting";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_DISCUSSION: DiscussionStatus[] = [
  "not_started",
  "in_progress",
  "discussed",
  "skipped",
];
const VALID_DECISION: DecisionStatus[] = [
  "pending",
  "approved",
  "needs_clarification",
  "deferred",
  "rejected",
];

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
    if (body.discussionStatus && !VALID_DISCUSSION.includes(body.discussionStatus)) {
      return NextResponse.json({ error: "Invalid discussionStatus" }, { status: 400 });
    }
    if (body.decision && !VALID_DECISION.includes(body.decision)) {
      return NextResponse.json({ error: "Invalid decision status" }, { status: 400 });
    }

    const decision = await updateMeetingDecision(id, body.requirementId, guard.user, {
      requirementCode: body.requirementCode,
      requirementTitle: body.requirementTitle,
      topicId: body.topicId,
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
