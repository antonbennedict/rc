"use client";

import { Check, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { Button } from "@/components/ui/button";
import { getCase } from "@/lib/cases";
import { caseWeights, pickWeighted, quizChoices } from "@/lib/trainer";
import { cn } from "@/lib/utils";
import { useTrainer } from "@/store/trainer";

const SHOW_MS = 2000;

type Round = { id: string; rotate: number; choices: string[] };

export function RecognitionMode({ pool }: { pool: string[] }) {
  const recordRecognition = useTrainer((s) => s.recordRecognition);
  const [round, setRound] = useState<Round | null>(null);
  const [phase, setPhase] = useState<"showing" | "choosing" | "answered">("showing");
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const recent = useRef<string[]>([]);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const firstChoice = useRef<HTMLButtonElement>(null);

  const newRound = useCallback(() => {
    if (pool.length < 4) return;
    const s = useTrainer.getState().stats;
    const id = pickWeighted(caseWeights(pool.map((p) => ({ id: p, stats: s[p] })), recent.current));
    recent.current = [...recent.current, id].slice(-5);
    // Distractors from the same set (OLL with OLL, PLL with PLL) when possible.
    const sameSet = pool.filter((p) => p.split("-")[0] === id.split("-")[0]);
    setRound({ id, rotate: 90 * Math.floor(Math.random() * 4), choices: quizChoices(id, sameSet.length >= 4 ? sameSet : pool) });
    setPicked(null);
    setPhase("showing");
  }, [pool]);

  const poolKey = pool.join(",");
  useEffect(() => {
    recent.current = [];
    setScore({ right: 0, total: 0 });
    newRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poolKey]);

  useEffect(() => {
    if (phase !== "showing") return;
    const t = setTimeout(() => setPhase("choosing"), SHOW_MS);
    return () => clearTimeout(t);
  }, [phase, round]);

  useEffect(() => {
    if (phase === "choosing") firstChoice.current?.focus();
    if (phase === "answered") nextBtn.current?.focus();
  }, [phase]);

  const answer = useCallback(
    (id: string) => {
      if (!round || phase !== "choosing") return;
      const correct = id === round.id;
      setPicked(id);
      setPhase("answered");
      setScore((s) => ({ right: s.right + (correct ? 1 : 0), total: s.total + 1 }));
      recordRecognition(round.id, correct);
    },
    [round, phase, recordRecognition],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || !round) return;
      const n = Number(e.key);
      if (phase === "choosing" && n >= 1 && n <= 4) answer(round.choices[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, round, answer]);

  if (pool.length < 4) return <p className="text-muted-foreground">Pick at least 4 cases for recognition practice.</p>;
  if (!round) return null;
  const correctCase = getCase(round.id)!;

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-6">
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Score: {score.right}/{score.total}
        {score.total > 0 && ` (${Math.round((score.right / score.total) * 100)}%)`}
      </p>
      <div className="relative aspect-square w-full max-w-72 rounded-2xl border bg-card p-4">
        {phase === "choosing" ? (
          <div className="flex h-full items-center justify-center text-6xl font-bold text-muted-foreground" aria-label="Diagram hidden">
            ?
          </div>
        ) : (
          <CaseDiagram
            id={round.id}
            rotate={round.rotate}
            label={phase === "answered" ? `${correctCase.name} diagram` : "Case diagram. Memorize it, it hides in 2 seconds"}
            className="h-full w-full"
          />
        )}
        {phase === "showing" && (
          <div className="absolute inset-x-4 bottom-2 h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
            <div key={round.id + round.rotate} className="h-full bg-primary" style={{ animation: `shrink ${SHOW_MS}ms linear forwards` }} />
          </div>
        )}
      </div>
      <div className="grid w-full grid-cols-2 gap-3" role="group" aria-label="Which case was it?">
        {round.choices.map((id, i) => {
          const c = getCase(id)!;
          const isCorrect = id === round.id;
          const state = phase === "answered" ? (isCorrect ? "right" : id === picked ? "wrong" : "idle") : "idle";
          return (
            <button
              key={id}
              ref={i === 0 ? firstChoice : undefined}
              type="button"
              disabled={phase !== "choosing"}
              onClick={() => answer(id)}
              className={cn(
                "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 text-left font-semibold transition-colors enabled:hover:border-primary disabled:cursor-default",
                state === "right" && "border-success bg-success/15",
                state === "wrong" && "border-destructive bg-destructive/10",
                phase === "showing" && "opacity-50",
              )}
            >
              <kbd className="rounded border bg-muted px-1.5 font-mono text-xs font-normal">{i + 1}</kbd>
              {c.name}
              {state === "right" && <Check className="ml-auto text-success" aria-label="Correct answer" />}
              {state === "wrong" && <X className="ml-auto text-destructive" aria-label="Your answer, incorrect" />}
            </button>
          );
        })}
      </div>
      {phase === "answered" && (
        <div className="flex flex-col items-center gap-2">
          <p role="status" className={cn("font-semibold", picked === round.id ? "text-success" : "text-destructive")}>
            {picked === round.id ? "Correct!" : `It was ${correctCase.name}.`}
          </p>
          <Button ref={nextBtn} size="lg" className="min-h-11 cursor-pointer px-6" onClick={newRound}>
            Next case
          </Button>
        </div>
      )}
      <style>{`@keyframes shrink { from { width: 100% } to { width: 0% } }`}</style>
    </div>
  );
}
