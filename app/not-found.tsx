import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <p className="font-mono text-6xl font-bold text-primary">DNF</p>
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-muted-foreground">This page got a DNF. Let&apos;s get you back to solving.</p>
      <Link href="/" className="mt-2 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 font-medium text-primary-foreground">
        Go home
      </Link>
    </div>
  );
}
