import fs from "fs/promises";
import path from "path";
import { getMongoDb, getMongoDbName, isMongoConfigured } from "@/lib/mongodb";
import { createDefaultSeedMeeting } from "@/data/seedMeeting";
import type { Meeting, StorageHealth } from "@/types/meeting";

const COLLECTION = "meetings";
const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_FILE = path.join(LOCAL_DATA_DIR, "meetings.local.json");

async function readLocalMeetings(): Promise<Meeting[]> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Meeting[];
    }
  } catch {
    // file doesn't exist yet — will seed below
  }
  const seeded = [createDefaultSeedMeeting()];
  await writeLocalMeetings(seeded);
  return seeded;
}

async function writeLocalMeetings(meetings: Meeting[]): Promise<void> {
  await fs.mkdir(LOCAL_DATA_DIR, { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(meetings, null, 2), "utf-8");
}

function stripMongoInternalId(doc: Record<string, unknown>): Meeting {
  const copy = { ...doc };
  delete copy._id;
  return copy as unknown as Meeting;
}

export async function checkStorageHealth(): Promise<StorageHealth> {
  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      await db.command({ ping: 1 });
      return {
        mode: "mongodb",
        connected: true,
        dbName: getMongoDbName(),
      };
    } catch (err) {
      return {
        mode: "local-json",
        connected: false,
        dbName: getMongoDbName(),
        message: err instanceof Error ? err.message : "MongoDB ping failed",
      };
    }
  }
  return {
    mode: "local-json",
    connected: true,
    dbName: "data/meetings.local.json",
  };
}

export async function listMeetings(): Promise<Meeting[]> {
  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      const col = db.collection(COLLECTION);
      const docs = await col.find({}).sort({ updatedAt: -1 }).toArray();
      if (docs.length === 0) {
        const seed = createDefaultSeedMeeting();
        await col.insertOne({ ...seed });
        return [seed];
      }
      return docs.map((d) => stripMongoInternalId(d as Record<string, unknown>));
    } catch (err) {
      console.error("[storage] MongoDB listMeetings failed, falling back to local JSON:", err);
    }
  }
  return readLocalMeetings();
}

export async function getMeetingById(id: string): Promise<Meeting | null> {
  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      const doc = await db.collection(COLLECTION).findOne({ id });
      return doc ? stripMongoInternalId(doc as Record<string, unknown>) : null;
    } catch (err) {
      console.error("[storage] MongoDB getMeetingById failed, falling back:", err);
    }
  }
  const all = await readLocalMeetings();
  return all.find((m) => m.id === id) ?? null;
}

export async function saveMeeting(meeting: Meeting): Promise<Meeting> {
  const updated: Meeting = {
    ...meeting,
    updatedAt: new Date().toISOString(),
  };

  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      await db.collection(COLLECTION).updateOne(
        { id: updated.id },
        { $set: updated },
        { upsert: true }
      );
      return updated;
    } catch (err) {
      console.error("[storage] MongoDB saveMeeting failed, falling back to local JSON:", err);
    }
  }

  const all = await readLocalMeetings();
  const idx = all.findIndex((m) => m.id === updated.id);
  if (idx >= 0) {
    all[idx] = updated;
  } else {
    all.unshift(updated);
  }
  await writeLocalMeetings(all);
  return updated;
}

export async function deleteMeetingById(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    try {
      const db = await getMongoDb();
      const res = await db.collection(COLLECTION).deleteOne({ id });
      return res.deletedCount > 0;
    } catch (err) {
      console.error("[storage] MongoDB deleteMeetingById failed, falling back:", err);
    }
  }

  const all = await readLocalMeetings();
  const next = all.filter((m) => m.id !== id);
  if (next.length === all.length) return false;
  await writeLocalMeetings(next.length > 0 ? next : [createDefaultSeedMeeting()]);
  return true;
}

export async function resetDefaultMeeting(): Promise<Meeting> {
  const fresh = createDefaultSeedMeeting();
  return saveMeeting(fresh);
}
