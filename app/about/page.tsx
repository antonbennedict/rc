import { ArrowRight, BadgeCheck, BookOpen, Brain, ChevronDown, Grid3x3, Lock, Timer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CaseDiagram } from "@/components/cube/case-diagram";
import { Reveal } from "@/components/home/demos";
import { CASES, SETS } from "@/lib/cases";

export const metadata: Metadata = {
  title: "About",
  description: "About Twiston, the Rubik's Cube, speedcubing and the CFOP method.",
};

const totalAlgs = SETS.reduce((n, s) => n + CASES[s].reduce((m, c) => m + c.algorithms.length, 0), 0);

const FACTS = [
  { value: "1974", label: "Invented", text: "by Ernő Rubik, a Hungarian architecture professor, as a teaching model." },
  { value: "43 quintillion", label: "Possible states", text: "43,252,003,274,489,856,000 ways to scramble a 3x3." },
  { value: "20", label: "God's number", text: "Every position can be solved in 20 moves or fewer (proven in 2010)." },
  { value: "26", label: "Visible pieces", text: "8 corners, 12 edges and 6 centers that never move relative to each other." },
];

const TIMELINE = [
  { year: "1974", text: "Ernő Rubik builds the first prototype in Budapest." },
  { year: "1980", text: "Released worldwide as the Rubik's Cube; it becomes a global craze." },
  { year: "1982", text: "First world championship in Budapest, won with a 22.95 second solve." },
  { year: "1997", text: "Jessica Fridrich publishes her method online; it becomes known as CFOP." },
  { year: "2004", text: "The World Cube Association (WCA) is founded to run official competitions." },
  { year: "2010", text: "A computer search proves God's number is 20." },
];

const STEPS = [
  {
    n: "1",
    name: "Cross",
    color: "var(--cube-d)",
    text: "Solve four edges around the white center so they form a cross that matches the side centers. Planned during inspection, done intuitively in about 8 moves.",
    cases: null,
    diagram: null,
  },
  {
    n: "2",
    name: "F2L",
    color: "var(--cube-f)",
    text: "First Two Layers: pair a corner with its edge and insert them into a slot, four times. Most people learn it intuitively, then pick up algorithms for the awkward cases.",
    cases: CASES.f2l.length,
    diagram: "f2l-4",
    href: "/algorithms/f2l",
  },
  {
    n: "3",
    name: "OLL",
    color: "var(--cube-u)",
    text: "Orientation of the Last Layer: one algorithm turns the whole top face yellow. Pieces can still be in the wrong spots.",
    cases: CASES.oll.length,
    diagram: "oll-27",
    href: "/algorithms/oll",
  },
  {
    n: "4",
    name: "PLL",
    color: "var(--primary)",
    text: "Permutation of the Last Layer: one algorithm moves the top pieces to their places. The cube is solved, sometimes after a final U turn (AUF).",
    cases: CASES.pll.length,
    diagram: "pll-t",
    href: "/algorithms/pll",
  },
];

const PATH = [
  { stage: "Beginner", text: "Layer by layer with a handful of short algorithms. Usually around 1-2 minutes." },
  { stage: "4-look last layer", text: "2-look OLL (about 10 algs) and 2-look PLL (about 6 algs). Sub-40 is very doable." },
  { stage: "Full PLL", text: "All 21 PLLs: the biggest single upgrade for most solvers." },
  { stage: "Full OLL + advanced F2L", text: "All 57 OLLs, efficient F2L, look-ahead. This is where sub-15 lives." },
];

const FEATURES = [
  { icon: Timer, title: "Timer", text: "Random-state WCA scrambles, optional 15 s inspection, +2/DNF, and WCA-accurate ao5 to ao100.", href: "/timer" },
  { icon: Grid3x3, title: "Algorithm library", text: `All ${SETS.reduce((n, s) => n + CASES[s].length, 0)} CFOP cases with 3D playback and learning progress.`, href: "/algorithms" },
  { icon: Brain, title: "Smart trainer", text: "Shows your slow and forgotten cases more often, plus a recognition quiz.", href: "/trainer" },
  { icon: BookOpen, title: "Notation guide", text: "Every move animated on its own cube, with finger tricks.", href: "/notation" },
];

