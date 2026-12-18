"use client";

import { Check, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { StatusIcon } from "@/components/algorithms/status-control";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SET_LABELS, type CaseSet } from "@/data/types";
import { CASES, groupsOf, SETS, whereIs } from "@/lib/cases";
import { cn } from "@/lib/utils";
import { statusOf, useLearning } from "@/store/learning";

/** Dialog for adding cases to a playlist. Shows only unlearned cases unless told otherwise. */
export function CaseAdder({
  open,
  onOpenChange,
  existing,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  existing: string[];
  onAdd: (ids: string[]) => void;
}) {
  const [draft, setDraft] = useState<Set<string>>(new Set());
  const [set, setSet] = useState<CaseSet>("pll");
  const [onlyUnlearned, setOnlyUnlearned] = useState(true);
  const [query, setQuery] = useState("");
  const status = useLearning((s) => s.status);
  const inPlaylist = useMemo(() => new Set(existing), [existing]);

  const toggle = (ids: string[], on: boolean) =>
    setDraft((d) => {
      const n = new Set(d);
      ids.forEach((id) => (on ? n.add(id) : n.delete(id)));
      return n;
    });

  const q = query.trim().toLowerCase();
  const visible = CASES[set].filter(
    (c) =>
      (!onlyUnlearned || statusOf(status, c.id) !== "learned") &&
      (!q || c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q)),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) {
          setDraft(new Set());
          setQuery("");
        }
        onOpenChange(o);
      }}
    >
      <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Add cases</DialogTitle>
          <DialogDescription>
            Pick single cases or a whole group. Cases already in this playlist are marked.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex rounded-lg border bg-muted/40 p-1" role="tablist" aria-label="Algorithm set">
            {SETS.map((s) => (
              <button
                key={s}
                role="tab"
                type="button"
                aria-selected={set === s}
                onClick={() => setSet(s)}
                className={cn(
                  "min-h-10 flex-1 cursor-pointer rounded-md px-4 text-sm font-medium sm:flex-none",
                  set === s ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {SET_LABELS[s]}
              </button>
            ))}
          </div>
          <div className="relative flex-1 sm:min-w-48">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or group"
              aria-label="Search cases"
              className="h-11 pl-9"
            />
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={onlyUnlearned}
              onChange={(e) => setOnlyUnlearned(e.target.checked)}
              className="size-4 accent-[var(--primary)]"
            />
            Only cases I haven&apos;t learned
          </label>
        </div>

        <div className="-mx-4 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-1">
          {visible.length === 0 && (
            <p className="rounded-xl border border-dashed py-10 text-center text-muted-foreground">
              {onlyUnlearned && !q ? `You've learned every ${SET_LABELS[set]} case.` : "No cases match."}
            </p>
          )}
          {groupsOf(set).map((g) => {
            const items = visible.filter((c) => c.group === g);
            if (!items.length) return null;
            const addable = items.filter((c) => !inPlaylist.has(c.id)).map((c) => c.id);
            const all = addable.length > 0 && addable.every((id) => draft.has(id));
            return (
              <fieldset key={g}>
                <legend className="mb-1 flex w-full flex-wrap items-center gap-x-2 text-sm font-semibold">
                  {g}
                  {addable.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggle(addable, !all)}
                      className="min-h-8 cursor-pointer rounded px-2 text-xs font-medium text-primary hover:underline"
                    >
                      {all ? "Deselect group" : `Select group (${addable.length})`}
                    </button>
                  )}
                </legend>
                <p className="mb-2 text-xs text-muted-foreground">{whereIs(items[0])}</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
                  {items.map((c) => {
                    const added = inPlaylist.has(c.id);
                    const checked = added || draft.has(c.id);
                    return (
                      <label
                        key={c.id}
                        className={cn(
                          "relative flex flex-col items-center gap-1 rounded-lg border p-2 text-xs font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
                          added ? "cursor-default opacity-60" : "cursor-pointer",
                          !added && draft.has(c.id) ? "border-primary bg-accent/50" : !added && "hover:border-foreground/30",
                        )}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          disabled={added}
                          onChange={(e) => toggle([c.id], e.target.checked)}
                        />
                        <span className="absolute top-1 left-1">
                          <StatusIcon status={statusOf(status, c.id)} className="size-3.5" />
                        </span>
                        {draft.has(c.id) && (
                          <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Check className="size-3" aria-hidden="true" />
                          </span>
                        )}
                        <CaseDiagram id={c.id} label="" className="w-full max-w-16" />
                        {c.name}
                        {added && <span className="text-[11px] font-normal text-muted-foreground">In playlist</span>}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>

        <DialogFooter>
          <Button
            size="lg"
            className="min-h-11 cursor-pointer"
            disabled={draft.size === 0}
            onClick={() => {
              onAdd([...draft]);
              onOpenChange(false);
            }}
          >
            {draft.size ? `Add ${draft.size} case${draft.size === 1 ? "" : "s"}` : "Select cases to add"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
