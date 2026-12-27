import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { getMongoDb, getMongoDbName, isMongoConfigured } from "@/lib/mongodb";
import { createSeedV2Store, type V2StoreData } from "@/data/seedV2";
import { toPublicUser } from "@/lib/auth";
import type {
  ActivityHistoryEntry,
  ContextualNote,
  DecisionStatus,
  DiscussionStatus,
  MasterModule,
  MasterRequirement,
  MasterTopic,
  Meeting,
  MeetingAgendaItem,
  MeetingDecision,
  MeetingParticipant,
  MeetingRecord,
  MeetingWorkspacePayload,
  NextAction,
  PresentationSession,
  PublicUser,
  ResolvedAgendaTopic,
  ResolvedRequirement,
  StorageHealth,
  User,
} from "@/types/meeting";

const DATA_DIR = path.join(process.cwd(), "data");
const V2_LOCAL_FILE = path.join(DATA_DIR, "v2-store.local.json");
const V1_LOCAL_FILE = path.join(DATA_DIR, "meetings.local.json");

const COLS = {
  users: "users",
  masterModules: "master_modules",
  masterTopics: "master_topics",
  masterRequirements: "master_requirements",
  meetings: "meetings",
  meetingParticipants: "meeting_participants",
  meetingAgendaItems: "meeting_agenda_items",
  presentationSessions: "presentation_sessions",
  notes: "notes",
  decisions: "decisions",
  actionItems: "action_items",
  activityHistory: "activity_history",
} as const;

// In-process promise queue to serialize local-file mutations safely during simultaneous requests
let localWriteQueue: Promise<void> = Promise.resolve();

function stripId<T>(doc: Record<string, unknown>): T {
  const copy = { ...doc };
  delete copy._id;
  return copy as unknown as T;
}

async function migrateV1IfPresent(seed: V2StoreData): Promise<V2StoreData> {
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
    // No V1 file present — clean start
  }
  return seed;
}

async function readLocalStore(): Promise<V2StoreData> {
  try {
    const raw = await fs.readFile(V2_LOCAL_FILE, "utf-8");
    const parsed = JSON.parse(raw) as V2StoreData;
    if (parsed && parsed.schemaVersion === 2 && Array.isArray(parsed.users)) {
      return parsed;
    }
  } catch {
    // will seed below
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

  // Windows / OneDrive file watchers can briefly lock the destination file during rename
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await fs.rename(tmpFile, V2_LOCAL_FILE);
      return;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === "EPERM" || code === "EBUSY" || code === "EACCES") {
        await new Promise((r) => setTimeout(r, 40 * (attempt + 1)));
      } else {
        break;
      }
    }
  }

  // Fallback to direct in-place write & clean up temp file
  await fs.writeFile(V2_LOCAL_FILE, serialized, "utf-8");
  await fs.unlink(tmpFile).catch(() => {});
}

async function mutateLocalStore<T>(fn: (store: V2StoreData) => T | Promise<T>): Promise<T> {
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

let mongoSeededOnce = false;
async function ensureMongoSeeded(): Promise<void> {
  if (mongoSeededOnce || !isMongoConfigured()) return;
  const db = await getMongoDb();
  const userCount = await db.collection(COLS.users).countDocuments();
  if (userCount === 0) {
    const seed = await migrateV1IfPresent(createSeedV2Store());
    if (seed.users.length) await db.collection(COLS.users).insertMany(seed.users);
    if (seed.masterModules.length) await db.collection(COLS.masterModules).insertMany(seed.masterModules);
    if (seed.masterTopics.length) await db.collection(COLS.masterTopics).insertMany(seed.masterTopics);
    if (seed.masterRequirements.length) await db.collection(COLS.masterRequirements).insertMany(seed.masterRequirements);
    if (seed.meetings.length) await db.collection(COLS.meetings).insertMany(seed.meetings);
    if (seed.meetingParticipants.length) await db.collection(COLS.meetingParticipants).insertMany(seed.meetingParticipants);
    if (seed.meetingAgendaItems.length) await db.collection(COLS.meetingAgendaItems).insertMany(seed.meetingAgendaItems);
    if (seed.presentationSessions.length) await db.collection(COLS.presentationSessions).insertMany(seed.presentationSessions);
    if (seed.notes.length) await db.collection(COLS.notes).insertMany(seed.notes);
    if (seed.decisions.length) await db.collection(COLS.decisions).insertMany(seed.decisions);
    if (seed.actionItems.length) await db.collection(COLS.actionItems).insertMany(seed.actionItems);
    if (seed.activityHistory.length) await db.collection(COLS.activityHistory).insertMany(seed.activityHistory);
  }
  mongoSeededOnce = true;
}

async function useMongo(): Promise<boolean> {
  if (!isMongoConfigured()) return false;
  try {
    await ensureMongoSeeded();
    return true;
  } catch (err) {
    console.error("[v2Store] MongoDB unavailable, using local JSON fallback:", err);
    return false;
  }
}

export async function checkStorageHealth(): Promise<StorageHealth> {
  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      await db.command({ ping: 1 });
      await ensureMongoSeeded();
      return { mode: "mongodb", connected: true, dbName: getMongoDbName() };
    } catch (err) {
      return {
        mode: "local-json",
        connected: false,
        dbName: getMongoDbName(),
        message: err instanceof Error ? err.message : "MongoDB ping failed",
      };
    }
  }
  return { mode: "local-json", connected: true, dbName: "data/v2-store.local.json" };
}

