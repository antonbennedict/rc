import type { Metadata } from "next";
import { TimerApp } from "@/components/timer/timer-app";

export const metadata: Metadata = { title: "Timer" };

export default function TimerPage() {
  return (
    <>
      <h1 className="sr-only">Speedcubing timer</h1>
      <TimerApp />
    </>
  );
}
