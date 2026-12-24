// FIELDS, worked out without React: what a conversation is called and whose face it wears, each message as a bubble with its
// sender's sprite, the messages held as they come, and how often to ask again. Fields answers by being asked (it never
// streams): every second while a daemon is answering, as its own page does, less often while nobody is. Every word DRAFT.
import { isMood, type Mood } from "@daemons/kit/cast";
import type { Comm, Engineer, Message, Showing } from "./relay";

export const MAX_SAY = 4000;

/** the messages held, with what came since: each once, in the order Fields numbered them */
export function merge(held: readonly Message[], got: readonly Message[]): Message[] {
  const by = new Map<number, Message>();
  for (const m of held) by.set(m.id, m);
  for (const m of got) by.set(m.id, m);
  return [...by.values()].sort((a, b) => a.id - b.id);
}
/** the newest id held: Fields' `after` for the next ask */
export const lastId = (held: readonly Message[]) => held.reduce((n, m) => Math.max(n, m.id), 0);

/** ms until asking again: each second while someone answers; every four while nobody does, then every fifteen once the room
 *  has been quiet a minute (a phone's battery is not a page's) */
export function pollAfter(thinking: string | null, quietAsks: number): number {
  if (thinking !== null) return 1_000;
  return quietAsks < 15 ? 4_000 : 15_000;
}

/** the line under the conversation while Fields works (DRAFT) */
export function thinkingLine(thinking: string | null): string | null {
  if (thinking === null) return null;
  return thinking === "" ? "Fields is finding who should answer..." : `${thinking} is answering...`;
}

const lanesOf = (roster: readonly Engineer[]) => new Map(roster.map((e) => [e.lane, e]));

/** what the list and the header call a conversation */
export function title(c: Comm, roster: readonly Engineer[]): string {
  if (c.kind === "unified") return "UNIFIED FIELD";
  if (c.kind === "direct") return lanesOf(roster).get(c.members[0])?.name ?? c.name;
  return c.name || c.members.map((l) => lanesOf(roster).get(l)?.name ?? l).join(", ");
}
/** who is in it, in words */
export function who(c: Comm, roster: readonly Engineer[]): string {
  if (c.kind === "unified") return "everyone in the Field";
  const lanes = lanesOf(roster);
  return c.members.map((l) => lanes.get(l)?.name ?? l).join(", ");
}
/** the sprite a conversation wears in the list: its daemon's, the first member's in a group, PACKET's for the whole Field */
export function faceOf(c: Comm, roster: readonly Engineer[]): number {
  if (c.kind === "unified") return 16;
  return lanesOf(roster).get(c.members[0])?.species ?? 16;
}

export type Bubble = {
  id: number; side: "mine" | "theirs" | "notice";
  /** the sender's sprite (a daemon's species), or null for a person */
  species: number | null;
  /** its mood face, when a strong feeling shows through the work mask (the site's /fields/api/faces) */
  mood: Mood | null;
  /** the word for that feeling, which a screen reader says; null when the site sent none */
  feeling: string | null;
  name: string; text: string; at: string; cites: string[];
  /** the sender's name shows on the first of a run from the same sender */
  first: boolean;
};
/** each message as a bubble: mine on the right, a daemon's with its sprite, a notice (how Fields says something failed) between */
export function bubbles(held: readonly Message[], me: string, showing: Showing = { faces: {}, feels: {} }): Bubble[] {
  const { faces, feels } = showing;
  return held.map((m, i) => {
    const before = held[i - 1];
    const side = m.from.kind === "notice" ? "notice" : m.from.kind === "person" && m.from.id === me ? "mine" : "theirs";
    return { id: m.id, side, species: m.from.kind === "daemon" ? m.from.species : null,
             mood: m.from.kind === "daemon" && isMood(faces[m.from.id]) ? faces[m.from.id] as Mood : null,
             feeling: m.from.kind === "daemon" ? feels[m.from.id] ?? null : null, name: m.from.name, text: m.text, at: m.at, cites: m.cites ?? [],
             first: !before || before.from.id !== m.from.id || before.from.kind !== m.from.kind };
  });
}

/** whether the composer may send: words to say, not too many, and nobody still answering (Fields refuses with 409) */
export function canSay(text: string, thinking: string | null): boolean {
  const t = text.trim();
  return t.length > 0 && t.length <= MAX_SAY && thinking === null;
}

/** a new group across Fields is ENTANGLED (Fields refuses one that is not). Only the lead sees the real Fields; for anyone
 *  else every lane reads "Engineering", and Fields says so itself if it minds */
export function entangled(lanes: readonly string[], roster: readonly Engineer[]): boolean {
  const by = lanesOf(roster);
  return new Set(lanes.map((l) => by.get(l)?.field ?? "")).size > 1;
}

/** the roster as the NEW list shows it: working first, then idle, then away; then by name */
export function rosterOrder(roster: readonly Engineer[]): Engineer[] {
  const rank = (e: Engineer) => ({ working: 0, idle: 1, away: 2 } as Record<string, number>)[e.presence?.state ?? ""] ?? 3;
  return [...roster].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}
/** a presence in one word, and its dot's colour (DRAFT) */
export function presenceLook(e: Engineer): { word: string; dot: string } {
  switch (e.presence?.state) {
    case "working": return { word: "working", dot: "#3f9a5a" };
    case "idle": return { word: "idle", dot: "#d1a23a" };
    case "away": return { word: "away", dot: "#9a8f7a" };
    default: return { word: "offline", dot: "#c9c1b0" };
  }
}

/** a time as the bubble shows it: the hour today, the day before then */
export function when(at: string, now: Date = new Date()): string {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return "";
  const hm = d.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
  return d.toDateString() === now.toDateString() ? hm : `${d.toLocaleDateString("en-CA", { month: "short", day: "numeric" })}, ${hm}`;
}
