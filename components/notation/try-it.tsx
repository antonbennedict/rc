"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CubePlayer, type CubePlayerHandle, type PlaybackState } from "@/components/cube/cube-player";
import { PlaybackControls } from "@/components/cube/playback-controls";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EXAMPLES = ["R U R' U'", "F R U R' U' F'", "R U R' U R U2 R'", "M2 U M2 U2 M2 U M2", "x y z", "r U R' U'"];

export function TryIt() {
  const id = useId();
  const [text, setText] = useState("R U R' U'");
  const [alg, setAlg] = useState("R U R' U'");
  const [error, setError] = useState<string | null>(null);
  const [speed, setSpeed] = useState(1);
  const [state, setState] = useState<PlaybackState>({ playing: false, atStart: true, atEnd: false });
  const handle = useRef<CubePlayerHandle>(null);

  // Validate with cubing.js's parser (loaded on demand) as the user types.
  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(async () => {
      const { Alg } = await import("cubing/alg");
      if (cancelled) return;
      try {
        const parsed = new Alg(text);
        setError(null);
        setAlg(parsed.toString());
      } catch (e) {
        setError((e as Error).message || "Not a valid move sequence");
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [text]);

  return (
    <div className="grid gap-6 rounded-2xl border bg-card p-4 md:grid-cols-[1fr_1.1fr] md:p-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor={id}>Move sequence</Label>
          <Input
            id={id}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="h-11 font-mono text-base"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!!error}
            aria-describedby={`${id}-help`}
          />
          <p id={`${id}-help`} className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"} aria-live="polite">
            {error ? `Can't read that: ${error}` : "Separate moves with spaces. Try ' for prime and 2 for double turns."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Examples">
          {EXAMPLES.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => setText(e)}
              className="min-h-11 cursor-pointer rounded-full border bg-background px-4 font-mono text-sm transition-colors hover:border-primary hover:text-primary"
            >
              {e}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="aspect-[4/3] w-full rounded-xl bg-muted/40">
          <CubePlayer
            alg={alg}
            tempo={speed}
            handleRef={handle}
            onPlaybackChange={setState}
            className="h-full w-full"
            label={`Cube animating ${alg || "nothing"}`}
          />
        </div>
        <PlaybackControls handle={handle} state={state} speed={speed} onSpeedChange={setSpeed} />
      </div>
    </div>
  );
}
