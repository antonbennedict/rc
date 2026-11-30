import { Heart } from "lucide-react";
import Link from "next/link";
import { Logo, NAV } from "@/components/brand";

export function SiteFooter() {
  return (
    <footer data-focus-hide className="mt-16 border-t border-border/70">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_1fr_auto] md:items-start">
        <div className="flex flex-col gap-2">
          <Link href="/" className="flex min-h-11 w-fit items-center gap-2 rounded-md font-heading text-lg font-semibold">
            <Logo className="size-6" />
            Twiston
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            Timer, CFOP algorithms and a smart trainer for speedcubers. Free, in your browser.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
            {[{ href: "/", label: "Home" }, ...NAV].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-11 min-w-11 items-center text-muted-foreground transition-colors hover:text-foreground">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground md:justify-end md:self-center">
          Made with
          <Heart className="heartbeat size-4 fill-primary text-primary" aria-hidden="true" />
          <span className="sr-only">love</span>
          by <span className="font-semibold text-foreground">Ton</span>
        </p>
      </div>
      <div className="border-t border-border/50 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Twiston · Cube rendering by cubing.js · Every algorithm verified by script
      </div>
    </footer>
  );
}
