/**
 * Verifies every algorithm in /data with cubing.js. Exits non-zero on any failure.
 *
 *   npm run verify:algs
 *
 * For each case:
 *   1. Every algorithm parses.
 *   2. inverse(main alg) on a solved cube produces a valid case of the right kind
 *      (F2L: only the FR pair is out; OLL: F2L intact, LL misoriented, edge shape
 *      matches the group; PLL: F2L intact, LL oriented, cycle family matches the name).
 *   3. `setup` produces that same case (up to a U turn).
 *   4. Every algorithm (main + alternatives) solves the case, allowing a pre-AUF
 *      and a final AUF.
 * And for each set: ids are unique and every case is distinct, so 41/57/21
 * distinct cases means the set covers every case exactly once.
 */
import { Alg } from "cubing/alg";
import type { KPattern } from "cubing/kpuzzle";
import { F2L } from "../data/f2l";
import { OLL } from "../data/oll";
import { PLL } from "../data/pll";
import type { AlgCase, CaseSet } from "../data/types";
import { playableAlg } from "../lib/cases";
import { buildTrainerScramble } from "../lib/trainer";
import { cube3x3x3 } from "cubing/puzzles";
import {
  AUFS,
  caseState,
  f2lPairLocation,
  f2lSignature,
  getKPuzzle,
  isF2LSolved,
  isLLOriented,
  isSolvedModAUF,
  llCornersOriented,
  llEdgeShape,
  normalize,
  ollSignature,
  onlyFRPairDisturbed,
  pllCycleTypes,
  pllSignature,
} from "../lib/cube/state";

const OLL_GROUP_EDGES: Record<string, string> = {
  Dot: "dot",
  OCLL: "all",
  "Corners Oriented": "adjacent",
  Square: "adjacent",
  "Small Lightning": "adjacent",
  Fish: "adjacent",
  "Knight Move": "line",
  Awkward: "adjacent",
  "P-Shape": "adjacent",
  "W-Shape": "adjacent",
  "Big Lightning": "line",
  "Small L": "adjacent",
  "T-Shape": "line",
  "C-Shape": "line",
  Line: "line",
};
const OLL_EDGE_OVERRIDES: Record<string, string> = { "oll-57": "line" };

const PLL_EXPECTED: Record<string, string> = {
  "pll-aa": "3-cycle/none",
  "pll-ab": "3-cycle/none",
  "pll-e": "double-swap/none",
  "pll-h": "none/double-swap",
  "pll-z": "none/double-swap",
  "pll-ua": "none/3-cycle",
  "pll-ub": "none/3-cycle",
  "pll-t": "adj-swap/opp-swap",
  "pll-f": "adj-swap/opp-swap",
  "pll-ja": "adj-swap/adj-swap",
  "pll-jb": "adj-swap/adj-swap",
  "pll-ra": "adj-swap/adj-swap",
  "pll-rb": "adj-swap/adj-swap",
  "pll-v": "diag-swap/adj-swap",
  "pll-y": "diag-swap/adj-swap",
  "pll-na": "diag-swap/opp-swap",
  "pll-nb": "diag-swap/opp-swap",
  "pll-ga": "3-cycle/3-cycle",
  "pll-gb": "3-cycle/3-cycle",
  "pll-gc": "3-cycle/3-cycle",
  "pll-gd": "3-cycle/3-cycle",
};

const F2L_GROUP_FAMILY: Record<string, (l: ReturnType<typeof f2lPairLocation>) => boolean> = {
  "Basic Inserts": (l) => l.cornerInU && l.edgeInU && l.cornerOri !== 0,
  "White Facing Side": (l) => l.cornerInU && l.edgeInU && l.cornerOri !== 0,
  "White Facing Up": (l) => l.cornerInU && l.edgeInU && l.cornerOri === 0,
  "Corner in Slot": (l) => l.cornerInSlot && l.edgeInU,
  "Edge in Slot": (l) => l.cornerInU && l.edgeInSlot,
  "Both in Slot": (l) => l.cornerInSlot && l.edgeInSlot,
};

const EXPECTED_COUNT: Record<CaseSet, number> = { f2l: 41, oll: 57, pll: 21 };

const goal: Record<CaseSet, (p: KPattern) => Promise<boolean>> = {
  f2l: async (p) => isF2LSolved(p),
  oll: async (p) => isF2LSolved(p) && isLLOriented(p),
  pll: (p) => isSolvedModAUF(p),
};

/** Returns a list of problems with the case state (empty = valid). */
function checkCaseShape(set: CaseSet, c: AlgCase, s: KPattern): string[] {
  const errs: string[] = [];
  if (set === "f2l") {
    if (!onlyFRPairDisturbed(s)) errs.push("setup disturbs the cross or another slot");
    if (isF2LSolved(s)) errs.push("setup leaves F2L solved (not a case)");
    const fam = F2L_GROUP_FAMILY[c.group];
    if (!fam) errs.push(`unknown group "${c.group}"`);
    else if (!fam(f2lPairLocation(s))) errs.push(`pair location does not match group "${c.group}"`);
  } else if (set === "oll") {
    if (!isF2LSolved(s)) errs.push("setup disturbs F2L");
    if (isLLOriented(s)) errs.push("last layer already oriented (not an OLL case)");
    const want = OLL_EDGE_OVERRIDES[c.id] ?? OLL_GROUP_EDGES[c.group];
    const got = llEdgeShape(s);
    if (!want) errs.push(`unknown group "${c.group}"`);
    else if (got !== want) errs.push(`edge shape is "${got}", group "${c.group}" expects "${want}"`);
    if (c.group === "Corners Oriented" && llCornersOriented(s) !== 4) errs.push("corners should all be oriented");
  } else {
    if (!isF2LSolved(s)) errs.push("setup disturbs F2L");
    if (!isLLOriented(s)) errs.push("last layer not oriented (not a PLL case)");
    const want = PLL_EXPECTED[c.id];
    const got = pllCycleTypes(s);
    if (!want) errs.push(`no expected cycle type for ${c.id}`);
    else if (!got.includes(want)) errs.push(`cycle type ${got.join(" or ")}, expected ${want}`);
  }
  return errs;
}

