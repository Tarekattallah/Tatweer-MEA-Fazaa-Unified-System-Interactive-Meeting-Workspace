import type {
  DecisionStatus,
  DiscussionStatus,
  LocalizedText,
  MeetingStatus,
  NoteCategory,
  NoteTargetType,
  NoteVisibility,
  UserRole,
} from "@/types/meeting";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function asTrimmedString(value: unknown, maxLength = 500): string | null {
  if (typeof value !== "string") return null;
  const result = value.trim();
  return result && result.length <= maxLength ? result : null;
}

export function isLocalizedText(value: unknown, maxLength = 10000): value is LocalizedText {
  return (
    isRecord(value) &&
    typeof value.en === "string" &&
    typeof value.ar === "string" &&
    value.en.length <= maxLength &&
    value.ar.length <= maxLength
  );
}

export function hasLocalizedContent(value: unknown): value is LocalizedText {
  return isLocalizedText(value) && Boolean(value.en.trim() || value.ar.trim());
}

export const VALID_USER_ROLES: UserRole[] = ["admin", "presenter", "participant"];
export const VALID_MEETING_STATUSES: MeetingStatus[] = [
  "draft",
  "scheduled",
  "in_progress",
  "paused",
  "completed",
  "archived",
];
export const VALID_DISCUSSION_STATUSES: DiscussionStatus[] = [
  "not_started",
  "in_progress",
  "discussed",
  "skipped",
];
export const VALID_DECISION_STATUSES: DecisionStatus[] = [
  "pending",
  "approved",
  "needs_clarification",
  "deferred",
  "rejected",
];
export const VALID_NOTE_CATEGORIES: NoteCategory[] = [
  "general",
  "question",
  "feedback",
  "change_request",
  "concern",
  "action_item",
];
export const VALID_NOTE_VISIBILITIES: NoteVisibility[] = [
  "personal",
  "host_shared",
  "all_participants",
];
export const VALID_NOTE_TARGET_TYPES: NoteTargetType[] = [
  "agenda_item",
  "module",
  "topic",
  "requirement",
  "current_state",
  "requested_change",
  "proposed_implementation",
  "impact_analysis",
  "business_rule",
  "decision_question",
  "workflow_step",
  "before_after",
  "diagram",
  "decision",
];

export function isOneOf<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === "string" && values.includes(value as T);
}

export function isValidEmail(value: unknown): value is string {
  return typeof value === "string" && value.trim().length <= 320 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidDateString(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export function isValidIsoDateTime(value: unknown): value is string {
  return typeof value === "string" && value.length <= 50 && Number.isFinite(Date.parse(value));
}

export function isValidId(value: unknown, maxLength = 200): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

const SAFE_IMAGE_DATA_URI = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;

/** Image sources accepted by the requirement editor. Public assets remain read-only. */
export function isSafeImageUrl(value: unknown, maxLength = 650_000): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > maxLength) return false;
  return (
    value.startsWith("https://") ||
    value.startsWith("/screens/") ||
    value.startsWith("/images/") ||
    SAFE_IMAGE_DATA_URI.test(value)
  );
}

export function validateVisualRequirementData(
  screenshots: unknown,
  workflow: unknown
): string | null {
  if (screenshots !== undefined && !Array.isArray(screenshots)) return "screenshots must be an array";
  if (workflow !== undefined && !Array.isArray(workflow)) return "workflow must be an array";
  const screens = (Array.isArray(screenshots) ? screenshots : []) as unknown[];
  if (screens.length > 20) return "A requirement can contain at most 20 screens";
  const screenIds = new Set<string>();
  const calloutIds = new Set<string>();
  const calloutScreenIds = new Map<string, string>();

  for (const screen of screens) {
    if (!isRecord(screen) || !isSafeImageUrl(screen.imageUrl)) return "Invalid screen image source";
    if (!isLocalizedText(screen.title, 500) || !isLocalizedText(screen.caption, 2000)) {
      return "Invalid screen title or caption";
    }
    if (typeof screen.portal !== "string" || screen.portal.length > 200) return "Invalid screen portal";
    if (typeof screen.id !== "string" || screen.id.length > 200 || screenIds.has(screen.id)) {
      return "Invalid or duplicate screen id";
    }
    screenIds.add(screen.id);
    if (screen.callouts !== undefined && !Array.isArray(screen.callouts)) return "Invalid screen callouts";
    for (const callout of (Array.isArray(screen.callouts) ? screen.callouts : []) as unknown[]) {
      if (
        !isRecord(callout) ||
        typeof callout.id !== "string" ||
        callout.id.length > 200 ||
        calloutIds.has(callout.id) ||
        typeof callout.x !== "number" ||
        typeof callout.y !== "number" ||
        callout.x < 0 || callout.x > 100 ||
        callout.y < 0 || callout.y > 100 ||
        !isLocalizedText(callout.title, 500) ||
        !isLocalizedText(callout.detail, 2000)
      ) return "Invalid screen callout";
      calloutIds.add(callout.id);
      calloutScreenIds.set(callout.id, String(screen.id));
    }
  }

  for (const step of (Array.isArray(workflow) ? workflow : []) as unknown[]) {
    if (!isRecord(step)) return "Invalid workflow step";
    if (step.linkedScreenId !== undefined &&
        (typeof step.linkedScreenId !== "string" || !screenIds.has(step.linkedScreenId))) {
      return "Workflow step references an unknown screen";
    }
    if (step.linkedCalloutId !== undefined &&
        (typeof step.linkedCalloutId !== "string" || !calloutIds.has(step.linkedCalloutId))) {
      return "Workflow step references an unknown callout";
    }
    if (step.linkedCalloutId !== undefined && step.linkedScreenId !== undefined &&
        calloutScreenIds.get(step.linkedCalloutId) !== step.linkedScreenId) {
      return "Workflow callout does not belong to its linked screen";
    }
    if (step.screenNote !== undefined && !isLocalizedText(step.screenNote, 1000)) {
      return "Invalid workflow screen note";
    }
  }
  return null;
}
