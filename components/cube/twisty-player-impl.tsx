"use client";

import type { TwistyPlayer } from "cubing/twisty";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { CubeLoader } from "@/components/cube-loader";
import { cn } from "@/lib/utils";

export type PlayerMask = "f2l" | "oll" | "pll" | null;

export interface CubePlayerHandle {
  play(): void;
  pause(): void;
  togglePlay(): void;
  next(): void;
  prev(): void;
  reset(): void;
  end(): void;
}

export interface PlaybackState {
  playing: boolean;
  atStart: boolean;
  atEnd: boolean;
}

export interface TwistyPlayerProps {
  alg: string;
  setup?: string;
  /** Rotate the view so yellow is on top and green in front (CFOP convention). */
  yellowTop?: boolean;
  visualization?: "3D" | "2D" | "experimental-2D-LL";
  mask?: PlayerMask;
  tempo?: number;
  /** Replay from the start whenever playback reaches the end. */
  loop?: boolean;
  autoplay?: boolean;
  /** Show the state after the alg instead of before it (e.g. a scramble preview). */
  showEnd?: boolean;
  showControls?: boolean;
  /** Show the hint stickers on hidden faces. */
  hints?: boolean;
  cameraLatitude?: number;
  cameraLongitude?: number;
  /** Slowly orbit the camera (degrees per second). Paused off-screen and under reduced motion. */
  autoOrbit?: number;
  /** Disable dragging to rotate the camera. */
  noDrag?: boolean;
  className?: string;
  label: string;
  handleRef?: React.Ref<CubePlayerHandle>;
  onPlaybackChange?: (s: PlaybackState) => void;
}

type MaskValue = "regular" | "dim" | "ignored";
type PieceMask = { facelets: MaskValue[] } | null;

/**
 * Stickering masks are indexed by piece *identity* in cubing.js's white-top frame.
 * With a z2 view rotation, the last layer (yellow, on top) consists of the
 * pieces whose home is D: edges 4-7, corners 4-7, center 5.
 */
function buildMask(mask: Exclude<PlayerMask, null>, yellowTop: boolean) {
  const llEdge = (i: number) => (yellowTop ? i >= 4 && i <= 7 : i <= 3);
  const llCorner = (i: number) => (yellowTop ? i >= 4 : i <= 3);
  const llCenter = yellowTop ? 5 : 0;
  const piece = (n: number, v: MaskValue | MaskValue[]): PieceMask => ({
    facelets: Array.isArray(v) ? v : Array<MaskValue>(n).fill(v),
  });
  const edge = (i: number): PieceMask => {
    const ll = llEdge(i);
    if (mask === "f2l") return ll ? piece(2, "ignored") : null;
    if (mask === "oll") return ll ? piece(2, ["regular", "ignored"]) : piece(2, "dim");
    return ll ? null : piece(2, "dim");
  };
  const corner = (i: number): PieceMask => {
    const ll = llCorner(i);
    if (mask === "f2l") return ll ? piece(3, "ignored") : null;
    if (mask === "oll") return ll ? piece(3, ["regular", "ignored", "ignored"]) : piece(3, "dim");
    return ll ? null : piece(3, "dim");
  };
  const center = (i: number): PieceMask => (mask === "f2l" || i === llCenter ? null : piece(4, "dim"));
  return {
    orbits: {
      EDGES: { pieces: Array.from({ length: 12 }, (_, i) => edge(i)) },
      CORNERS: { pieces: Array.from({ length: 8 }, (_, i) => corner(i)) },
      CENTERS: { pieces: Array.from({ length: 6 }, (_, i) => center(i)) },
    },
  };
}

