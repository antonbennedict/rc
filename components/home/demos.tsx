"use client";

import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { cn } from "@/lib/utils";

/** Fades/slides content in once when scrolled into view. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A pretend solve on loop: red hold, green ready, running, stop. */
export function TimerDemo() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const [phase, setPhase] = useState<"hold" | "ready" | "run" | "done">("done");
  const [t, setT] = useState(9.87);

  useEffect(() => {
    if (reduce || !inView) return;
    let cancelled = false;
    let frame = 0;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      while (!cancelled) {
        setPhase("hold");
        setT(0);
        await wait(700);
        if (cancelled) break;
        setPhase("ready");
        await wait(450);
        if (cancelled) break;
        setPhase("run");
        const target = 8 + Math.random() * 6;
        const start = performance.now();
        await new Promise<void>((resolve) => {
          const tick = (now: number) => {
            // 3x speed so the demo stays snappy
            const v = ((now - start) / 1000) * 3;
            if (cancelled || v >= target) {
              setT(target);
              return resolve();
            }
            setT(v);
            frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        });
        setPhase("done");
        await wait(2200);
      }
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [reduce, inView]);

  return (
    <div ref={ref} className="flex flex-col items-center gap-2 py-4" aria-hidden="true">
      <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <span
          className={cn(
            "size-2.5 rounded-full transition-colors",
            phase === "hold" ? "bg-destructive" : phase === "ready" ? "bg-success" : phase === "run" ? "bg-primary animate-pulse" : "bg-muted-foreground/40",
          )}
        />
        {phase === "hold" ? "holding" : phase === "ready" ? "ready" : phase === "run" ? "solving" : "done"}
      </div>
      <div
        className={cn(
          "font-mono text-6xl font-bold tabular-nums transition-colors sm:text-7xl",
          phase === "hold" && "text-destructive",
          phase === "ready" && "text-success",
        )}
      >
        {t.toFixed(2)}
      </div>
    </div>
  );
}

/** Highlights each move of the "sexy move" in turn. */
export function NotationDemo() {
  const moves = ["R", "U", "R'", "U'"];
  return (
    <div className="flex justify-center gap-2 py-3" aria-hidden="true">
      {moves.map((m, i) => (
        <span
          key={m}
          className="notation-chip flex size-14 items-center justify-center rounded-xl border bg-background font-mono text-xl font-bold"
          style={{ animationDelay: `${i * 0.6}s` }}
        >
          {m}
        </span>
      ))}
    </div>
  );
}

/** Example weak-case bars (illustrative, not user data). */
export function TrainerDemo() {
  const bars = [
    { name: "Gb", w: 92 },
    { name: "Na", w: 78 },
    { name: "E", w: 66 },
    { name: "V", w: 55 },
    { name: "Ra", w: 41 },
  ];
  return (
    <div className="flex flex-col gap-2 py-2" aria-hidden="true">
      {bars.map((b, i) => (
        <div key={b.name} className="flex items-center gap-3">
          <span className="w-7 font-mono text-xs font-semibold">{b.name}</span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full bg-primary"
              style={{ opacity: 1 - i * 0.13 }}
              initial={{ width: 0 }}
              whileInView={{ width: `${b.w}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.1 * i, ease: "easeOut" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Grid of PLL diagrams; one at a time gets the spotlight. */
export function CaseGridDemo({ ids }: { ids: string[] }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setActive((a) => (a + 1) % ids.length), 1400);
    return () => clearInterval(t);
  }, [reduce, ids.length]);
  return (
    <div className="grid grid-cols-3 gap-2" aria-hidden="true">
      {ids.map((id, i) => (
        <div
          key={id}
          className={cn(
            "rounded-xl border bg-background p-1.5 transition-all duration-500",
            i === active ? "scale-105 border-primary shadow-lg shadow-primary/20" : "opacity-60",
          )}
        >
          <CaseDiagram id={id} label="" />
        </div>
      ))}
    </div>
  );
}

/** Number that counts up when it scrolls into view. */
export function CountUp({ to, className }: { to: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.2, ease: "easeOut", onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, reduce, to]);
  return (
    <span ref={ref} className={className}>
      {reduce ? to : v}
    </span>
  );
}
