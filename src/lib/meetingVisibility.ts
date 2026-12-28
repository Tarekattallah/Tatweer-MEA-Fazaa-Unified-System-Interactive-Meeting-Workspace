import type { MeetingRecord } from "@/types/meeting";

const DEFAULT_MEETING_DURATION_MS = 2 * 60 * 60 * 1000;

/** The demo currently exposes one exclusive FU + Beneficial + Merchant audit room. */
export function isFullFuAuditMeeting(meeting: MeetingRecord): boolean {
  const title = `${meeting.title.en} ${meeting.title.ar}`.toLowerCase();
  return title.includes("full fu") || title.includes("التدقيق الكامل لـ fu");
}

export function isExclusiveFuAuditMode(): boolean {
  return process.env.FAZAA_AUDIT_ONLY !== "false";
}

export function isMeetingCurrentlyVisibleToParticipants(
  meeting: MeetingRecord,
  now = Date.now()
): boolean {
  if (isExclusiveFuAuditMode() && !isFullFuAuditMeeting(meeting)) return false;
  // Backward compatibility: legacy live demo records predate isPublished.
  // Only those already marked in_progress remain visible without the new flag.
  if (meeting.isPublished === false) return false;
  if (meeting.isPublished !== true && meeting.status !== "in_progress") return false;
  if (meeting.status === "completed" || meeting.status === "archived" || meeting.status === "draft") {
    return false;
  }

  const start = meeting.scheduledStartAt ? Date.parse(meeting.scheduledStartAt) : Number.NaN;
  const end = meeting.scheduledEndAt ? Date.parse(meeting.scheduledEndAt) : Number.NaN;

  // An explicitly started live/paused meeting remains visible unless a bounded
  // publication window was configured and has ended.
  if (meeting.status === "in_progress" || meeting.status === "paused") {
    return !Number.isFinite(end) || now <= end;
  }

  if (meeting.status !== "scheduled" || !Number.isFinite(start)) return false;
  const effectiveEnd = Number.isFinite(end) ? end : start + DEFAULT_MEETING_DURATION_MS;
  return now >= start && now <= effectiveEnd;
}

export function toDateTimeLocalValue(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocalValue(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
