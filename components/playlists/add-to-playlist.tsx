"use client";

import { Check, ListPlus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useHydrated } from "@/store/hydrate";
import { usePlaylists } from "@/store/playlists";
import { PlaylistNameDialog } from "./playlist-dialogs";

/** "Add to playlist" menu for one case. Clicking a playlist toggles the case in or out. */
export function AddToPlaylist({ id, caseName }: { id: string; caseName: string }) {
  const hydrated = useHydrated();
  const playlists = usePlaylists((s) => s.playlists);
  const { addCases, removeCases } = usePlaylists();
  const [nameOpen, setNameOpen] = useState(false);
  const count = playlists.filter((p) => p.caseIds.includes(id)).length;

  if (!hydrated) return null;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="lg" className="min-h-11 cursor-pointer">
              <ListPlus aria-hidden="true" />
              {count ? `In ${count} playlist${count === 1 ? "" : "s"}` : "Add to playlist"}
            </Button>
          }
        />
        <DropdownMenuContent className="w-64">
          {playlists.length > 0 && (
            <>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Your playlists</DropdownMenuLabel>
                {playlists.map((p) => {
                  const has = p.caseIds.includes(id);
                  return (
                    <DropdownMenuItem
                      key={p.id}
                      className="min-h-10 cursor-pointer"
                      onClick={() => {
                        if (has) removeCases(p.id, [id]);
                        else addCases(p.id, [id]);
                        toast(has ? `Removed ${caseName} from “${p.name}”` : `Added ${caseName} to “${p.name}”`);
                      }}
                    >
                      <span className="flex size-4 items-center justify-center">
                        {has && <Check className="text-primary" aria-hidden="true" />}
                      </span>
                      <span className="flex-1 truncate">{p.name}</span>
                      <span className="text-xs text-muted-foreground">{p.caseIds.length}</span>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
            </>
          )}
          <DropdownMenuItem className="min-h-10 cursor-pointer" onClick={() => setNameOpen(true)}>
            <Plus aria-hidden="true" /> New playlist with this case
          </DropdownMenuItem>
          {playlists.length > 0 && (
            <DropdownMenuItem className="min-h-10 cursor-pointer" render={<Link href="/playlists" />}>
              <span className="size-4" /> Manage playlists
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <PlaylistNameDialog
        open={nameOpen}
        onOpenChange={setNameOpen}
        caseIds={[id]}
        onDone={() => toast(`Playlist created with ${caseName}`)}
      />
    </>
  );
}
