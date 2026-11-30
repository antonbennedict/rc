export type CaseSet = "f2l" | "oll" | "pll";

export interface AlgCase {
  /** Stable id, e.g. "oll-21", "pll-t", "f2l-7". Used as the localStorage key. */
  id: string;
  name: string;
  group: string;
  /** Main algorithm first, then 1-2 alternatives. */
  algorithms: string[];
  /** Applied to a solved cube (yellow on top) to produce the case. Inverse of the main alg. */
  setup: string;
  notes?: string;
}

export const SET_LABELS: Record<CaseSet, string> = {
  f2l: "F2L",
  oll: "OLL",
  pll: "PLL",
};
