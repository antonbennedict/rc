"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AlgText } from "@/components/algorithms/alg-text";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { CubeLoader } from "@/components/cube-loader";
import { CASES, setOf } from "@/lib/cases";

const POOL = [...CASES.oll, ...CASES.pll];

/** Same case for everyone on a given (local) day. */
function caseForDate(d: Date) {
  const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return POOL[Math.abs(h) % POOL.length];
}

export function CaseOfTheDay() {
  // Computed after mount: the page is static, so the date must come from the visitor's clock.
  const [c, setC] = useState<(typeof POOL)[number] | null>(null);
  useEffect(() => setC(caseForDate(new Date())), []);

  return (
    <section aria-labelledby="cotd-title" className="flex h-full flex-col rounded-2xl border bg-card p-5">
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">Case of the day</p>
      {!c ? (
        <CubeLoader className="flex-1 py-10" />
      ) : (
        <>
          <div className="mt-3 flex items-center gap-4">
            <CaseDiagram id={c.id} label={`${c.name} diagram`} className="w-28 shrink-0" />
            <div className="min-w-0">
              <h2 id="cotd-title" className="text-2xl font-bold">
                {c.name}
              </h2>
              <p className="text-sm text-muted-foreground">{c.group}</p>
            </div>
          </div>
          <AlgText alg={c.algorithms[0]} className="mt-4 rounded-lg bg-muted p-3 text-sm" />
          <Link
            href={`/algorithms/${setOf(c.id)}?case=${c.id}`}
            className="mt-4 inline-flex min-h-10 items-center gap-1 self-start font-medium text-primary hover:underline"
          >
            Watch it in 3D <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </>
      )}
    </section>
  );
}
