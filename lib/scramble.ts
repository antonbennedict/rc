/**
 * Random-state WCA 3x3 scrambles from cubing.js, generated in a web worker.
 * One scramble is always prefetched so the next solve starts instantly.
 */
import type { Remote } from "comlink";

interface SearchAPI {
  randomScrambleStringForEvent(eventID: string): Promise<string>;
  setDebugMeasurePerf(measure: boolean): Promise<void>;
}

let api: Promise<Remote<SearchAPI>> | null = null;

function getAPI(): Promise<Remote<SearchAPI>> {
  api ??= (async () => {
    const { wrap } = await import("comlink");
    const worker = new Worker(new URL("./scramble.worker.ts", import.meta.url), { type: "module" });
    // cubing posts "comlink-exposed" once its API is ready
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Scramble worker did not start")), 20000);
      worker.addEventListener("message", function ready(e) {
        if (e.data === "comlink-exposed") {
          clearTimeout(timeout);
          worker.removeEventListener("message", ready);
          resolve();
        }
      });
      worker.addEventListener("error", (e) => reject(e.error ?? new Error(e.message)));
    });
    const remote = wrap<SearchAPI>(worker);
    await remote.setDebugMeasurePerf(false); // cubing logs timings to the console by default
    return remote;
  })();
  api.catch(() => {
    api = null;
  });
  return api;
}

async function generate(): Promise<string> {
  return (await getAPI()).randomScrambleStringForEvent("333");
}

let prefetched: Promise<string> | null = null;

export function nextScramble(): Promise<string> {
  const current = prefetched ?? generate();
  prefetched = generate();
  prefetched.catch(() => {
    prefetched = null;
  });
  return current;
}
