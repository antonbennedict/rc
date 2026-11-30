"use client";

import type { CaseSet } from "@/data/types";
import { SET_LABELS } from "@/data/types";
import { CASES } from "@/lib/cases";
import { useHydrated } from "@/store/hydrate";
import { useLearning } from "@/store/learning";

export function useSetProgress(set: CaseSet) {
  const status = useLearning((s) => s.status);
  const cases = CASES[set];
  const learned = cases.filter((c) => status[c.id] === "learned").length;
  const learning = cases.filter((c) => status[c.id] === "learning").length;
  return { total: cases.length, learned, learning };
}

export function SetProgress({ set, className }: { set: CaseSet; className?: string }) {
  const hydrated = useHydrated();
  const { total, learned, learning } = useSetProgress(set);
  const l = hydrated ? learned : 0;
  const g = hydrated ? learning : 0;
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">
          {SET_LABELS[set]} {l}/{total} learned
        </span>
        {g > 0 && <span className="text-muted-foreground">{g} learning</span>}
      </div>
      <div
        className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={`${SET_LABELS[set]} progress`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={l}
        aria-valuetext={`${l} of ${total} learned, ${g} learning`}
      >
        <div className="bg-success transition-all duration-500" style={{ width: `${(l / total) * 100}%` }} />
        <div className="bg-warning/70 transition-all duration-500" style={{ width: `${(g / total) * 100}%` }} />
      </div>
    </div>
  );
}
