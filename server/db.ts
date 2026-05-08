import { eq, desc, and, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  missions,
  telemetrySnapshots,
  communityMessages,
  researchDocuments,
  apiKeys,
  userSessions,
  groundStations,
  personnel,
  type Mission,
  type TelemetrySnapshot,
  type CommunityMessage,
  type ResearchDocument,
  type ApiKey,
  type UserSession,
  type GroundStation,
  type Personnel
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Mission queries
export async function getMissions(status?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (status) {
    return db.select().from(missions).where(eq(missions.status, status as any));
  }
  return db.select().from(missions).orderBy(desc(missions.launchDate));
}

export async function getMissionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(missions).where(eq(missions.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createMission(mission: typeof missions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(missions).values(mission);
  return result;
}

// Telemetry queries
export async function getTelemetryByMission(missionId: number, limit = 100) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(telemetrySnapshots)
    .where(eq(telemetrySnapshots.missionId, missionId))
    .orderBy(desc(telemetrySnapshots.timestamp))
    .limit(limit);
}

export async function createTelemetrySnapshot(snapshot: typeof telemetrySnapshots.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(telemetrySnapshots).values(snapshot);
}

// Community message queries
export async function getMessagesByChannel(channelId: string, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(communityMessages)
    .where(eq(communityMessages.channelId, channelId))
    .orderBy(desc(communityMessages.createdAt))
    .limit(limit);
}

export async function createMessage(message: typeof communityMessages.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(communityMessages).values(message);
}

// Research document queries
export async function getResearchDocuments(category?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (category) {
    return db.select()
      .from(researchDocuments)
      .where(eq(researchDocuments.category, category))
      .orderBy(desc(researchDocuments.uploadedAt));
  }
  return db.select().from(researchDocuments).orderBy(desc(researchDocuments.uploadedAt));
}

export async function getResearchDocumentById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select()
    .from(researchDocuments)
    .where(eq(researchDocuments.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createResearchDocument(doc: typeof researchDocuments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(researchDocuments).values(doc);
}

// API Key queries
export async function getApiKeysByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(apiKeys)
    .where(eq(apiKeys.userId, userId))
    .orderBy(desc(apiKeys.createdAt));
}

export async function createApiKey(key: typeof apiKeys.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(apiKeys).values(key);
}

export async function revokeApiKey(keyId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.update(apiKeys).set({ isActive: false }).where(eq(apiKeys.id, keyId));
}

// User session queries
export async function getUserSessions(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(userSessions)
    .where(eq(userSessions.userId, userId))
    .orderBy(desc(userSessions.createdAt));
}

export async function createUserSession(session: typeof userSessions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(userSessions).values(session);
}

// Ground station queries
export async function getGroundStations() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(groundStations).orderBy(groundStations.name);
}

export async function getActiveGroundStations() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(groundStations)
    .where(eq(groundStations.status, "active"))
    .orderBy(groundStations.name);
}

// Personnel queries
export async function getPersonnel() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(personnel).orderBy(personnel.name);
}

export async function getPersonnelByMission(missionId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(personnel)
    .where(eq(personnel.missionId, missionId))
    .orderBy(personnel.name);
}

export async function getActivePersonnel() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(personnel)
    .where(eq(personnel.status, "online"))
    .orderBy(personnel.name);
}

export async function createPersonnel(person: typeof personnel.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(personnel).values(person);
}
