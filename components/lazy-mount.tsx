"use client";

import { useEffect, useRef, useState } from "react";

/** Mounts children only once the placeholder scrolls near the viewport. */
export function LazyMount({
  children,
  className,
  rootMargin = "200px",
  fallback = null,
}: {
  children: React.ReactNode;
  className?: string;
  rootMargin?: string;
  fallback?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, visible]);
  return (
    <div ref={ref} className={className}>
      {visible ? children : fallback}
    </div>
  );
}
