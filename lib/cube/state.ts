/**
 * Pure 3x3 state helpers built on cubing.js KPuzzle.
 * Shared by the verify/generate scripts (Node) and the browser.
 *
 * cubing.js 3x3 orbit layouts (position index -> name):
 *   EDGES:   UF UR UB UL DF DR DB DL FR FL BR BL
 *   CORNERS: UFR UBR UBL ULF DRF DFL DLB DBR
 *   CENTERS: U L F R B D
 */
import { Alg } from "cubing/alg";
import type { KPattern, KPuzzle } from "cubing/kpuzzle";
import { cube3x3x3 } from "cubing/puzzles";

let kpuzzlePromise: Promise<KPuzzle> | null = null;
export function getKPuzzle(): Promise<KPuzzle> {
  kpuzzlePromise ??= cube3x3x3.kpuzzle();
  return kpuzzlePromise;
}

export const LL_EDGES = [0, 1, 2, 3];
export const LL_CORNERS = [0, 1, 2, 3];
export const CROSS_EDGES = [4, 5, 6, 7];
export const F2L_EDGES = [4, 5, 6, 7, 8, 9, 10, 11];
export const F2L_CORNERS = [4, 5, 6, 7];
/** Target slot for every F2L algorithm in /data: front-right. */
export const FR_EDGE = 8;
export const DRF_CORNER = 4;

const ROTATIONS: string[] = (() => {
  const tops = ["", "x", "x2", "x'", "z", "z'"];
  const spins = ["", "y", "y2", "y'"];
  return tops.flatMap((t) => spins.map((s) => `${t} ${s}`.trim()));
})();

function centersHome(p: KPattern): boolean {
  return p.patternData.CENTERS.pieces.every((v, i) => v === i);
}

/** Re-orient the whole cube so centers are home (handles x/y/z, wide and slice moves). */
export function normalize(p: KPattern): KPattern {
  if (centersHome(p)) return p;
  for (const r of ROTATIONS) {
    const q = p.applyAlg(r);
    if (centersHome(q)) return q;
  }
  throw new Error("Could not normalize cube orientation");
}

