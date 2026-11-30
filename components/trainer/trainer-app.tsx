"use client";

import { SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { CubeLoader } from "@/components/cube-loader";
import { Button } from "@/components/ui/button";
import { CASES } from "@/lib/cases";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/store/hydrate";
import { useTrainer, type TrainerSetChoice } from "@/store/trainer";
import { CasePicker } from "./case-picker";
import { RecognitionMode } from "./recognition-mode";
import { TrainMode } from "./train-mode";
import { WeakCases } from "./weak-cases";

type Mode = "train" | "recognize" | "weak";
const MODES: { id: Mode; label: string }[] = [
  { id: "train", label: "Train" },
  { id: "recognize", label: "Recognition" },
  { id: "weak", label: "Weak cases" },
];
const CHOICES: { id: TrainerSetChoice; label: string }[] = [
  { id: "oll", label: "OLL" },
  { id: "pll", label: "PLL" },
  { id: "custom", label: "Custom" },
];

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-lg border bg-muted/40 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "min-h-10 flex-1 cursor-pointer rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors sm:flex-none",
            value === o.id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function TrainerApp() {
  const hydrated = useHydrated();
  const { setChoice, customIds, setSetChoice, setCustomIds } = useTrainer();
  const [mode, setMode] = useState<Mode>("train");
  const [pickerOpen, setPickerOpen] = useState(false);

  const pool = useMemo(() => {
    if (setChoice === "oll") return CASES.oll.map((c) => c.id);
    if (setChoice === "pll") return CASES.pll.map((c) => c.id);
    return customIds.length >= 2 ? customIds : CASES.pll.map((c) => c.id);
  }, [setChoice, customIds]);

  if (!hydrated) return <CubeLoader className="min-h-[50vh]" label="Loading trainer" />;

  return (
    <div className="flex flex-col gap-6">
      <div data-focus-hide className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Segmented label="Trainer mode" value={mode} options={MODES} onChange={setMode} />
        <div className="flex items-center gap-2 sm:ml-auto">
          <Segmented
            label="Case set"
            value={setChoice}
            options={CHOICES}
            onChange={(c) => {
              setSetChoice(c);
              if (c === "custom" && customIds.length < 2) setPickerOpen(true);
            }}
          />
          {setChoice === "custom" && (
            <Button variant="outline" size="icon-lg" className="size-11 cursor-pointer" onClick={() => setPickerOpen(true)} aria-label="Edit custom cases">
              <SlidersHorizontal aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      <p data-focus-hide className="-mt-3 text-sm text-muted-foreground">
        Training {pool.length} case{pool.length === 1 ? "" : "s"}
        {setChoice === "custom" && customIds.length < 2 && " (pick your custom cases; showing PLL meanwhile)"}.
      </p>

      {mode === "train" && <TrainMode pool={pool} />}
      {mode === "recognize" && <RecognitionMode pool={pool} />}
      {mode === "weak" && (
        <WeakCases
          pool={pool}
          onDrill={(ids) => {
            setCustomIds(ids);
            setSetChoice("custom");
            setMode("train");
          }}
        />
      )}

      <CasePicker open={pickerOpen} onOpenChange={setPickerOpen} selected={customIds} onSave={setCustomIds} />
    </div>
  );
}
