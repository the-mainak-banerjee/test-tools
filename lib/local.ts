// Browser-only helpers. Every read/write is wrapped: storage can be blocked.
export type Owned = { id: string; token: string; code: string };
const KEY = "sip:my-year:owned";
const DRAFT = "sip:my-year:draft";

export function getOwned(): Owned[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]") as Owned[]; } catch { return []; }
}
export function addOwned(o: Owned) {
  try { localStorage.setItem(KEY, JSON.stringify([o, ...getOwned().filter((x) => x.id !== o.id)])); } catch {}
}
export function getDraft<T>(): T | null {
  try { return JSON.parse(localStorage.getItem(DRAFT) || "null") as T | null; } catch { return null; }
}
export function setDraft(v: unknown) {
  try { if (v == null) localStorage.removeItem(DRAFT); else localStorage.setItem(DRAFT, JSON.stringify(v)); } catch {}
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