export function invertAlg(alg: string): string {
  return new Alg(alg).invert().toString().replace(/2'/g, "2");
}

/** Case state: solved cube with the inverse of `alg` applied, centers home. */
export async function caseState(alg: string): Promise<KPattern> {
  const kp = await getKPuzzle();
  return normalize(kp.defaultPattern().applyAlg(invertAlg(alg)));
}

export async function applyTo(p: KPattern, alg: string): Promise<KPattern> {
  return normalize(p.applyAlg(alg));
}

const solvedAt = (p: KPattern, orbit: "EDGES" | "CORNERS", i: number) =>
  p.patternData[orbit].pieces[i] === i && p.patternData[orbit].orientation[i] === 0;

export const edgesSolved = (p: KPattern, idx: number[]) => idx.every((i) => solvedAt(p, "EDGES", i));
export const cornersSolved = (p: KPattern, idx: number[]) => idx.every((i) => solvedAt(p, "CORNERS", i));

export const isF2LSolved = (p: KPattern) => edgesSolved(p, F2L_EDGES) && cornersSolved(p, F2L_CORNERS);

export const isLLOriented = (p: KPattern) =>
  LL_EDGES.every((i) => p.patternData.EDGES.orientation[i] === 0) &&
  LL_CORNERS.every((i) => p.patternData.CORNERS.orientation[i] === 0);

export const isSolved = (p: KPattern) => isF2LSolved(p) && edgesSolved(p, LL_EDGES) && cornersSolved(p, LL_CORNERS);

/** Solved up to a final U-layer adjustment. */
export async function isSolvedModAUF(p: KPattern): Promise<boolean> {
  for (const auf of ["", "U", "U2", "U'"]) {
    if (isSolved(p.applyAlg(auf))) return true;
  }
  return false;
}

export const AUFS = ["", "U", "U2", "U'"] as const;

const movedLL = (p: KPattern) =>
  LL_EDGES.filter((i) => p.patternData.EDGES.pieces[i] !== i).length +
  LL_CORNERS.filter((i) => p.patternData.CORNERS.pieces[i] !== i).length;

/**
 * Setup for a PLL that shows the "clean" case: many standard algs finish with an
 * implied AUF, so the plain inverse shows the whole layer shifted. Pick the U
 * pre-rotation that moves the fewest pieces.
 */
export async function cleanPllSetup(mainAlg: string): Promise<string> {
  const kp = await getKPuzzle();
  const inv = invertAlg(mainAlg);
  let best = { moved: Infinity, setup: inv };
  for (const auf of AUFS) {
    const setup = `${auf} ${inv}`.trim();
    const moved = movedLL(normalize(kp.defaultPattern().applyAlg(setup)));
    if (moved < best.moved) best = { moved, setup };
  }
  return best.setup;
}

/** The U turn needed after `alg` to solve the state produced by `setup` ("" if none). */
export async function finalAUF(setup: string, alg: string): Promise<string | null> {
  const kp = await getKPuzzle();
  const p = normalize(kp.defaultPattern().applyAlg(setup).applyAlg(alg));
  for (const auf of AUFS) if (isSolved(p.applyAlg(auf))) return auf;
  return null;
}

/** Edge-orientation shape of the last layer, as seen from the top. */
export function llEdgeShape(p: KPattern): "dot" | "line" | "adjacent" | "all" | "odd" {
  const o = LL_EDGES.map((i) => p.patternData.EDGES.orientation[i] === 0);
  const n = o.filter(Boolean).length;
  if (n === 0) return "dot";
  if (n === 4) return "all";
  if (n === 2) return (o[0] && o[2]) || (o[1] && o[3]) ? "line" : "adjacent";
  return "odd";
}

export const llCornersOriented = (p: KPattern) =>
  LL_CORNERS.filter((i) => p.patternData.CORNERS.orientation[i] === 0).length;

/** Canonical OLL signature (orientation only), minimized over U rotations. */
export function ollSignature(p: KPattern): string {
  const sigs = AUFS.map((a) => {
    const q = p.applyAlg(a);
    const e = LL_EDGES.map((i) => q.patternData.EDGES.orientation[i]).join("");
    const c = LL_CORNERS.map((i) => q.patternData.CORNERS.orientation[i]).join("");
    return `${e}|${c}`;
  });
  return sigs.sort()[0];
}

function llPermKey(p: KPattern): string {
  const e = LL_EDGES.map((i) => p.patternData.EDGES.pieces[i]).join("");
  const c = LL_CORNERS.map((i) => p.patternData.CORNERS.pieces[i]).join("");
  return `${e}|${c}`;
}

/** Canonical PLL signature, minimized over pre-AUF and post-AUF. */
export function pllSignature(p: KPattern): string {
  const t = p.experimentalToTransformation();
  if (!t) throw new Error("Pattern has no transformation");
  // U^pre * state * U^post: every way the same case can be presented.
  return AUFS.flatMap((pre) =>
    AUFS.map((post) =>
      llPermKey(p.kpuzzle.defaultPattern().applyAlg(pre).applyTransformation(t).applyAlg(post)),
    ),
  ).sort()[0];
}

type CycleType = "none" | "3-cycle" | "adj-swap" | "diag-swap" | "opp-swap" | "double-swap" | "4-cycle";

function permType(perm: number[]): CycleType {
  const moved = perm.map((v, i) => (v !== i ? i : -1)).filter((i) => i >= 0);
  if (moved.length === 0) return "none";
  if (moved.length === 3) return "3-cycle";
  if (moved.length === 2) return (moved[1] - moved[0]) % 2 === 0 ? "opp-swap" : "adj-swap";
  // 4 moved: either two swaps or a 4-cycle
  return perm[perm[moved[0]]] === moved[0] ? "double-swap" : "4-cycle";
}

/**
 * The set of (corner, edge) cycle types over the post-AUFs that move the
 * fewest pieces. Used to check a PLL's case matches its expected family.
 */
export function pllCycleTypes(p: KPattern): string[] {
  const variants = AUFS.map((a) => {
    const q = p.applyAlg(a);
    const e = LL_EDGES.map((i) => q.patternData.EDGES.pieces[i]);
    const c = LL_CORNERS.map((i) => q.patternData.CORNERS.pieces[i]);
    const moved = e.filter((v, i) => v !== i).length + c.filter((v, i) => v !== i).length;
    // corners "opp" means diagonal for corners
    const ct = permType(c).replace("opp-swap", "diag-swap");
    return { moved, key: `${ct}/${permType(e)}` };
  });
  const min = Math.min(...variants.map((v) => v.moved));
  return [...new Set(variants.filter((v) => v.moved === min).map((v) => v.key))];
}

/** Where the FR pair pieces are; used for F2L family and signature. */
export function f2lPairLocation(p: KPattern) {
  const e = p.patternData.EDGES;
  const c = p.patternData.CORNERS;
  const edgePos = e.pieces.indexOf(FR_EDGE);
  const cornerPos = c.pieces.indexOf(DRF_CORNER);
  return {
    edgePos,
    edgeOri: e.orientation[edgePos],
    cornerPos,
    cornerOri: c.orientation[cornerPos],
    edgeInU: edgePos <= 3,
    cornerInU: cornerPos <= 3,
    edgeInSlot: edgePos === FR_EDGE,
    cornerInSlot: cornerPos === DRF_CORNER,
  };
}

/** Canonical F2L signature, minimized over pre-AUF. */
export function f2lSignature(p: KPattern): string {
  return AUFS.map((a) => {
    const l = f2lPairLocation(p.applyAlg(a));
    return `${l.cornerPos}:${l.cornerOri}|${l.edgePos}:${l.edgeOri}`;
  }).sort()[0];
}

/** All F2L pieces except the FR pair are solved (cross + 3 other slots). */
export function onlyFRPairDisturbed(p: KPattern): boolean {
  return edgesSolved(p, [4, 5, 6, 7, 9, 10, 11]) && cornersSolved(p, [5, 6, 7]);
}