// ================================
// Activity Logging
// ================================
export async function logActivity(entry: Omit<ActivityHistoryEntry, "id" | "createdAt">): Promise<void> {
  const full: ActivityHistoryEntry = {
    ...entry,
    id: `actlog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.activityHistory).insertOne({ ...full });
    return;
  }
  await mutateLocalStore((s) => {
    s.activityHistory.unshift(full);
    if (s.activityHistory.length > 500) s.activityHistory.length = 500;
  });
}

// ================================
// Users Repository
// ================================
export async function listUsers(): Promise<User[]> {
  if (await useMongo()) {
    const db = await getMongoDb();
    const docs = await db.collection(COLS.users).find({}).toArray();
    return docs.map((d) => stripId<User>(d as Record<string, unknown>));
  }
  return (await readLocalStore()).users;
}

export async function findUserById(id: string): Promise<User | null> {
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.users).findOne({ id });
    return doc ? stripId<User>(doc as Record<string, unknown>) : null;
  }
  return (await readLocalStore()).users.find((u) => u.id === id) ?? null;
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const norm = email.trim().toLowerCase();
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.users).findOne({ email: norm });
    return doc ? stripId<User>(doc as Record<string, unknown>) : null;
  }
  return (await readLocalStore()).users.find((u) => u.email.toLowerCase() === norm) ?? null;
}

export async function findParticipantByName(fullName: string): Promise<User | null> {
  const norm = fullName.trim().replace(/\s+/g, " ").toLowerCase();
  const all = await listUsers();
  return (
    all.find(
      (u) =>
        u.role === "participant" &&
        u.fullName.trim().replace(/\s+/g, " ").toLowerCase() === norm
    ) ?? null
  );
}

export async function listActiveMeetingsForGuestJoin(): Promise<MeetingRecord[]> {
  let all: MeetingRecord[] = [];
  if (await useMongo()) {
    const db = await getMongoDb();
    const docs = await db.collection(COLS.meetings).find({}).sort({ updatedAt: -1 }).toArray();
    all = docs.map((d) => stripId<MeetingRecord>(d as Record<string, unknown>));
  } else {
    all = [...(await readLocalStore()).meetings].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
  }
  const active = all.filter((m) => m.status === "in_progress");
  const scheduled = all.filter((m) => m.status === "scheduled");
  // Name-only entry is for the current workspace, never a bulk grant across
  // every scheduled meeting. Invitation links remain the scoped join path.
  return active[0] ? [active[0]] : scheduled[0] ? [scheduled[0]] : [];
}

export async function upsertUser(user: User): Promise<User> {
  const normalized: User = {
    ...user,
    email: user.email.trim().toLowerCase(),
    updatedAt: new Date().toISOString(),
  };
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.users).updateOne({ id: normalized.id }, { $set: normalized }, { upsert: true });
    return normalized;
  }
  return mutateLocalStore((s) => {
    const idx = s.users.findIndex((u) => u.id === normalized.id);
    if (idx >= 0) s.users[idx] = normalized;
    else s.users.push(normalized);
    return normalized;
  });
}

// ================================
// Master Library Repository (EPIC 01 TASK 01.01)
// ================================
export async function getMasterLibrary(): Promise<{
  modules: MasterModule[];
  topics: MasterTopic[];
  requirements: MasterRequirement[];
}> {
  if (await useMongo()) {
    const db = await getMongoDb();
    const [mDocs, tDocs, rDocs] = await Promise.all([
      db.collection(COLS.masterModules).find({}).sort({ order: 1 }).toArray(),
      db.collection(COLS.masterTopics).find({}).sort({ order: 1 }).toArray(),
      db.collection(COLS.masterRequirements).find({}).sort({ code: 1 }).toArray(),
    ]);
    return {
      modules: mDocs.map((d) => stripId<MasterModule>(d as Record<string, unknown>)),
      topics: tDocs.map((d) => stripId<MasterTopic>(d as Record<string, unknown>)),
      requirements: rDocs.map((d) => stripId<MasterRequirement>(d as Record<string, unknown>)),
    };
  }
  const s = await readLocalStore();
  return {
    modules: [...s.masterModules].sort((a, b) => a.order - b.order),
    topics: [...s.masterTopics].sort((a, b) => a.order - b.order),
    requirements: [...s.masterRequirements],
  };
}

export async function upsertMasterModule(mod: MasterModule): Promise<MasterModule> {
  const saved: MasterModule = { ...mod, version: (mod.version || 0) + 1, updatedAt: new Date().toISOString() };
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.masterModules).updateOne({ id: saved.id }, { $set: saved }, { upsert: true });
    return saved;
  }
  return mutateLocalStore((s) => {
    const idx = s.masterModules.findIndex((m) => m.id === saved.id);
    if (idx >= 0) s.masterModules[idx] = saved;
    else s.masterModules.push(saved);
    return saved;
  });
}

export async function deleteMasterModule(id: string): Promise<void> {
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.masterModules).deleteOne({ id });
    return;
  }
  await mutateLocalStore((s) => {
    s.masterModules = s.masterModules.filter((m) => m.id !== id);
  });
}

export async function upsertMasterTopic(topic: MasterTopic): Promise<MasterTopic> {
  const saved: MasterTopic = { ...topic, version: (topic.version || 0) + 1, updatedAt: new Date().toISOString() };
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.masterTopics).updateOne({ id: saved.id }, { $set: saved }, { upsert: true });
    return saved;
  }
  return mutateLocalStore((s) => {
    const idx = s.masterTopics.findIndex((t) => t.id === saved.id);
    if (idx >= 0) s.masterTopics[idx] = saved;
    else s.masterTopics.push(saved);
    return saved;
  });
}

export async function deleteMasterTopic(id: string): Promise<void> {
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.masterTopics).deleteOne({ id });
    return;
  }
  await mutateLocalStore((s) => {
    s.masterTopics = s.masterTopics.filter((t) => t.id !== id);
  });
}

export async function upsertMasterRequirement(req: MasterRequirement): Promise<MasterRequirement> {
  const saved: MasterRequirement = { ...req, version: (req.version || 0) + 1, updatedAt: new Date().toISOString() };
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.masterRequirements).updateOne({ id: saved.id }, { $set: saved }, { upsert: true });
    return saved;
  }
  return mutateLocalStore((s) => {
    const idx = s.masterRequirements.findIndex((r) => r.id === saved.id);
    if (idx >= 0) s.masterRequirements[idx] = saved;
    else s.masterRequirements.push(saved);
    return saved;
  });
}

export async function deleteMasterRequirement(id: string): Promise<void> {
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.masterRequirements).deleteOne({ id });
    return;
  }
  await mutateLocalStore((s) => {
    s.masterRequirements = s.masterRequirements.filter((r) => r.id !== id);
  });
}

// ================================
// Meetings, Participants & Agenda Isolation
// ================================
export async function listAuthorizedMeetings(user: PublicUser): Promise<MeetingRecord[]> {
  let allMeetings: MeetingRecord[] = [];
  let parts: MeetingParticipant[] = [];

  if (await useMongo()) {
    const db = await getMongoDb();
    const [mDocs, pDocs] = await Promise.all([
      db.collection(COLS.meetings).find({}).sort({ updatedAt: -1 }).toArray(),
      db.collection(COLS.meetingParticipants).find({ userId: user.id }).toArray(),
    ]);
    allMeetings = mDocs.map((d) => stripId<MeetingRecord>(d as Record<string, unknown>));
    parts = pDocs.map((d) => stripId<MeetingParticipant>(d as Record<string, unknown>));
  } else {
    const s = await readLocalStore();
    allMeetings = [...s.meetings].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    parts = s.meetingParticipants.filter((p) => p.userId === user.id);
  }

  if (user.role === "admin") return allMeetings;
  const allowedIds = new Set(parts.map((p) => p.meetingId));
  return allMeetings.filter((m) => m.hostUserId === user.id || allowedIds.has(m.id));
}

export async function getMeetingRecord(meetingId: string): Promise<MeetingRecord | null> {
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.meetings).findOne({ id: meetingId });
    return doc ? stripId<MeetingRecord>(doc as Record<string, unknown>) : null;
  }
  return (await readLocalStore()).meetings.find((m) => m.id === meetingId) ?? null;
}

export async function getMeetingByInviteToken(token: string): Promise<MeetingRecord | null> {
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.meetings).findOne({ inviteToken: token });
    return doc ? stripId<MeetingRecord>(doc as Record<string, unknown>) : null;
  }
  return (await readLocalStore()).meetings.find((m) => m.inviteToken === token) ?? null;
}

export async function isUserAuthorizedForMeeting(
  meetingId: string,
  user: PublicUser
): Promise<{ authorized: boolean; isHost: boolean }> {
  const meeting = await getMeetingRecord(meetingId);
  if (!meeting) return { authorized: false, isHost: false };
  if (user.role === "admin") return { authorized: true, isHost: true };
  if (meeting.hostUserId === user.id) return { authorized: true, isHost: true };

  let part: MeetingParticipant | undefined;
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db
      .collection(COLS.meetingParticipants)
      .findOne({ meetingId, userId: user.id });
    if (doc) part = stripId<MeetingParticipant>(doc as Record<string, unknown>);
  } else {
    part = (await readLocalStore()).meetingParticipants.find(
      (p) => p.meetingId === meetingId && p.userId === user.id
    );
  }

  if (!part) return { authorized: false, isHost: false };
  return {
    authorized: true,
    isHost: part.roleInMeeting === "host" && user.role !== "participant",
  };
}

export async function createMeetingRecord(
  input: Partial<MeetingRecord>,
  hostUser: PublicUser
): Promise<MeetingRecord> {
  const now = new Date().toISOString();
  // IDs and invite tokens are server-owned. Never allow a client payload to
  // overwrite another meeting or choose a predictable invitation URL.
  const id = `meeting-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  const seedLists = createSeedV2Store().meetings[0].configLists;
  const record: MeetingRecord = {
    id,
    title: input.title || { en: "New Fazaa Review Meeting", ar: "اجتماع مراجعة فزعة جديد" },
    subtitle: input.subtitle || {
      en: "Interactive Meeting Agenda & Decisions",
      ar: "أجندة اجتماع تفاعلية وقرارات",
    },
    objective: input.objective || { en: "", ar: "" },
    description: input.description || { en: "", ar: "" },
    eyebrow: input.eyebrow || { en: "MEETING WORKSPACE · TATWEER MEA", ar: "مساحة عمل الاجتماع · تطوير" },
    clientName: input.clientName || { en: "Fazaa Unified System", ar: "نظام فزعة الموحّد" },
    meetingDate: input.meetingDate || now.slice(0, 10),
    facilitator: input.facilitator || hostUser.fullName,
    status: input.status || "draft",
    inviteToken: `fazaa-${crypto.randomBytes(16).toString("hex")}`,
    hostUserId: hostUser.id,
    overviewSummary: input.overviewSummary || input.description || { en: "", ar: "" },
    overviewKpis: input.overviewKpis || [],
    coverageStats: input.coverageStats || { covered: 80, partlyCovered: 49, notCovered: 45, total: 174 },
    configLists: input.configLists || seedLists,
    nextMeetingRecommendations: input.nextMeetingRecommendations || { en: "", ar: "" },
    createdAt: now,
    updatedAt: now,
  };

  const hostParticipant: MeetingParticipant = {
    id: `mp-${id}-${hostUser.id}`,
    meetingId: id,
    userId: hostUser.id,
    roleInMeeting: "host",
    attendanceStatus: "online",
    invitedAt: now,
    joinedAt: now,
    lastSeenAt: now,
  };

  const pres: PresentationSession = {
    meetingId: id,
    activeTopicId: "",
    activeRequirementId: "",
    activeStep: 0,
    expandAll: false,
    activeWorkflowStep: 0,
    updatedByUserId: hostUser.id,
    updatedByName: hostUser.fullName,
    updatedAt: now,
  };

  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.meetings).insertOne({ ...record });
    await db.collection(COLS.meetingParticipants).insertOne({ ...hostParticipant });
    await db.collection(COLS.presentationSessions).insertOne({ ...pres });
  } else {
    await mutateLocalStore((s) => {
      s.meetings.unshift(record);
      s.meetingParticipants.push(hostParticipant);
      s.presentationSessions.push(pres);
    });
  }

  await logActivity({
    meetingId: id,
    actorUserId: hostUser.id,
    actorName: hostUser.fullName,
    action: "meeting_created",
    entityType: "meeting",
    entityId: id,
    summary: `Created meeting "${record.title.en}" (${record.status}).`,
  });

  return record;
}

