"use client";

import { Download, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { download, parseSessionsFile, sessionsToCSV, sessionsToJSON } from "@/lib/session-io";
import { useTimer } from "@/store/timer";

type Modal = { kind: "new" | "rename" } | { kind: "delete" } | { kind: "import"; sessions: ReturnType<typeof parseSessionsFile> } | null;

export function SessionBar() {
  const { sessions, activeId, switchSession, createSession, renameSession, deleteSession, importSessions } = useTimer();
  const active = sessions.find((s) => s.id === activeId) ?? sessions[0];
  const [modal, setModal] = useState<Modal>(null);
  const [name, setName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const stamp = new Date().toISOString().slice(0, 10);
  const iconBtn = "size-11 cursor-pointer";

  return (
    <div className="flex flex-wrap items-end gap-2">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-muted-foreground">Session</span>
        <select
          value={active.id}
          onChange={(e) => switchSession(e.target.value)}
          className="h-11 min-w-40 cursor-pointer rounded-lg border bg-background px-3 text-sm"
        >
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.solves.length})
            </option>
          ))}
        </select>
      </label>
      <Button variant="outline" size="icon-lg" className={iconBtn} aria-label="New session" onClick={() => { setName(`Session ${sessions.length + 1}`); setModal({ kind: "new" }); }}>
        <Plus aria-hidden="true" />
      </Button>
      <Button variant="outline" size="icon-lg" className={iconBtn} aria-label="Rename session" onClick={() => { setName(active.name); setModal({ kind: "rename" }); }}>
        <Pencil aria-hidden="true" />
      </Button>
      <Button variant="outline" size="icon-lg" className={iconBtn} aria-label="Delete session" onClick={() => setModal({ kind: "delete" })}>
        <Trash2 aria-hidden="true" />
      </Button>
      <div className="ml-auto flex gap-2">
        <Button variant="outline" size="lg" className="min-h-11 cursor-pointer" onClick={() => download(`twiston-${stamp}.json`, sessionsToJSON(sessions), "application/json")}>
          <Download aria-hidden="true" /> JSON
        </Button>
        <Button variant="outline" size="lg" className="min-h-11 cursor-pointer" onClick={() => download(`twiston-${stamp}.csv`, sessionsToCSV(sessions), "text/csv")}>
          <Download aria-hidden="true" /> CSV
        </Button>
        <Button variant="outline" size="lg" className="min-h-11 cursor-pointer" onClick={() => fileRef.current?.click()}>
          <Upload aria-hidden="true" /> Import
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,.csv,application/json,text/csv"
          className="sr-only"
          aria-label="Import sessions file"
          tabIndex={-1}
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            try {
              const parsed = parseSessionsFile(await file.text(), file.name);
              if (!parsed.length) throw new Error("No solves found in that file.");
              setModal({ kind: "import", sessions: parsed });
            } catch (err) {
              toast.error((err as Error).message);
            }
          }}
        />
      </div>

      <Dialog open={modal !== null} onOpenChange={(o) => !o && setModal(null)}>
        <DialogContent>
          {(modal?.kind === "new" || modal?.kind === "rename") && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const n = name.trim();
                if (!n) return;
                if (modal.kind === "new") createSession(n);
                else renameSession(active.id, n);
                setModal(null);
              }}
              className="flex flex-col gap-4"
            >
              <DialogHeader>
                <DialogTitle>{modal.kind === "new" ? "New session" : "Rename session"}</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-2">
                <Label htmlFor="session-name">Name</Label>
                <Input id="session-name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" autoFocus maxLength={40} required />
              </div>
              <DialogFooter>
                <Button type="submit" size="lg" className="min-h-11 cursor-pointer">
                  {modal.kind === "new" ? "Create" : "Save"}
                </Button>
              </DialogFooter>
            </form>
          )}
          {modal?.kind === "delete" && (
            <>
              <DialogHeader>
                <DialogTitle>Delete “{active.name}”?</DialogTitle>
                <DialogDescription>
                  This removes {active.solves.length} solve{active.solves.length === 1 ? "" : "s"} from this browser. Export first if you want a backup.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" size="lg" className="min-h-11 cursor-pointer" onClick={() => setModal(null)}>
                  Cancel
                </Button>
                <Button variant="destructive" size="lg" className="min-h-11 cursor-pointer" onClick={() => { deleteSession(active.id); setModal(null); }}>
                  Delete session
                </Button>
              </DialogFooter>
            </>
          )}
          {modal?.kind === "import" && (
            <>
              <DialogHeader>
                <DialogTitle>Import sessions</DialogTitle>
                <DialogDescription>
                  Found {modal.sessions.length} session{modal.sessions.length === 1 ? "" : "s"} with{" "}
                  {modal.sessions.reduce((a, s) => a + s.solves.length, 0)} solves.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" size="lg" className="min-h-11 cursor-pointer" onClick={() => { importSessions(modal.sessions, "replace"); setModal(null); toast.success("Sessions replaced"); }}>
                  Replace all
                </Button>
                <Button size="lg" className="min-h-11 cursor-pointer" onClick={() => { importSessions(modal.sessions, "merge"); setModal(null); toast.success("Sessions added"); }}>
                  Add to mine
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
