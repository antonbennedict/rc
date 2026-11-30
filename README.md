<div align="center">

# Twiston

**A speedcubing toolkit that lives in your browser.**
Timer, every CFOP algorithm checked on a virtual cube, and a trainer that drills the cases you're slowest at.

![Next.js](https://img.shields.io/badge/Next.js-15-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)
![cubing.js](https://img.shields.io/badge/cubing.js-0.66-ec4899)
![Algorithms verified](https://img.shields.io/badge/algorithms-153_verified-22c55e)

![Twiston landing page](docs/screenshots/landing.png)

</div>

## Features

### ⏱ Timer

- **Stackmat-style controls:** hold <kbd>Space</kbd> until it turns green, release to start, press any key to stop. On a phone, hold the screen and tap anywhere to stop.
- **Focus mode:** while you solve, everything hides and the time flies to the middle of the screen. It comes back when you stop.
- **WCA inspection** (optional): a 15 s countdown with a beep and voice at 8 s and 12 s. Starting late gives an automatic +2 (15-17 s) or DNF (over 17 s).
- **Random-state WCA scrambles** from cubing.js, with a 2D preview of the scrambled cube.
- **WCA-accurate stats:** single, mo3, ao5, ao12, ao50 and ao100 (current and best), plus mean, standard deviation and solve count.
- **Solves and sessions:** mark solves OK, +2 or DNF, add comments, and delete. Keep multiple sessions, and export or import them as JSON or CSV.
- **Progress chart** with ao5 and ao12 lines, and a small celebration on new PBs.
- **Keyboard shortcuts:** <kbd>Alt</kbd>+<kbd>Z</kbd> deletes the last solve, <kbd>Alt</kbd>+<kbd>1</kbd>/<kbd>2</kbd>/<kbd>3</kbd> set OK/+2/DNF, and <kbd>?</kbd> lists them all.

![Timer](docs/screenshots/timer.png)

### 📚 Algorithm library

- All **119 CFOP cases**: F2L (41), OLL (57) and PLL (21), with 153 algorithms in total including alternatives.
- **Diagrams:** OLL and PLL top-view diagrams, with arrows for the PLL swaps. F2L uses a 3D slot view with the last layer grayed out.
- **3D walkthrough** for each case, with previous move, next move, play, and speed controls.
- **Search and filters** by name, group, or learning status.
- **Learning status** for each case (Not learned, Learning, Learned) and a progress bar for each set.

| Library | Case detail |
| --- | --- |
| ![Algorithm library](docs/screenshots/algorithms.png) | ![Case detail with 3D player](docs/screenshots/case-detail.png) |

### 🧠 Smart trainer

- Drill **OLL, PLL, or your own selection** of cases.
- **Scrambles you can't memorize:** each one is a random U turn, plus the inverse of one of the case's algorithms, plus another random U turn.
- **Spaced repetition:** slow cases, and cases you marked *"I forgot this"*, come up more often.
- **Weak cases dashboard:** your 5 slowest cases, with a **Drill these** button.
- **Recognition mode:** see a case for 2 seconds, then pick its name from 4 choices.

![Trainer](docs/screenshots/trainer.png)

### And more

- **Notation guide:** every move (R, L, U, D, F, B, primes, doubles, wide moves, M, E, S, x, y, z) loops on its own 3D cube, plus a "Try it" player for any sequence and tips on finger tricks.
- **Landing page:** a live 3D cube that performs famous patterns (checkerboard, superflip, and more). Visitors can scramble and solve it.
- **About page:** the history of the cube, how CFOP works, a typical learning path, and an FAQ.
- **Design:** dark and light mode, a responsive layout from 320 px phones to wide desktops, accessible controls, and support for reduced motion.
- **Private:** no account and no backend. Everything is saved in your browser's localStorage.

<p align="center"><img src="docs/screenshots/mobile.png" alt="Twiston on a phone" width="300"></p>

## Algorithms are verified, not trusted

Every algorithm is checked by `scripts/verify-algs.ts` using [cubing.js](https://js.cubing.net/cubing/):

1. Every algorithm parses.
2. The inverse of the main algorithm, applied to a solved cube, gives a valid case of the right kind:
   - **F2L:** only the front-right pair is out of place.
   - **OLL:** F2L is intact, and the last-layer edge shape matches the case's group.
   - **PLL:** the last layer is oriented, and the corner/edge cycle type matches the name. For example, a T-perm must be an adjacent corner swap plus an opposite edge swap.
3. The case's `setup` reproduces that state.
4. Every algorithm, including alternatives, solves the case, allowing a U turn before and after.
5. Every case in a set is distinct. 41, 57 and 21 distinct cases means each set is complete.
6. Every trainer scramble variant sets up the right case (2,448 scrambles).

```text
✓ F2L  41 cases, 48 algorithms, 41 distinct cases
✓ OLL  57 cases, 77 algorithms, 57 distinct cases
✓ PLL  21 cases, 28 algorithms, 21 distinct cases
✓ F2L  768 trainer scrambles set up the right case
✓ OLL  1232 trainer scrambles set up the right case
✓ PLL  448 trainer scrambles set up the right case
```

## Getting started

You need Node.js 20 or newer.

```bash
git clone https://github.com/antonbennedict/rc.git twiston
cd twiston
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Make a production build / serve it |
| `npm test` | Run the Vitest unit tests (WCA averages, trainer weighting) |
| `npm run verify:algs` | Check every algorithm on a virtual cube; exits non-zero on any error |
| `npm run fill:setups` | Regenerate each case's `setup` from its main algorithm |
| `npm run gen:diagrams` | Regenerate the static case diagrams |
| `npm run lint` | Run ESLint |

> **Tip:** to make a production build while `npm run dev` is running, use a separate output folder:
> `NEXT_DIST_DIR=.next-build npm run build`

Twiston is a static Next.js app with no server-side code, so it deploys as-is to Vercel, Netlify, or any static host.

## Tech stack

| | |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org) (App Router) + TypeScript |
| Styling | Tailwind CSS v4, [shadcn/ui](https://ui.shadcn.com) (Base UI) |
| Cube | [cubing.js](https://js.cubing.net/cubing/): 3D/2D players, scrambles, and the virtual cube used for verification |
| State | [Zustand](https://zustand.docs.pmnd.rs) persisted to localStorage |
| Charts | [Recharts](https://recharts.org) |
| Animation | [Framer Motion](https://motion.dev) |
| Tests | [Vitest](https://vitest.dev) |

## Project structure

```text
app/            Routes: /, /notation, /algorithms/[set], /timer, /trainer, /about
components/     UI: algorithms/, cube/ (3D player wrapper, SVG diagrams), timer/, trainer/, home/, notation/, ui/
data/           f2l.ts, oll.ts, pll.ts, notation.ts, diagrams.generated.ts
lib/            stats.ts (WCA averages + tests), trainer.ts (weighting + tests), scramble worker, cube/ (state analysis)
store/          Zustand stores: learning status, timer sessions, trainer stats
scripts/        verify-algs.ts, fill-setups.ts, generate-diagrams.ts
```

Notes on cubing.js:

- **Client only:** cubing.js loads only in the browser (`next/dynamic`, `ssr: false`). The algorithm grid uses precomputed SVGs, so a 3D player loads only when you open a case.
- **Scrambles:** these run in Twiston's own web worker (`lib/scramble.worker.ts`). cubing.js's built-in worker loading resolves to a `file://` URL under webpack, so this works around it.
- **Yellow on top:** cases are shown with yellow on top and green in front. The 3D player adds `z2` to the setup and uses custom gray-out masks, and the SVG diagrams recolor the stickers the same way.

## Adding or changing an algorithm

1. Edit the case in `data/oll.ts`, `data/pll.ts` or `data/f2l.ts`. Put the main algorithm first and alternatives after it:

   ```ts
   {
     id: "oll-45",                 // unique; also used as the localStorage key
     name: "OLL 45",
     group: "T-Shape",
     algorithms: ["F R U R' U' F'", "your alternative here"],
     setup: "",                    // filled in by the next step
     notes: "Optional recognition tip.",
   },
   ```

   F2L algorithms must solve the **front-right** slot. If an alternative needs a different U turn before it (or, for PLL, after it), that is detected automatically and shown as `(U)` in the UI.

2. Regenerate the derived data and verify:

   ```bash
   npm run fill:setups     # setup = inverse of the main algorithm
   npm run gen:diagrams    # static diagrams + per-algorithm U turns
   npm run verify:algs     # must print "all algorithms verified"
   ```

To add a new group, also add it to the expectation tables at the top of `scripts/verify-algs.ts`.

## Statistics rules

`lib/stats.ts` follows WCA regulations:

- **Rounding:** times are truncated to 0.01 s, and averages are rounded to 0.01 s.
- **Penalties:** +2 adds 2.00 s, and a DNF counts as the worst result.
- **Averages (aoN):** drop `ceil(5% of N)` results from each end (1 for ao5/ao12, 3 for ao50, 5 for ao100). If more results are DNF than are dropped, the average is DNF.
- **mo3:** nothing is dropped, and any DNF makes it a DNF.
- **Mean and standard deviation:** DNFs are excluded. The standard deviation is the sample standard deviation.

---

<p align="center">Made with ♥ by <b>Ton</b></p>