const FAQ = [
  {
    q: "What is an algorithm?",
    a: "A fixed sequence of moves that does one specific job, like swapping two corners without touching anything else. Speedcubers memorize algorithms so they can solve common situations (cases) instantly instead of figuring them out each time.",
  },
  {
    q: "How do I read moves like R U R' U'?",
    a: "Each letter turns one face clockwise as you look at it: R right, U up, F front, and so on. A ' (prime) means counter-clockwise and a 2 means a half turn. The notation page animates every move.",
  },
  {
    q: "Are the algorithms correct?",
    a: `Yes. All ${totalAlgs} algorithms are standard ones, and a script runs every one on a virtual cube to check it solves the case it is listed under. It also checks every trainer scramble.`,
  },
  {
    q: "Where are my times saved? Do I need an account?",
    a: "No account. Your solves, sessions, learning progress and trainer stats are saved in your own browser (localStorage). Nothing is sent to a server, so use Export on the timer page if you want a backup or to move to another device.",
  },
  {
    q: "Why do the cubes have yellow on top?",
    a: "CFOP solvers usually solve the white cross on the bottom, so the last layer is yellow on top. Every diagram and 3D view on Twiston follows that, with green in front.",
  },
  {
    q: "Does the timer follow competition rules?",
    a: "Averages follow WCA rules: the best and worst results are dropped (5% each side for ao50/ao100), a DNF counts as the worst time, and inspection gives +2 after 15 s and DNF after 17 s.",
  },
];

function SectionHeading({ eyebrow, title, id, children }: { eyebrow: string; title: string; id: string; children?: React.ReactNode }) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-1 text-3xl font-bold sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-3 text-muted-foreground">{children}</p>}
    </div>
  );
}

