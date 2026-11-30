import { cn } from "@/lib/utils";

/** Cube-themed loading state: a 3x3 face whose stickers ripple through the cube colors. */
export function CubeLoader({ className, label = "Loading" }: { className?: string; label?: string }) {
  return (
    <div role="status" className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <div className="cube-loader w-12" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 120}ms` }} />
        ))}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
