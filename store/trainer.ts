import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CaseStats {
  attempts: number;
  /** Last 12 times in ms, newest last; the average uses these so old slow solves fade out. */
  recent: number[];
  forgot: number;
  lastSeen: number;
  /** Recognition mode results. */
  recogCorrect: number;
  recogWrong: number;
}

export type TrainerSetChoice = "oll" | "pll" | "custom";

interface TrainerState {
  stats: Record<string, CaseStats>;
  setChoice: TrainerSetChoice;
  customIds: string[];
  recordTime: (id: string, ms: number) => void;
  markForgot: (id: string) => void;
  recordRecognition: (id: string, correct: boolean) => void;
  setSetChoice: (c: TrainerSetChoice) => void;
  setCustomIds: (ids: string[]) => void;
  resetStats: (ids?: string[]) => void;
}

const empty = (): CaseStats => ({ attempts: 0, recent: [], forgot: 0, lastSeen: 0, recogCorrect: 0, recogWrong: 0 });

export const useTrainer = create<TrainerState>()(
  persist(
    (set) => ({
      stats: {},
      setChoice: "pll",
      customIds: [],
      recordTime: (id, ms) =>
        set((st) => {
          const s = st.stats[id] ?? empty();
          return {
            stats: {
              ...st.stats,
              [id]: { ...s, attempts: s.attempts + 1, recent: [...s.recent, ms].slice(-12), lastSeen: Date.now() },
            },
          };
        }),
      markForgot: (id) =>
        set((st) => {
          const s = st.stats[id] ?? empty();
          return { stats: { ...st.stats, [id]: { ...s, forgot: s.forgot + 1, lastSeen: Date.now() } } };
        }),
      recordRecognition: (id, correct) =>
        set((st) => {
          const s = st.stats[id] ?? empty();
          return {
            stats: {
              ...st.stats,
              [id]: {
                ...s,
                recogCorrect: s.recogCorrect + (correct ? 1 : 0),
                recogWrong: s.recogWrong + (correct ? 0 : 1),
                lastSeen: Date.now(),
              },
            },
          };
        }),
      setSetChoice: (setChoice) => set({ setChoice }),
      setCustomIds: (customIds) => set({ customIds }),
      resetStats: (ids) =>
        set((st) => {
          if (!ids) return { stats: {} };
          const stats = { ...st.stats };
          ids.forEach((i) => delete stats[i]);
          return { stats };
        }),
    }),
    { name: "cubelab-trainer", storage: createJSONStorage(() => localStorage), skipHydration: true, version: 1 },
  ),
);

export const avgMs = (s?: CaseStats) =>
  s && s.recent.length ? s.recent.reduce((a, b) => a + b, 0) / s.recent.length : null;