export async function updateMeetingRecord(
  meetingId: string,
  patch: Partial<MeetingRecord>,
  actor: PublicUser
): Promise<MeetingRecord | null> {
  const existing = await getMeetingRecord(meetingId);
  if (!existing) return null;

  const safePatch = { ...patch };
  delete safePatch.id;
  delete safePatch.inviteToken;
  delete safePatch.hostUserId;
  delete safePatch.createdAt;
  delete safePatch.updatedAt;
  const updated: MeetingRecord = {
    ...existing,
    ...safePatch,
    id: meetingId,
    inviteToken: existing.inviteToken, // keep stable invite link
    updatedAt: new Date().toISOString(),
  };

  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.meetings).updateOne({ id: meetingId }, { $set: updated });
  } else {
    await mutateLocalStore((s) => {
      const idx = s.meetings.findIndex((m) => m.id === meetingId);
      if (idx >= 0) s.meetings[idx] = updated;
    });
  }

  if (patch.status && patch.status !== existing.status) {
    await logActivity({
      meetingId,
      actorUserId: actor.id,
      actorName: actor.fullName,
      action: "meeting_status_changed",
      entityType: "meeting",
      entityId: meetingId,
      summary: `Changed meeting status from ${existing.status} to ${patch.status}.`,
    });
  }

  return updated;
}

export async function duplicateMeetingRecord(
  sourceMeetingId: string,
  hostUser: PublicUser
): Promise<MeetingRecord | null> {
  const src = await getMeetingRecord(sourceMeetingId);
  if (!src) return null;

  const newMeeting = await createMeetingRecord(
    {
      ...src,
      id: `meeting-${Date.now()}`,
      title: {
        en: `${src.title.en} (Copy)`,
        ar: `${src.title.ar} (نسخة)`,
      },
      status: "draft",
      inviteToken: `fazaa-${crypto.randomBytes(6).toString("hex")}`,
      meetingDate: new Date().toISOString().slice(0, 10),
    },
    hostUser
  );

  // Copy agenda items cleanly with snapshots
  let srcAgenda: MeetingAgendaItem[] = [];
  if (await useMongo()) {
    const db = await getMongoDb();
    const docs = await db
      .collection(COLS.meetingAgendaItems)
      .find({ meetingId: sourceMeetingId })
      .sort({ order: 1 })
      .toArray();
    srcAgenda = docs.map((d) => stripId<MeetingAgendaItem>(d as Record<string, unknown>));
  } else {
    srcAgenda = (await readLocalStore()).meetingAgendaItems
      .filter((a) => a.meetingId === sourceMeetingId)
      .sort((a, b) => a.order - b.order);
  }

  const now = new Date().toISOString();
  const clonedAgenda: MeetingAgendaItem[] = srcAgenda.map((item, idx) => ({
    ...JSON.parse(JSON.stringify(item)),
    id: `ag-${newMeeting.id}-${idx + 1}-${Date.now()}`,
    meetingId: newMeeting.id,
    discussionStatus: "not_started" as DiscussionStatus,
    completed: false,
    updatedAt: now,
  }));

  await replaceMeetingAgenda(newMeeting.id, clonedAgenda, hostUser);
  return newMeeting;
}

