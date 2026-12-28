import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { createSeedV2Store, type V2StoreData } from "@/data/seedV2";
import type { MasterRequirement, Meeting, MeetingRecord } from "@/types/meeting";

const DATA_DIR = path.join(process.cwd(), "data");
const V2_LOCAL_FILE = path.join(DATA_DIR, "v2-store.local.json");
const V1_LOCAL_FILE = path.join(DATA_DIR, "meetings.local.json");

// One queue protects local JSON read-modify-write operations in this process.
let localWriteQueue: Promise<void> = Promise.resolve();

export async function migrateV1IfPresent(seed: V2StoreData): Promise<V2StoreData> {
  try {
    const raw = await fs.readFile(V1_LOCAL_FILE, "utf-8");
    const v1Meetings = JSON.parse(raw) as Meeting[];
    if (!Array.isArray(v1Meetings) || v1Meetings.length === 0) return seed;

    const existingIds = new Set(seed.meetings.map((m) => m.id));
    for (const v1 of v1Meetings) {
      if (!v1?.id || existingIds.has(v1.id)) continue;
      const now = v1.updatedAt || new Date().toISOString();
      const rec: MeetingRecord = {
        id: v1.id,
        title: v1.title,
        subtitle: v1.subtitle,
        objective: v1.subtitle,
        description: v1.overviewSummary,
        eyebrow: v1.eyebrow,
        clientName: v1.clientName,
        meetingDate: v1.meetingDate,
        facilitator: v1.facilitator,
        status: "scheduled",
        inviteToken: "v1-" + crypto.createHash("sha256").update(v1.id).digest("hex").slice(0, 10),
        hostUserId: "usr-host-1",
        overviewSummary: v1.overviewSummary,
        overviewKpis: v1.overviewKpis || [],
        coverageStats: v1.coverageStats || { covered: 0, partlyCovered: 0, notCovered: 0, total: 0 },
        configLists: v1.configLists || seed.meetings[0].configLists,
        nextMeetingRecommendations: { en: "", ar: "" },
        createdAt: v1.createdAt || now,
        updatedAt: now,
      };
      seed.meetings.push(rec);
      seed.meetingParticipants.push({
        id: `mp-mig-${v1.id}`,
        meetingId: v1.id,
        userId: "usr-host-1",
        roleInMeeting: "host",
        attendanceStatus: "joined",
        invitedAt: now,
        joinedAt: now,
      });
      (v1.topics || []).forEach((tp, idx) => {
        const reqSnapshots: MasterRequirement[] = (tp.requirements || []).map((r) => ({
          id: r.id,
          code: r.code,
          moduleId: "mod-m01",
          topicId: tp.id,
          version: 1,
          title: r.title,
          requestedBy: r.requestedBy || { en: "Not Specified", ar: "غير محدد" },
          source: r.source,
          sources: r.sources || [r.source],
          sourceRef: r.sourceRef || "",
          relatedUserStoryIds: r.relatedUserStoryIds || [],
          relatedBusinessRules: r.relatedBusinessRules || [],
          affectedModules: r.affectedModules || [],
          requirementType: r.requirementType,
          currentState: r.currentState,
          requestedState: r.requestedState,
          proposedImplementation: r.proposedImplementation,
          impactAnalysis: r.impactAnalysis,
          dependencies: r.dependencies || [],
          acceptanceCriteria: r.acceptanceCriteria || [],
          decisionQuestions: r.decisionQuestions || [],
          showBeforeAfter: Boolean(r.showBeforeAfter),
          beforeAfter: r.beforeAfter || [],
          showWorkflow: Boolean(r.showWorkflow),
          workflowTitle: r.workflowTitle,
          workflow: r.workflow || [],
          personaId: r.personaId,
          personaName: r.personaName,
          portal: r.portal,
          epicTitle: r.epicTitle,
          featureTitle: r.featureTitle,
          inScope: r.inScope || [],
          outScope: r.outScope || [],
          validations: r.validations || [],
          testCases: r.testCases || [],
          screenshots: r.screenshots || [],
          liveUrl: r.liveUrl,
          storyOrigin: r.storyOrigin,
          updatedAt: r.updatedAt || now,
        }));
        seed.meetingAgendaItems.push({
          id: `ag-mig-${v1.id}-${tp.id}`,
          meetingId: v1.id,
          order: idx + 1,
          itemType: "library_topic",
          topicId: tp.id,
          selectedRequirementIds: reqSnapshots.map((r) => r.id),
          discussionStatus: tp.completed ? "discussed" : "not_started",
          completed: Boolean(tp.completed),
          topicSnapshot: {
            id: tp.id,
            moduleId: "mod-m01",
            title: tp.title,
            subtitle: tp.subtitle,
            moduleTag: tp.moduleTag,
            icon: tp.icon,
            accent: tp.accent,
            order: idx + 1,
            version: 1,
            updatedAt: now,
          },
          requirementSnapshots: reqSnapshots,
          updatedAt: now,
        });
      });
    }
  } catch {
    // No V1 file present — clean start.
  }
  return seed;
}

export async function readLocalStore(): Promise<V2StoreData> {
  try {
    const raw = await fs.readFile(V2_LOCAL_FILE, "utf-8");
    const parsed = JSON.parse(raw) as V2StoreData;
    if (parsed && parsed.schemaVersion === 2 && Array.isArray(parsed.users)) return parsed;
  } catch {
    // Seed below.
  }
  const seeded = await migrateV1IfPresent(createSeedV2Store());
  await writeLocalStoreDirect(seeded);
  return seeded;
}

async function writeLocalStoreDirect(data: V2StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const serialized = JSON.stringify(data, null, 2);
  const tmpFile = `${V2_LOCAL_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpFile, serialized, "utf-8");

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await fs.rename(tmpFile, V2_LOCAL_FILE);
      return;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === "EPERM" || code === "EBUSY" || code === "EACCES") {
        await new Promise((resolve) => setTimeout(resolve, 40 * (attempt + 1)));
      } else {
        break;
      }
    }
  }

  await fs.writeFile(V2_LOCAL_FILE, serialized, "utf-8");
  await fs.unlink(tmpFile).catch(() => {});
}

export async function mutateLocalStore<T>(fn: (store: V2StoreData) => T | Promise<T>): Promise<T> {
  let result!: T;
  const task = localWriteQueue.then(async () => {
    const store = await readLocalStore();
    result = await fn(store);
    await writeLocalStoreDirect(store);
  });
  localWriteQueue = task.catch(() => {});
  await task;
  return result;
}
