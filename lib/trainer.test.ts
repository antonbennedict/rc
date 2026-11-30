import { describe, expect, it } from "vitest";
import type { CaseStats } from "@/store/trainer";
import { buildTrainerScramble, caseWeights, pickWeighted, quizChoices, weakestCases } from "./trainer";

const st = (recent: number[], forgot = 0): CaseStats => ({
  attempts: recent.length,
  recent,
  forgot,
  lastSeen: 0,
  recogCorrect: 0,
  recogWrong: 0,
});

describe("caseWeights", () => {
  it("weights slow cases above fast ones", () => {
    const w = caseWeights([
      { id: "fast", stats: st([1000, 1000]) },
      { id: "slow", stats: st([3000, 3000]) },
    ]);
    expect(w.get("slow")!).toBeGreaterThan(w.get("fast")! * 4);
  });
  it("boosts forgotten and unseen cases", () => {
    const w = caseWeights([
      { id: "a", stats: st([2000]) },
      { id: "forgot", stats: st([2000], 2) },
      { id: "new" },
    ]);
    expect(w.get("forgot")!).toBeGreaterThan(w.get("a")!);
    expect(w.get("new")!).toBeGreaterThan(w.get("a")!);
  });
  it("almost never repeats the previous case", () => {
    const w = caseWeights([{ id: "a" }, { id: "b" }], ["a"]);
    expect(w.get("a")!).toBeLessThan(w.get("b")! / 20);
  });
});

describe("pickWeighted", () => {
  it("follows the weights", () => {
    const w = new Map([
      ["a", 1],
      ["b", 3],
    ]);
    expect(pickWeighted(w, () => 0.1)).toBe("a");
    expect(pickWeighted(w, () => 0.5)).toBe("b");
  });
});

describe("buildTrainerScramble", () => {
  it("wraps the inverse with random AUFs", () => {
    const vals = [0, 0.3, 0.6]; // alg index 0, AUF "U", AUF "U2"
    let i = 0;
    const s = buildTrainerScramble(["R U R'"], (a) => `inv(${a})`, (a) => a, () => vals[i++]);
    expect(s).toBe("U inv(R U R') U2");
  });
});

describe("quizChoices", () => {
  it("returns 4 distinct options including the answer", () => {
    const c = quizChoices("t", ["t", "a", "b", "c", "d", "e"]);
    expect(c).toHaveLength(4);
    expect(new Set(c).size).toBe(4);
    expect(c).toContain("t");
  });
});

describe("weakestCases", () => {
  it("sorts by average, slowest first, skipping untimed cases", () => {
    const stats = { a: st([1000]), b: st([5000]), c: st([3000]) };
    expect(weakestCases(stats, ["a", "b", "c", "d"], 2)).toEqual(["b", "c"]);
  });
});
