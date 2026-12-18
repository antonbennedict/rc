"use client";

import { ArrowLeft, Brain, ExternalLink, ListMusic, Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AlgText } from "@/components/algorithms/alg-text";
import { StatusCycleButton } from "@/components/algorithms/status-control";
import { CubeLoader } from "@/components/cube-loader";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { Button } from "@/components/ui/button";
import { SET_LABELS, type CaseSet } from "@/data/types";
import { CASES, getCase, playableAlg, SETS, sortCaseIds, whereIs } from "@/lib/cases";
import { cn } from "@/lib/utils";
import { useHydrated } from "@/store/hydrate";
import { statusOf, useLearning, type LearningStatus } from "@/store/learning";
import { usePlaylists, type Playlist } from "@/store/playlists";
import { useTrainer } from "@/store/trainer";
import { CaseAdder } from "./case-adder";
import { DeletePlaylistDialog, PlaylistNameDialog } from "./playlist-dialogs";

const countLearned = (ids: string[], status: Record<string, LearningStatus>) =>
  ids.filter((id) => statusOf(status, id) === "learned").length;

function Progress({ learned, total, className }: { learned: number; total: number; className?: string }) {
  return (
    <div
      className={cn("h-1.5 overflow-hidden rounded-full bg-muted", className)}
      role="progressbar"
      aria-label="Learned in this playlist"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={learned}
    >
      <div className="h-full bg-success transition-[width] duration-500" style={{ width: total ? `${(learned / total) * 100}%` : 0 }} />
    </div>
  );
}

