import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface Playlist {
  id: string;
  name: string;
  /** Case ids, in the order they were added. Display order comes from `sortCaseIds`. */
  caseIds: string[];
  createdAt: number;
  updatedAt: number;
}

interface PlaylistState {
  playlists: Playlist[];
  create: (name: string, caseIds?: string[]) => string;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  addCases: (id: string, caseIds: string[]) => void;
  removeCases: (id: string, caseIds: string[]) => void;
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const touch = (p: Playlist, caseIds: string[]): Playlist => ({ ...p, caseIds, updatedAt: Date.now() });

export const usePlaylists = create<PlaylistState>()(
  persist(
    (set) => ({
      playlists: [],
      create: (name, caseIds = []) => {
        const id = newId();
        const now = Date.now();
        set((st) => ({
          playlists: [{ id, name: name.trim() || "Untitled playlist", caseIds: [...new Set(caseIds)], createdAt: now, updatedAt: now }, ...st.playlists],
        }));
        return id;
      },
      rename: (id, name) =>
        set((st) => ({
          playlists: st.playlists.map((p) => (p.id === id ? { ...p, name: name.trim() || p.name, updatedAt: Date.now() } : p)),
        })),
      remove: (id) => set((st) => ({ playlists: st.playlists.filter((p) => p.id !== id) })),
      addCases: (id, caseIds) =>
        set((st) => ({
          playlists: st.playlists.map((p) => (p.id === id ? touch(p, [...new Set([...p.caseIds, ...caseIds])]) : p)),
        })),
      removeCases: (id, caseIds) =>
        set((st) => ({
          playlists: st.playlists.map((p) => (p.id === id ? touch(p, p.caseIds.filter((c) => !caseIds.includes(c))) : p)),
        })),
    }),
    { name: "cubelab-playlists", storage: createJSONStorage(() => localStorage), skipHydration: true, version: 1 },
  ),
);
