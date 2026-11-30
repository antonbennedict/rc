"use client";

import { Pause, Play, Shuffle, Sparkles, Wand2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CubePlayer, type PlaybackState } from "@/components/cube/cube-player";
import { useAlgTools } from "@/components/trainer/use-alg-tools";
import { cn } from "@/lib/utils";

const PATTERNS = [
  { name: "Checkerboard", alg: "M2 E2 S2" },
  { name: "Six spots", alg: "U D' R L' F B' U D'" },
  { name: "Cube in a cube", alg: "F L F U' R U F2 L2 U' L' B D' B' L2 U" },
  { name: "Superflip", alg: "U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2" },
];

const FACES = ["U", "D", "R", "L", "F", "B"];
const AXIS: Record<string, number> = { U: 0, D: 0, R: 1, L: 1, F: 2, B: 2 };

function randomMoves(n: number): string {
  const out: string[] = [];
  while (out.length < n) {
    const f = FACES[Math.floor(Math.random() * 6)];
    const prev = out.at(-1)?.[0];
    const prev2 = out.at(-2)?.[0];
    if (f === prev) continue;
    if (prev && prev2 && AXIS[f] === AXIS[prev] && AXIS[f] === AXIS[prev2]) continue;
    out.push(f + ["", "'", "2"][Math.floor(Math.random() * 3)]);
  }
  return out.join(" ");
}

type Step = { setup: string; alg: string; label: string; then: "back" | "next" | "stop"; pattern: number };

export function HeroCube() {
  const tools = useAlgTools();
  const [reduced, setReduced] = useState(false);
  const [auto, setAuto] = useState(true);
  const [step, setStep] = useState<Step>({ setup: "", alg: PATTERNS[0].alg, label: PATTERNS[0].name, then: "back", pattern: 0 });
  /** "play" = waiting for playback to start; "end" = waiting for it to finish. */
  const waiting = useRef<"play" | "end" | null>("play");
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const autoRef = useRef(auto);
  autoRef.current = auto;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) {
      // Static final state, no autoplay.
      setAuto(false);
      setStep({ setup: PATTERNS[0].alg, alg: "", label: PATTERNS[0].name, then: "stop", pattern: 0 });
    }
  }, []);

  useEffect(() => () => clearTimeout(holdTimer.current), []);

  const current = useCallback(
    (s: Step) => (tools ? tools.simplify(`${s.setup} ${s.alg}`.trim()) : `${s.setup} ${s.alg}`.trim()),
    [tools],
  );

  const go = (s: Step) => {
    clearTimeout(holdTimer.current);
    waiting.current = "play";
    setStep(s);
  };

  const onPlayback = (info: PlaybackState) => {
    if (waiting.current === "play" && info.playing) waiting.current = "end";
    if (waiting.current !== "end" || !info.atEnd || info.playing || !step.alg) return;
    waiting.current = null;
    if (!autoRef.current || !tools) return;
    if (step.then === "back") {
      holdTimer.current = setTimeout(() => {
        if (!autoRef.current) return;
        go({ setup: current(step), alg: tools.invert(current(step)), label: "…and back to solved", then: "next", pattern: step.pattern });
      }, 2400);
    } else if (step.then === "next") {
      holdTimer.current = setTimeout(() => {
        if (!autoRef.current) return;
        const n = (step.pattern + 1) % PATTERNS.length;
        go({ setup: "", alg: PATTERNS[n].alg, label: PATTERNS[n].name, then: "back", pattern: n });
      }, 900);
    }
  };

  const scramble = () => {
    setAuto(false);
    go({ setup: current(step), alg: randomMoves(18), label: "Scrambled", then: "stop", pattern: step.pattern });
  };
  const solve = () => {
    if (!tools) return;
    setAuto(false);
    const state = current(step);
    go({ setup: state, alg: tools.simplify(tools.invert(state)), label: "Solved", then: "stop", pattern: step.pattern });
  };
  const nextPattern = () => {
    const n = (step.pattern + 1) % PATTERNS.length;
    go({ setup: "", alg: PATTERNS[n].alg, label: PATTERNS[n].name, then: auto ? "back" : "stop", pattern: n });
  };
  const toggleAuto = () => {
    const on = !auto;
    setAuto(on);
    if (on) go({ setup: "", alg: PATTERNS[step.pattern].alg, label: PATTERNS[step.pattern].name, then: "back", pattern: step.pattern });
    else clearTimeout(holdTimer.current);
  };

  const btn =
    "flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium text-white backdrop-blur transition-colors hover:border-white/40 hover:bg-white/10 disabled:opacity-40";

  return (
    <div className="relative flex flex-col items-center gap-4">
      {/* glow under the cube */}
      <div aria-hidden="true" className="absolute top-1/2 left-1/2 size-[70%] -translate-x-1/2 -translate-y-[60%] rounded-full bg-[#ec4899]/30 blur-[80px]" />
      <div className="relative aspect-square w-full max-w-[30rem]">
        <CubePlayer
          setup={step.setup}
          alg={step.alg}
          autoplay={!reduced}
          tempo={step.then === "stop" && step.label === "Scrambled" ? 2.4 : 1.4}
          autoOrbit={12}
          cameraLatitude={28}
          noDrag
          onPlaybackChange={onPlayback}
          className="h-full w-full"
          label={`3D Rubik's Cube showing: ${step.label}`}
        />
      </div>
      <p className="relative font-mono text-sm text-white/70" aria-live="polite">
        <Sparkles className="mr-1.5 inline size-4 text-[#fcd34d]" aria-hidden="true" />
        {step.label}
      </p>
      <div className="relative flex flex-wrap justify-center gap-2" role="group" aria-label="Cube controls">
        <button type="button" className={btn} onClick={scramble}>
          <Shuffle className="size-4" aria-hidden="true" /> Scramble
        </button>
        <button type="button" className={btn} onClick={solve} disabled={!tools}>
          <Wand2 className="size-4" aria-hidden="true" /> Solve
        </button>
        <button type="button" className={btn} onClick={nextPattern}>
          <Sparkles className="size-4" aria-hidden="true" /> Next pattern
        </button>
        <button type="button" className={cn(btn, "px-3")} onClick={toggleAuto} aria-label={auto ? "Pause autoplay" : "Resume autoplay"} aria-pressed={auto}>
          {auto ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
