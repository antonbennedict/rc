"use client";

import { useState } from "react";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SET_LABELS, type CaseSet } from "@/data/types";
import { CASES, groupsOf, SETS } from "@/lib/cases";
import { cn } from "@/lib/utils";
import { useLearning } from "@/store/learning";

/** Dialog for choosing a custom set of cases to train. */
export function CasePicker({
  open,
  onOpenChange,
  selected,
  onSave,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  selected: string[];
  onSave: (ids: string[]) => void;
}) {
  const [draft, setDraft] = useState<Set<string>>(new Set(selected));
  const [set, setSet] = useState<CaseSet>("pll");
  const status = useLearning((s) => s.status);

  const toggle = (ids: string[], on: boolean) =>
    setDraft((d) => {
      const n = new Set(d);
      ids.forEach((id) => (on ? n.add(id) : n.delete(id)));
      return n;
    });

  const learningIds = SETS.flatMap((s) => CASES[s]).filter((c) => status[c.id] === "learning").map((c) => c.id);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) setDraft(new Set(selected));
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Choose cases</DialogTitle>
          <DialogDescription>{draft.size} selected. Pick whole groups or single cases.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border bg-muted/40 p-1" role="tablist" aria-label="Algorithm set">
            {SETS.map((s) => (
              <button
                key={s}
                role="tab"
                type="button"
                aria-selected={set === s}
                onClick={() => setSet(s)}
                className={cn("min-h-10 cursor-pointer rounded-md px-4 text-sm font-medium", set === s ? "bg-background shadow-sm" : "text-muted-foreground")}
              >
                {SET_LABELS[s]}
              </button>
            ))}
          </div>
          <Button variant="outline" size="lg" className="min-h-10 cursor-pointer" onClick={() => toggle(learningIds, true)} disabled={!learningIds.length}>
            Add my “Learning” cases ({learningIds.length})
          </Button>
          <Button variant="ghost" size="lg" className="min-h-10 cursor-pointer" onClick={() => setDraft(new Set())}>
            Clear
          </Button>
        </div>
        <div className="flex flex-col gap-5">
          {groupsOf(set).map((g) => {
            const items = CASES[set].filter((c) => c.group === g);
            const all = items.every((c) => draft.has(c.id));
            return (
              <fieldset key={g}>
                <legend className="mb-2 flex w-full items-center gap-2 text-sm font-semibold">
                  {g}
                  <button
                    type="button"
                    onClick={() => toggle(items.map((c) => c.id), !all)}
                    className="min-h-8 cursor-pointer rounded px-2 text-xs font-medium text-primary hover:underline"
                  >
                    {all ? "Deselect group" : "Select group"}
                  </button>
                </legend>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
                  {items.map((c) => (
                    <label
                      key={c.id}
                      className={cn(
                        "flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-2 text-xs font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                        draft.has(c.id) ? "border-primary bg-accent/50" : "hover:border-foreground/30",
                      )}
                    >
                      <input type="checkbox" className="sr-only" checked={draft.has(c.id)} onChange={(e) => toggle([c.id], e.target.checked)} />
                      <CaseDiagram id={c.id} label="" className="w-full max-w-16" />
                      {c.name}
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          })}
        </div>
        <DialogFooter>
          <Button
            size="lg"
            className="min-h-11 cursor-pointer"
            disabled={draft.size < 2}
            onClick={() => {
              onSave([...draft]);
              onOpenChange(false);
            }}
          >
            Train {draft.size} cases
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
