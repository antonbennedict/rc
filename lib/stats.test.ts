import { describe, expect, it } from "vitest";
import {
  averageOf,
  DNF,
  formatSolve,
  formatTime,
  meanOf,
  resultOf,
  rolling,
  statPair,
  summarize,
  trimCount,
  type Penalty,
} from "./stats";

const s = (time: number, penalty: Penalty = "OK") => ({ time, penalty });
const results = (...xs: (number | "DNF")[]) => xs.map((x) => (x === "DNF" ? DNF : x));

describe("resultOf", () => {
  it("truncates to centiseconds", () => {
    expect(resultOf(s(12345))).toBe(12340);
    expect(resultOf(s(9999))).toBe(9990);
  });
  it("adds 2 seconds for +2", () => {
    expect(resultOf(s(10005, "+2"))).toBe(12000);
  });
  it("DNF is infinite", () => {
    expect(resultOf(s(10000, "DNF"))).toBe(Infinity);
  });
});

describe("trimCount", () => {
  it("trims 1 for ao5/ao12, 5% (ceil) for larger averages", () => {
    expect(trimCount(5)).toBe(1);
    expect(trimCount(12)).toBe(1);
    expect(trimCount(50)).toBe(3);
    expect(trimCount(100)).toBe(5);
  });
});

describe("averageOf (ao5)", () => {
  it("removes best and worst and averages the middle 3", () => {
    // sorted: 9, 10, 11, 12, 20 -> mean(10, 11, 12) = 11
    expect(averageOf(results(10000, 12000, 9000, 20000, 11000))).toBe(11000);
  });
  it("rounds to the nearest centisecond", () => {
    // middle three: 10.00, 10.01, 10.01 -> 10.00666 -> 10.01
    expect(averageOf(results(9000, 10000, 10010, 10010, 11000))).toBe(10010);
  });
  it("one DNF counts as the worst and is trimmed", () => {
    expect(averageOf(results(10000, "DNF", 9000, 12000, 11000))).toBe(11000);
  });
  it("two DNFs make the average DNF", () => {
    expect(averageOf(results(10000, "DNF", 9000, "DNF", 11000))).toBe(DNF);
  });
  it("a +2 is included at its penalized value", () => {
    const solves = [s(10000), s(10000, "+2"), s(9000), s(11000), s(8000)];
    // results: 10, 12, 9, 11, 8 -> trim 8 and 12 -> mean(9, 10, 11) = 10
    expect(averageOf(solves.map(resultOf))).toBe(10000);
  });
  it("+2 can make a solve the one that gets trimmed", () => {
    const solves = [s(10000), s(10500, "+2"), s(11000), s(11000), s(9000)];
    // 10, 12.5, 11, 11, 9 -> trim 9 and 12.5 -> (10 + 11 + 11) / 3 = 10.6667 -> 10.67
    expect(averageOf(solves.map(resultOf))).toBe(10670);
  });
});

describe("averageOf (ao12)", () => {
  it("trims one from each end", () => {
    const r = results(10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 10000, 1000, 50000);
    expect(averageOf(r)).toBe(10000);
  });
  it("one DNF is allowed, two are not", () => {
    const base = Array<number>(10).fill(10000);
    expect(averageOf([...base, 5000, DNF])).toBe(10000);
    expect(averageOf([...base, DNF, DNF])).toBe(DNF);
  });
});

describe("averageOf (ao50/ao100)", () => {
  it("ao50 trims 3 each end and tolerates 3 DNFs", () => {
    const r = [...Array<number>(44).fill(10000), 1000, 1000, 1000, DNF, DNF, DNF];
    expect(averageOf(r)).toBe(10000);
    const r4 = [...Array<number>(46).fill(10000), DNF, DNF, DNF, DNF];
    expect(averageOf(r4)).toBe(DNF);
  });
  it("ao100 trims 5 each end", () => {
    const r = [...Array<number>(90).fill(10000), ...Array<number>(5).fill(1000), ...Array<number>(5).fill(DNF)];
    expect(averageOf(r)).toBe(10000);
    const six = [...Array<number>(89).fill(10000), ...Array<number>(5).fill(1000), ...Array<number>(6).fill(DNF)];
    expect(six).toHaveLength(100);
    expect(averageOf(six)).toBe(DNF);
  });
});

describe("meanOf (mo3)", () => {
  it("averages all three with no trimming", () => {
    expect(meanOf(results(10000, 11000, 12000))).toBe(11000);
  });
  it("any DNF makes it DNF", () => {
    expect(meanOf(results(10000, "DNF", 12000))).toBe(DNF);
  });
});

describe("rolling / statPair", () => {
  it("is null until enough solves", () => {
    expect(rolling(results(1000, 2000), "ao5")).toEqual([null, null]);
  });
  it("tracks current and best ao5", () => {
    const r = results(10000, 10000, 10000, 10000, 10000, 5000, 5000, 5000, 20000);
    const p = statPair(r, "ao5");
    // windows: [10,10,10,10,10]=10, [10,10,10,10,5]=10, [10,10,10,5,5]=8.33, [10,10,5,5,5]=6.67, [10,5,5,5,20]=6.67
    expect(p.current).toBe(6670);
    expect(p.best).toBe(6670);
    expect(p.bestIndex).toBe(7);
  });
  it("best ignores DNF windows when a finite one exists", () => {
    const r = results(10000, 10000, 10000, 10000, 10000, "DNF", "DNF");
    const p = statPair(r, "ao5");
    expect(p.current).toBe(DNF);
    expect(p.best).toBe(10000);
  });
  it("best single excludes DNFs", () => {
    expect(statPair(results("DNF", 12000, 11000), "single").best).toBe(11000);
  });
});

describe("summarize", () => {
  it("computes mean and sample standard deviation over non-DNF solves", () => {
    const sum = summarize([s(10000), s(12000), s(14000), s(1, "DNF")]);
    expect(sum.count).toBe(4);
    expect(sum.solvedCount).toBe(3);
    expect(sum.mean).toBe(12000);
    expect(sum.stdDev).toBeCloseTo(2000, 5);
  });
  it("handles an empty session", () => {
    const sum = summarize([]);
    expect(sum.mean).toBeNull();
    expect(sum.stats.ao5.current).toBeNull();
  });
});

describe("formatting", () => {
  it("formats times", () => {
    expect(formatTime(9870)).toBe("9.87");
    expect(formatTime(62500)).toBe("1:02.50");
    expect(formatTime(DNF)).toBe("DNF");
    expect(formatTime(null)).toBe("-");
  });
  it("formats solves with penalties", () => {
    expect(formatSolve(s(10000, "+2"))).toBe("12.00+");
    expect(formatSolve(s(10000, "DNF"))).toBe("DNF(10.00)");
  });
});
