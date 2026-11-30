"use client";

import { Keyboard, RefreshCw, Settings2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { CubePlayer } from "@/components/cube/cube-player";
import { CubeLoader } from "@/components/cube-loader";
import { PbBurst } from "@/components/timer/pb-burst";
import { ShortcutsDialog } from "@/components/timer/shortcuts-dialog";
import { PenaltyButtons, SolveList } from "@/components/timer/solve-list";
import { SessionBar } from "@/components/timer/session-bar";
import { StatsPanel } from "@/components/timer/stats-panel";
import { TimeDisplay } from "@/components/timer/time-display";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { inspectionAlert } from "@/lib/inspection-audio";
import { nextScramble } from "@/lib/scramble";
import { formatSolve, resultOf, spokenTime, summarize, type Penalty, type StatKind } from "@/lib/stats";
import { useSpeedTimer, type TimerResult } from "@/lib/use-speed-timer";
import { useHydrated } from "@/store/hydrate";
import { useActiveSession, useTimer } from "@/store/timer";

// Recharts is heavy; load the chart after the timer is interactive.
const TimesChart = dynamic(() => import("@/components/timer/times-chart").then((m) => m.TimesChart), {
  ssr: false,
  loading: () => <div className="h-80 rounded-xl border bg-card" />,
});

const PB_KINDS: StatKind[] = ["single", "ao5", "ao12", "ao50", "ao100"];

export function TimerApp() {
  const hydrated = useHydrated();
  const session = useActiveSession();
  const { settings, updateSettings, addSolve, setPenalty, deleteSolve } = useTimer();
  const [scramble, setScramble] = useState<string | null>(null);
  const [scrambleError, setScrambleError] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [pb, setPb] = useState<{ n: number; label: string | null }>({ n: 0, label: null });
  const pbTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const solves = session.solves;
  const results = useMemo(() => solves.map(resultOf), [solves]);
  const summary = useMemo(() => summarize(solves), [solves]);
  const last = solves[solves.length - 1];

  const loadScramble = useCallback(() => {
    setScramble(null);
    setScrambleError(false);
    nextScramble()
      .then(setScramble)
      .catch((err) => {
        console.error("Scramble generation failed", err);
        setScrambleError(true);
      });
  }, []);
  useEffect(loadScramble, [loadScramble]);

  const onFinish = useCallback(
    ({ time, penalty }: TimerResult) => {
      const before = summarize(useTimer.getState().sessions.find((s) => s.id === useTimer.getState().activeId)?.solves ?? []);
      const solve = addSolve({ time, penalty, scramble: scramble ?? "", date: Date.now() });
      const after = summarize([...(useTimer.getState().sessions.find((s) => s.id === useTimer.getState().activeId)?.solves ?? [])]);
      const newPb = PB_KINDS.find(
        (k) => before.stats[k].best !== null && after.stats[k].best !== null && after.stats[k].best! < before.stats[k].best!,
      );
      const n = after.count;
      setAnnounce(`Solve ${n}: ${spokenTime(solve)}.${newPb ? ` New personal best ${newPb}!` : ""}`);
      if (newPb) {
        clearTimeout(pbTimer.current);
        setPb((p) => ({ n: p.n + 1, label: `New PB ${newPb}!` }));
        pbTimer.current = setTimeout(() => setPb((p) => ({ ...p, label: null })), 2200);
      }
      loadScramble();
    },
    [addSolve, scramble, loadScramble],
  );

  const timer = useSpeedTimer({
    holdMs: settings.holdMs,
    inspection: settings.inspection,
    enabled: hydrated && !shortcutsOpen,
    onFinish,
    onInspectionAlert: (s) => inspectionAlert(s, settings.inspectionVoice),
  });

  // Focus mode: hide everything but the time while solving.
  const focus = timer.phase === "running" || timer.phase === "inspecting" || timer.phase === "ready" || timer.phase === "holding";
  useEffect(() => {
    const el = document.documentElement;
    if (focus) el.dataset.focus = "";
    else delete el.dataset.focus;
    return () => {
      delete el.dataset.focus;
    };
  }, [focus]);

  // Alt shortcuts + "?"
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || timer.phase === "running") return;
      if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }
      if (!e.altKey || document.querySelector('[role="dialog"]')) return;
      const lastSolve = useTimer.getState().sessions.find((s) => s.id === useTimer.getState().activeId)?.solves.at(-1);
      const pen: Record<string, Penalty> = { Digit1: "OK", Digit2: "+2", Digit3: "DNF" };
      if (e.code === "KeyZ" && lastSolve) {
        e.preventDefault();
        deleteSolve(lastSolve.id);
        toast(`Deleted ${formatSolve(lastSolve)}`);
      } else if (pen[e.code] && lastSolve) {
        e.preventDefault();
        setPenalty(lastSolve.id, pen[e.code]);
        setAnnounce(`Last solve set to ${pen[e.code]}`);
      } else if (e.code === "KeyN") {
        e.preventDefault();
        loadScramble();
      } else if (e.code === "KeyI") {
        e.preventDefault();
        updateSettings({ inspection: !useTimer.getState().settings.inspection });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [timer.phase, deleteSolve, setPenalty, loadScramble, updateSettings]);

  if (!hydrated) return <CubeLoader className="min-h-[60vh]" label="Loading timer" />;

  return (
    <div className="flex flex-col gap-6">
      <div data-focus-hide className="flex flex-col gap-4">
        <SessionBar />
        <section aria-label="Scramble" className="rounded-xl border bg-card p-4">
          <div className="flex items-start gap-3">
            <p className="flex-1 font-mono text-lg leading-relaxed sm:text-xl" aria-live="polite">
              {scramble ?? (scrambleError ? "Couldn't generate a scramble." : "Generating scramble…")}
            </p>
            <Button variant="ghost" size="icon-lg" className="size-11 shrink-0 cursor-pointer" onClick={loadScramble} aria-label="New scramble">
              <RefreshCw aria-hidden="true" />
            </Button>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <div className="focus-plain relative rounded-2xl border bg-card">
            <TimeDisplay
              phase={timer.phase}
              elapsed={timer.elapsed}
              inspectionLeft={timer.inspectionLeft}
              inspectionMs={timer.inspectionMs}
              inspection={settings.inspection}
              lastDisplay={last ? formatSolve(last) : undefined}
              touch={timer.touch}
              className="min-h-[42vh] px-4 py-10"
            >
              <PbBurst show={pb.n} label={pb.label} />
            </TimeDisplay>
            {timer.phase === "stopped" && last && (
              <div data-focus-hide className="absolute inset-x-0 bottom-4 flex justify-center">
                <PenaltyButtons solve={last} size="lg" />
              </div>
            )}
          </div>
          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {announce}
          </p>
          <div data-focus-hide>
            <TimesChart results={results} />
          </div>
        </div>

        <aside data-focus-hide className="flex flex-col gap-4">
          {settings.showScramblePreview && scramble && (
            <section aria-label="Scramble preview" className="rounded-xl border bg-card p-2">
              <CubePlayer alg={scramble} showEnd visualization="2D" className="aspect-[4/3] w-full" label="2D preview of the scrambled cube" />
            </section>
          )}
          <StatsPanel summary={summary} />
          <section aria-labelledby="settings-title" className="rounded-xl border bg-card p-4">
            <h2 id="settings-title" className="mb-3 flex items-center gap-2 text-base font-semibold">
              <Settings2 className="size-4" aria-hidden="true" /> Settings
            </h2>
            <div className="flex flex-col gap-3 text-sm">
              <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3">
                WCA inspection (15 s)
                <Switch checked={settings.inspection} onCheckedChange={(v) => updateSettings({ inspection: v })} />
              </label>
              <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3">
                Voice alerts at 8 s / 12 s
                <Switch checked={settings.inspectionVoice} onCheckedChange={(v) => updateSettings({ inspectionVoice: v })} disabled={!settings.inspection} />
              </label>
              <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3">
                Scramble preview
                <Switch checked={settings.showScramblePreview} onCheckedChange={(v) => updateSettings({ showScramblePreview: v })} />
              </label>
              <label className="flex min-h-10 items-center justify-between gap-3">
                Hold time
                <select
                  value={settings.holdMs}
                  onChange={(e) => updateSettings({ holdMs: Number(e.target.value) })}
                  className="h-10 cursor-pointer rounded-md border bg-background px-2"
                >
                  {[0, 300, 550, 1000].map((ms) => (
                    <option key={ms} value={ms}>
                      {ms === 0 ? "Instant" : `${ms / 1000} s`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Button variant="ghost" className="mt-2 min-h-10 w-full cursor-pointer justify-start" onClick={() => setShortcutsOpen(true)}>
              <Keyboard aria-hidden="true" /> Keyboard shortcuts <kbd className="ml-auto rounded border bg-muted px-1.5 font-mono text-xs">?</kbd>
            </Button>
          </section>
        </aside>
      </div>

      <div data-focus-hide>
        <SolveList solves={solves} results={results} />
      </div>
      <ShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </div>
  );
}
