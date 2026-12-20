"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

/** Brukerens lokale data. Lagres i nettleseren til brukerkontoer finnes (fase 4). */
export type Review = { perf: number; build: number; value: number; feat: number; ux: number; pro: string; con: string };
export type Build = { name: string; tot: number; b: Record<string, string> };
export type State = {
  fav: { p: string[]; g: string[]; a: string[] };
  cmp: { cat: string | null; ids: string[] };
  saved: { cat: string; ids: string[]; date: string }[];
  votes: Record<string, number>;
  alerts: Record<string, number>;
  follow: string[];
  recent: string[];
  ratings: Record<string, number>;
  reviews: Record<string, Review>;
  builds: Build[];
  cookie: boolean;
  consent: "all" | "necessary" | null; // samtykke til statistikk-cookies
};
export const DEF: State = { fav: { p: [], g: [], a: [] }, cmp: { cat: null, ids: [] }, saved: [], votes: {}, alerts: {}, follow: [], recent: [], ratings: {}, reviews: {}, builds: [], cookie: false, consent: null };
const KEY = "noxygamer";

type Ctx = {
  s: State;
  ready: boolean;
  update: (f: (s: State) => State) => void;
  toast: (t: string) => void;
  modal: (n: React.ReactNode | null) => void;
};
const C = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(DEF);
  const [ready, setReady] = useState(false);
  const [t, setT] = useState<string | null>(null);
  const [m, setM] = useState<React.ReactNode | null>(null);
  const tt = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Lokal lagring er bare tilgjengelig i nettleseren; leses én gang etter første visning.
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (v) setS({ ...DEF, ...v, fav: { ...DEF.fav, ...(v.fav || {}) }, cmp: { ...DEF.cmp, ...(v.cmp || {}) } });
    } catch {}
    setReady(true);
  }, []);

  const update = useCallback((f: (s: State) => State) => {
    setS((prev) => {
      const n = f(structuredClone(prev));
      try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {}
      return n;
    });
  }, []);
  const toast = useCallback((x: string) => {
    setT(x);
    if (tt.current) clearTimeout(tt.current);
    tt.current = setTimeout(() => setT(null), 2600);
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setM(null);
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, []);

  return (
    <C.Provider value={{ s, ready, update, toast, modal: setM }}>
      {children}
      <div id="toast" role="status" aria-live="polite" style={{ display: t ? "block" : "none" }}>{t}</div>
      <div id="modal" className={m ? "open" : ""} onClick={(e) => e.target === e.currentTarget && setM(null)}>
        {m && (
          <div className="mb" role="dialog" aria-modal="true">
            <button className="x" onClick={() => setM(null)} aria-label="Lukk">×</button>
            {m}
          </div>
        )}
      </div>
    </C.Provider>
  );
}

export function useStore() {
  const c = useContext(C);
  if (!c) throw new Error("useStore må brukes inne i StoreProvider");
  return c;
}
