import { formatTime, STAT_KINDS, type SessionSummary } from "@/lib/stats";

export function StatsPanel({ summary }: { summary: SessionSummary }) {
  return (
    <section aria-labelledby="stats-title" className="rounded-xl border bg-card p-4">
      <h2 id="stats-title" className="mb-3 text-base font-semibold">
        Statistics
      </h2>
      <table className="w-full text-sm tabular-nums">
        <caption className="sr-only">Current and best averages for this session</caption>
        <thead>
          <tr className="text-left text-muted-foreground">
            <th scope="col" className="pb-1 font-medium"></th>
            <th scope="col" className="pb-1 text-right font-medium">Current</th>
            <th scope="col" className="pb-1 text-right font-medium">Best</th>
          </tr>
        </thead>
        <tbody>
          {STAT_KINDS.map((k) => (
            <tr key={k} className="border-t border-border/60">
              <th scope="row" className="py-1.5 text-left font-medium">
                {k}
              </th>
              <td className="py-1.5 text-right font-mono">{formatTime(summary.stats[k].current)}</td>
              <td className="py-1.5 text-right font-mono font-semibold text-primary">{formatTime(summary.stats[k].best)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="mt-3 grid grid-cols-3 gap-2 border-t pt-3 text-center text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Mean</dt>
          <dd className="font-mono font-semibold">{formatTime(summary.mean)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Std dev</dt>
          <dd className="font-mono font-semibold">{summary.stdDev === null ? "-" : (summary.stdDev / 1000).toFixed(2)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Solves</dt>
          <dd className="font-mono font-semibold">
            {summary.solvedCount}/{summary.count}
          </dd>
        </div>
      </dl>
    </section>
  );
}
