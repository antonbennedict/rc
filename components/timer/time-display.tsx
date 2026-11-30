"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { formatTime } from "@/lib/stats";
import type { TimerPhase } from "@/lib/use-speed-timer";
import { cn } from "@/lib/utils";

const HINT: Record<TimerPhase, string> = {
  idle: "Hold space (or touch here) to start",
  inspecting: "Inspecting. Hold space when ready",
  holding: "Keep holding…",
  ready: "Release to start",
  running: "Any key or tap stops",
  stopped: "Hold space for the next solve",
};

export function TimeDisplay({
  phase,
  elapsed,
  inspectionLeft,
  inspectionMs,
  inspection,
  lastDisplay,
  touch,
  className,
  children,
}: {
  phase: TimerPhase;
  elapsed: number;
  inspectionLeft: number;
  inspectionMs: number;
  inspection: boolean;
  /** Formatted result shown after stopping (includes penalty). */
  lastDisplay?: string;
  touch: { start: () => void; end: () => void };
  className?: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const touchRef = useRef(touch);
  touchRef.current = touch;
  // Native, non-passive listeners so preventDefault() stops scrolling, callouts and emulated mouse events.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      touchRef.current.start();
    };
    const end = (e: TouchEvent) => {
      e.preventDefault();
      e.stopPropagation();
      touchRef.current.end();
    };
    el.addEventListener("touchstart", start, { passive: false });
    el.addEventListener("touchend", end, { passive: false });
    el.addEventListener("touchcancel", end, { passive: false });
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchend", end);
      el.removeEventListener("touchcancel", end);
    };
  }, []);

  const inspectingView = phase === "inspecting" || ((phase === "holding" || phase === "ready") && inspectionMs > 0);
  let text: string;
  if (inspectingView) {
    text = inspectionLeft > 0 ? String(Math.ceil(inspectionLeft / 1000)) : inspectionMs > 17000 ? "DNF" : "+2";
  } else if (phase === "running") text = formatTime(elapsed, 2);
  else if (phase === "stopped" && lastDisplay) text = lastDisplay;
  else if (phase === "holding" || phase === "ready") text = formatTime(0);
  else text = lastDisplay ?? formatTime(0);

  // While solving (or inspecting), fly the digits to the middle of the screen; fly back when done.
  const centered = phase === "running" || inspectingView;
  const slotRef = useRef<HTMLDivElement>(null);
  const digitsRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const slot = slotRef.current;
    const digits = digitsRef.current;
    if (!slot || !digits) return;
    const place = () => {
      if (!centered) {
        digits.style.transform = "";
        return;
      }
      // The slot is never transformed, so its box is the digits' "home" position.
      const r = slot.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dx = vw / 2 - (r.left + r.width / 2);
      const dy = vh / 2 - (r.top + r.height / 2);
      // Grow, but leave room for longer times like "1:02.50" on narrow phones.
      const scale = Math.max(1, Math.min(1.5, (vw * 0.9) / (r.width * 1.6), (vh * 0.5) / r.height));
      digits.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    };
    place();
    if (!centered) return;
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [centered]);

  return (
    <div
      ref={ref}
      className={cn("relative flex touch-none flex-col items-center justify-center select-none", className)}
      style={{ WebkitTouchCallout: "none" }}
    >
      <div ref={slotRef} className="flex justify-center">
        <div
          ref={digitsRef}
          aria-hidden={phase === "running" || inspectingView}
          className={cn(
            "relative z-50 font-mono text-6xl font-bold whitespace-nowrap tabular-nums transition-[color,transform] duration-100 [transition-duration:100ms,450ms] [transition-timing-function:ease,cubic-bezier(0.22,1,0.36,1)] min-[380px]:text-7xl sm:text-8xl md:text-9xl",
            phase === "holding" && "text-destructive",
            phase === "ready" && "text-success",
            inspectingView && phase === "inspecting" && (inspectionLeft <= 3000 ? "text-destructive" : "text-warning"),
          )}
        >
          {text}
        </div>
      </div>
      <p data-focus-hide className="mt-3 text-sm text-muted-foreground">
        {phase === "idle" && inspection ? "Tap space (or touch here) to start inspection" : HINT[phase]}
      </p>
      {children}
    </div>
  );
}
