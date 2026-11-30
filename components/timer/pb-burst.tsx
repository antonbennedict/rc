"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const COLORS = ["var(--cube-u)", "var(--cube-f)", "var(--cube-r)", "var(--cube-b)", "var(--cube-l)", "var(--primary)"];

/** Small celebration: a ring of cube-colored stickers pops out from behind the time. */
export function PbBurst({ show, label }: { show: number; label: string | null }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {label && (
        <motion.div key={show} className="pointer-events-none absolute inset-0 flex items-center justify-center" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {!reduce &&
            Array.from({ length: 14 }, (_, i) => {
              const angle = (i / 14) * Math.PI * 2;
              const dist = 140 + (i % 3) * 30;
              return (
                <motion.span
                  key={i}
                  className="absolute size-3 rounded-[3px]"
                  style={{ background: COLORS[i % COLORS.length] }}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                  animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.6, scale: 1, opacity: 0, rotate: 180 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              );
            })}
          <motion.span
            className="absolute -top-2 rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground shadow"
            initial={{ y: 8, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 22 }}
          >
            {label}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
