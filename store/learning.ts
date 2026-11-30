import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type LearningStatus = "not-learned" | "learning" | "learned";

export const STATUS_LABELS: Record<LearningStatus, string> = {
  "not-learned": "Not learned",
  learning: "Learning",
  learned: "Learned",
};

interface LearningState {
  status: Record<string, LearningStatus>;
  setStatus: (id: string, s: LearningStatus) => void;
}

export const useLearning = create<LearningState>()(
  persist(
    (set) => ({
      status: {},
      setStatus: (id, s) =>
        set((st) => {
          const status = { ...st.status };
          if (s === "not-learned") delete status[id];
          else status[id] = s;
          return { status };
        }),
    }),
    { name: "cubelab-learning", storage: createJSONStorage(() => localStorage), skipHydration: true, version: 1 },
  ),
);

export const statusOf = (map: Record<string, LearningStatus>, id: string): LearningStatus => map[id] ?? "not-learned";
