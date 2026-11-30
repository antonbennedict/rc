"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const SHORTCUTS: { keys: string[]; action: string }[] = [
  { keys: ["Space"], action: "Hold until green, release to start" },
  { keys: ["Any key"], action: "Stop the timer" },
  { keys: ["Esc"], action: "Cancel inspection" },
  { keys: ["Alt", "Z"], action: "Delete last solve" },
  { keys: ["Alt", "1"], action: "Last solve: OK" },
  { keys: ["Alt", "2"], action: "Last solve: +2" },
  { keys: ["Alt", "3"], action: "Last solve: DNF" },
  { keys: ["Alt", "N"], action: "New scramble" },
  { keys: ["Alt", "I"], action: "Toggle inspection" },
  { keys: ["?"], action: "Show this list" },
];

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>Shortcuts work when you are not typing in a field.</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2.5 text-sm">
          {SHORTCUTS.map((s) => (
            <div key={s.action} className="contents">
              <dt className="flex gap-1">
                {s.keys.map((k) => (
                  <kbd key={k} className="rounded-md border border-b-2 bg-muted px-2 py-0.5 font-mono text-xs">
                    {k}
                  </kbd>
                ))}
              </dt>
              <dd>{s.action}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
