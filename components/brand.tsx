/** Shared by the header (client) and footer (server). */
export const NAV = [
  { href: "/notation", label: "Notation" },
  { href: "/algorithms", label: "Algorithms" },
  { href: "/playlists", label: "Playlists" },
  { href: "/timer", label: "Timer" },
  { href: "/trainer", label: "Trainer" },
  { href: "/about", label: "About" },
];

export function Logo({ className }: { className?: string }) {
  const c = ["#ec4899", "#fcd34d", "#fcd34d", "#fcd34d", "#ec4899", "#22c55e", "#3b82f6", "#f97316", "#ec4899"];
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {c.map((fill, i) => (
        <rect key={i} x={(i % 3) * 8.25} y={Math.floor(i / 3) * 8.25} width="7.5" height="7.5" rx="1.6" fill={fill} />
      ))}
    </svg>
  );
}
