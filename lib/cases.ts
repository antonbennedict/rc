import { ALG_AUFS } from "@/data/diagrams.generated";
import { F2L } from "@/data/f2l";
import { OLL } from "@/data/oll";
import { PLL } from "@/data/pll";
import type { AlgCase, CaseSet } from "@/data/types";

export const CASES: Record<CaseSet, AlgCase[]> = { f2l: F2L, oll: OLL, pll: PLL };
export const SETS: CaseSet[] = ["f2l", "oll", "pll"];

const byId = new Map<string, AlgCase & { set: CaseSet }>();
for (const set of SETS) for (const c of CASES[set]) byId.set(c.id, { ...c, set });

export const getCase = (id: string) => byId.get(id);
export const setOf = (id: string): CaseSet => (id.split("-")[0] as CaseSet);

export function groupsOf(set: CaseSet): string[] {
  return [...new Set(CASES[set].map((c) => c.group))];
}

export const isCaseSet = (s: string): s is CaseSet => (SETS as string[]).includes(s);

/** The algorithm with any pre/post AUF needed to solve the case exactly as `setup` shows it. */
export function playableAlg(c: AlgCase, index: number): { alg: string; pre: string; post: string } {
  const auf = ALG_AUFS[c.id]?.[index] ?? { pre: "", post: "" };
  return { alg: [auf.pre, c.algorithms[index], auf.post].filter(Boolean).join(" "), ...auf };
}

/** Number of moves in an alg (rotations not counted), for display. */
export function moveCount(alg: string): number {
  return alg
    .replace(/[()]/g, " ")
    .split(/\s+/)
    .filter((m) => m && !/^[xyz]/.test(m)).length;
}

export const SET_BLURB: Record<CaseSet, string> = {
  f2l: "Pair a corner and edge and insert them. 41 cases for the front-right slot.",
  oll: "Orient the last layer so the top is all yellow. 57 cases.",
  pll: "Permute the last layer to solve the cube. 21 cases.",
};

const F2L_WHERE: Record<string, string> = {
  "Basic Inserts": "Corner and edge in the top layer, already set up for a short insert",
  "White Facing Up": "Corner in the top layer with its white sticker facing up",
  "White Facing Side": "Corner in the top layer with its white sticker facing the side",
  "Corner in Slot": "Corner already in the front-right slot, edge in the top layer",
  "Edge in Slot": "Edge already in the front-right slot, corner in the top layer",
  "Both in Slot": "Corner and edge both stuck in the front-right slot",
};

const PLL_WHERE: Record<string, string> = {
  "Adjacent Swap": "Yellow top solved; last-layer corners need an adjacent swap",
  "Diagonal Swap": "Yellow top solved; last-layer corners need a diagonal swap",
  "Edges Only": "Yellow top solved; corners already placed, only edges move",
  "G Perms": "Yellow top solved; corners and edges both cycle",
};

/** Plain-language description of where the pieces are for a case. */
export function whereIs(c: AlgCase & { set?: CaseSet }): string {
  const set = c.set ?? setOf(c.id);
  if (set === "f2l") return F2L_WHERE[c.group] ?? c.group;
  if (set === "oll") return `${c.group} pattern on the yellow top`;
  return PLL_WHERE[c.group] ?? `Yellow top solved, ${c.group}`;
}

/** Case ids in library order (F2L, OLL, PLL; then the set's own order). */
const ORDER = new Map(SETS.flatMap((s) => CASES[s]).map((c, i) => [c.id, i]));
export const sortCaseIds = (ids: string[]) =>
  ids.filter((id) => ORDER.has(id)).sort((a, b) => ORDER.get(a)! - ORDER.get(b)!);
