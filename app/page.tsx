import { ArrowRight, BookOpen, Brain, Grid3x3, Timer } from "lucide-react";
import Link from "next/link";
import { SetProgress } from "@/components/algorithms/set-progress";
import { AlgMarquee } from "@/components/home/alg-marquee";
import { CaseOfTheDay } from "@/components/home/case-of-the-day";
import { CaseGridDemo, CountUp, NotationDemo, Reveal, TimerDemo, TrainerDemo } from "@/components/home/demos";
import { HeroCube } from "@/components/home/hero-cube";
import { CASES, SETS } from "@/lib/cases";

const totalCases = SETS.reduce((n, s) => n + CASES[s].length, 0);
const totalAlgs = SETS.reduce((n, s) => n + CASES[s].reduce((m, c) => m + c.algorithms.length, 0), 0);

const STICKERS = [
  { c: "#fcd34d", s: 34, top: "12%", left: "6%", r: "-12deg", d: "0s" },
  { c: "#22c55e", s: 22, top: "91%", left: "14%", r: "18deg", d: "1.2s" },
  { c: "#3b82f6", s: 28, top: "82%", left: "38%", r: "8deg", d: "2.1s" },
  { c: "#f97316", s: 18, top: "8%", left: "46%", r: "-20deg", d: "0.6s" },
  { c: "#ef4444", s: 24, top: "16%", left: "92%", r: "14deg", d: "1.7s" },
  { c: "#ffffff", s: 16, top: "5%", left: "72%", r: "-8deg", d: "2.6s" },
];