export default function AboutPage() {
  return (
    <div className="flex flex-col gap-20">
      {/* Intro */}
      <header className="hero-stage relative -mt-4 overflow-hidden rounded-[2rem] px-6 py-12 text-white sm:px-10 sm:py-16">
        <div aria-hidden="true" className="hero-grid absolute inset-0" />
        <div className="relative max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-[#f9a8d4] uppercase">About</p>
          <h1 className="mt-2 text-4xl leading-tight font-bold sm:text-5xl">
            Everything about <span className="gradient-text">Twiston</span>, the cube, and the algorithms.
          </h1>
          <p className="mt-4 text-lg text-white/70">
            New to speedcubing or chasing a PB, here is what the cube is, how fast solvers think about it, and what this site
            does to help.
          </p>
          <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-2 text-sm">
            {[
              ["#twiston", "The website"],
              ["#cube", "The cube"],
              ["#cfop", "CFOP & algorithms"],
              ["#faq", "FAQ"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="inline-flex min-h-10 items-center rounded-full border border-white/20 bg-white/5 px-4 hover:border-white/50">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* The website */}
      <section id="twiston" aria-labelledby="twiston-title" className="flex scroll-mt-20 flex-col gap-8">
        <Reveal>
          <SectionHeading eyebrow="The website" title="What is Twiston?" id="twiston-title">
            Twiston is a free speedcubing toolkit made by Ton for friends and anyone who cubes. It runs entirely in your
            browser: no sign-up, no ads, and your data stays on your device.
          </SectionHeading>
        </Reveal>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <li key={f.title}>
              <Reveal delay={i * 0.06} className="h-full">
                <Link
                  href={f.href}
                  className="group flex h-full flex-col gap-3 rounded-2xl border bg-card p-5 transition-[border-color,box-shadow] hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <f.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-lg font-semibold">{f.title}</span>
                  <span className="text-sm text-muted-foreground">{f.text}</span>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary">
                    Open <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        <Reveal>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex gap-4 rounded-2xl border bg-card p-5">
              <BadgeCheck className="size-6 shrink-0 text-success" aria-hidden="true" />
              <div>
                <h3 className="font-semibold">Verified algorithms</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  All {totalAlgs} algorithms are run on a virtual cube by a script before the site is published. If any
                  algorithm is wrong or listed under the wrong case, the check fails.
                </p>
              </div>
            </div>
            <div className="flex gap-4 rounded-2xl border bg-card p-5">
              <Lock className="size-6 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h3 className="font-semibold">Private by default</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Times and progress live in your browser&apos;s storage. Export them as JSON or CSV from the timer anytime.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* The cube */}
      <section id="cube" aria-labelledby="cube-title" className="flex scroll-mt-20 flex-col gap-8">
        <Reveal>
          <SectionHeading eyebrow="The cube" title="A 50-year-old puzzle that never gets old" id="cube-title">
            The Rubik&apos;s Cube is the best-selling puzzle ever made. Speedcubing turned it into a sport, with official
            competitions around the world run by the World Cube Association.
          </SectionHeading>
        </Reveal>
        <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.label} className="flex flex-col gap-1 bg-card p-6">
              <dt className="order-2 font-semibold">{f.label}</dt>
              <dd className="order-1 font-mono text-3xl font-bold text-primary sm:text-4xl">{f.value}</dd>
              <dd className="order-3 text-sm text-muted-foreground">{f.text}</dd>
            </div>
          ))}
        </dl>
        <Reveal>
          <ol className="relative grid gap-6 border-l-2 border-border pl-6 lg:grid-cols-6 lg:gap-4 lg:border-t-2 lg:border-l-0 lg:pt-6 lg:pl-0">
            {TIMELINE.map((t, i) => (
              <li key={t.year} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute top-1 -left-[33px] size-4 rounded-[4px] ring-4 ring-background lg:-top-[33px] lg:left-0"
                  style={{ background: ["var(--cube-u)", "var(--cube-f)", "var(--cube-r)", "var(--cube-b)", "var(--cube-l)", "var(--primary)"][i] }}
                />
                <p className="font-mono text-sm font-semibold text-primary">{t.year}</p>
                <p className="mt-1 text-sm">{t.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* CFOP */}
      <section id="cfop" aria-labelledby="cfop-title" className="flex scroll-mt-20 flex-col gap-8">
        <Reveal>
          <SectionHeading eyebrow="Method & algorithms" title="How speedcubers solve: CFOP" id="cfop-title">
            CFOP (also called the Fridrich method) is the most popular speedsolving method. It splits the solve into four
            steps. Other methods like Roux and ZZ exist, but most of the fastest solvers in the world use CFOP.
          </SectionHeading>
        </Reveal>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.name}>
              <Reveal delay={i * 0.06} className="h-full">
                <div className="flex h-full flex-col gap-3 rounded-2xl border bg-card p-5">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-10 items-center justify-center rounded-lg font-mono font-bold text-[#18181b] shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)]"
                      style={{ background: s.color }}
                      aria-hidden="true"
                    >
                      {s.n}
                    </span>
                    <h3 className="text-xl font-semibold">
                      <span className="sr-only">Step {s.n}: </span>
                      {s.name}
                    </h3>
                    {s.cases && <span className="ml-auto rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs">{s.cases} cases</span>}
                  </div>
                  {s.diagram ? (
                    <CaseDiagram id={s.diagram} label={`Example ${s.name} case`} className="mx-auto w-28" />
                  ) : (
                    <div aria-hidden="true" className="mx-auto grid w-28 grid-cols-3 gap-1 p-2">
                      {[0, 1, 0, 1, 1, 1, 0, 1, 0].map((on, k) => (
                        <span key={k} className="aspect-square rounded-[4px] border border-[var(--sticker-edge)]" style={{ background: on ? "var(--cube-d)" : "var(--sticker-gray)" }} />
                      ))}
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">{s.text}</p>
                  {s.href && (
                    <Link href={s.href} className="mt-auto inline-flex min-h-10 items-center gap-1 text-sm font-medium text-primary hover:underline">
                      Browse {s.name} <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal>
          <div className="rounded-3xl border bg-card p-6">
            <h3 className="text-xl font-semibold">A typical learning path</h3>
            <ol className="mt-5 grid gap-4 md:grid-cols-4">
              {PATH.map((p, i) => (
                <li key={p.stage} className="flex gap-3 md:flex-col">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent font-mono text-sm font-bold text-accent-foreground">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{p.stage}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-sm text-muted-foreground">
              Tip: learn algorithms a few at a time. Mark them as <em>Learning</em> in the library, then drill just those in
              the{" "}
              <Link href="/trainer" className="font-medium text-primary hover:underline">
                trainer
              </Link>
              .
            </p>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section id="faq" aria-labelledby="faq-title" className="flex scroll-mt-20 flex-col gap-6">
        <Reveal>
          <SectionHeading eyebrow="FAQ" title="Questions" id="faq-title" />
        </Reveal>
        <div className="flex flex-col gap-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl border bg-card open:border-primary/40">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="px-5 pb-5 text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
