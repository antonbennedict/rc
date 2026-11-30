/**
 * Solve statistics following WCA regulations (Article 9):
 * - Results are truncated to centiseconds before use (9f2: times are recorded to 1/100 s).
 * - A +2 adds 2.00 s; a DNF counts as the worst possible result.
 * - aoN removes the best and worst ceil(5% of N) results (1 each for ao5/ao12, 3 for ao50,
 *   5 for ao100) and takes the mean of the rest. If more results are DNF than are trimmed
 *   from the slow end, the average is DNF.
 * - moN (mean of N) trims nothing; any DNF makes it DNF.
 * - Averages are rounded to the nearest centisecond (9f2).
 */

export type Penalty = "OK" | "+2" | "DNF";

export interface Solve {
  id: string;
  /** Raw timer time in ms, before penalties. */
  time: number;
  penalty: Penalty;
  scramble: string;
  date: number;
  comment?: string;
}

/** A result in ms; `Infinity` means DNF. */
export type Result = number;
export const DNF = Infinity;

export const isDNF = (r: Result | null): boolean => r === DNF;

/** Effective result of a solve in ms (centisecond-truncated, +2 applied, DNF = Infinity). */
export function resultOf(s: Pick<Solve, "time" | "penalty">): Result {
  if (s.penalty === "DNF") return DNF;
  const cs = Math.floor(s.time / 10) * 10;
  return s.penalty === "+2" ? cs + 2000 : cs;
}

const roundCs = (ms: number) => Math.round(ms / 10) * 10;

/** Number of results trimmed from EACH end of an average of n. */
export function trimCount(n: number): number {
  return Math.ceil(n * 0.05);
}

/** WCA average of the given results (length n). Returns null if too few results. */
export function averageOf(results: Result[]): Result | null {
  const n = results.length;
  if (n < 3) return null;
  const trim = trimCount(n);
  const dnfs = results.filter(isDNF).length;
  if (dnfs > trim) return DNF;
  const sorted = [...results].sort((a, b) => a - b);
  const kept = sorted.slice(trim, n - trim);
  return roundCs(kept.reduce((a, b) => a + b, 0) / kept.length);
}

/** Mean of results with no trimming (mo3). Any DNF -> DNF. */
export function meanOf(results: Result[]): Result | null {
  if (results.length === 0) return null;
  if (results.some(isDNF)) return DNF;
  return roundCs(results.reduce((a, b) => a + b, 0) / results.length);
}

export type StatKind = "single" | "mo3" | "ao5" | "ao12" | "ao50" | "ao100";
export const STAT_KINDS: StatKind[] = ["single", "mo3", "ao5", "ao12", "ao50", "ao100"];
export const STAT_SIZE: Record<StatKind, number> = { single: 1, mo3: 3, ao5: 5, ao12: 12, ao50: 50, ao100: 100 };

function windowStat(kind: StatKind, window: Result[]): Result | null {
  if (kind === "single") return window[0] ?? null;
  if (kind === "mo3") return meanOf(window);
  return averageOf(window);
}

/** Rolling stat ending at each index (null until enough solves). */
export function rolling(results: Result[], kind: StatKind): (Result | null)[] {
  const n = STAT_SIZE[kind];
  return results.map((_, i) => (i + 1 < n ? null : windowStat(kind, results.slice(i + 1 - n, i + 1))));
}

export interface StatPair {
  current: Result | null;
  best: Result | null;
  /** Index (in the results array) where the best window ends. */
  bestIndex: number | null;
}

/** Current and best for a stat. Best ignores DNF windows unless every window is DNF. */
export function statPair(results: Result[], kind: StatKind): StatPair {
  const roll = rolling(results, kind);
  const current = roll.length ? roll[roll.length - 1] : null;
  let best: Result | null = null;
  let bestIndex: number | null = null;
  roll.forEach((v, i) => {
    if (v === null) return;
    if (best === null || v < best) {
      best = v;
      bestIndex = i;
    }
  });
  return { current, best, bestIndex };
}

export interface SessionSummary {
  count: number;
  /** Solves that are not DNF. */
  solvedCount: number;
  /** Mean of all non-DNF results. */
  mean: Result | null;
  /** Sample standard deviation of non-DNF results. */
  stdDev: number | null;
  stats: Record<StatKind, StatPair>;
}

export function summarize(solves: Pick<Solve, "time" | "penalty">[]): SessionSummary {
  const results = solves.map(resultOf);
  const finite = results.filter((r) => !isDNF(r));
  const mean = finite.length ? roundCs(finite.reduce((a, b) => a + b, 0) / finite.length) : null;
  let stdDev: number | null = null;
  if (finite.length >= 2) {
    const m = finite.reduce((a, b) => a + b, 0) / finite.length;
    stdDev = Math.sqrt(finite.reduce((a, b) => a + (b - m) ** 2, 0) / (finite.length - 1));
  }
  const stats = Object.fromEntries(STAT_KINDS.map((k) => [k, statPair(results, k)])) as Record<
    StatKind,
    StatPair
  >;
  return { count: results.length, solvedCount: finite.length, mean, stdDev, stats };
}

/** "12.34", "1:02.50", "DNF", or "-" for null. */
export function formatTime(ms: Result | null, decimals: 1 | 2 = 2): string {
  if (ms === null || Number.isNaN(ms)) return "-";
  if (isDNF(ms)) return "DNF";
  const totalCs = Math.floor(ms / 10);
  const minutes = Math.floor(totalCs / 6000);
  const cs = totalCs % 6000;
  const sec = Math.floor(cs / 100);
  const frac = cs % 100;
  const fracStr = decimals === 2 ? String(frac).padStart(2, "0") : String(Math.floor(frac / 10));
  const secStr = minutes ? String(sec).padStart(2, "0") : String(sec);
  return `${minutes ? `${minutes}:` : ""}${secStr}.${fracStr}`;
}

/** Display a solve with its penalty, e.g. "12.34+" or "DNF(12.34)". */
export function formatSolve(s: Pick<Solve, "time" | "penalty">): string {
  if (s.penalty === "DNF") return `DNF(${formatTime(Math.floor(s.time / 10) * 10)})`;
  if (s.penalty === "+2") return `${formatTime(resultOf(s))}+`;
  return formatTime(resultOf(s));
}

/** Words for screen readers, e.g. "12.34 seconds, plus 2". */
export function spokenTime(s: Pick<Solve, "time" | "penalty">): string {
  if (s.penalty === "DNF") return "Did not finish";
  const t = formatTime(resultOf(s));
  return `${t} seconds${s.penalty === "+2" ? ", including a 2 second penalty" : ""}`;
}
