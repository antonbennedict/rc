import { cn } from "@/lib/utils";

/** Monospace algorithm with optional AUFs shown in parentheses. */
export function AlgText({ alg, pre, post, className }: { alg: string; pre?: string; post?: string; className?: string }) {
  return (
    <code className={cn("font-mono break-words", className)}>
      {pre && <span className="text-muted-foreground">({pre}) </span>}
      {alg}
      {post && <span className="text-muted-foreground"> ({post})</span>}
    </code>
  );
}
