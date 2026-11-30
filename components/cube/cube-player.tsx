"use client";

import dynamic from "next/dynamic";
import { CubeLoader } from "@/components/cube-loader";

export type { CubePlayerHandle, PlaybackState, PlayerMask } from "./twisty-player-impl";

/** <twisty-player> wrapper. cubing.js is only ever loaded in the browser. */
export const CubePlayer = dynamic(() => import("./twisty-player-impl"), {
  ssr: false,
  loading: () => <CubeLoader className="h-full min-h-24" label="Loading cube" />,
});
