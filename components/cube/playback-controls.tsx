"use client";

import { Pause, Play, RotateCcw, SkipBack, SkipForward, StepBack, StepForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CubePlayerHandle, PlaybackState } from "./cube-player";

export const SPEEDS = [0.5, 1, 1.5, 2, 3];

export function PlaybackControls({
  handle,
  state,
  speed,
  onSpeedChange,
}: {
  handle: React.RefObject<CubePlayerHandle | null>;
  state: PlaybackState;
  speed: number;
  onSpeedChange: (s: number) => void;
}) {
  const btn = "size-11 cursor-pointer";
  return (
    <div className="flex flex-wrap items-center justify-center gap-1" role="group" aria-label="Playback controls">
      <Button variant="ghost" size="icon-lg" className={btn} onClick={() => handle.current?.reset()} aria-label="Jump to start">
        <SkipBack aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="icon-lg" className={btn} onClick={() => handle.current?.prev()} aria-label="Previous move" disabled={state.atStart}>
        <StepBack aria-hidden="true" />
      </Button>
      <Button
        size="icon-lg"
        className={`${btn} rounded-full`}
        onClick={() => (state.playing ? handle.current?.pause() : handle.current?.play())}
        aria-label={state.playing ? "Pause" : state.atEnd ? "Replay" : "Play"}
      >
        {state.playing ? <Pause aria-hidden="true" /> : state.atEnd ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
      </Button>
      <Button variant="ghost" size="icon-lg" className={btn} onClick={() => handle.current?.next()} aria-label="Next move" disabled={state.atEnd}>
        <StepForward aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="icon-lg" className={btn} onClick={() => handle.current?.end()} aria-label="Jump to end">
        <SkipForward aria-hidden="true" />
      </Button>
      <label className="ml-2 flex items-center gap-2 text-sm text-muted-foreground">
        Speed
        <select
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="h-11 cursor-pointer rounded-md border bg-background px-2 text-foreground"
        >
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {s}x
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
