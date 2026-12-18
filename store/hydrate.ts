"use client";

import { useSyncExternalStore } from "react";
import { useLearning } from "./learning";
import { usePlaylists } from "./playlists";
import { useTimer } from "./timer";
import { useTrainer } from "./trainer";

const stores = [useLearning, usePlaylists, useTimer, useTrainer];

/** Called once on mount; stores use skipHydration so server and first client render match. */
export function rehydrateStores() {
  for (const s of stores) void s.persist.rehydrate();
}

const subscribe = (cb: () => void) => {
  const unsubs = stores.map((s) => s.persist.onFinishHydration(cb));
  return () => unsubs.forEach((u) => u());
};
const getSnapshot = () => stores.every((s) => s.persist.hasHydrated());

/** True once localStorage data is loaded. Render placeholders until then. */
export function useHydrated() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
