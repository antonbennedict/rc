import { DIAGRAMS } from "@/data/diagrams.generated";
import type { F2LDiagram, LLDiagram } from "@/lib/cube/diagram";
import { cn } from "@/lib/utils";

/**
 * Face letters from cubing.js's white-top frame, recolored for a yellow-top,
 * green-front view (equivalent to holding the cube after a z2).
 */
const COLOR: Record<string, string> = {
  U: "var(--cube-u)",
  D: "var(--cube-d)",
  F: "var(--cube-f)",
  B: "var(--cube-b)",
  R: "var(--cube-r)",
  L: "var(--cube-l)",
  ".": "var(--sticker-gray)",
};

type Mode = "oll" | "pll";

function LLSvg({ d, mode, rotate = 0 }: { d: LLDiagram; mode: Mode; rotate?: number }) {
  const fill = (f: string) => (mode === "oll" ? (f === "U" ? COLOR.U : COLOR["."]) : COLOR[f]);
  const cell = 30;
  const o = 15; // top grid origin
  const center = (i: number) => ({ x: o + (i % 3) * cell + cell / 2, y: o + Math.floor(i / 3) * cell + cell / 2 });
  // On screen: back row left->right is UBL UB UBR (reverse of the B face's own reading order), etc.
  const back = [...d.back].reverse();
  const right = [...d.right].reverse();
  const front = [...d.front];
  const left = [...d.left];
  const t = 9; // side sticker thickness
  const g = 2; // gap
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" style={rotate ? { transform: `rotate(${rotate}deg)` } : undefined}>
      {[...d.top].map((f, i) => (
        <rect
          key={`t${i}`}
          x={o + (i % 3) * cell + g / 2}
          y={o + Math.floor(i / 3) * cell + g / 2}
          width={cell - g}
          height={cell - g}
          rx={3}
          fill={fill(f)}
          stroke="var(--sticker-edge)"
          strokeWidth={1}
        />
      ))}
      {back.map((f, i) => (
        <rect key={`b${i}`} x={o + i * cell + g} y={o - t - 3} width={cell - 2 * g} height={t} rx={2} fill={fill(f)} stroke="var(--sticker-edge)" strokeWidth={0.8} />
      ))}
      {front.map((f, i) => (
        <rect key={`f${i}`} x={o + i * cell + g} y={o + 3 * cell + 3} width={cell - 2 * g} height={t} rx={2} fill={fill(f)} stroke="var(--sticker-edge)" strokeWidth={0.8} />
      ))}
      {left.map((f, i) => (
        <rect key={`l${i}`} x={o - t - 3} y={o + i * cell + g} width={t} height={cell - 2 * g} rx={2} fill={fill(f)} stroke="var(--sticker-edge)" strokeWidth={0.8} />
      ))}
      {right.map((f, i) => (
        <rect key={`r${i}`} x={o + 3 * cell + 3} y={o + i * cell + g} width={t} height={cell - 2 * g} rx={2} fill={fill(f)} stroke="var(--sticker-edge)" strokeWidth={0.8} />
      ))}
      {mode === "pll" &&
        d.arrows?.map((a, i) => {
          const p = center(a.from);
          const q = center(a.to);
          const len = Math.hypot(q.x - p.x, q.y - p.y);
          const ux = (q.x - p.x) / len;
          const uy = (q.y - p.y) / len;
          const pad = 7;
          const x1 = p.x + ux * pad;
          const y1 = p.y + uy * pad;
          const x2 = q.x - ux * pad;
          const y2 = q.y - uy * pad;
          // arrowhead triangle with its tip at (tx, ty) pointing along (dx, dy)
          const head = (tx: number, ty: number, dx: number, dy: number) => {
            const h = 7;
            const w = 4;
            const bx = tx - dx * h;
            const by = ty - dy * h;
            return `${tx},${ty} ${bx - dy * w},${by + dx * w} ${bx + dy * w},${by - dx * w}`;
          };
          return (
            <g key={`a${i}`} fill="#18181b">
              <line
                x1={a.both ? x1 + ux * 5 : x1}
                y1={a.both ? y1 + uy * 5 : y1}
                x2={x2 - ux * 5}
                y2={y2 - uy * 5}
                stroke="#18181b"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <polygon points={head(x2, y2, ux, uy)} />
              {a.both && <polygon points={head(x1, y1, -ux, -uy)} />}
            </g>
          );
        })}
    </svg>
  );
}

// Isometric projection: x toward R, y up, z toward F.
const P = (x: number, y: number, z: number) => `${((x - z) * 0.866).toFixed(3)},${((x + z) * 0.5 - y).toFixed(3)}`;

function F2LSvg({ d }: { d: F2LDiagram }) {
  const polys: { pts: string; fill: string; key: string }[] = [];
  const quad = (a: number[], b: number[], c: number[], e: number[]) =>
    [a, b, c, e].map(([x, y, z]) => P(x, y, z)).join(" ");
  [...d.u].forEach((f, i) => {
    const r = Math.floor(i / 3);
    const c = i % 3;
    polys.push({ key: `u${i}`, fill: COLOR[f], pts: quad([c, 3, r], [c + 1, 3, r], [c + 1, 3, r + 1], [c, 3, r + 1]) });
  });
  [...d.f].forEach((f, i) => {
    const r = Math.floor(i / 3);
    const c = i % 3;
    polys.push({ key: `f${i}`, fill: COLOR[f], pts: quad([c, 3 - r, 3], [c + 1, 3 - r, 3], [c + 1, 2 - r, 3], [c, 2 - r, 3]) });
  });
  [...d.r].forEach((f, i) => {
    const r = Math.floor(i / 3);
    const c = i % 3;
    polys.push({ key: `r${i}`, fill: COLOR[f], pts: quad([3, 3 - r, 3 - c], [3, 3 - r, 2 - c], [3, 2 - r, 2 - c], [3, 2 - r, 3 - c]) });
  });
  return (
    <svg viewBox="-2.85 -3.2 5.7 6.4" className="h-full w-full">
      {polys.map((p) => (
        <polygon key={p.key} points={p.pts} fill={p.fill} stroke="var(--sticker-edge)" strokeWidth={0.07} strokeLinejoin="round" />
      ))}
    </svg>
  );
}

export function CaseDiagram({
  id,
  label,
  className,
  rotate,
}: {
  id: string;
  /** Accessible name; pass "" when the diagram is decorative (e.g. inside a labelled button). */
  label: string;
  className?: string;
  /** Degrees, multiples of 90: shows the LL case from another side (an AUF). */
  rotate?: number;
}) {
  const d = DIAGRAMS[id];
  if (!d) return null;
  return (
    <div
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cn("aspect-square", className)}
    >
      {d.kind === "f2l" ? <F2LSvg d={d} /> : <LLSvg d={d} mode={id.startsWith("pll") ? "pll" : "oll"} rotate={rotate} />}
    </div>
  );
}