export async function deleteMeetingCascade(meetingId: string): Promise<boolean> {
  if (await useMongo()) {
    const db = await getMongoDb();
    const res = await db.collection(COLS.meetings).deleteOne({ id: meetingId });
    if (res.deletedCount === 0) return false;
    await Promise.all([
      db.collection(COLS.meetingParticipants).deleteMany({ meetingId }),
      db.collection(COLS.meetingAgendaItems).deleteMany({ meetingId }),
      db.collection(COLS.presentationSessions).deleteMany({ meetingId }),
      db.collection(COLS.notes).deleteMany({ meetingId }),
      db.collection(COLS.decisions).deleteMany({ meetingId }),
      db.collection(COLS.actionItems).deleteMany({ meetingId }),
      db.collection(COLS.activityHistory).deleteMany({ meetingId }),
    ]);
    return true;
  }

  return mutateLocalStore((s) => {
    const before = s.meetings.length;
    s.meetings = s.meetings.filter((m) => m.id !== meetingId);
    if (s.meetings.length === before) return false;
    s.meetingParticipants = s.meetingParticipants.filter((x) => x.meetingId !== meetingId);
    s.meetingAgendaItems = s.meetingAgendaItems.filter((x) => x.meetingId !== meetingId);
    s.presentationSessions = s.presentationSessions.filter((x) => x.meetingId !== meetingId);
    s.notes = s.notes.filter((x) => x.meetingId !== meetingId);
    s.decisions = s.decisions.filter((x) => x.meetingId !== meetingId);
    s.actionItems = s.actionItems.filter((x) => x.meetingId !== meetingId);
    s.activityHistory = s.activityHistory.filter((x) => x.meetingId !== meetingId);
    return true;
  });
}

// ================================
// Scoped Agenda Builder Operations (EPIC 01 TASK 01.02)
// ================================
export async function replaceMeetingAgenda(
  meetingId: string,
  items: MeetingAgendaItem[],
  actor: PublicUser
): Promise<MeetingAgendaItem[]> {
  const { topics, requirements } = await getMasterLibrary();
  const topicMap = new Map(topics.map((t) => [t.id, t]));
  const reqMap = new Map(requirements.map((r) => [r.id, r]));
  const now = new Date().toISOString();

  // Attach snapshots so historical meetings preserve their exact content version
  const normalized: MeetingAgendaItem[] = items.map((item, idx) => {
    const topicSnap =
      item.itemType === "library_topic" && item.topicId
        ? topicMap.get(item.topicId) || item.topicSnapshot
        : item.topicSnapshot;

    const reqSnaps: MasterRequirement[] =
      item.itemType === "library_topic"
        ? item.selectedRequirementIds
            .map(
              (rid) =>
                reqMap.get(rid) ||
                item.requirementSnapshots?.find((rs) => rs.id === rid)
            )
            .filter((x): x is MasterRequirement => Boolean(x))
        : item.requirementSnapshots || [];

    return {
      ...item,
      id: item.id || `ag-${meetingId}-${idx + 1}-${Date.now()}`,
      meetingId,
      order: idx + 1,
      topicSnapshot: topicSnap,
      requirementSnapshots: reqSnaps,
      updatedAt: now,
    };
  });

  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.meetingAgendaItems).deleteMany({ meetingId });
    if (normalized.length > 0) {
      await db.collection(COLS.meetingAgendaItems).insertMany(normalized.map((x) => ({ ...x })));
    }
    // Ensure decision records exist for every selected requirement
    for (const ag of normalized) {
      for (const req of ag.requirementSnapshots || []) {
        await db.collection(COLS.decisions).updateOne(
          { meetingId, requirementId: req.id },
          {
            $setOnInsert: {
              id: `dec-${meetingId}-${req.id}`,
              meetingId,
              requirementId: req.id,
              requirementCode: req.code,
              requirementTitle: req.title,
              topicId: ag.topicId || ag.id,
              discussionStatus: "not_started" as DiscussionStatus,
              decision: "pending" as DecisionStatus,
              decisionOwner: "Joint",
              targetPhase: "",
              supportingNotes: "",
              history: [],
              updatedAt: now,
            },
          },
          { upsert: true }
        );
      }
    }
  } else {
    await mutateLocalStore((s) => {
      s.meetingAgendaItems = s.meetingAgendaItems.filter((a) => a.meetingId !== meetingId);
      s.meetingAgendaItems.push(...normalized);

      for (const ag of normalized) {
        for (const req of ag.requirementSnapshots || []) {
          const exists = s.decisions.some(
            (d) => d.meetingId === meetingId && d.requirementId === req.id
          );
          if (!exists) {
            s.decisions.push({
              id: `dec-${meetingId}-${req.id}`,
              meetingId,
              requirementId: req.id,
              requirementCode: req.code,
              requirementTitle: req.title,
              topicId: ag.topicId || ag.id,
              discussionStatus: "not_started",
              decision: "pending",
              decisionOwner: "Joint",
              targetPhase: "",
              supportingNotes: "",
              history: [],
              updatedAt: now,
            });
          }
        }
      }
    });
  }

  await logActivity({
    meetingId,
    actorUserId: actor.id,
    actorName: actor.fullName,
    action: "agenda_updated",
    entityType: "agenda",
    entityId: meetingId,
    summary: `Updated meeting agenda (${normalized.length} items).`,
  });

  return normalized;
}

export async function updateAgendaItemStatus(
  meetingId: string,
  agendaItemId: string,
  patch: Partial<Pick<MeetingAgendaItem, "completed" | "discussionStatus" | "estimatedMinutes">>
): Promise<MeetingAgendaItem | null> {
  const now = new Date().toISOString();
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.meetingAgendaItems).findOne({ meetingId, id: agendaItemId });
    if (!doc) return null;
    const next = { ...stripId<MeetingAgendaItem>(doc as Record<string, unknown>), ...patch, updatedAt: now };
    await db.collection(COLS.meetingAgendaItems).updateOne({ meetingId, id: agendaItemId }, { $set: next });
    return next;
  }
  return mutateLocalStore((s) => {
    const item = s.meetingAgendaItems.find((a) => a.meetingId === meetingId && a.id === agendaItemId);
    if (!item) return null;
    Object.assign(item, patch, { updatedAt: now });
    return item;
  });
}

