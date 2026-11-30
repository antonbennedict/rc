import type { Metadata } from "next";
import { MoveCard } from "@/components/notation/move-card";
import { TryIt } from "@/components/notation/try-it";
import { FINGER_TRICKS, MOVE_GROUPS } from "@/data/notation";

export const metadata: Metadata = { title: "Notation" };

export default function NotationPage() {
  return (
    <div className="flex flex-col gap-14">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Guide</p>
        <h1 className="mt-1 text-4xl font-bold">Cube notation</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Every algorithm on this site is written in standard WCA notation. Each card below loops one move so you can
          see exactly which way it turns.
        </p>
        <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-2 text-sm">
          {[...MOVE_GROUPS.map((g) => ({ id: g.id, title: g.title })), { id: "try", title: "Try it" }, { id: "fingertricks", title: "Finger tricks" }].map((g) => (
            <a key={g.id} href={`#${g.id}`} className="inline-flex min-h-11 items-center rounded-full border px-4 hover:border-primary hover:text-primary">
              {g.title}
            </a>
          ))}
        </nav>
      </header>

      {MOVE_GROUPS.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`} className="scroll-mt-20">
          <h2 id={`${g.id}-title`} className="text-2xl font-semibold">
            {g.title}
          </h2>
          <p className="mt-1 max-w-2xl text-muted-foreground">{g.intro}</p>
          <div className="mt-5 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {g.moves.map((m) => (
              <MoveCard key={m.move} info={m} />
            ))}
          </div>
        </section>
      ))}

      <section id="try" aria-labelledby="try-title" className="scroll-mt-20">
        <h2 id="try-title" className="text-2xl font-semibold">
          Try it
        </h2>
        <p className="mt-1 mb-5 text-muted-foreground">Type any sequence and watch it on a cube.</p>
        <TryIt />
      </section>

      <section id="fingertricks" aria-labelledby="ft-title" className="scroll-mt-20">
        <h2 id="ft-title" className="text-2xl font-semibold">
          Finger tricks
        </h2>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          Speed comes from turning without regripping. Start from the home grip: thumbs on the front, index fingers
          resting on the top layer, the rest of your fingers on the back.
        </p>
        <ul className="mt-5 grid gap-4 md:grid-cols-2">
          {FINGER_TRICKS.map((f) => (
            <li key={f.title} className="flex gap-4 rounded-xl border bg-card p-4">
              <span className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-lg bg-accent px-2 font-mono font-bold text-accent-foreground">
                {f.move}
              </span>
              <div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
