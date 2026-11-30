import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SetProgress } from "@/components/algorithms/set-progress";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { SET_LABELS } from "@/data/types";
import { CASES, SET_BLURB, SETS } from "@/lib/cases";

export const metadata: Metadata = { title: "Algorithms" };

const PREVIEW: Record<string, string[]> = {
  f2l: ["f2l-4", "f2l-17", "f2l-32"],
  oll: ["oll-27", "oll-45", "oll-21"],
  pll: ["pll-t", "pll-ua", "pll-jb"],
};

export default function AlgorithmsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">CFOP</p>
        <h1 className="mt-1 text-4xl font-bold">Algorithm library</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          All {CASES.f2l.length + CASES.oll.length + CASES.pll.length} CFOP cases. Every algorithm is checked by a
          script that runs it on a virtual cube. Track what you have learned; it is saved in this browser.
        </p>
      </header>
      <ul className="grid gap-4 md:grid-cols-3">
        {SETS.map((set) => (
          <li key={set}>
            <Link
              href={`/algorithms/${set}`}
              className="group flex h-full flex-col gap-4 rounded-2xl border bg-card p-5 transition-[border-color,box-shadow] hover:border-primary/60 hover:shadow-md"
            >
              <div className="flex gap-2" aria-hidden="true">
                {PREVIEW[set].map((id) => (
                  <CaseDiagram key={id} id={id} label="" className="w-1/3" />
                ))}
              </div>
              <div>
                <h2 className="flex items-center gap-2 text-2xl font-semibold">
                  {SET_LABELS[set]}
                  <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">{SET_BLURB[set]}</p>
              </div>
              <SetProgress set={set} className="mt-auto" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