/** Update a requirement snapshot inside a specific meeting's agenda without altering Master Library or other meetings */
export async function updateMeetingScopedRequirement(
  meetingId: string,
  req: MasterRequirement,
  actor: PublicUser
): Promise<MasterRequirement | null> {
  const now = new Date().toISOString();
  const saved: MasterRequirement = {
    ...req,
    version: (req.version || 1) + 1,
    updatedAt: now,
  };

  if (await useMongo()) {
    const db = await getMongoDb();
    const docs = await db.collection(COLS.meetingAgendaItems).find({ meetingId }).toArray();
    let updatedAny = false;
    for (const raw of docs) {
      const ag = stripId<MeetingAgendaItem>(raw as Record<string, unknown>);
      const list = ag.requirementSnapshots || [];
      const idx = list.findIndex((r) => r.id === saved.id);
      if (idx >= 0) {
        const nextList = [...list];
        nextList[idx] = saved;
        await db
          .collection(COLS.meetingAgendaItems)
          .updateOne({ meetingId, id: ag.id }, { $set: { requirementSnapshots: nextList, updatedAt: now } });
        updatedAny = true;
      }
    }
    if (!updatedAny) return null;
    await db.collection(COLS.decisions).updateOne(
      { meetingId, requirementId: saved.id },
      { $set: { requirementCode: saved.code, requirementTitle: saved.title, updatedAt: now } }
    );
  } else {
    const found = await mutateLocalStore((s) => {
      let updatedAny = false;
      for (const ag of s.meetingAgendaItems) {
        if (ag.meetingId !== meetingId) continue;
        const list = ag.requirementSnapshots || [];
        const idx = list.findIndex((r) => r.id === saved.id);
        if (idx >= 0) {
          list[idx] = saved;
          ag.updatedAt = now;
          updatedAny = true;
        }
      }
      if (!updatedAny) return false;
      const dec = s.decisions.find((d) => d.meetingId === meetingId && d.requirementId === saved.id);
      if (dec) {
        dec.requirementCode = saved.code;
        dec.requirementTitle = saved.title;
        dec.updatedAt = now;
      }
      return true;
    });
    if (!found) return null;
  }

  await logActivity({
    meetingId,
    actorUserId: actor.id,
    actorName: actor.fullName,
    action: "meeting_requirement_updated",
    entityType: "requirement",
    entityId: saved.id,
    summary: `Updated meeting-scoped requirement ${saved.code}.`,
  });

  return saved;
}

// ================================
// Participants & Invitations (EPIC 02 TASK 02.03)
// ================================
export async function addOrUpdateParticipant(
  meetingId: string,
  userId: string,
  roleInMeeting: "host" | "participant",
  attendanceStatus: MeetingParticipant["attendanceStatus"]
): Promise<MeetingParticipant> {
  const now = new Date().toISOString();
  if (await useMongo()) {
    const db = await getMongoDb();
    const existing = await db
      .collection(COLS.meetingParticipants)
      .findOne({ meetingId, userId });
    const record: MeetingParticipant = existing
      ? {
          ...stripId<MeetingParticipant>(existing as Record<string, unknown>),
          roleInMeeting,
          attendanceStatus,
          joinedAt:
            attendanceStatus === "joined" || attendanceStatus === "online"
              ? (existing.joinedAt as string) || now
              : (existing.joinedAt as string | undefined),
          lastSeenAt: attendanceStatus === "online" ? now : (existing.lastSeenAt as string | undefined),
        }
      : {
          id: `mp-${meetingId}-${userId}`,
          meetingId,
          userId,
          roleInMeeting,
          attendanceStatus,
          invitedAt: now,
          joinedAt: attendanceStatus === "joined" || attendanceStatus === "online" ? now : undefined,
          lastSeenAt: attendanceStatus === "online" ? now : undefined,
        };
    await db
      .collection(COLS.meetingParticipants)
      .updateOne({ meetingId, userId }, { $set: record }, { upsert: true });
    return record;
  }

  return mutateLocalStore((s) => {
    const existing = s.meetingParticipants.find(
      (p) => p.meetingId === meetingId && p.userId === userId
    );
    if (existing) {
      existing.roleInMeeting = roleInMeeting;
      existing.attendanceStatus = attendanceStatus;
      if ((attendanceStatus === "joined" || attendanceStatus === "online") && !existing.joinedAt) {
        existing.joinedAt = now;
      }
      if (attendanceStatus === "online") existing.lastSeenAt = now;
      return existing;
    }
    const created: MeetingParticipant = {
      id: `mp-${meetingId}-${userId}`,
      meetingId,
      userId,
      roleInMeeting,
      attendanceStatus,
      invitedAt: now,
      joinedAt: attendanceStatus === "joined" || attendanceStatus === "online" ? now : undefined,
      lastSeenAt: attendanceStatus === "online" ? now : undefined,
    };
    s.meetingParticipants.push(created);
    return created;
  });
}

export async function removeParticipant(meetingId: string, userId: string): Promise<void> {
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.meetingParticipants).deleteOne({ meetingId, userId });
    return;
  }
  await mutateLocalStore((s) => {
    s.meetingParticipants = s.meetingParticipants.filter(
      (p) => !(p.meetingId === meetingId && p.userId === userId)
    );
  });
}

export async function recordParticipantHeartbeat(
  meetingId: string,
  userId: string
): Promise<void> {
  const now = new Date().toISOString();
  if (await useMongo()) {
    const db = await getMongoDb();
    const res = await db.collection(COLS.meetingParticipants).updateOne(
      { meetingId, userId },
      { $set: { attendanceStatus: "online", lastSeenAt: now } }
    );
    if (res.matchedCount === 0) {
      const user = await findUserById(userId);
      if (user && user.role === "admin") {
        await db.collection(COLS.meetingParticipants).insertOne({
          id: `mp-${meetingId}-${userId}`,
          meetingId,
          userId,
          roleInMeeting: "host",
          attendanceStatus: "online",
          invitedAt: now,
          joinedAt: now,
          lastSeenAt: now,
        });
      }
    }
    return;
  }
  await mutateLocalStore((s) => {
    const p = s.meetingParticipants.find(
      (x) => x.meetingId === meetingId && x.userId === userId
    );
    if (p) {
      p.attendanceStatus = "online";
      p.lastSeenAt = now;
      if (!p.joinedAt) p.joinedAt = now;
    } else {
      const u = s.users.find((x) => x.id === userId);
      if (u && u.role === "admin") {
        s.meetingParticipants.push({
          id: `mp-${meetingId}-${userId}`,
          meetingId,
          userId,
          roleInMeeting: "host",
          attendanceStatus: "online",
          invitedAt: now,
          joinedAt: now,
          lastSeenAt: now,
        });
      }
    }
  });
}

