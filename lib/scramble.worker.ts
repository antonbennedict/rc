/**
 * Our own web worker that hosts cubing.js's search code.
 *
 * cubing.js normally spawns its search worker via `import.meta.resolve`, which webpack
 * (Next.js) rewrites to a file:// URL, so scrambles fail. Importing the worker entry
 * from a worker that webpack bundles itself avoids that: the entry exposes cubing's
 * search API over Comlink on this worker's `self`.
 */
// Internal cubing.js file; the path is stable across 0.6x releases.
import "../node_modules/cubing/dist/lib/cubing/chunks/search-worker-entry.js";
