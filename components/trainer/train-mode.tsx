"use client";

import { Eye, HelpCircle, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlgText } from "@/components/algorithms/alg-text";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { CubeLoader } from "@/components/cube-loader";
import { TimeDisplay } from "@/components/timer/time-display";
import { Button } from "@/components/ui/button";
import { getCase, playableAlg } from "@/lib/cases";
import { formatTime } from "@/lib/stats";
import { buildTrainerScramble, caseWeights, pickWeighted } from "@/lib/trainer";
import { useSpeedTimer } from "@/lib/use-speed-timer";
import { useTimer } from "@/store/timer";
import { avgMs, useTrainer } from "@/store/trainer";
import { useAlgTools } from "./use-alg-tools";

interface Attempt {
  id: string;
  scramble: string;
}

export function TrainMode({ pool }: { pool: string[] }) {
  const tools = useAlgTools();
  const holdMs = useTimer((s) => s.settings.holdMs);
  const { stats, recordTime, markForgot } = useTrainer();
  const [current, setCurrent] = useState<Attempt | null>(null);
  const [previous, setPrevious] = useState<(Attempt & { time: number }) | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [sessionTimes, setSessionTimes] = useState<number[]>([]);
  const recent = useRef<string[]>([]);
  const [announce, setAnnounce] = useState("");

  const next = useCallback(() => {
    if (!tools || pool.length === 0) return;
    const s = useTrainer.getState().stats;
    const id = pickWeighted(caseWeights(pool.map((p) => ({ id: p, stats: s[p] })), recent.current));
    recent.current = [...recent.current, id].slice(-5);
    const c = getCase(id)!;
    const algs = c.algorithms.map((_, i) => playableAlg(c, i).alg);
    setCurrent({ id, scramble: buildTrainerScramble(algs, tools.invert, tools.simplify) });
  }, [tools, pool]);

  // New pool -> new case
  const poolKey = pool.join(",");
  useEffect(() => {
    recent.current = [];
    setPrevious(null);
    next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poolKey, tools]);

  const timer = useSpeedTimer({
    holdMs,
    inspection: false,
    enabled: !!current,
    onFinish: ({ time }) => {
      if (!current) return;
      recordTime(current.id, time);
      setPrevious({ ...current, time });
      setSessionTimes((t) => [...t, time]);
      setRevealed(false);
      setForgot(false);
      setAnnounce(`${formatTime(time)} seconds. Press R to reveal the case.`);
      next();
    },
  });

  // Focus mode while solving
  const focus = timer.phase === "running" || timer.phase === "ready" || timer.phase === "holding";
  useEffect(() => {
    const el = document.documentElement;
    if (focus) el.dataset.focus = "";
    else delete el.dataset.focus;
    return () => {
      delete el.dataset.focus;
    };
  }, [focus]);

  // R = reveal, F = forgot
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (timer.phase === "running" || e.altKey || e.ctrlKey || e.metaKey || !previous) return;
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.code === "KeyR") setRevealed(true);
      if (e.code === "KeyF" && !forgot) {
        markForgot(previous.id);
        setForgot(true);
        setRevealed(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [timer.phase, previous, forgot, markForgot]);

  if (!tools || !current) return <CubeLoader className="min-h-[40vh]" label="Preparing trainer" />;

  const prevCase = previous ? getCase(previous.id) : null;
  const sessionAvg = sessionTimes.length ? sessionTimes.reduce((a, b) => a + b, 0) / sessionTimes.length : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="flex flex-col gap-4">
        <section data-focus-hide aria-label="Trainer scramble" className="rounded-xl border bg-card p-4">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="mb-1 text-xs text-muted-foreground">Scramble a solved cube, yellow on top, green in front:</p>
              <p className="font-mono text-lg sm:text-xl">{current.scramble}</p>
            </div>
            <Button variant="ghost" size="icon-lg" className="size-11 shrink-0 cursor-pointer" onClick={next} aria-label="Skip to another case">
              <RefreshCw aria-hidden="true" />
            </Button>
          </div>
        </section>
        <div className="focus-plain rounded-2xl border bg-card">
          <TimeDisplay
            phase={timer.phase}
            elapsed={timer.elapsed}
            inspectionLeft={0}
            inspectionMs={0}
            inspection={false}
            lastDisplay={previous ? formatTime(previous.time) : undefined}
            touch={timer.touch}
            className="min-h-[34vh] px-4 py-8"
          />
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>
        <p data-focus-hide className="text-sm text-muted-foreground">
          This session: {sessionTimes.length} solve{sessionTimes.length === 1 ? "" : "s"}
          {sessionAvg !== null && <> · mean {formatTime(sessionAvg)}</>}
        </p>
      </div>

      <aside data-focus-hide className="flex flex-col gap-4">
        <section aria-labelledby="last-title" className="rounded-xl border bg-card p-4">
          <h2 id="last-title" className="mb-3 text-base font-semibold">
            Last case
          </h2>
          {!previous || !prevCase ? (
            <p className="text-sm text-muted-foreground">Solve the scramble and your case will show up here.</p>
          ) : revealed ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <CaseDiagram id={prevCase.id} label={`${prevCase.name} diagram`} className="w-24 shrink-0" />
                <div>
                  <p className="text-lg font-semibold">{prevCase.name}</p>
                  <p className="text-sm text-muted-foreground">{prevCase.group}</p>
                  <p className="mt-1 font-mono text-sm">{formatTime(previous.time)}</p>
                </div>
              </div>
              <AlgText alg={prevCase.algorithms[0]} className="rounded-md bg-muted p-2 text-sm" />
              <p className="text-xs text-muted-foreground">
                Your average on this case: {formatTime(avgMs(stats[prevCase.id]))} over {stats[prevCase.id]?.attempts ?? 0} attempts
              </p>
            </div>
          ) : (
            <Button variant="outline" size="lg" className="min-h-11 w-full cursor-pointer" onClick={() => setRevealed(true)}>
              <Eye aria-hidden="true" /> Reveal case <kbd className="ml-auto rounded border bg-muted px-1.5 font-mono text-xs">R</kbd>
            </Button>
          )}
          {previous && (
            <Button
              variant={forgot ? "secondary" : "ghost"}
              size="lg"
              className="mt-2 min-h-11 w-full cursor-pointer"
              disabled={forgot}
              onClick={() => {
                markForgot(previous.id);
                setForgot(true);
                setRevealed(true);
              }}
            >
              <HelpCircle aria-hidden="true" /> {forgot ? "Marked as forgotten" : "I forgot this"}
              {!forgot && <kbd className="ml-auto rounded border bg-muted px-1.5 font-mono text-xs">F</kbd>}
            </Button>
          )}
        </section>
        <p className="text-xs text-muted-foreground">
          Slow and forgotten cases come up more often. The scramble adds random U turns before and after so you can&apos;t
          memorize it.
        </p>
      </aside>
    </div>
  );
}
