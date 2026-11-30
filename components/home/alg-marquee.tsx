import { CASES } from "@/lib/cases";

const PICKS = ["pll-t", "oll-27", "pll-ua", "oll-45", "pll-jb", "oll-21", "pll-h", "oll-33", "pll-aa", "oll-44", "pll-y", "oll-26"];

/** Endless strip of real algorithms. Decorative; pauses on hover. */
export function AlgMarquee() {
  const all = [...CASES.oll, ...CASES.pll];
  const items = PICKS.map((id) => all.find((c) => c.id === id)!).filter(Boolean);
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-3 pr-3" aria-hidden={hidden || undefined}>
      {items.map((c) => (
        <li key={c.id} className="flex shrink-0 items-center gap-2 rounded-full border bg-card px-4 py-2">
          <span className="text-xs font-semibold text-primary">{c.name}</span>
          <code className="font-mono text-sm whitespace-nowrap text-muted-foreground">{c.algorithms[0]}</code>
        </li>
      ))}
    </ul>
  );
  return (
    <div
      className="group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      aria-label="Example algorithms from the library"
    >
      <div className="marquee flex group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
