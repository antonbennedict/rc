"use client";

import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { AlgText } from "@/components/algorithms/alg-text";
import { StatusControl } from "@/components/algorithms/status-control";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { CubePlayer, type CubePlayerHandle, type PlaybackState } from "@/components/cube/cube-player";
import { PlaybackControls } from "@/components/cube/playback-controls";
import { AddToPlaylist } from "@/components/playlists/add-to-playlist";
import { Button } from "@/components/ui/button";
import type { AlgCase, CaseSet } from "@/data/types";
import { moveCount, playableAlg, whereIs } from "@/lib/cases";
import { cn } from "@/lib/utils";

export function CaseDetail({ c, set }: { c: AlgCase; set: CaseSet }) {
  const [algIndex, setAlgIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [state, setState] = useState<PlaybackState>({ playing: false, atStart: true, atEnd: false });
  const [copied, setCopied] = useState<number | null>(null);
  const handle = useRef<CubePlayerHandle>(null);
  const playable = playableAlg(c, algIndex);

  const copy = async (i: number) => {
    await navigator.clipboard.writeText(c.algorithms[i]);
    setCopied(i);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="flex flex-col gap-4">
        <CaseDiagram id={c.id} label={`${c.name} case diagram`} className="mx-auto w-full max-w-64" />
        <div>
          <p className="mb-2 text-sm font-medium">Learning status</p>
          <StatusControl id={c.id} caseName={c.name} />
        </div>
        <AddToPlaylist id={c.id} caseName={c.name} />
        <p className="text-sm">
          <span className="font-medium">Where: </span>
          <span className="text-muted-foreground">{whereIs(c)}</span>
        </p>
        {c.notes && <p className="text-sm text-muted-foreground">{c.notes}</p>}
        <p className="text-xs text-muted-foreground">
          Setup (yellow top, green front): <AlgText alg={c.setup} className="text-xs" />
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="aspect-square w-full rounded-xl bg-muted/40 sm:aspect-[4/3]">
          <CubePlayer
            alg={playable.alg}
            setup={c.setup}
            yellowTop
            mask={set}
            tempo={speed}
            handleRef={handle}
            onPlaybackChange={setState}
            className="h-full w-full"
            label={`3D cube playing ${c.name}: ${playable.alg}`}
          />
        </div>
        <PlaybackControls handle={handle} state={state} speed={speed} onSpeedChange={setSpeed} />

        <div>
          <h3 className="mb-2 text-sm font-medium">Algorithms</h3>
          <ul className="flex flex-col gap-2">
            {c.algorithms.map((a, i) => {
              const p = playableAlg(c, i);
              return (
                <li key={a} className="flex items-stretch gap-1">
                  <button
                    type="button"
                    onClick={() => setAlgIndex(i)}
                    aria-pressed={algIndex === i}
                    className={cn(
                      "flex min-h-11 flex-1 cursor-pointer flex-col items-start gap-0.5 rounded-lg border px-3 py-2 text-left transition-colors hover:border-primary",
                      algIndex === i && "border-primary bg-accent/50",
                    )}
                  >
                    <span className="text-xs text-muted-foreground">
                      {i === 0 ? "Main" : `Alternative ${i}`} · {moveCount(a)} moves
                    </span>
                    <AlgText alg={a} pre={p.pre} post={p.post} className="text-sm" />
                  </button>
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    className="size-11 shrink-0 cursor-pointer self-center"
                    onClick={() => copy(i)}
                    aria-label={`Copy ${i === 0 ? "main" : `alternative ${i}`} algorithm`}
                  >
                    {copied === i ? <Check className="text-success" aria-hidden="true" /> : <Copy aria-hidden="true" />}
                  </Button>
                </li>
              );
            })}
          </ul>
          <p className="sr-only" aria-live="polite">
            {copied !== null ? "Algorithm copied" : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
