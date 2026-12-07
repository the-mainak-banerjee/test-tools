// Browser-only helpers. Every read/write is wrapped: storage can be blocked.
export type Owned = { id: string; token: string; code: string };
const KEY = "sip:my-year:owned";
const DRAFT = "sip:my-year:draft";

// Each test keeps its own list. My Year uses the defaults.
export const REP_OWNED = "sip:reputation:owned";
export const REP_DRAFT = "sip:reputation:draft";

export function getOwned(key = KEY): Owned[] {
  try { return JSON.parse(localStorage.getItem(key) || "[]") as Owned[]; } catch { return []; }
}
export function addOwned(o: Owned, key = KEY) {
  try { localStorage.setItem(key, JSON.stringify([o, ...getOwned(key).filter((x) => x.id !== o.id)])); } catch {}
}
export function getDraft<T>(key = DRAFT): T | null {
  try { return JSON.parse(localStorage.getItem(key) || "null") as T | null; } catch { return null; }
}
export function setDraft(v: unknown, key = DRAFT) {
  try { if (v == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); } catch {}
}

// TEMPORARY (POC): who is "signed in" on this browser. Remove with the header badge.
const SESSION = "sip:session";
export function getSession(): { email: string } | null {
  try { return JSON.parse(localStorage.getItem(SESSION) || "null"); } catch { return null; }
}
export function setSession(email: string | null) {
  try { if (email) localStorage.setItem(SESSION, JSON.stringify({ email })); else localStorage.removeItem(SESSION); } catch {}
  try { window.dispatchEvent(new Event("sip:session")); } catch {}
}