export default function TwistyPlayerImpl({
  alg,
  setup = "",
  yellowTop = false,
  visualization = "3D",
  mask = null,
  tempo = 1,
  loop = false,
  autoplay = false,
  showEnd = false,
  showControls = false,
  hints = false,
  cameraLatitude,
  cameraLongitude,
  autoOrbit,
  noDrag = false,
  className,
  label,
  handleRef,
  onPlaybackChange,
}: TwistyPlayerProps) {
  const host = useRef<HTMLDivElement>(null);
  const playerRef = useRef<TwistyPlayer | null>(null);
  const [ready, setReady] = useState(false);
  const loopRef = useRef(loop);
  loopRef.current = loop;
  const onChangeRef = useRef(onPlaybackChange);
  onChangeRef.current = onPlaybackChange;

  // Create the element once, client-side only.
  useEffect(() => {
    let disposed = false;
    let loopTimer: ReturnType<typeof setTimeout> | undefined;
    import("cubing/twisty").then(({ TwistyPlayer }) => {
      if (disposed || !host.current) return;
      const p = new TwistyPlayer({ puzzle: "3x3x3", background: "none", viewerLink: "none" });
      p.style.width = "100%";
      p.style.height = "100%";
      host.current.appendChild(p);
      playerRef.current = p;
      p.experimentalModel.coarseTimelineInfo.addFreshListener((info) => {
        onChangeRef.current?.(info);
        if (loopRef.current && info.atEnd && !info.playing) {
          clearTimeout(loopTimer);
          loopTimer = setTimeout(() => {
            if (!loopRef.current || disposed) return;
            p.jumpToStart();
            p.play();
          }, 700);
        }
      });
      setReady(true);
    });
    return () => {
      disposed = true;
      clearTimeout(loopTimer);
      playerRef.current?.remove();
      playerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    p.experimentalSetupAlg = `${yellowTop ? "z2 " : ""}${setup}`.trim();
    p.alg = alg;
    if (showEnd) p.jumpToEnd();
    else p.jumpToStart();
    if (autoplay || loopRef.current) p.play();
  }, [ready, alg, setup, yellowTop, autoplay, showEnd]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    p.visualization = visualization;
    p.controlPanel = showControls ? "bottom-row" : "none";
    p.hintFacelets = hints ? "floating" : "none";
    p.tempoScale = tempo;
    if (cameraLatitude !== undefined) p.cameraLatitude = cameraLatitude;
    if (cameraLongitude !== undefined) p.cameraLongitude = cameraLongitude;
    // cubing.js's "dark" scheme paints an opaque panel; keep "light" + transparent background in both themes.
    p.colorScheme = "light";
    p.background = "none";
  }, [ready, visualization, showControls, hints, tempo, cameraLatitude, cameraLongitude]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    p.experimentalStickeringMaskOrbits = mask
      ? buildMask(mask, yellowTop)
      : { orbits: { EDGES: { pieces: [] }, CORNERS: { pieces: [] }, CENTERS: { pieces: [] } } };
  }, [ready, mask, yellowTop]);

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    if (loop) {
      p.jumpToStart();
      p.play();
    } else p.pause();
  }, [ready, loop]);

  // cubing.js Direction: Forwards = 1, Backwards = -1; BoundaryType.Move = "move".
  const step = (direction: 1 | -1) =>
    playerRef.current?.controller.animationController.play({
      direction: direction as never,
      untilBoundary: "move" as never,
    });

  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    p.experimentalDragInput = noDrag ? "none" : "auto";
  }, [ready, noDrag]);

  // Camera orbit, only while visible and when motion is allowed.
  useEffect(() => {
    const p = playerRef.current;
    const el = host.current;
    if (!p || !el || !autoOrbit || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lon = cameraLongitude ?? 30;
    let last = performance.now();
    let frame = 0;
    let visible = true;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      if (visible && !document.hidden) {
        lon = (lon + autoOrbit * dt) % 360;
        p.cameraLongitude = lon;
      }
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(el);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [ready, autoOrbit, cameraLongitude]);

  useImperativeHandle(
    handleRef,
    () => ({
      play: () => {
        const p = playerRef.current;
        if (!p) return;
        p.controller.animationController.play({ autoSkipToOtherEndIfStartingAtBoundary: true });
      },
      pause: () => playerRef.current?.pause(),
      togglePlay: () => playerRef.current?.togglePlay(),
      next: () => step(1),
      prev: () => step(-1),
      reset: () => playerRef.current?.jumpToStart(),
      end: () => playerRef.current?.jumpToEnd(),
    }),
    [],
  );

  return (
    <div role="img" aria-label={label} className={cn("relative", className)}>
      <div ref={host} className="absolute inset-0" />
      {!ready && <CubeLoader className="absolute inset-0" label="Loading 3D cube" />}
    </div>
  );
}