function BentoCard({
  href,
  title,
  text,
  icon: Icon,
  className,
  children,
}: {
  href: string;
  title: string;
  text: string;
  icon: typeof Timer;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex h-full flex-col gap-4 overflow-hidden rounded-3xl border bg-card p-6 transition-[border-color,box-shadow] duration-300 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 ${className ?? ""}`}
    >
      <div className="flex-1">{children}</div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-xl font-semibold">
            <Icon className="size-5 text-primary" aria-hidden="true" />
            {title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{text}</p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export default function Home() {
  return (
    <div className="flex flex-col gap-20">
      {/* ---------- Hero: dark stage with a live cube ---------- */}
      <section aria-labelledby="hero-title" className="hero-stage relative -mt-4 overflow-hidden rounded-[2rem] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="hero-grid absolute inset-0" />
          <div className="hero-blob top-[-10%] left-[-5%] size-72 bg-[#ec4899]" />
          <div className="hero-blob right-[-8%] bottom-[-15%] size-80 bg-[#3b82f6]" style={{ animationDelay: "-6s" }} />
          <div className="hero-blob top-[40%] left-[35%] size-56 bg-[#f97316] opacity-30" style={{ animationDelay: "-11s" }} />
          {STICKERS.map((s, i) => (
            <span
              key={i}
              className="hero-sticker hidden sm:block"
              style={{ width: s.s, height: s.s, top: s.top, left: s.left, background: s.c, animationDelay: s.d, ["--r" as string]: s.r }}
            />
          ))}
        </div>

        <div className="relative grid items-center gap-8 px-6 py-12 sm:px-10 lg:grid-cols-[1.05fr_1fr] lg:py-16">
          <div className="flex flex-col gap-6">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-[#22c55e]" aria-hidden="true" />
              Free · runs in your browser · no sign-up
            </span>
            <h1 id="hero-title" className="text-5xl leading-[1.02] font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Get <span className="gradient-text">faster</span>
              <br />
              at the cube.
            </h1>
            <p className="max-w-md text-lg text-white/70">
              A speedcubing timer, every CFOP algorithm checked on a virtual cube, and a trainer that keeps drilling the
              cases you are slowest at.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/timer"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#ec4899] px-6 font-semibold text-[#1a0b14] shadow-lg shadow-[#ec4899]/30 transition-transform hover:-translate-y-0.5"
              >
                <Timer className="size-5" aria-hidden="true" /> Start timing
              </Link>
              <Link
                href="/trainer"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 font-semibold text-white backdrop-blur transition-colors hover:border-white/50 hover:bg-white/10"
              >
                Train algorithms <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <p className="text-sm text-white/50">
              On the timer, hold{" "}
              <kbd className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-xs text-white/80">space</kbd>{" "}
              until it turns green.
            </p>
          </div>
          <HeroCube />
        </div>
      </section>

      {/* ---------- Algorithm marquee ---------- */}
      <section aria-label="Algorithms" className="-my-8">
        <AlgMarquee />
      </section>

      {/* ---------- Bento: what's inside ---------- */}
      <section aria-labelledby="tools-title" className="flex flex-col gap-8">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">What&apos;s inside</p>
          <h2 id="tools-title" className="mt-1 text-4xl font-bold sm:text-5xl">
            Everything you need between solves.
          </h2>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <BentoCard href="/timer" title="Timer" text="WCA inspection, random-state scrambles, ao5 to ao100, sessions and charts." icon={Timer}>
              <TimerDemo />
              <div className="flex flex-wrap justify-center gap-2" aria-hidden="true">
                {["ao5", "ao12", "ao100", "+2 / DNF", "export CSV"].map((t) => (
                  <span key={t} className="rounded-full bg-muted px-3 py-1 font-mono text-xs text-muted-foreground">
                    {t}
                  </span>
                ))}
              </div>
            </BentoCard>
          </Reveal>
          <Reveal className="lg:row-span-2" delay={0.08}>
            <BentoCard href="/algorithms" title="Algorithms" text={`${totalCases} cases with 3D playback. Track what you've learned.`} icon={Grid3x3}>
              <CaseGridDemo ids={["pll-t", "pll-ua", "pll-jb", "pll-y", "pll-h", "pll-ra", "pll-z", "pll-aa", "pll-gb"]} />
            </BentoCard>
          </Reveal>
          <Reveal delay={0.12}>
            <BentoCard href="/notation" title="Notation" text="Every move animated, plus finger tricks." icon={BookOpen}>
              <NotationDemo />
            </BentoCard>
          </Reveal>
          <Reveal delay={0.16}>
            <BentoCard href="/trainer" title="Smart trainer" text="Slow and forgotten cases come up more often." icon={Brain}>
              <TrainerDemo />
            </BentoCard>
          </Reveal>
        </div>
      </section>

      {/* ---------- Numbers ---------- */}
      <Reveal>
        <section aria-label="By the numbers" className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border md:grid-cols-4">
          {[
            { n: totalCases, label: "CFOP cases", sub: "F2L, OLL and PLL" },
            { n: totalAlgs, label: "algorithms verified", sub: "run on a virtual cube" },
            { n: 6, label: "WCA averages", sub: "single to ao100" },
            { n: 0, label: "accounts needed", sub: "data stays on your device" },
          ].map((s) => (
            <div key={s.label} className="flex flex-col gap-1 bg-card p-6">
              <CountUp to={s.n} className="font-mono text-4xl font-bold text-primary sm:text-5xl" />
              <span className="font-semibold">{s.label}</span>
              <span className="text-sm text-muted-foreground">{s.sub}</span>
            </div>
          ))}
        </section>
      </Reveal>

      {/* ---------- Daily case + your progress ---------- */}
      <section className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Reveal>
          <CaseOfTheDay />
        </Reveal>
        <Reveal delay={0.08}>
          <section aria-labelledby="progress-title" className="flex h-full flex-col rounded-2xl border bg-card p-5">
            <p className="text-sm font-semibold tracking-wide text-primary uppercase">Your progress</p>
            <h2 id="progress-title" className="mt-1 text-2xl font-bold">
              How much of CFOP do you know?
            </h2>
            <div className="mt-5 flex flex-col gap-5">
              {SETS.map((s) => (
                <SetProgress key={s} set={s} />
              ))}
            </div>
            <p className="mt-auto pt-4 text-sm text-muted-foreground">
              Mark cases as learned in the{" "}
              <Link href="/algorithms" className="font-medium text-primary hover:underline">
                algorithm library
              </Link>
              . Saved in this browser only, so everyone gets their own.
            </p>
          </section>
        </Reveal>
      </section>

      {/* ---------- Final CTA ---------- */}
      <Reveal>
        <section className="hero-stage relative overflow-hidden rounded-[2rem] px-6 py-14 text-center text-white">
          <div aria-hidden="true" className="hero-grid absolute inset-0" />
          <div className="relative flex flex-col items-center gap-5">
            <h2 className="max-w-xl text-4xl font-bold sm:text-5xl">
              Grab your cube. <span className="gradient-text">Hit space.</span>
            </h2>
            <p className="max-w-md text-white/70">Your first solve is one tap away. Your PB is a few thousand more.</p>
            <Link
              href="/timer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#ec4899] px-7 font-semibold text-[#1a0b14] shadow-lg shadow-[#ec4899]/30 transition-transform hover:-translate-y-0.5"
            >
              Open the timer <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
