"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AlgText } from "@/components/algorithms/alg-text";
import { CaseDetail } from "@/components/algorithms/case-detail";
import { SetProgress } from "@/components/algorithms/set-progress";
import { StatusCycleButton } from "@/components/algorithms/status-control";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SET_LABELS, type CaseSet } from "@/data/types";
import { CASES, groupsOf } from "@/lib/cases";
import { useHydrated } from "@/store/hydrate";
import { STATUS_LABELS, statusOf, useLearning, type LearningStatus } from "@/store/learning";

const selectCls =
  "h-11 cursor-pointer rounded-lg border bg-background px-3 text-sm focus-visible:outline-2 focus-visible:outline-ring";

export function CaseLibrary({ set }: { set: CaseSet }) {
  const cases = CASES[set];
  const groups = groupsOf(set);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | LearningStatus>("all");
  const status = useLearning((s) => s.status);
  const hydrated = useHydrated();

  // ?case=<id> deep-links to the detail modal
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const openId = params.get("case");
  const open = cases.find((c) => c.id === openId) ?? null;
  const setOpen = (id: string | null) => {
    const q = new URLSearchParams(params.toString());
    if (id) q.set("case", id);
    else q.delete("case");
    const qs = q.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases.filter((c) => {
      if (group !== "all" && c.group !== group) return false;
      if (statusFilter !== "all" && hydrated && statusOf(status, c.id) !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.algorithms.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [cases, query, group, statusFilter, status, hydrated]);

  const byGroup = groups
    .map((g) => ({ g, items: filtered.filter((c) => c.group === g) }))
    .filter((x) => x.items.length);

  return (
    <div className="flex flex-col gap-6">
      <SetProgress set={set} className="max-w-md" />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end" role="search">
        <div className="relative flex-1 sm:min-w-60">
          <label htmlFor="case-search" className="sr-only">
            Search {SET_LABELS[set]} cases
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id="case-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search by name, group or moves`}
            className="h-11 pl-9"
          />
        </div>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">Group</span>
          <select value={group} onChange={(e) => setGroup(e.target.value)} className={selectCls}>
            <option value="all">All groups</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground">Status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className={selectCls}
          >
            <option value="all">Any status</option>
            {(Object.keys(STATUS_LABELS) as LearningStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        Showing {filtered.length} of {cases.length} cases
      </p>

      {byGroup.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-12 text-center">
          <p className="font-medium">No cases match those filters.</p>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-1 text-sm text-primary hover:underline"
            onClick={() => {
              setQuery("");
              setGroup("all");
              setStatusFilter("all");
            }}
          >
            <X className="size-4" aria-hidden="true" /> Clear filters
          </button>
        </div>
      )}

      {byGroup.map(({ g, items }) => (
        <section key={g} aria-labelledby={`g-${g}`}>
          <h2 id={`g-${g}`} className="mb-3 text-lg font-semibold">
            {g} <span className="text-sm font-normal text-muted-foreground">({items.length})</span>
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {items.map((c) => (
              <li key={c.id} className="relative">
                <button
                  type="button"
                  onClick={() => setOpen(c.id)}
                  className="group flex h-full w-full cursor-pointer flex-col items-center gap-2 rounded-xl border bg-card p-3 pt-4 text-left transition-[border-color,box-shadow] hover:border-primary/60 hover:shadow-md"
                  aria-label={`${c.name}, ${c.group}. Open details`}
                >
                  <CaseDiagram id={c.id} label="" className="w-full max-w-32" />
                  <span className="w-full font-semibold">{c.name}</span>
                  <AlgText alg={c.algorithms[0]} className="line-clamp-2 w-full text-xs text-muted-foreground" />
                </button>
                <div className="absolute top-1 right-1">{hydrated && <StatusCycleButton id={c.id} caseName={c.name} />}</div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-3xl">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{open.name}</DialogTitle>
                <DialogDescription>
                  {SET_LABELS[set]} · {open.group}
                </DialogDescription>
              </DialogHeader>
              <CaseDetail key={open.id} c={open} set={set} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