// ================================
// Scoped Notes Operations (EPIC 03 & 04 + TASK 10.02/10.03)
// ================================
export function filterNotesForUser(
  notes: ContextualNote[],
  user: PublicUser,
  isHost: boolean
): ContextualNote[] {
  return notes.filter((n) => {
    if (n.authorUserId === user.id) return true;
    if (n.visibility === "all_participants") return true;
    if (n.visibility === "host_shared" && (isHost || user.role === "admin")) return true;
    return false;
  });
}

export async function listAuthorizedNotes(
  meetingId: string,
  user: PublicUser,
  isHost: boolean
): Promise<ContextualNote[]> {
  let all: ContextualNote[] = [];
  if (await useMongo()) {
    const db = await getMongoDb();
    const docs = await db
      .collection(COLS.notes)
      .find({ meetingId })
      .sort({ createdAt: -1 })
      .toArray();
    all = docs.map((d) => stripId<ContextualNote>(d as Record<string, unknown>));
  } else {
    all = (await readLocalStore()).notes
      .filter((n) => n.meetingId === meetingId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  return filterNotesForUser(all, user, isHost);
}

export async function createContextualNote(
  note: Omit<ContextualNote, "id" | "createdAt" | "updatedAt">
): Promise<ContextualNote> {
  const now = new Date().toISOString();
  const created: ContextualNote = {
    ...note,
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: now,
    updatedAt: now,
  };
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.notes).insertOne({ ...created });
    return created;
  }
  return mutateLocalStore((s) => {
    s.notes.unshift(created);
    return created;
  });
}

export async function updateContextualNote(
  meetingId: string,
  noteId: string,
  user: PublicUser,
  isHost: boolean,
  patch: Partial<Pick<ContextualNote, "content" | "category" | "visibility" | "resolved">>
): Promise<{ note?: ContextualNote; error?: string; status?: number }> {
  const now = new Date().toISOString();
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.notes).findOne({ id: noteId, meetingId });
    if (!doc) return { error: "Note not found", status: 404 };
    const existing = stripId<ContextualNote>(doc as Record<string, unknown>);
    const isAuthor = existing.authorUserId === user.id;
    const onlyResolve =
      patch.resolved !== undefined &&
      patch.content === undefined &&
      patch.category === undefined &&
      patch.visibility === undefined;

    if (!isAuthor && !(onlyResolve && isHost)) {
      return { error: "Only the note author can edit this note", status: 403 };
    }
    const contentChanged =
      patch.content !== undefined && patch.content.trim() !== existing.content.trim();
    const nextRevisions = [...(existing.revisions || [])];
    if (contentChanged) {
      nextRevisions.unshift({
        version: existing.noteVersion || 1,
        content: existing.content,
        editedAt: existing.updatedAt,
        visitVersion: existing.visitVersion,
      });
    }
    const updated: ContextualNote = {
      ...existing,
      ...patch,
      noteVersion: contentChanged ? (existing.noteVersion || 1) + 1 : existing.noteVersion || 1,
      revisions: nextRevisions,
      resolvedAt: patch.resolved ? now : patch.resolved === false ? undefined : existing.resolvedAt,
      resolvedBy: patch.resolved ? user.fullName : patch.resolved === false ? undefined : existing.resolvedBy,
      updatedAt: now,
    };
    await db.collection(COLS.notes).updateOne({ id: noteId, meetingId }, { $set: updated });
    return { note: updated };
  }

  return mutateLocalStore((s) => {
    const existing = s.notes.find((n) => n.id === noteId && n.meetingId === meetingId);
    if (!existing) return { error: "Note not found", status: 404 };
    const isAuthor = existing.authorUserId === user.id;
    const onlyResolve =
      patch.resolved !== undefined &&
      patch.content === undefined &&
      patch.category === undefined &&
      patch.visibility === undefined;
    if (!isAuthor && !(onlyResolve && isHost)) {
      return { error: "Only the note author can edit this note", status: 403 };
    }
    const contentChanged =
      patch.content !== undefined && patch.content.trim() !== existing.content.trim();
    const nextRevisions = [...(existing.revisions || [])];
    if (contentChanged) {
      nextRevisions.unshift({
        version: existing.noteVersion || 1,
        content: existing.content,
        editedAt: existing.updatedAt,
        visitVersion: existing.visitVersion,
      });
    }
    Object.assign(existing, patch, {
      noteVersion: contentChanged ? (existing.noteVersion || 1) + 1 : existing.noteVersion || 1,
      revisions: nextRevisions,
      resolvedAt: patch.resolved ? now : patch.resolved === false ? undefined : existing.resolvedAt,
      resolvedBy: patch.resolved ? user.fullName : patch.resolved === false ? undefined : existing.resolvedBy,
      updatedAt: now,
    });
    return { note: existing };
  });
}

export async function deleteContextualNote(
  meetingId: string,
  noteId: string,
  user: PublicUser
): Promise<{ deleted?: boolean; error?: string; status?: number }> {
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.notes).findOne({ id: noteId, meetingId });
    if (!doc) return { error: "Note not found", status: 404 };
    const existing = stripId<ContextualNote>(doc as Record<string, unknown>);
    if (existing.authorUserId !== user.id && user.role !== "admin") {
      return { error: "Only the author can delete this note", status: 403 };
    }
    await db.collection(COLS.notes).deleteOne({ id: noteId, meetingId });
    return { deleted: true };
  }

  return mutateLocalStore((s) => {
    const existing = s.notes.find((n) => n.id === noteId && n.meetingId === meetingId);
    if (!existing) return { error: "Note not found", status: 404 };
    if (existing.authorUserId !== user.id && user.role !== "admin") {
      return { error: "Only the author can delete this note", status: 403 };
    }
    s.notes = s.notes.filter((n) => n.id !== noteId);
    return { deleted: true };
  });
}

