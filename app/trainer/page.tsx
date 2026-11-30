import type { Metadata } from "next";
import { TrainerApp } from "@/components/trainer/trainer-app";

export const metadata: Metadata = { title: "Trainer" };

export default function TrainerPage() {
  return (
    <div className="flex flex-col gap-6">
      <header data-focus-hide className="max-w-2xl">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Smart trainer</p>
        <h1 className="mt-1 text-4xl font-bold">Algorithm trainer</h1>
        <p className="mt-2 text-muted-foreground">
          Drill OLL, PLL or your own selection. The trainer remembers which cases are slow or forgotten and shows them
          more often.
        </p>
      </header>
      <TrainerApp />
    </div>
  );
}
