import { 
  int, 
  mysqlEnum, 
  mysqlTable, 
  text, 
  timestamp, 
  varchar,
  decimal,
  json,
  boolean,
  datetime
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  clearanceLevel: varchar("clearanceLevel", { length: 32 }).default("standard"),
  profileImageUrl: text("profileImageUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Missions table - stores all space missions with real 2026 data
 */
export const missions = mysqlTable("missions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  agency: varchar("agency", { length: 100 }).notNull(), // NASA, ESA, CNSA, ISRO, JAXA, etc.
  status: mysqlEnum("status", ["scheduled", "active", "completed", "archived"]).notNull(),
  missionType: varchar("missionType", { length: 100 }), // Crewed, Robotic, Cargo, etc.
  launchDate: datetime("launchDate"),
  completionDate: datetime("completionDate"),
  description: text("description"),
  objectives: json("objectives"), // Array of mission objectives
  crewCount: int("crewCount").default(0),
  crewMembers: json("crewMembers"), // Array of crew member objects
  destination: varchar("destination", { length: 255 }), // Moon, Mars, ISS, etc.
  missionDuration: varchar("missionDuration", { length: 100 }), // e.g., "10 days"
  imageUrl: text("imageUrl"),
  patchUrl: text("patchUrl"), // Mission patch artwork
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Mission = typeof missions.$inferSelect;
export type InsertMission = typeof missions.$inferInsert;

/**
 * Telemetry snapshots - real-time data streams from missions
 */
export const telemetrySnapshots = mysqlTable("telemetry_snapshots", {
  id: int("id").autoincrement().primaryKey(),
  missionId: int("missionId").notNull(),
  timestamp: datetime("timestamp").notNull(),
  dataType: varchar("dataType", { length: 100 }).notNull(), // Power, Temperature, Pressure, etc.
  value: decimal("value", { precision: 10, scale: 4 }).notNull(),
  unit: varchar("unit", { length: 50 }), // kW, °C, Pa, etc.
  status: mysqlEnum("status", ["nominal", "warning", "critical"]).default("nominal"),
  metadata: json("metadata"), // Additional context
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TelemetrySnapshot = typeof telemetrySnapshots.$inferSelect;
export type InsertTelemetrySnapshot = typeof telemetrySnapshots.$inferInsert;

/**
 * Community messages - multi-user chat system
 */
export const communityMessages = mysqlTable("community_messages", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  channelId: varchar("channelId", { length: 100 }).notNull(), // general, missions, research, etc.
  content: text("content").notNull(),
  messageType: mysqlEnum("messageType", ["text", "annotation", "system"]).default("text"),
  edited: boolean("edited").default(false),
  editedAt: datetime("editedAt"),
  reactions: json("reactions"), // Object of emoji -> count
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CommunityMessage = typeof communityMessages.$inferSelect;
export type InsertCommunityMessage = typeof communityMessages.$inferInsert;

/**
 * Research documents - scientific research database
 */
export const researchDocuments = mysqlTable("research_documents", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  author: varchar("author", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }), // Astronomy, Physics, Engineering, etc.
  content: text("content"),
  fileUrl: text("fileUrl"),
  fileKey: varchar("fileKey", { length: 255 }), // S3 storage reference
  description: text("description"),
  tags: json("tags"), // Array of tags
  viewCount: int("viewCount").default(0),
  downloadCount: int("downloadCount").default(0),
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ResearchDocument = typeof researchDocuments.$inferSelect;
export type InsertResearchDocument = typeof researchDocuments.$inferInsert;

/**
 * API Keys - user API key management
 */
export const apiKeys = mysqlTable("api_keys", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  keyHash: varchar("keyHash", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  isActive: boolean("isActive").default(true),
  lastUsed: datetime("lastUsed"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: datetime("expiresAt"),
});

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;

/**
 * User sessions - track active sessions and login history
 */
export const userSessions = mysqlTable("user_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  lastActivity: datetime("lastActivity"),
  expiresAt: datetime("expiresAt"),
});

export type UserSession = typeof userSessions.$inferSelect;
export type InsertUserSession = typeof userSessions.$inferInsert;

/**
 * Ground stations - Deep Space Network and other tracking stations
 */
export const groundStations = mysqlTable("ground_stations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }),
  latitude: decimal("latitude", { precision: 10, scale: 6 }),
  longitude: decimal("longitude", { precision: 10, scale: 6 }),
  status: mysqlEnum("status", ["active", "inactive", "maintenance"]).default("active"),
  capabilities: json("capabilities"), // Array of capabilities
  signalStrength: int("signalStrength"), // 0-100
  lastContact: datetime("lastContact"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GroundStation = typeof groundStations.$inferSelect;
export type InsertGroundStation = typeof groundStations.$inferInsert;

/**
 * Personnel - active crew and mission specialists
 */
export const personnel = mysqlTable("personnel", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 100 }), // Commander, Pilot, Specialist, etc.
  missionId: int("missionId"),
  status: mysqlEnum("status", ["online", "offline", "away", "in-mission"]).default("offline"),
  avatarGradient: varchar("avatarGradient", { length: 255 }), // CSS gradient for avatar
  clearanceLevel: varchar("clearanceLevel", { length: 100 }), // Top Secret, Secret, etc.
  specialization: varchar("specialization", { length: 255 }), // Engineering, Medicine, etc.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Personnel = typeof personnel.$inferSelect;
export type InsertPersonnel = typeof personnel.$inferInsert;
