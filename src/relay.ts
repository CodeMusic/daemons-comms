// The site's /fields/ relay, the only door (the apps plan 6.2): COMMS asks Fields through the house's site with its own app
// token, and the site asks Fields as that person. Fields' own server is never reached from outside the house. The shapes
// are Fields' own (daemons-eudaimonia fields/src: store.ts, eudaimonia.ts, dmail/letters.ts). Handed a fetch, so the tests run
// without a phone.
import type { Fetch } from "@daemons/kit/signin";

export type Me = { id: string; name: string; admin: boolean; level: string | null };
export type Presence = { state: string; seen: string | null } | null;
/** a lane with a daemon in it; field and role are the lead's to see (everyone else sees "Engineering") */
export type Engineer = { lane: string; species: number; name: string; field: string; presence: Presence; role?: string; open: number };
export type Kind = "direct" | "group" | "unified";
/** a conversation; members are lanes, and a unified one's [] means everyone */
export type Comm = { id: string; owner: string; name: string; kind: Kind; members: string[]; entangled: boolean; band: string; via: string; made: string };
export type From = { kind: "person" | "daemon" | "notice"; id: string; name: string; species: number | null };
export type Draft = { emails: string[]; subject: string; body: string; status: "open" | "sent" | "dropped" };
export type Message = { id: number; comm: string; from: From; text: string; at: string; mode: "fields" | "dmail"; cites: string[]; draft?: Draft };
/** null: nobody is answering; "": Fields is choosing who answers; a name: that daemon is answering */
export type Messages = { thinking: string | null; messages: Message[] };

/** how the daemons feel at work, by lane: a face to draw, and the word for it (T-831) */
export type Showing = { faces: Record<string, string>; feels: Record<string, string> };
export type LetterKind = "request" | "feedback" | "complaint" | "compliment" | "rung-request" | "reply";
export type Letter = { id: number; thread: number; from: string | null; role: string | null; to: string | null; up: boolean; kind: LetterKind;
                       subject: string; body: string; tickets: string[]; at: string; status: string; reached: string | null; read: boolean };
/** the lead's whole mailbox, as every D-MAIL call answers it */
export type Mailbox = { inbox: Letter[]; company: Letter[]; email: Letter[]; sent: Letter[]; unread: number; waiting: number; cap: number };
export type MailDo =
  | { do: "send"; to: string; subject: string; body: string }
  | { do: "send"; re: number; body: string }
  | { do: "read"; id: number };

export class Refused extends Error { constructor(message: string, readonly status: number) { super(message); } }

const ID = /^[0-9a-f-]{36}$/;

export class Relay {
  constructor(readonly site: string, private readonly token: string, private readonly fetch: Fetch) {}
  private get base() { return this.site.replace(/\/+$/, ""); }
  /** PRIVACY (App Review 5.1.1(i)): the site's own page */
  privacyUrl() { return `${this.base}/privacy`; }

  private async call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { authorization: `Bearer ${this.token}` };
    if (body !== undefined) headers["content-type"] = "application/json";
    const r = await this.fetch(`${this.base}/fields/api${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const j = (await r.json().catch(() => ({}))) as Record<string, unknown>;
    if (r.status !== 200 && r.status !== 202) throw new Refused(String(j.error ?? words(r.status)), r.status);
    return j as T;
  }
  private comm(id: string) {
    if (!ID.test(id)) throw new Refused("That is not a conversation.", 400);
    return `/comms/${id}`;
  }

  me() { return this.call<{ account: Me | null }>("GET", "/me").then((r) => r.account); }
  roster() { return this.call<{ roster: Engineer[] }>("GET", "/roster").then((r) => r.roster ?? []); }
  comms() { return this.call<{ comms: Comm[] }>("GET", "/comms").then((r) => r.comms ?? []); }
  /** one lane hands back its direct conversation, so asking twice is safe; two or more make a new group */
  open(members: string[], name?: string, entangled = false) {
    return this.call<{ comm: Comm }>("POST", "/comms", { members, ...(name ? { name } : {}), entangled }).then((r) => r.comm);
  }
  async messages(id: string, after = 0) {
    return this.call<Messages>("GET", `${this.comm(id)}/messages${after > 0 ? `?after=${Math.floor(after)}` : ""}`);
  }
  /** Fields answers at once with the person's own message; the daemons' answers are written in later, each whole */
  async say(id: string, text: string) { return this.call<{ message: Message }>("POST", `${this.comm(id)}/messages`, { text }).then((r) => r.message); }
  /** each lane's mood face at work, the site's own answer beside Fields' (a face only when a strong feeling leaks
   *  through the work mask), and the word for that feeling (T-831: the shared words, chosen by the site); a site without
   *  either answers nothing, and the bubbles go without */
  faces(): Promise<Showing> {
    return this.call<Partial<Showing>>("GET", "/faces").then((r) => ({ faces: r.faces ?? {}, feels: r.feels ?? {} })).catch(() => ({ faces: {}, feels: {} }));
  }
  /** D-MAIL, the lead's only (the site refuses anyone else) */
  mailbox() { return this.call<Mailbox>("GET", "/dmail"); }
  mail(action: MailDo) { return this.call<Mailbox>("POST", "/dmail", action); }
}

/** what a status says when Fields gives no words of its own (DRAFT) */
export function words(status: number): string {
  if (status === 401) return "Sign in again.";
  if (status === 403) return "That is not yours to open.";
  if (status === 409) return "Someone is still answering. Wait for them.";
  if (status === 502 || status === 503) return "Fields is not answering just now.";
  return `Fields answered ${status}.`;
}
