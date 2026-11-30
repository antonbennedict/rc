"use client";

import { useEffect, useState } from "react";

export interface AlgTools {
  invert: (alg: string) => string;
  simplify: (alg: string) => string;
}

/** Loads cubing.js alg helpers on the client only. */
export function useAlgTools(): AlgTools | null {
  const [tools, setTools] = useState<AlgTools | null>(null);
  useEffect(() => {
    let cancelled = false;
    Promise.all([import("cubing/alg"), import("cubing/puzzles")]).then(([{ Alg }, { cube3x3x3 }]) => {
      if (cancelled) return;
      setTools({
        invert: (a) => new Alg(a).invert().toString(),
        simplify: (a) =>
          new Alg(a)
            .experimentalSimplify({ cancel: true, puzzleLoader: cube3x3x3 })
            .toString()
            .replace(/2'/g, "2"),
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return tools;
}
