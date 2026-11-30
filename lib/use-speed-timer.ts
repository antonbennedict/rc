"use client";

import { useEffect, useRef, useState } from "react";
import type { Penalty } from "./stats";

export type TimerPhase = "idle" | "inspecting" | "holding" | "ready" | "running" | "stopped";

export interface TimerResult {
  time: number;
  penalty: Penalty;
}

interface Options {
  holdMs: number;
  inspection: boolean;
  /** Keyboard/touch are ignored while false (e.g. a dialog is open). */
  enabled: boolean;
  onFinish: (r: TimerResult) => void;
  onInspectionAlert?: (second: 8 | 12) => void;
}

export const INSPECTION_MS = 15000;
export const INSPECTION_DNF_MS = 17000;

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
/** Keys belong to the dialog (buttons, inputs) while one is open. */
const dialogOpen = () => typeof document !== "undefined" && !!document.querySelector('[role="dialog"], [role="alertdialog"]');

/** WCA A3d: starting after 15 s of inspection is +2, after 17 s is DNF. */
export function inspectionPenalty(inspectionMs: number): Penalty {
  if (inspectionMs > INSPECTION_DNF_MS) return "DNF";
  if (inspectionMs > INSPECTION_MS) return "+2";
  return "OK";
}

/**
 * Stackmat-style timer: hold (red) until ready (green), release to start, any key to stop.
 * With inspection on, a tap starts the 15 s countdown first; not starting by 17 s is DNF.
 */
export function useSpeedTimer({ holdMs, inspection, enabled, onFinish, onInspectionAlert }: Options) {
  const [phase, setPhaseState] = useState<TimerPhase>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [inspectionMs, setInspectionMs] = useState(0);

  const phaseRef = useRef<TimerPhase>("idle");
  const startAt = useRef(0);
  const inspectAt = useRef<number | null>(null);
  const penalty = useRef<Penalty>("OK");
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const raf = useRef(0);
  const alerted = useRef(new Set<number>());
  /** The key/touch that stopped the timer must not also start a new hold on release. */
  const swallowRelease = useRef(false);
  const opts = useRef({ holdMs, inspection, onFinish, onInspectionAlert });
  opts.current = { holdMs, inspection, onFinish, onInspectionAlert };

  const api = useRef({
    setPhase(p: TimerPhase) {
      phaseRef.current = p;
      setPhaseState(p);
    },
    tick() {
      const now = performance.now();
      if (phaseRef.current === "running") setElapsed(now - startAt.current);
      else if (inspectAt.current !== null) {
        const ins = now - inspectAt.current;
        setInspectionMs(ins);
        for (const s of [8, 12] as const) {
          if (ins >= s * 1000 && !alerted.current.has(s)) {
            alerted.current.add(s);
            opts.current.onInspectionAlert?.(s);
          }
        }
        if (ins > INSPECTION_DNF_MS && phaseRef.current !== "ready") {
          api.current.finish({ time: 0, penalty: "DNF" });
          return;
        }
      }
      raf.current = requestAnimationFrame(api.current.tick);
    },
    startLoop() {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(api.current.tick);
    },
    finish(r: TimerResult) {
      cancelAnimationFrame(raf.current);
      clearTimeout(holdTimer.current);
      inspectAt.current = null;
      setElapsed(r.time);
      api.current.setPhase("stopped");
      opts.current.onFinish(r);
    },
    press() {
      const p = phaseRef.current;
      if (p === "running") {
        swallowRelease.current = true;
        api.current.finish({ time: performance.now() - startAt.current, penalty: penalty.current });
        return;
      }
      if (p === "inspecting" || ((p === "idle" || p === "stopped") && !opts.current.inspection)) {
        api.current.setPhase("holding");
        clearTimeout(holdTimer.current);
        holdTimer.current = setTimeout(() => {
          if (phaseRef.current === "holding") api.current.setPhase("ready");
        }, opts.current.holdMs);
      }
    },
    release() {
      if (swallowRelease.current) {
        swallowRelease.current = false;
        return;
      }
      const p = phaseRef.current;
      clearTimeout(holdTimer.current);
      if (p === "ready") {
        penalty.current = inspectAt.current === null ? "OK" : inspectionPenalty(performance.now() - inspectAt.current);
        inspectAt.current = null;
        startAt.current = performance.now();
        setElapsed(0);
        api.current.setPhase("running");
        api.current.startLoop();
      } else if (p === "holding") {
        api.current.setPhase(inspectAt.current !== null ? "inspecting" : "idle");
      } else if ((p === "idle" || p === "stopped") && opts.current.inspection) {
        inspectAt.current = performance.now();
        alerted.current = new Set();
        setInspectionMs(0);
        api.current.setPhase("inspecting");
        api.current.startLoop();
      }
    },
    cancel() {
      cancelAnimationFrame(raf.current);
      clearTimeout(holdTimer.current);
      inspectAt.current = null;
      setElapsed(0);
      api.current.setPhase("idle");
    },
  });

  useEffect(() => {
    if (!enabled) return;
    const a = api.current;
    const down = (e: KeyboardEvent) => {
      const p = phaseRef.current;
      if (p !== "running" && (isTyping(e.target) || dialogOpen())) return;
      if (p === "running") {
        e.preventDefault();
        a.press(); // any key stops
        return;
      }
      if (e.code === "Escape" && p !== "idle" && p !== "stopped") {
        e.preventDefault();
        a.cancel();
        return;
      }
      if (e.code !== "Space" || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (!e.repeat) a.press();
    };
    const up = (e: KeyboardEvent) => {
      if (isTyping(e.target) || dialogOpen()) return;
      if (e.code === "Space") {
        e.preventDefault();
        a.release();
      } else if (swallowRelease.current) {
        swallowRelease.current = false;
      }
    };
    // While running, a tap anywhere stops (the time display's own handler stops propagation).
    const tapStop = () => {
      if (phaseRef.current === "running") a.press();
    };
    const tapRelease = () => {
      if (swallowRelease.current && phaseRef.current === "stopped") swallowRelease.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("touchstart", tapStop);
    window.addEventListener("touchend", tapRelease);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("touchstart", tapStop);
      window.removeEventListener("touchend", tapRelease);
    };
  }, [enabled]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      clearTimeout(holdTimer.current);
    },
    [],
  );

  /** Touch = space bar. TimeDisplay attaches these as non-passive native listeners. */
  const touch = {
    start: () => enabled && api.current.press(),
    end: () => enabled && api.current.release(),
  };

  return {
    phase,
    elapsed,
    inspectionLeft: Math.max(0, INSPECTION_MS - inspectionMs),
    inspectionMs,
    cancel: () => api.current.cancel(),
    touch,
  };
}
