import type { Session } from "@/store/timer";
import { formatSolve, type Penalty, type Solve } from "./stats";

const CSV_HEADER = ["session", "index", "time_ms", "penalty", "result", "scramble", "date", "comment"];

export function sessionsToJSON(sessions: Session[]): string {
  return JSON.stringify({ app: "twiston", version: 1, exportedAt: new Date().toISOString(), sessions }, null, 2);
}

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function sessionsToCSV(sessions: Session[]): string {
  const rows = [CSV_HEADER.join(",")];
  for (const ses of sessions)
    ses.solves.forEach((s, i) =>
      rows.push(
        [ses.name, i + 1, Math.round(s.time), s.penalty, formatSolve(s), s.scramble, new Date(s.date).toISOString(), s.comment ?? ""]
          .map(csvCell)
          .join(","),
      ),
    );
  return rows.join("\n");
}

function parseCSVLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

const PENALTIES: Penalty[] = ["OK", "+2", "DNF"];
const newId = () => crypto.randomUUID();

function validSolve(s: Partial<Solve>): s is Solve {
  return typeof s.time === "number" && s.time >= 0 && PENALTIES.includes(s.penalty as Penalty);
}

/** Parses a file exported by this app (JSON or CSV). Throws with a readable message. */
export function parseSessionsFile(text: string, filename: string): Session[] {
  if (filename.toLowerCase().endsWith(".csv") || text.trimStart().startsWith("session,")) {
    const lines = text.split(/\r?\n/).filter(Boolean);
    const header = parseCSVLine(lines[0]);
    if (header.join(",") !== CSV_HEADER.join(",")) throw new Error("CSV header doesn't match Twiston's export format.");
    const map = new Map<string, Session>();
    for (const line of lines.slice(1)) {
      const [session, , timeMs, penalty, , scramble, date, comment] = parseCSVLine(line);
      const solve = {
        id: newId(),
        time: Number(timeMs),
        penalty: penalty as Penalty,
        scramble,
        date: Date.parse(date) || Date.now(),
        comment: comment || undefined,
      };
      if (!validSolve(solve)) throw new Error(`Invalid row: ${line.slice(0, 60)}`);
      if (!map.has(session)) map.set(session, { id: newId(), name: session, createdAt: Date.now(), solves: [] });
      map.get(session)!.solves.push(solve);
    }
    return [...map.values()];
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON or CSV.");
  }
  const sessions = (data as { sessions?: unknown }).sessions;
  if (!Array.isArray(sessions)) throw new Error("No sessions found in that file.");
  return sessions.map((raw: Partial<Session>) => {
    if (typeof raw.name !== "string" || !Array.isArray(raw.solves)) throw new Error("A session is missing its name or solves.");
    const solves = raw.solves.map((s: Partial<Solve>) => {
      if (!validSolve(s)) throw new Error(`Session "${raw.name}" has an invalid solve.`);
      return { ...s, id: s.id ?? newId(), scramble: s.scramble ?? "", date: s.date ?? Date.now() };
    });
    return { id: raw.id ?? newId(), name: raw.name, createdAt: raw.createdAt ?? Date.now(), solves };
  });
}

export function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
