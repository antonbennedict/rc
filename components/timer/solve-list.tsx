"use client";

import { MessageSquare, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatSolve, formatTime, rolling, spokenTime, type Penalty, type Result, type Solve } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { useTimer } from "@/store/timer";

const PENALTIES: Penalty[] = ["OK", "+2", "DNF"];

export function PenaltyButtons({ solve, size = "sm" }: { solve: Solve; size?: "sm" | "lg" }) {
  const setPenalty = useTimer((s) => s.setPenalty);
  return (
    <div role="radiogroup" aria-label="Penalty" className="inline-flex gap-1">
      {PENALTIES.map((p) => (
        <button
          key={p}
          type="button"
          role="radio"
          aria-checked={solve.penalty === p}
          onClick={() => setPenalty(solve.id, p)}
          className={cn(
            "cursor-pointer rounded-md border font-mono font-medium transition-colors",
            size === "sm" ? "min-h-9 min-w-11 px-2 text-xs" : "min-h-11 min-w-14 px-3 text-sm",
            solve.penalty === p
              ? p === "OK"
                ? "border-success bg-success/15 text-success"
                : "border-destructive bg-destructive/10 text-destructive"
              : "text-muted-foreground hover:border-foreground/40",
          )}
        >
          {p}
        </button>
      ))}
    </div>
  );
}

function SolveDialog({ solve, index, onClose }: { solve: Solve; index: number; onClose: () => void }) {
  const setComment = useTimer((s) => s.setComment);
  const deleteSolve = useTimer((s) => s.deleteSolve);
  const [comment, setDraft] = useState(solve.comment ?? "");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-mono text-2xl">{formatSolve(solve)}</DialogTitle>
          <DialogDescription>
            Solve {index + 1} · {new Date(solve.date).toLocaleString()}
          </DialogDescription>
        </DialogHeader>
        <p className="rounded-md bg-muted p-3 font-mono text-sm">{solve.scramble || "No scramble recorded"}</p>
        <PenaltyButtons solve={solve} size="lg" />
        <div className="flex flex-col gap-2">
          <Label htmlFor="solve-comment">Comment</Label>
          <Textarea
            id="solve-comment"
            value={comment}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g. PLL skip!"
            maxLength={300}
          />
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            variant="destructive"
            size="lg"
            className="min-h-11 cursor-pointer"
            onClick={() => {
              deleteSolve(solve.id);
              onClose();
            }}
          >
            <Trash2 aria-hidden="true" /> Delete solve
          </Button>
          <Button
            size="lg"
            className="min-h-11 cursor-pointer"
            onClick={() => {
              setComment(solve.id, comment.trim());
              onClose();
            }}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SolveList({ solves, results }: { solves: Solve[]; results: Result[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const deleteSolve = useTimer((s) => s.deleteSolve);
  const ao5 = rolling(results, "ao5");
  const openIndex = solves.findIndex((s) => s.id === openId);

  return (
    <section aria-labelledby="solves-title" className="flex min-h-0 flex-col rounded-xl border bg-card">
      <h2 id="solves-title" className="border-b p-4 pb-3 text-base font-semibold">
        Solves <span className="font-normal text-muted-foreground">({solves.length})</span>
      </h2>
      {solves.length === 0 ? (
        <p className="p-6 text-center text-sm text-muted-foreground">No solves in this session yet.</p>
      ) : (
        <ol className="max-h-[26rem] overflow-y-auto" reversed>
          {[...solves].reverse().map((s) => {
            const i = solves.indexOf(s);
            return (
              <li key={s.id} className="flex items-center gap-2 border-b border-border/60 px-3 py-1.5 last:border-0">
                <span className="w-8 text-right font-mono text-xs text-muted-foreground">{i + 1}</span>
                <button
                  type="button"
                  onClick={() => setOpenId(s.id)}
                  className="flex min-h-10 flex-1 cursor-pointer items-center gap-2 rounded-md px-2 text-left hover:bg-muted"
                  aria-label={`Solve ${i + 1}: ${spokenTime(s)}. Open details`}
                >
                  <span className={cn("font-mono font-semibold tabular-nums", s.penalty === "DNF" && "text-destructive")}>{formatSolve(s)}</span>
                  {s.comment && <MessageSquare className="size-3.5 text-muted-foreground" aria-label="Has comment" />}
                  <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                    {ao5[i] !== null ? `ao5 ${formatTime(ao5[i])}` : ""}
                  </span>
                </button>
                <PenaltyButtons solve={s} />
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="size-10 cursor-pointer text-muted-foreground hover:text-destructive"
                  onClick={() => deleteSolve(s.id)}
                  aria-label={`Delete solve ${i + 1}`}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ol>
      )}
      {openIndex >= 0 && <SolveDialog solve={solves[openIndex]} index={openIndex} onClose={() => setOpenId(null)} />}
    </section>
  );
}
