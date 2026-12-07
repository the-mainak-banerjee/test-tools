"use client";
// TEMPORARY (POC): shows whether this browser is signed in. Remove before handover.
import { useEffect, useState } from "react";
import { getSession, setSession } from "@/lib/local";

export default function SessionBadge() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setEmail(getSession()?.email ?? null);
    read();
    window.addEventListener("sip:session", read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener("sip:session", read); window.removeEventListener("storage", read); };
  }, []);
  if (email === undefined) return null;
  return (
    <div className={"session" + (email ? " on" : "")} title="Temporary POC indicator">
      <span className="dot" aria-hidden />
      {email ? <>Signed in as <b>{email}</b> <button onClick={() => setSession(null)}>Sign out</button></> : "Not signed in"}
    </div>
  );
}
