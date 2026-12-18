"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { usePlaylists } from "@/store/playlists";

/** Name a playlist: creates one (optionally seeded with cases) or renames `renameId`. */
export function PlaylistNameDialog({
  open,
  onOpenChange,
  caseIds,
  renameId,
  initialName = "",
  onDone,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  caseIds?: string[];
  renameId?: string;
  initialName?: string;
  onDone?: (id: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const create = usePlaylists((s) => s.create);
  const rename = usePlaylists((s) => s.rename);
  const editing = !!renameId;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const id = editing ? (rename(renameId, name), renameId) : create(name, caseIds);
    onOpenChange(false);
    onDone?.(id);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) setName(initialName);
        onOpenChange(o);
      }}
    >
      <DialogContent>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{editing ? "Rename playlist" : "New playlist"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Give it a name you will recognize later."
                : caseIds?.length
                  ? `Starts with ${caseIds.length} case${caseIds.length === 1 ? "" : "s"}. You can add more anytime.`
                  : "You can add cases right after."}
            </DialogDescription>
          </DialogHeader>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Name
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. PLLs to learn this week"
              maxLength={60}
              className="h-11"
            />
          </label>
          <DialogFooter>
            <Button type="submit" size="lg" className="min-h-11 cursor-pointer" disabled={!name.trim()}>
              {editing ? "Save" : "Create playlist"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Asks before deleting a playlist. */
export function DeletePlaylistDialog({
  open,
  onOpenChange,
  name,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  name: string;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{name}”?</DialogTitle>
          <DialogDescription>
            The playlist goes away. Your learning progress on each case stays as it is.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" size="lg" className="min-h-11 cursor-pointer" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="lg"
            className="min-h-11 cursor-pointer"
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
          >
            Delete playlist
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
