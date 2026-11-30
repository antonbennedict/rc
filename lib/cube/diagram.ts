/**
 * Computes static diagram data for a case from its main algorithm.
 * Runs in scripts/generate-diagrams.ts so the algorithm grid never needs cubing.js.
 */
import type { KPattern } from "cubing/kpuzzle";
import type { CaseSet } from "../../data/types";
import { faceStickers, FACE_LAYOUT, pieceAt, type Face } from "./facelets";
import { AUFS, getKPuzzle, isF2LSolved, isLLOriented, isSolved, LL_CORNERS, LL_EDGES, normalize } from "./state";

/** Face letters in cubing.js frame; "." = grayed out. */
export type StickerString = string;

export interface LLDiagram {
  kind: "ll";
  /** 9 stickers, row-major, back row first. */
  top: StickerString;
  /** 3 stickers each, left-to-right as seen from above with that side at the bottom of your view of it. */
  back: StickerString;
  right: StickerString;
  front: StickerString;
  left: StickerString;
  /** PLL only: [fromCell, toCell] in the 3x3 top grid (0-8). Two-way swaps are listed once with both=true. */
  arrows?: { from: number; to: number; both: boolean }[];
}

export interface F2LDiagram {
  kind: "f2l";
  u: StickerString;
  f: StickerString;
  r: StickerString;
}

export type CaseDiagram = LLDiagram | F2LDiagram;

const EDGE_CELL = [7, 5, 1, 3]; // UF UR UB UL -> top grid cell
const CORNER_CELL = [8, 2, 0, 6]; // UFR UBR UBL ULF

function sideRow(p: KPattern, face: Face): string {
  return faceStickers(p, face).slice(0, 3).join("");
}

function llArrows(p: KPattern): LLDiagram["arrows"] {
  const moves: { from: number; to: number }[] = [];
  LL_EDGES.forEach((pos) => {
    const piece = p.patternData.EDGES.pieces[pos];
    if (piece !== pos) moves.push({ from: EDGE_CELL[pos], to: EDGE_CELL[piece] });
  });
  LL_CORNERS.forEach((pos) => {
    const piece = p.patternData.CORNERS.pieces[pos];
    if (piece !== pos) moves.push({ from: CORNER_CELL[pos], to: CORNER_CELL[piece] });
  });
  const out: NonNullable<LLDiagram["arrows"]> = [];
  for (const m of moves) {
    const reverse = moves.find((o) => o.from === m.to && o.to === m.from);
    if (reverse) {
      if (!out.some((o) => o.from === m.to && o.to === m.from)) out.push({ ...m, both: true });
    } else out.push({ ...m, both: false });
  }
  return out;
}

/** U turns to play before/after an algorithm so it solves the case shown by `setup`. */
export interface AlgAUF {
  pre: string;
  post: string;
}

export interface DiagramResult {
  diagram: CaseDiagram;
  /** One entry per algorithm, in the same order as `AlgCase.algorithms`. */
  aufs: AlgAUF[];
}

/** Finds the AUFs that make `alg` finish the step (F2L/OLL) or fully solve the cube (PLL). */
export async function findAlgAUF(set: CaseSet, setup: string, alg: string): Promise<AlgAUF> {
  const kp = await getKPuzzle();
  const start = normalize(kp.defaultPattern().applyAlg(setup));
  for (const pre of AUFS) {
    const after = normalize(start.applyAlg(pre).applyAlg(alg));
    if (set === "f2l" && isF2LSolved(after)) return { pre, post: "" };
    if (set === "oll" && isF2LSolved(after) && isLLOriented(after)) return { pre, post: "" };
    if (set === "pll") for (const post of AUFS) if (isSolved(after.applyAlg(post))) return { pre, post };
  }
  throw new Error(`"${alg}" does not solve the case set up by "${setup}"`);
}

export async function computeDiagram(set: CaseSet, setup: string, algorithms: string[]): Promise<DiagramResult> {
  const kp = await getKPuzzle();
  const s = normalize(kp.defaultPattern().applyAlg(setup));
  const aufs = await Promise.all(algorithms.map((a) => findAlgAUF(set, setup, a)));

  if (set === "f2l") {
    const isLLPiece = (face: Face, idx: number) => {
      const { orbit, piece } = pieceAt(s, FACE_LAYOUT[face][idx]);
      return orbit !== "CENTERS" && piece <= 3;
    };
    const mask = (face: Face) =>
      faceStickers(s, face)
        .map((c, i) => (isLLPiece(face, i) ? "." : c))
        .join("");
    return { diagram: { kind: "f2l", u: mask("U"), f: mask("F"), r: mask("R") }, aufs };
  }

  const diagram: LLDiagram = {
    kind: "ll",
    top: faceStickers(s, "U").join(""),
    back: sideRow(s, "B"),
    right: sideRow(s, "R"),
    front: sideRow(s, "F"),
    left: sideRow(s, "L"),
  };
  if (set === "pll") diagram.arrows = llArrows(s);
  return { diagram, aufs };
}