// ================================
// Scoped Decisions & History (EPIC 06)
// ================================
export async function updateMeetingDecision(
  meetingId: string,
  requirementId: string,
  actor: PublicUser,
  patch: {
    discussionStatus?: DiscussionStatus;
    decision?: DecisionStatus;
    decisionOwner?: string;
    targetPhase?: string;
    supportingNotes?: string;
    requirementCode?: string;
    requirementTitle?: { en: string; ar: string };
    topicId?: string;
  }
): Promise<MeetingDecision> {
  const now = new Date().toISOString();

  const applyPatch = (existing?: MeetingDecision): MeetingDecision => {
    const base: MeetingDecision = existing || {
      id: `dec-${meetingId}-${requirementId}`,
      meetingId,
      requirementId,
      requirementCode: patch.requirementCode || requirementId,
      requirementTitle: patch.requirementTitle || { en: requirementId, ar: requirementId },
      topicId: patch.topicId,
      discussionStatus: "not_started",
      decision: "pending",
      decisionOwner: "Joint",
      targetPhase: "",
      supportingNotes: "",
      history: [],
      updatedAt: now,
    };

    const nextHistory = [...base.history];
    if (patch.decision && patch.decision !== base.decision) {
      nextHistory.unshift({
        id: `dh-${Date.now()}`,
        previousDecision: base.decision,
        newDecision: patch.decision,
        decidedByUserId: actor.id,
        decidedByName: actor.fullName,
        decidedAt: now,
        targetPhase: patch.targetPhase ?? base.targetPhase,
        decisionOwner: patch.decisionOwner ?? base.decisionOwner,
        supportingNotes: patch.supportingNotes ?? base.supportingNotes,
      });
    }

    const decisionWasSet = patch.decision !== undefined;
    const isFinalDecision = decisionWasSet && patch.decision !== "pending";

    return {
      ...base,
      discussionStatus: patch.discussionStatus ?? base.discussionStatus,
      decision: patch.decision ?? base.decision,
      decisionOwner: patch.decisionOwner ?? base.decisionOwner,
      targetPhase: patch.targetPhase ?? base.targetPhase,
      supportingNotes: patch.supportingNotes ?? base.supportingNotes,
      decidedByUserId: isFinalDecision ? actor.id : decisionWasSet ? undefined : base.decidedByUserId,
      decidedByName: isFinalDecision ? actor.fullName : decisionWasSet ? undefined : base.decidedByName,
      decidedAt: isFinalDecision ? now : decisionWasSet ? undefined : base.decidedAt,
      history: nextHistory,
      updatedAt: now,
    };
  };

  let saved: MeetingDecision;
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.decisions).findOne({ meetingId, requirementId });
    saved = applyPatch(doc ? stripId<MeetingDecision>(doc as Record<string, unknown>) : undefined);
    await db
      .collection(COLS.decisions)
      .updateOne({ meetingId, requirementId }, { $set: saved }, { upsert: true });
  } else {
    saved = await mutateLocalStore((s) => {
      const idx = s.decisions.findIndex(
        (d) => d.meetingId === meetingId && d.requirementId === requirementId
      );
      const updated = applyPatch(idx >= 0 ? s.decisions[idx] : undefined);
      if (idx >= 0) s.decisions[idx] = updated;
      else s.decisions.push(updated);
      return updated;
    });
  }

  if (patch.decision) {
    await logActivity({
      meetingId,
      actorUserId: actor.id,
      actorName: actor.fullName,
      action: "decision_recorded",
      entityType: "decision",
      entityId: requirementId,
      summary: `Set decision for ${saved.requirementCode} to ${saved.decision}.`,
    });
  }

  return saved;
}

