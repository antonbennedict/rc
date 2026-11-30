"use client";

import { Target } from "lucide-react";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { Button } from "@/components/ui/button";
import { getCase } from "@/lib/cases";
import { formatTime } from "@/lib/stats";
import { weakestCases } from "@/lib/trainer";
import { avgMs, useTrainer } from "@/store/trainer";

export function WeakCases({ pool, onDrill }: { pool: string[]; onDrill: (ids: string[]) => void }) {
  const { stats, resetStats } = useTrainer();
  const weak = weakestCases(stats, pool, 5);
  const tracked = pool
    .filter((id) => stats[id])
    .sort((a, b) => (avgMs(stats[b]) ?? 0) - (avgMs(stats[a]) ?? 0));

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="weak-title">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="weak-title" className="text-xl font-semibold">
            Your 5 slowest cases
          </h2>
          <Button size="lg" className="min-h-11 cursor-pointer" disabled={weak.length < 2} onClick={() => onDrill(weak)}>
            <Target aria-hidden="true" /> Drill these
          </Button>
        </div>
        {weak.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            No timed cases yet. Do a few solves in Train mode and your weak spots will show up here.
          </p>
        ) : (
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {weak.map((id, i) => {
              const c = getCase(id)!;
              const s = stats[id];
              return (
                <li key={id} className="flex flex-col items-center gap-2 rounded-xl border bg-card p-3">
                  <span className="self-start font-mono text-xs text-muted-foreground">#{i + 1}</span>
                  <CaseDiagram id={id} label={`${c.name} diagram`} className="w-full max-w-28" />
                  <span className="font-semibold">{c.name}</span>
                  <dl className="grid w-full grid-cols-3 text-center text-xs">
                    <div>
                      <dt className="text-muted-foreground">avg</dt>
                      <dd className="font-mono font-semibold">{formatTime(avgMs(s))}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">tries</dt>
                      <dd className="font-mono">{s.attempts}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">forgot</dt>
                      <dd className="font-mono">{s.forgot}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {tracked.length > 0 && (
        <section aria-labelledby="all-title" className="rounded-xl border bg-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 id="all-title" className="text-base font-semibold">
              All tracked cases
            </h2>
            <Button
              variant="ghost"
              className="min-h-9 cursor-pointer text-destructive"
              onClick={() => {
                if (confirm("Reset trainer stats for these cases?")) resetStats(tracked);
              }}
            >
              Reset stats
            </Button>
          </div>
          <div className="max-h-80 overflow-auto">
            <table className="w-full text-sm tabular-nums">
              <thead className="sticky top-0 bg-card text-left text-muted-foreground">
                <tr>
                  <th className="py-1 font-medium">Case</th>
                  <th className="py-1 text-right font-medium">Avg</th>
                  <th className="py-1 text-right font-medium">Attempts</th>
                  <th className="py-1 text-right font-medium">Forgot</th>
                  <th className="py-1 text-right font-medium">Recognition</th>
                </tr>
              </thead>
              <tbody>
                {tracked.map((id) => {
                  const s = stats[id];
                  const recog = s.recogCorrect + s.recogWrong;
                  return (
                    <tr key={id} className="border-t border-border/60">
                      <td className="py-1.5">{getCase(id)?.name}</td>
                      <td className="py-1.5 text-right font-mono">{formatTime(avgMs(s))}</td>
                      <td className="py-1.5 text-right font-mono">{s.attempts}</td>
                      <td className="py-1.5 text-right font-mono">{s.forgot}</td>
                      <td className="py-1.5 text-right font-mono">{recog ? `${Math.round((s.recogCorrect / recog) * 100)}%` : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
