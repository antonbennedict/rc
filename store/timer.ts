import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Penalty, Solve } from "@/lib/stats";

export interface Session {
  id: string;
  name: string;
  createdAt: number;
  solves: Solve[];
}

export interface TimerSettings {
  inspection: boolean;
  inspectionVoice: boolean;
  /** How long space must be held before the timer turns green (ms). */
  holdMs: number;
  showScramblePreview: boolean;
}

interface TimerState {
  sessions: Session[];
  activeId: string;
  settings: TimerSettings;
  addSolve: (s: Omit<Solve, "id">) => Solve;
  setPenalty: (solveId: string, p: Penalty) => void;
  setComment: (solveId: string, comment: string) => void;
  deleteSolve: (solveId: string) => void;
  createSession: (name: string) => void;
  renameSession: (id: string, name: string) => void;
  deleteSession: (id: string) => void;
  switchSession: (id: string) => void;
  importSessions: (sessions: Session[], mode: "merge" | "replace") => void;
  updateSettings: (s: Partial<TimerSettings>) => void;
}

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const newSession = (name: string): Session => ({ id: uid(), name, createdAt: Date.now(), solves: [] });
const first = newSession("Session 1");

const mapActive = (st: TimerState, fn: (s: Session) => Session) => ({
  sessions: st.sessions.map((s) => (s.id === st.activeId ? fn(s) : s)),
});

export const useTimer = create<TimerState>()(
  persist(
    (set, get) => ({
      sessions: [first],
      activeId: first.id,
      settings: { inspection: false, inspectionVoice: true, holdMs: 300, showScramblePreview: true },
      addSolve: (s) => {
        const solve: Solve = { ...s, id: uid() };
        set((st) => mapActive(st, (ses) => ({ ...ses, solves: [...ses.solves, solve] })));
        return solve;
      },
      setPenalty: (solveId, penalty) =>
        set((st) =>
          mapActive(st, (ses) => ({
            ...ses,
            solves: ses.solves.map((x) => (x.id === solveId ? { ...x, penalty } : x)),
          })),
        ),
      setComment: (solveId, comment) =>
        set((st) =>
          mapActive(st, (ses) => ({
            ...ses,
            solves: ses.solves.map((x) => (x.id === solveId ? { ...x, comment: comment || undefined } : x)),
          })),
        ),
      deleteSolve: (solveId) =>
        set((st) => mapActive(st, (ses) => ({ ...ses, solves: ses.solves.filter((x) => x.id !== solveId) }))),
      createSession: (name) => {
        const s = newSession(name);
        set((st) => ({ sessions: [...st.sessions, s], activeId: s.id }));
      },
      renameSession: (id, name) =>
        set((st) => ({ sessions: st.sessions.map((s) => (s.id === id ? { ...s, name } : s)) })),
      deleteSession: (id) => {
        const rest = get().sessions.filter((s) => s.id !== id);
        const sessions = rest.length ? rest : [newSession("Session 1")];
        set((st) => ({
          sessions,
          activeId: st.activeId === id || !rest.length ? sessions[0].id : st.activeId,
        }));
      },
      switchSession: (id) => set({ activeId: id }),
      importSessions: (incoming, mode) =>
        set((st) => {
          if (mode === "replace" && incoming.length) return { sessions: incoming, activeId: incoming[0].id };
          const ids = new Set(st.sessions.map((s) => s.id));
          const fresh = incoming.map((s) => (ids.has(s.id) ? { ...s, id: uid() } : s));
          return { sessions: [...st.sessions, ...fresh], activeId: fresh[0]?.id ?? st.activeId };
        }),
      updateSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
    }),
    { name: "cubelab-timer", storage: createJSONStorage(() => localStorage), skipHydration: true, version: 1 },
  ),
);

export const useActiveSession = () =>
  useTimer((st) => st.sessions.find((s) => s.id === st.activeId) ?? st.sessions[0]);