// ================================
// Scoped Action Items (EPIC 06 TASK 06.04)
// ================================
export async function upsertActionItem(action: NextAction): Promise<NextAction> {
  const now = new Date().toISOString();
  const saved: NextAction = {
    ...action,
    id: action.id || `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    createdAt: action.createdAt || now,
    updatedAt: now,
  };
  if (await useMongo()) {
    const db = await getMongoDb();
    await db
      .collection(COLS.actionItems)
      .updateOne({ id: saved.id, meetingId: saved.meetingId }, { $set: saved }, { upsert: true });
    return saved;
  }
  return mutateLocalStore((s) => {
    const idx = s.actionItems.findIndex(
      (a) => a.id === saved.id && a.meetingId === saved.meetingId
    );
    if (idx >= 0) s.actionItems[idx] = saved;
    else s.actionItems.push(saved);
    return saved;
  });
}

export async function deleteActionItem(meetingId: string, actionId: string): Promise<void> {
  if (await useMongo()) {
    const db = await getMongoDb();
    await db.collection(COLS.actionItems).deleteOne({ id: actionId, meetingId });
    return;
  }
  await mutateLocalStore((s) => {
    s.actionItems = s.actionItems.filter(
      (a) => !(a.id === actionId && a.meetingId === meetingId)
    );
  });
}

// ================================
// Scoped Presentation Session Sync (EPIC 05 TASK 05.03)
// ================================
export async function getPresentationSession(
  meetingId: string
): Promise<PresentationSession> {
  if (await useMongo()) {
    const db = await getMongoDb();
    const doc = await db.collection(COLS.presentationSessions).findOne({ meetingId });
    if (doc) return stripId<PresentationSession>(doc as Record<string, unknown>);
  } else {
    const found = (await readLocalStore()).presentationSessions.find(
      (p) => p.meetingId === meetingId
    );
    if (found) return found;
  }
  return {
    meetingId,
    activeTopicId: "",
    activeRequirementId: "",
    activeStep: 0,
    expandAll: false,
    activeWorkflowStep: 0,
    updatedByUserId: "",
    updatedByName: "",
    updatedAt: new Date().toISOString(),
  };
}

export async function updatePresentationSession(
  meetingId: string,
  actor: PublicUser,
  patch: Partial<
    Pick<
      PresentationSession,
      "activeTopicId" | "activeRequirementId" | "activeStep" | "expandAll" | "activeWorkflowStep"
    >
  >
): Promise<PresentationSession> {
  const existing = await getPresentationSession(meetingId);
  const updated: PresentationSession = {
    ...existing,
    ...patch,
    meetingId,
    updatedByUserId: actor.id,
    updatedByName: actor.fullName,
    updatedAt: new Date().toISOString(),
  };
  if (await useMongo()) {
    const db = await getMongoDb();
    await db
      .collection(COLS.presentationSessions)
      .updateOne({ meetingId }, { $set: updated }, { upsert: true });
    return updated;
  }
  return mutateLocalStore((s) => {
    const idx = s.presentationSessions.findIndex((p) => p.meetingId === meetingId);
    if (idx >= 0) s.presentationSessions[idx] = updated;
    else s.presentationSessions.push(updated);
    return updated;
  });
}

// ================================
// Resolve Full Scoped Meeting Workspace (EPIC 01 TASK 01.03 — Strict Filtering!)
// ================================
export async function resolveMeetingWorkspace(
  meetingId: string,
  user: PublicUser
): Promise<MeetingWorkspacePayload | null> {
  const { authorized, isHost } = await isUserAuthorizedForMeeting(meetingId, user);
  if (!authorized) return null;

  const meeting = await getMeetingRecord(meetingId);
  if (!meeting) return null;

  const isHistoricalReadOnly =
    meeting.status === "completed" || meeting.status === "archived";

  let agendaItems: MeetingAgendaItem[] = [];
  let participants: MeetingParticipant[] = [];
  let decisions: MeetingDecision[] = [];
  let actions: NextAction[] = [];
  let activity: ActivityHistoryEntry[] = [];
  let users: User[] = [];
  let modules: MasterModule[] = [];
  let masterTopics: MasterTopic[] = [];
  let masterReqs: MasterRequirement[] = [];

  if (await useMongo()) {
    const db = await getMongoDb();
    const [aDocs, pDocs, dDocs, actDocs, histDocs, uDocs, modDocs, tpDocs, reqDocs] =
      await Promise.all([
        db.collection(COLS.meetingAgendaItems).find({ meetingId }).sort({ order: 1 }).toArray(),
        db.collection(COLS.meetingParticipants).find({ meetingId }).toArray(),
        db.collection(COLS.decisions).find({ meetingId }).toArray(),
        db.collection(COLS.actionItems).find({ meetingId }).sort({ createdAt: 1 }).toArray(),
        db.collection(COLS.activityHistory).find({ meetingId }).sort({ createdAt: -1 }).limit(50).toArray(),
        db.collection(COLS.users).find({}).toArray(),
        db.collection(COLS.masterModules).find({}).toArray(),
        db.collection(COLS.masterTopics).find({}).toArray(),
        db.collection(COLS.masterRequirements).find({}).toArray(),
      ]);
    agendaItems = aDocs.map((d) => stripId<MeetingAgendaItem>(d as Record<string, unknown>));
    participants = pDocs.map((d) => stripId<MeetingParticipant>(d as Record<string, unknown>));
    decisions = dDocs.map((d) => stripId<MeetingDecision>(d as Record<string, unknown>));
    actions = actDocs.map((d) => stripId<NextAction>(d as Record<string, unknown>));
    activity = histDocs.map((d) => stripId<ActivityHistoryEntry>(d as Record<string, unknown>));
    users = uDocs.map((d) => stripId<User>(d as Record<string, unknown>));
    modules = modDocs.map((d) => stripId<MasterModule>(d as Record<string, unknown>));
    masterTopics = tpDocs.map((d) => stripId<MasterTopic>(d as Record<string, unknown>));
    masterReqs = reqDocs.map((d) => stripId<MasterRequirement>(d as Record<string, unknown>));
  } else {
    const s = await readLocalStore();
    agendaItems = s.meetingAgendaItems
      .filter((a) => a.meetingId === meetingId)
      .sort((a, b) => a.order - b.order);
    participants = s.meetingParticipants.filter((p) => p.meetingId === meetingId);
    decisions = s.decisions.filter((d) => d.meetingId === meetingId);
    actions = s.actionItems.filter((a) => a.meetingId === meetingId);
    activity = s.activityHistory.filter((h) => h.meetingId === meetingId).slice(0, 50);
    users = s.users;
    modules = s.masterModules;
    masterTopics = s.masterTopics;
    masterReqs = s.masterRequirements;
  }

  const userMap = new Map(users.map((u) => [u.id, toPublicUser(u)]));
  const modMap = new Map(modules.map((m) => [m.id, m]));
  const topicMap = new Map(masterTopics.map((t) => [t.id, t]));
  const reqMap = new Map(masterReqs.map((r) => [r.id, r]));
  const decMap = new Map(decisions.map((d) => [d.requirementId, d]));

  // Mark online status accurately (active within last 25 seconds)
  const nowMs = Date.now();
  const populatedParticipants: MeetingParticipant[] = participants.map((p) => {
    const lastMs = p.lastSeenAt ? new Date(p.lastSeenAt).getTime() : 0;
    const liveStatus =
      p.attendanceStatus === "online" && nowMs - lastMs > 25000
        ? "joined"
        : p.attendanceStatus;
    return {
      ...p,
      attendanceStatus: liveStatus,
      user: userMap.get(p.userId),
    };
  });

  // Resolve ONLY meeting-scoped agenda items (use snapshots for completed/archived historical fidelity!)
  const resolvedAgenda: ResolvedAgendaTopic[] = agendaItems.map((ag) => {
    if (ag.itemType === "custom") {
      return {
        agendaItemId: ag.id,
        itemType: "custom",
        order: ag.order,
        estimatedMinutes: ag.estimatedMinutes,
        discussionStatus: ag.discussionStatus,
        completed: ag.completed,
        topicId: ag.id,
        title: ag.customTitle || { en: "Custom Agenda Item", ar: "بند مخصص" },
        subtitle: ag.customDescription || { en: "", ar: "" },
        moduleTag: "Custom",
        icon: "Sparkles",
        accent: "cyan",
        requirements: [],
      };
    }

    const liveTopic = ag.topicId ? topicMap.get(ag.topicId) : undefined;
    const topicSource = isHistoricalReadOnly
      ? ag.topicSnapshot || liveTopic
      : liveTopic || ag.topicSnapshot;
    const mod = topicSource?.moduleId ? modMap.get(topicSource.moduleId) : undefined;

    const resolvedReqs: ResolvedRequirement[] = ag.selectedRequirementIds
      .map((rid) => {
        const liveReq = reqMap.get(rid);
        const snapReq = ag.requirementSnapshots?.find((rs) => rs.id === rid);
        const base = isHistoricalReadOnly ? snapReq || liveReq : liveReq || snapReq;
        if (!base) return null;
        const dec = decMap.get(rid);
        return {
          ...base,
          discussionStatus: dec?.discussionStatus || "not_started",
          decision: dec?.decision || "pending",
          targetPhase: dec?.targetPhase || "",
          decisionOwner: dec?.decisionOwner || "Joint",
          decidedByName: dec?.decidedByName,
          decidedAt: dec?.decidedAt,
          supportingNotes: dec?.supportingNotes || "",
          decisionHistory: dec?.history || [],
          isArchivedSnapshot: !ag.isMeetingScoped && !liveReq && Boolean(snapReq),
        } as ResolvedRequirement;
      })
      .filter((x): x is ResolvedRequirement => Boolean(x));

    return {
      agendaItemId: ag.id,
      itemType: "library_topic",
      order: ag.order,
      estimatedMinutes: ag.estimatedMinutes,
      discussionStatus: ag.discussionStatus,
      completed: ag.completed,
      moduleId: topicSource?.moduleId || ag.moduleId,
      moduleCode: mod?.code,
      moduleTitle: mod?.title,
      topicId: topicSource?.id || ag.topicId || ag.id,
      title: topicSource?.title || { en: "Archived Topic", ar: "محور مؤرشف" },
      subtitle: topicSource?.subtitle || { en: "", ar: "" },
      moduleTag: topicSource?.moduleTag || mod?.code || "Module",
      icon: topicSource?.icon || "Layers",
      accent: topicSource?.accent || "blue",
      requirements: resolvedReqs,
    };
  });

  const [notes, presentation] = await Promise.all([
    listAuthorizedNotes(meetingId, user, isHost),
    getPresentationSession(meetingId),
  ]);

  return {
    meeting,
    agenda: resolvedAgenda,
    participants: populatedParticipants,
    presentation,
    notes,
    decisions,
    actions,
    activity,
    canManageMeeting: isHost && !isHistoricalReadOnly,
    canControlPresentation: isHost && !isHistoricalReadOnly,
    isReadOnly: isHistoricalReadOnly,
  };
}

export async function resetDefaultSeedV2(): Promise<void> {
  const fresh = createSeedV2Store();
  if (await useMongo()) {
    const db = await getMongoDb();
    await Promise.all(Object.values(COLS).map((c) => db.collection(c).deleteMany({})));
    mongoSeededOnce = false;
    await ensureMongoSeeded();
    return;
  }
  await mutateLocalStore((s) => {
    Object.assign(s, fresh);
  });
}