export function PlaylistsApp() {
  const hydrated = useHydrated();
  const playlists = usePlaylists((s) => s.playlists);
  const status = useLearning((s) => s.status);
  const [nameOpen, setNameOpen] = useState(false);
  const [seed, setSeed] = useState<string[]>([]);

  // ?id=<playlist> deep-links to one playlist
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const selectedId = params.get("id");
  const select = (id: string | null) => router.replace(id ? `${pathname}?id=${id}` : pathname, { scroll: false });
  const selected = playlists.find((p) => p.id === selectedId) ?? null;

  if (!hydrated) return <CubeLoader className="min-h-[40vh]" label="Loading playlists" />;

  const unlearned = (set: CaseSet) => CASES[set].filter((c) => statusOf(status, c.id) !== "learned").map((c) => c.id);
  const newPlaylist = (ids: string[] = []) => {
    setSeed(ids);
    setNameOpen(true);
  };

  return (
    <>
      {playlists.length === 0 ? (
        <section className="flex flex-col items-center gap-5 rounded-3xl border border-dashed px-6 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <ListMusic className="size-7" aria-hidden="true" />
          </span>
          <div className="max-w-md">
            <h2 className="text-2xl font-bold">Make your first playlist</h2>
            <p className="mt-2 text-muted-foreground">
              Collect the algorithms you still need to learn, see where each case shows up on the cube, and drill them in
              the trainer.
            </p>
          </div>
          <Button size="lg" className="min-h-11 cursor-pointer px-5" onClick={() => newPlaylist()}>
            <Plus aria-hidden="true" /> New playlist
          </Button>
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm text-muted-foreground">Or start from what you haven&apos;t learned:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SETS.map((s) => {
                const ids = unlearned(s);
                return (
                  <Button
                    key={s}
                    variant="outline"
                    size="lg"
                    className="min-h-11 cursor-pointer"
                    disabled={!ids.length}
                    onClick={() => newPlaylist(ids)}
                  >
                    Unlearned {SET_LABELS[s]} ({ids.length})
                  </Button>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          {/* Playlist list: always visible on desktop, hidden on mobile while one is open */}
          <nav aria-label="Your playlists" className={cn("flex flex-col gap-3 lg:sticky lg:top-20", selected && "hidden lg:flex")}>
            <Button size="lg" className="min-h-11 w-full cursor-pointer" onClick={() => newPlaylist()}>
              <Plus aria-hidden="true" /> New playlist
            </Button>
            <ul className="flex flex-col gap-2">
              {playlists.map((p) => {
                const learned = countLearned(p.caseIds, status);
                const active = p.id === selected?.id;
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => select(p.id)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex w-full cursor-pointer flex-col gap-2 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/50",
                        active && "border-primary bg-accent/40",
                      )}
                    >
                      <span className="truncate font-semibold">{p.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {p.caseIds.length} case{p.caseIds.length === 1 ? "" : "s"} · {learned} learned
                      </span>
                      <Progress learned={learned} total={p.caseIds.length} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {selected ? (
            <PlaylistView key={selected.id} playlist={selected} onBack={() => select(null)} />
          ) : (
            <div className="hidden min-h-64 flex-col items-center justify-center gap-2 rounded-3xl border border-dashed text-center text-muted-foreground lg:flex">
              <ListMusic className="size-8" aria-hidden="true" />
              Pick a playlist to see its cases.
            </div>
          )}
        </div>
      )}

      <PlaylistNameDialog open={nameOpen} onOpenChange={setNameOpen} caseIds={seed} onDone={select} />
    </>
  );
}

function PlaylistView({ playlist, onBack }: { playlist: Playlist; onBack: () => void }) {
  const router = useRouter();
  const status = useLearning((s) => s.status);
  const { addCases, removeCases, remove } = usePlaylists();
  const { setCustomIds, setSetChoice } = useTrainer();
  const [adderOpen, setAdderOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [hideLearned, setHideLearned] = useState(false);

  const ids = playlist.caseIds;
  const learnedIds = ids.filter((id) => statusOf(status, id) === "learned");
  const toTrain = ids.filter((id) => statusOf(status, id) !== "learned");

  // Organized view: set → group, in library order
  const sections = useMemo(() => {
    const out: { set: CaseSet; group: string; ids: string[] }[] = [];
    for (const id of sortCaseIds(ids)) {
      if (hideLearned && statusOf(status, id) === "learned") continue;
      const c = getCase(id)!;
      const last = out.at(-1);
      if (last && last.set === c.set && last.group === c.group) last.ids.push(id);
      else out.push({ set: c.set, group: c.group, ids: [id] });
    }
    return out;
  }, [ids, hideLearned, status]);

  const train = () => {
    setCustomIds(toTrain.length >= 2 ? toTrain : ids);
    setSetChoice("custom");
    router.push("/trainer");
  };
  const trainable = (toTrain.length >= 2 ? toTrain : ids).length >= 2;

  return (
    <section aria-labelledby="playlist-title" className="flex min-w-0 flex-col gap-5">
      <button
        type="button"
        onClick={onBack}
        className="flex min-h-11 w-fit cursor-pointer items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground lg:hidden"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All playlists
      </button>

      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h2 id="playlist-title" className="text-2xl font-bold break-words">
              {playlist.name}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {ids.length} case{ids.length === 1 ? "" : "s"} · {learnedIds.length} learned · {toTrain.length} to go
            </p>
          </div>
          <Button variant="ghost" size="icon-lg" className="size-11 cursor-pointer" onClick={() => setRenameOpen(true)} aria-label="Rename playlist">
            <Pencil aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon-lg"
            className="size-11 cursor-pointer text-destructive hover:text-destructive"
            onClick={() => setDeleteOpen(true)}
            aria-label="Delete playlist"
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
        <Progress learned={learnedIds.length} total={ids.length} className="h-2" />
        <div className="flex flex-wrap gap-2">
          <Button size="lg" className="min-h-11 cursor-pointer" onClick={() => setAdderOpen(true)}>
            <Plus aria-hidden="true" /> Add cases
          </Button>
          <Button variant="outline" size="lg" className="min-h-11 cursor-pointer" onClick={train} disabled={!trainable}>
            <Brain aria-hidden="true" /> Train {toTrain.length >= 2 ? `${toTrain.length} unlearned` : "these"}
          </Button>
          {learnedIds.length > 0 && (
            <Button variant="ghost" size="lg" className="min-h-11 cursor-pointer" onClick={() => removeCases(playlist.id, learnedIds)}>
              Remove {learnedIds.length} learned
            </Button>
          )}
        </div>
        {!trainable && ids.length > 0 && <p className="text-sm text-muted-foreground">Add at least 2 cases to train them.</p>}
      </header>

      {ids.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed py-12 text-center">
          <p className="font-medium">This playlist is empty.</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Add cases here, or use “Add to playlist” on any case in the algorithm library.
          </p>
          <Button size="lg" className="min-h-11 cursor-pointer" onClick={() => setAdderOpen(true)}>
            <Plus aria-hidden="true" /> Add cases
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>Diagrams and algorithms assume yellow on top, green in front.</p>
            <label className="flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={hideLearned}
                onChange={(e) => setHideLearned(e.target.checked)}
                className="size-4 accent-[var(--primary)]"
              />
              Hide learned
            </label>
          </div>

          {sections.length === 0 && (
            <p className="rounded-2xl border border-dashed py-10 text-center text-muted-foreground">Every case here is learned. Nice.</p>
          )}

          {sections.map((sec) => (
            <section key={`${sec.set}-${sec.group}`} aria-label={`${SET_LABELS[sec.set]} ${sec.group}`} className="flex flex-col gap-2">
              <div>
                <h3 className="flex flex-wrap items-center gap-2 font-semibold">
                  <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">{SET_LABELS[sec.set]}</span>
                  {sec.group}
                  <span className="text-sm font-normal text-muted-foreground">({sec.ids.length})</span>
                </h3>
                <p className="mt-0.5 text-sm text-muted-foreground">{whereIs(getCase(sec.ids[0])!)}</p>
              </div>
              <ul className="grid gap-2 sm:grid-cols-2">
                {sec.ids.map((id) => (
                  <CaseRow key={id} id={id} learned={statusOf(status, id) === "learned"} onRemove={() => removeCases(playlist.id, [id])} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}

      <CaseAdder open={adderOpen} onOpenChange={setAdderOpen} existing={ids} onAdd={(add) => addCases(playlist.id, add)} />
      <PlaylistNameDialog open={renameOpen} onOpenChange={setRenameOpen} renameId={playlist.id} initialName={playlist.name} />
      <DeletePlaylistDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        name={playlist.name}
        onConfirm={() => {
          remove(playlist.id);
          onBack();
        }}
      />
    </section>
  );
}

function CaseRow({ id, learned, onRemove }: { id: string; learned: boolean; onRemove: () => void }) {
  const c = getCase(id)!;
  const p = playableAlg(c, 0);
  return (
    <li
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-xl border bg-card p-3 transition-opacity",
        learned && "opacity-60",
      )}
    >
      <CaseDiagram id={id} label={`${c.name} diagram`} className="row-span-2 w-16 self-start" />
      <div className="flex min-w-0 items-center gap-1">
        <p className="min-w-0 flex-1 truncate font-semibold">{c.name}</p>
        <StatusCycleButton id={id} caseName={c.name} />
        <Link
          href={`/algorithms/${c.set}?case=${id}`}
          className="flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label={`Open ${c.name} in the library`}
        >
          <ExternalLink className="size-4" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={onRemove}
          className="flex size-10 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
          aria-label={`Remove ${c.name} from playlist`}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <AlgText alg={c.algorithms[0]} pre={p.pre} post={p.post} className="self-start text-sm" />
    </li>
  );
}
