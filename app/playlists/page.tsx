import type { Metadata } from "next";
import { Suspense } from "react";
import { PlaylistsApp } from "@/components/playlists/playlists-app";

export const metadata: Metadata = { title: "Playlists" };

export default function PlaylistsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">Study lists</p>
        <h1 className="mt-1 text-4xl font-bold">Playlists</h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Group the algorithms you still need to learn. Each case shows where its pieces are, so you know what to look
          for. Saved in this browser.
        </p>
      </header>
      <Suspense>
        <PlaylistsApp />
      </Suspense>
    </div>
  );
}
