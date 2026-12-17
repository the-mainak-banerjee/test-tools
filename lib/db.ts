// POC storage: a single JSON file in this folder (data/db.json).
// The tech team will replace this with a real database.
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export type Answers = Record<string, string | string[]>;

export type FriendResponse = {
  id: string;
  answers: Answers;
  showName: boolean;
  name?: string;
  createdAt: number;
};

export type Run = {
  id: string;
  tool: string;
  code: string; // friend link code
  token: string; // owner secret, kept in the owner's browser
  answers: Answers;
  persona: string;
  email?: string;
  consent?: boolean;
  signedUpAt?: number;
  responses: FriendResponse[];
  createdAt: number;
  // Reputation Test: name on the score card, and whether the public card link is on
  name?: string;
  shared?: boolean;
  // Reputation Test: follow-up email draft, written from Q8 and Q9. Not sent by the POC.
  followUp?: { subject: string; body: string };
};

type DB = { runs: Run[] };

const FILE = path.join(process.cwd(), "data", "db.json");
let queue: Promise<unknown> = Promise.resolve();

async function read(): Promise<DB> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as DB;
  } catch {
    return { runs: [] };
  }
}

async function write(db: DB) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(db, null, 2), "utf8");
}

// Serialise every change so two requests can't overwrite each other.
export function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const next = queue.then(async () => {
    const db = await read();
    const out = await fn(db);
    await write(db);
    return out;
  });
  queue = next.catch(() => undefined);
  return next;
}

export async function getDB() {
  await queue.catch(() => undefined);
  return read();
}

export function newId(len = 10) {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = crypto.randomBytes(len);
  let s = "";
  for (let i = 0; i < len; i++) s += chars[bytes[i] % chars.length];
  return s;
}
