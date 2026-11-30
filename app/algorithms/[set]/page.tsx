import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CaseLibrary } from "@/components/algorithms/case-library";
import { CubeLoader } from "@/components/cube-loader";
import { SET_LABELS } from "@/data/types";
import { isCaseSet, SET_BLURB, SETS } from "@/lib/cases";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return SETS.map((set) => ({ set }));
}

export async function generateMetadata({ params }: { params: Promise<{ set: string }> }): Promise<Metadata> {
  const { set } = await params;
  return { title: isCaseSet(set) ? `${SET_LABELS[set]} algorithms` : "Algorithms" };
}

export default async function SetPage({ params }: { params: Promise<{ set: string }> }) {
  const { set } = await params;
  if (!isCaseSet(set)) notFound();
  return (
    <div className="flex flex-col gap-6">
      <header>
        <nav aria-label="Algorithm sets" className="mb-4 flex gap-1 rounded-lg border bg-muted/40 p-1 sm:w-fit">
          {SETS.map((s) => (
            <Link
              key={s}
              href={`/algorithms/${s}`}
              aria-current={s === set ? "page" : undefined}
              className={cn(
                "flex min-h-10 flex-1 items-center justify-center rounded-md px-4 text-sm font-medium sm:flex-none",
                s === set ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {SET_LABELS[s]}
            </Link>
          ))}
        </nav>
        <h1 className="text-3xl font-bold">{SET_LABELS[set]} algorithms</h1>
        <p className="mt-1 text-muted-foreground">{SET_BLURB[set]} Click a case for a 3D walkthrough.</p>
      </header>
      <Suspense fallback={<CubeLoader className="py-20" />}>
        <CaseLibrary set={set} />
      </Suspense>
    </div>
  );
}
