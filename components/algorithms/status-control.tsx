"use client";

import { Check, Circle, CircleDashed } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_LABELS, statusOf, useLearning, type LearningStatus } from "@/store/learning";

const ORDER: LearningStatus[] = ["not-learned", "learning", "learned"];

export const STATUS_STYLE: Record<LearningStatus, string> = {
  "not-learned": "text-muted-foreground",
  learning: "text-warning",
  learned: "text-success",
};

export function StatusIcon({ status, className }: { status: LearningStatus; className?: string }) {
  const Icon = status === "learned" ? Check : status === "learning" ? Circle : CircleDashed;
  return <Icon className={cn("size-4", STATUS_STYLE[status], className)} aria-hidden="true" />;
}

/** Segmented control for a case's learning status. */
export function StatusControl({ id, caseName }: { id: string; caseName: string }) {
  const status = useLearning((s) => statusOf(s.status, id));
  const setStatus = useLearning((s) => s.setStatus);
  return (
    <div role="radiogroup" aria-label={`Learning status for ${caseName}`} className="inline-flex flex-wrap rounded-lg border bg-muted/40 p-1">
      {ORDER.map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={status === s}
          onClick={() => setStatus(id, s)}
          className={cn(
            "flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors",
            status === s ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <StatusIcon status={s} />
          {STATUS_LABELS[s]}
        </button>
      ))}
    </div>
  );
}

/** Small button on a grid card that cycles through statuses. */
export function StatusCycleButton({ id, caseName }: { id: string; caseName: string }) {
  const status = useLearning((s) => statusOf(s.status, id));
  const setStatus = useLearning((s) => s.setStatus);
  const next = ORDER[(ORDER.indexOf(status) + 1) % ORDER.length];
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setStatus(id, next);
      }}
      aria-label={`${caseName}: ${STATUS_LABELS[status]}. Mark as ${STATUS_LABELS[next]}`}
      className="flex size-10 cursor-pointer items-center justify-center rounded-full hover:bg-muted"
    >
      <StatusIcon status={status} className="size-5" />
    </button>
  );
}
