// D-MAIL, worked out without React: the lead's letters, each from a daemon (signed with its sprite), from the lead, or from a
// person outside; what a letter's kind is called; and the answer and the new letter a person may write. Letters are slow:
// a daemon answers in its own time, so the box is read again each minute, as the site's page does. Every word DRAFT.
import type { Engineer, Letter, Mailbox, MailDo } from "./relay";

export const MAILBOX_EVERY = 60_000;
export const MAX_SUBJECT = 140, MAX_BODY = 8000;

export type Sender = { kind: "you" | "daemon" | "person"; name: string; species: number | null; lane: string | null };
/** who a letter is from: null is the lead, a lane is its daemon, an address is a person outside */
export function sender(from: string | null, roster: readonly Engineer[]): Sender {
  if (from === null) return { kind: "you", name: "YOU", species: null, lane: null };
  if (from.includes("@")) return { kind: "person", name: from, species: null, lane: null };
  const e = roster.find((x) => x.lane === from);
  return { kind: "daemon", name: e?.name ?? from.toUpperCase(), species: e?.species ?? null, lane: from };
}

const KIND_WORDS: Record<string, string> = {
  request: "A REQUEST", feedback: "FEEDBACK", complaint: "A COMPLAINT", compliment: "A COMPLIMENT", "rung-request": "ASKING FOR A RUNG", reply: "A REPLY",
};
export const kindWords = (k: string) => KIND_WORDS[k] ?? k.toUpperCase();

export type Row = { id: number; from: Sender; subject: string; kind: string; at: string; read: boolean; box: "inbox" | "company" | "sent" };
/** the list: the letters to the lead first, newest first; the company's letters (lanes to lanes, not sent up) after */
export function rows(box: Mailbox, roster: readonly Engineer[], show: "inbox" | "company" | "sent" = "inbox"): Row[] {
  const list = show === "inbox" ? box.inbox : show === "company" ? box.company : box.sent;
  return [...(list ?? [])].sort((a, b) => b.at.localeCompare(a.at))
    .map((l) => ({ id: l.id, from: sender(show === "sent" ? l.to : l.from, roster), subject: l.subject || "(no subject)", kind: kindWords(l.kind),
                   at: l.at, read: show !== "inbox" || l.read, box: show }));
}
/** one letter, from whichever box holds it */
export function find(box: Mailbox, id: number): Letter | null {
  return [...(box.inbox ?? []), ...(box.company ?? []), ...(box.sent ?? [])].find((l) => l.id === id) ?? null;
}

/** an answer to a letter, or why it cannot go yet */
export function reply(to: Letter, body: string): MailDo | string {
  const b = body.trim();
  if (!b) return "Write something first.";
  if (b.length > MAX_BODY) return `A letter holds ${MAX_BODY} characters.`;
  return { do: "send", re: to.id, body: b };
}
/** a new letter to a daemon's lane, or why it cannot go yet */
export function letter(lane: string, subject: string, body: string): MailDo | string {
  const s = subject.trim(), b = body.trim();
  if (!lane) return "Choose who it is to.";
  if (!s) return "Give it a subject.";
  if (s.length > MAX_SUBJECT) return `A subject holds ${MAX_SUBJECT} characters.`;
  if (!b) return "Write something first.";
  if (b.length > MAX_BODY) return `A letter holds ${MAX_BODY} characters.`;
  return { do: "send", to: lane, subject: s, body: b };
}

/** the line under D-MAIL's title: what waits, and what the week's cap holds back */
export function boxLine(box: Mailbox): string {
  const u = box.unread ?? 0, w = box.waiting ?? 0;
  const read = u ? `${u} unread` : "Nothing unread";
  return w ? `${read}. ${w} held back by the week's cap of ${box.cap}.` : `${read}.`;
}
