/**
 * Facelet (sticker) extraction from a cubing.js 3x3 KPattern.
 * Face letters are the *home face* of the sticker in cubing.js's frame.
 * The UI recolors them for a yellow-top view (see lib/cube/colors.ts).
 */
import type { KPattern } from "cubing/kpuzzle";

export type Face = "U" | "L" | "F" | "R" | "B" | "D";

/** Faces of each position, in cubing.js facelet order. */
export const EDGE_FACES: Face[][] = [
  ["U", "F"], ["U", "R"], ["U", "B"], ["U", "L"],
  ["D", "F"], ["D", "R"], ["D", "B"], ["D", "L"],
  ["F", "R"], ["F", "L"], ["B", "R"], ["B", "L"],
];
export const CORNER_FACES: Face[][] = [
  ["U", "F", "R"], ["U", "R", "B"], ["U", "B", "L"], ["U", "L", "F"],
  ["D", "R", "F"], ["D", "F", "L"], ["D", "L", "B"], ["D", "B", "R"],
];
const CENTER_FACES: Face[] = ["U", "L", "F", "R", "B", "D"];

type Ref = { orbit: "EDGES" | "CORNERS" | "CENTERS"; pos: number };
const E = (pos: number): Ref => ({ orbit: "EDGES", pos });
const C = (pos: number): Ref => ({ orbit: "CORNERS", pos });
const X = (pos: number): Ref => ({ orbit: "CENTERS", pos });

/** Reading order of each face's 9 cells (row-major as you look at that face, U face with B at the top). */
export const FACE_LAYOUT: Record<Face, Ref[]> = {
  U: [C(2), E(2), C(1), E(3), X(0), E(1), C(3), E(0), C(0)],
  F: [C(3), E(0), C(0), E(9), X(2), E(8), C(5), E(4), C(4)],
  R: [C(0), E(1), C(1), E(8), X(3), E(10), C(4), E(5), C(7)],
  B: [C(1), E(2), C(2), E(10), X(4), E(11), C(7), E(6), C(6)],
  L: [C(2), E(3), C(3), E(11), X(1), E(9), C(6), E(7), C(5)],
  D: [C(5), E(4), C(4), E(7), X(5), E(5), C(6), E(6), C(7)],
};

/** Home face of the sticker that sits on `face` at position `ref`. */
export function stickerAt(p: KPattern, face: Face, ref: Ref): Face {
  if (ref.orbit === "CENTERS") return CENTER_FACES[p.patternData.CENTERS.pieces[ref.pos]];
  const faces = ref.orbit === "EDGES" ? EDGE_FACES : CORNER_FACES;
  const n = faces[0].length;
  const { pieces, orientation } = p.patternData[ref.orbit];
  const piece = pieces[ref.pos];
  const f = faces[ref.pos].indexOf(face);
  if (f < 0) throw new Error(`Face ${face} not on ${ref.orbit} ${ref.pos}`);
  return faces[piece][(f + orientation[ref.pos]) % n];
}

/** Which piece (by identity) shows on `face` at `ref`; used for masking. */
export function pieceAt(p: KPattern, ref: Ref): { orbit: Ref["orbit"]; piece: number } {
  return { orbit: ref.orbit, piece: p.patternData[ref.orbit].pieces[ref.pos] };
}

export function faceStickers(p: KPattern, face: Face): Face[] {
  return FACE_LAYOUT[face].map((r) => stickerAt(p, face, r));
}
