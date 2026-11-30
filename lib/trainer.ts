/**
 * Smart trainer logic (pure, testable).
 *
 * Case weighting (simple spaced repetition):
 *   weight = base
 *          × slowness²       (case avg / average of all case avgs; slow cases come up more)
 *          + forgotBoost     (2 per "I forgot", fading as you get more attempts)
 *          + newBoost        (unseen cases get priority so every case gets a baseline time)
 *   then damped for recency: the case you just did is almost never repeated,
 *   and anything in the last 3 picks is shown less.
 */
import type { CaseStats } from "@/store/trainer";

export interface WeightInput {
  id: string;
  stats?: CaseStats;
}

const avg = (s?: CaseStats) => (s && s.recent.length ? s.recent.reduce((a, b) => a + b, 0) / s.recent.length : null);

export function caseWeights(cases: WeightInput[], recent: string[] = []): Map<string, number> {
  const avgs = cases.map((c) => avg(c.stats)).filter((a): a is number => a !== null);
  const globalAvg = avgs.length ? avgs.reduce((a, b) => a + b, 0) / avgs.length : null;
  const weights = new Map<string, number>();
  for (const c of cases) {
    const a = avg(c.stats);
    const attempts = c.stats?.attempts ?? 0;
    let w = 1;
    if (a !== null && globalAvg) w *= Math.min(9, (a / globalAvg) ** 2);
    w += (2 * (c.stats?.forgot ?? 0)) / (1 + attempts * 0.25);
    if (attempts === 0) w += 1.5;
    const r = recent.lastIndexOf(c.id);
    if (r === recent.length - 1 && cases.length > 1) w *= 0.02;
    else if (r >= 0 && r >= recent.length - 3) w *= 0.3;
    weights.set(c.id, Math.max(w, 0.001));
  }
  return weights;
}

export function pickWeighted(weights: Map<string, number>, rng: () => number = Math.random): string {
  const entries = [...weights];
  const total = entries.reduce((a, [, w]) => a + w, 0);
  let x = rng() * total;
  for (const [id, w] of entries) {
    x -= w;
    if (x <= 0) return id;
  }
  return entries[entries.length - 1][0];
}

const AUFS = ["", "U", "U2", "U'"];
export const randomAUF = (rng: () => number = Math.random) => AUFS[Math.floor(rng() * 4)];

/**
 * Scramble that sets up a case: random AUF + inverse of (one of) its algorithms + random AUF,
 * so the same case never has the same scramble or colors twice in a row.
 * `invert` and `simplify` are injected so this stays free of cubing.js imports.
 */
export function buildTrainerScramble(
  playableAlgs: string[],
  invert: (alg: string) => string,
  simplify: (alg: string) => string,
  rng: () => number = Math.random,
): string {
  const alg = playableAlgs[Math.floor(rng() * playableAlgs.length)];
  return simplify([randomAUF(rng), invert(alg), randomAUF(rng)].filter(Boolean).join(" "));
}

/** Four answer options: the correct id plus three distinct distractors, shuffled. */
export function quizChoices(correct: string, pool: string[], rng: () => number = Math.random): string[] {
  const others = pool.filter((id) => id !== correct);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const choices = [correct, ...others.slice(0, 3)];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return choices;
}

/** Slowest cases first (by recent average), only cases with at least one timed attempt. */
export function weakestCases(stats: Record<string, CaseStats>, ids: string[], n = 5): string[] {
  return ids
    .map((id) => ({ id, a: avg(stats[id]), f: stats[id]?.forgot ?? 0 }))
    .filter((x) => x.a !== null)
    .sort((x, y) => y.a! - x.a! || y.f - x.f)
    .slice(0, n)
    .map((x) => x.id);
}
