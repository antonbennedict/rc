"use client";

import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatTime, isDNF, rolling, type Result } from "@/lib/stats";

const toSec = (r: Result | null) => (r === null || isDNF(r) ? null : r / 1000);

/** Solve times with ao5/ao12 overlays. Colors validated for both themes (see globals.css). */
export function TimesChart({ results }: { results: Result[] }) {
  const [showTable, setShowTable] = useState(false);
  const ao5 = rolling(results, "ao5");
  const ao12 = rolling(results, "ao12");
  const data = results.map((r, i) => ({ n: i + 1, time: toSec(r), ao5: toSec(ao5[i]), ao12: toSec(ao12[i]) }));

  return (
    <section aria-labelledby="chart-title" className="rounded-xl border bg-card p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 id="chart-title" className="text-base font-semibold">
          Progress
        </h2>
        <button type="button" onClick={() => setShowTable((s) => !s)} className="min-h-11 cursor-pointer rounded-md px-2 text-sm text-primary hover:underline">
          {showTable ? "Show chart" : "Show as table"}
        </button>
      </div>
      {results.length < 2 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Do a couple of solves to see your progress.</p>
      ) : showTable ? (
        <div className="max-h-64 overflow-auto">
          <table className="w-full text-sm tabular-nums">
            <thead className="sticky top-0 bg-card text-left text-muted-foreground">
              <tr>
                <th className="py-1 font-medium">#</th>
                <th className="py-1 text-right font-medium">Time</th>
                <th className="py-1 text-right font-medium">ao5</th>
                <th className="py-1 text-right font-medium">ao12</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i} className="border-t border-border/60 font-mono">
                  <td className="py-1">{i + 1}</td>
                  <td className="py-1 text-right">{formatTime(r)}</td>
                  <td className="py-1 text-right">{formatTime(ao5[i])}</td>
                  <td className="py-1 text-right">{formatTime(ao12[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="h-64" role="img" aria-label={`Line chart of ${results.length} solve times with ao5 and ao12 lines`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="n" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} stroke="var(--border)" tickLine={false} />
              <YAxis
                tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                stroke="var(--border)"
                tickLine={false}
                domain={["auto", "auto"]}
                tickFormatter={(v: number) => (v < 20 ? v.toFixed(1) : v.toFixed(0))}
                width={44}
              />
              <Tooltip
                cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }}
                contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 13 }}
                labelStyle={{ color: "var(--muted-foreground)" }}
                itemStyle={{ color: "var(--popover-foreground)" }}
                labelFormatter={(n) => `Solve ${n}`}
                formatter={(v, name) => [v == null ? "DNF" : formatTime(Number(v) * 1000), String(name)]}
              />
              <Legend wrapperStyle={{ fontSize: 13, color: "var(--muted-foreground)" }} iconType="plainline" />
              <Line
                name="Time"
                dataKey="time"
                stroke="var(--muted-foreground)"
                strokeOpacity={0.45}
                strokeWidth={1.5}
                dot={{ r: 2.5, fill: "var(--muted-foreground)", strokeWidth: 0 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
                connectNulls
              />
              <Line name="ao5" dataKey="ao5" stroke="var(--series-1)" strokeWidth={2} dot={false} isAnimationActive={false} connectNulls />
              <Line name="ao12" dataKey="ao12" stroke="var(--series-2)" strokeWidth={2} dot={false} isAnimationActive={false} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