const signature: Record<CaseSet, (p: KPattern) => string> = {
  f2l: f2lSignature,
  oll: ollSignature,
  pll: pllSignature,
};

async function verifySet(set: CaseSet, cases: AlgCase[]): Promise<number> {
  const kp = await getKPuzzle();
  let failures = 0;
  const ids = new Set<string>();
  const sigs = new Map<string, string>();
  let algCount = 0;

  for (const c of cases) {
    const errs: string[] = [];
    if (ids.has(c.id)) errs.push(`duplicate id ${c.id}`);
    ids.add(c.id);
    if (c.algorithms.length === 0) errs.push("no algorithms");

    for (const a of c.algorithms) {
      try {
        new Alg(a);
      } catch (e) {
        errs.push(`does not parse: "${a}" (${(e as Error).message})`);
      }
    }
    if (errs.length) {
      report(c, errs);
      failures++;
      continue;
    }

    const s = await caseState(c.algorithms[0]);
    errs.push(...checkCaseShape(set, c, s));

    // setup must reproduce the same case (allow a U turn of difference)
    if (!c.setup.trim()) errs.push("setup is empty (run npm run fill:setups)");
    else {
      const fromSetup = normalize(kp.defaultPattern().applyAlg(c.setup));
      const same = AUFS.some((u) => normalize(fromSetup.applyAlg(u)).isIdentical(s));
      if (!same && signature[set](fromSetup) !== signature[set](s))
        errs.push("setup does not produce the case solved by the main algorithm");
    }

    // every alg must solve the case (pre-AUF + final AUF allowed)
    for (const a of c.algorithms) {
      algCount++;
      let ok = false;
      for (const pre of AUFS) {
        if (await goal[set](normalize(s.applyAlg(pre).applyAlg(a)))) {
          ok = true;
          break;
        }
      }
      if (!ok) errs.push(`does not solve the case: "${a}"`);
    }

    const sig = signature[set](s);
    const dup = sigs.get(sig);
    if (dup) errs.push(`same case as ${dup}`);
    sigs.set(sig, c.id);

    if (errs.length) {
      report(c, errs);
      failures++;
    }
  }

  if (cases.length !== EXPECTED_COUNT[set]) {
    console.error(`  ✗ ${set.toUpperCase()}: expected ${EXPECTED_COUNT[set]} cases, found ${cases.length}`);
    failures++;
  }
  const label = set.toUpperCase().padEnd(4);
  console.log(
    failures
      ? `✗ ${label} ${failures} problem(s) in ${cases.length} cases`
      : `✓ ${label} ${cases.length} cases, ${algCount} algorithms, ${sigs.size} distinct cases`,
  );
  return failures;
}

function report(c: AlgCase, errs: string[]) {
  console.error(`  ✗ ${c.id} (${c.name}):`);
  for (const e of errs) console.error(`      - ${e}`);
}

/**
 * The trainer scrambles a case as: random AUF + inverse(alg with its AUFs) + random AUF.
 * Check every algorithm with every AUF combination lands on the intended case.
 */
async function verifyTrainerScrambles(set: CaseSet, cases: AlgCase[]): Promise<number> {
  const kp = await getKPuzzle();
  const invert = (a: string) => new Alg(a).invert().toString();
  const simplify = (a: string) => new Alg(a).experimentalSimplify({ cancel: true, puzzleLoader: cube3x3x3 }).toString();
  let failures = 0;
  let count = 0;
  for (const c of cases) {
    const want = signature[set](await caseState(c.algorithms[0]));
    for (let i = 0; i < c.algorithms.length; i++) {
      const playable = playableAlg(c, i).alg;
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 4; b++) {
          const vals = [0, a / 4 + 0.01, b / 4 + 0.01];
          let k = 0;
          const scramble = buildTrainerScramble([playable], invert, simplify, () => vals[k++]);
          const got = signature[set](normalize(kp.defaultPattern().applyAlg(scramble)));
          count++;
          if (got !== want) {
            failures++;
            console.error(`  ✗ ${c.id}: trainer scramble "${scramble}" does not set up the case`);
          }
        }
    }
  }
  console.log(failures ? `✗ ${set.toUpperCase()} trainer scrambles: ${failures} wrong` : `✓ ${set.toUpperCase().padEnd(4)} ${count} trainer scrambles set up the right case`);
  return failures;
}

const total =
  (await verifySet("f2l", F2L)) +
  (await verifySet("oll", OLL)) +
  (await verifySet("pll", PLL)) +
  (await verifyTrainerScrambles("f2l", F2L)) +
  (await verifyTrainerScrambles("oll", OLL)) +
  (await verifyTrainerScrambles("pll", PLL));

if (total > 0) {
  console.error(`\nverify-algs: ${total} failure(s)`);
  process.exit(1);
}
console.log("\nverify-algs: all algorithms verified");
