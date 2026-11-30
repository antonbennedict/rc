"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { CubePlayer } from "@/components/cube/cube-player";
import { CubeLoader } from "@/components/cube-loader";
import { LazyMount } from "@/components/lazy-mount";
import { Button } from "@/components/ui/button";
import type { MoveInfo } from "@/data/notation";

export function MoveCard({ info }: { info: MoveInfo }) {
  const [playing, setPlaying] = useState(true);
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border bg-card">
      <div className="relative aspect-square w-full bg-muted/40">
        <LazyMount className="absolute inset-0" fallback={<CubeLoader className="h-full" />}>
          <CubePlayer
            alg={info.move}
            loop={playing}
            className="h-full w-full"
            label={`Animated cube looping the move ${info.move}`}
          />
        </LazyMount>
        <span className="pointer-events-none absolute top-2 left-3 font-mono text-2xl font-bold">{info.move}</span>
        <Button
          variant="secondary"
          size="icon-lg"
          className="absolute right-2 bottom-2 size-11 cursor-pointer rounded-full shadow-sm"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? `Pause ${info.move} animation` : `Play ${info.move} animation`}
          aria-pressed={playing}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </Button>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="text-base font-semibold">{info.name}</h3>
        <p className="text-sm text-muted-foreground">{info.description}</p>
        {info.hand && (
          <p className="mt-auto pt-1 text-sm">
            <span className="font-medium text-primary">Usually: </span>
            {info.hand}
          </p>
        )}
      </div>
    </article>
  );
}
