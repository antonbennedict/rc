/** Beep + spoken alerts for WCA inspection (8 s and 12 s). */
let ctx: AudioContext | null = null;

export function beep(frequency = 880, durationMs = 140) {
  try {
    ctx ??= new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
  } catch {
    // audio unavailable; visual countdown still works
  }
}

export function say(text: string) {
  if (typeof speechSynthesis === "undefined") return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.15;
  speechSynthesis.speak(u);
}

export function inspectionAlert(second: 8 | 12, voice: boolean) {
  beep(second === 8 ? 660 : 880);
  if (voice) say(second === 8 ? "Eight seconds" : "Twelve seconds");
}
