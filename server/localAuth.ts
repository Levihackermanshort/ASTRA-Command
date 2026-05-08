import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import type { Request, Response } from "express";
import { SignJWT } from "jose";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { User } from "../drizzle/schema";
import { getSessionCookieOptions } from "./_core/cookies";
import { ENV } from "./_core/env";

type LocalAccount = {
  openId: string;
  name: string;
  email: string;
  passwordHash: string;
  loginMethod: "email" | "google";
  createdAt: string;
  lastSignedIn: string;
};

const STORE_DIR = path.resolve(process.cwd(), ".local-auth");
const STORE_PATH = path.join(STORE_DIR, "accounts.json");
const accounts = new Map<string, LocalAccount>();
let loaded = false;

const normalizeEmail = (email: string) => email.trim().toLowerCase();
const localOpenId = (email: string) => `local:${normalizeEmail(email)}`;

async function loadAccounts() {
  if (loaded) return;
  loaded = true;

  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as LocalAccount[];
    parsed.forEach(account => accounts.set(normalizeEmail(account.email), account));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") console.warn("[LocalAuth] Failed to load accounts:", error);
  }
}

async function saveAccounts() {
  await fs.mkdir(STORE_DIR, { recursive: true });
  await fs.writeFile(
    STORE_PATH,
    JSON.stringify(Array.from(accounts.values()), null, 2),
    "utf-8"
  );
}

function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string) {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const candidate = hashPassword(password, salt).split(":")[1];
  return crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(hash, "hex"));
}

function accountToUser(account: LocalAccount): User {
  const createdAt = new Date(account.createdAt);
  const lastSignedIn = new Date(account.lastSignedIn);

  return {
    id: Math.abs(
      crypto.createHash("sha1").update(account.openId).digest().readInt32BE(0)
    ),
    openId: account.openId,
    name: account.name,
    email: account.email,
    loginMethod: account.loginMethod,
    role: "user",
    clearanceLevel: "standard",
    profileImageUrl: null,
    createdAt,
    updatedAt: lastSignedIn,
    lastSignedIn,
  };
}

export async function getLocalUserByOpenId(openId: string): Promise<User | null> {
  await loadAccounts();
  const account = Array.from(accounts.values()).find(item => item.openId === openId);
  return account ? accountToUser(account) : null;
}

async function setSessionCookie(req: Request, res: Response, account: LocalAccount) {
  const token = await new SignJWT({
    openId: account.openId,
    appId: ENV.appId,
    name: account.name,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(Math.floor((Date.now() + ONE_YEAR_MS) / 1000))
    .sign(new TextEncoder().encode(ENV.cookieSecret));

  res.cookie(COOKIE_NAME, token, {
    ...getSessionCookieOptions(req),
    maxAge: ONE_YEAR_MS,
  });
}

export async function registerLocalAccount(input: {
  name: string;
  email: string;
  password: string;
}) {
  await loadAccounts();
  const email = normalizeEmail(input.email);
  if (accounts.has(email)) {
    throw new Error("An account with this email already exists.");
  }

  const now = new Date().toISOString();
  const account: LocalAccount = {
    openId: localOpenId(email),
    name: input.name.trim(),
    email,
    passwordHash: hashPassword(input.password),
    loginMethod: "email",
    createdAt: now,
    lastSignedIn: now,
  };

  accounts.set(email, account);
  await saveAccounts();
  return accountToUser(account);
}

export async function loginLocalAccount(
  req: Request,
  res: Response,
  input: { email: string; password: string }
) {
  await loadAccounts();
  const account = accounts.get(normalizeEmail(input.email));
  if (!account || !verifyPassword(input.password, account.passwordHash)) {
    throw new Error("Invalid email or password.");
  }

  account.lastSignedIn = new Date().toISOString();
  accounts.set(normalizeEmail(account.email), account);
  await saveAccounts();
  await setSessionCookie(req, res, account);
  return accountToUser(account);
}

export async function loginWithLocalGoogle(req: Request, res: Response) {
  await loadAccounts();
  const email = "google.operator@astra.local";
  const existing = accounts.get(email);
  const now = new Date().toISOString();
  const account: LocalAccount =
    existing ??
    {
      openId: localOpenId(email),
      name: "Google Operator",
      email,
      passwordHash: hashPassword(crypto.randomBytes(24).toString("hex")),
      loginMethod: "google",
      createdAt: now,
      lastSignedIn: now,
    };

  account.lastSignedIn = now;
  accounts.set(email, account);
  await saveAccounts();
  await setSessionCookie(req, res, account);
  return accountToUser(account);
}
