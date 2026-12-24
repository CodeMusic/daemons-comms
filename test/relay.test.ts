import { describe, expect, it, vi } from "vitest";
vi.mock("expo-secure-store", () => ({}));
import { Refused, Relay, words } from "../src/relay";
import { Sessions } from "../src/session";

type Call = { url: string; method: string; headers: Record<string, string>; body?: string };
function fake(answer: (c: Call) => { status: number; body: unknown }) {
  const calls: Call[] = [];
  const fetch = vi.fn(async (url: string, init: { method: string; headers: Record<string, string>; body?: string }) => {
    const c = { url, ...init }; calls.push(c);
    const a = answer(c);
    return { status: a.status, json: async () => a.body };
  });
  return { calls, fetch };
}
const ID = "3f2b8c1e-0000-4000-8000-000000000001";

describe("the relay, the only door", () => {
  it("asks the site's /fields/api with this app's token and nothing else", async () => {
    const f = fake(() => ({ status: 200, body: { roster: [{ lane: "game", species: 1, name: "BOOTROM" }] } }));
    const r = new Relay("https://house.example/", "eua_x", f.fetch);
    expect((await r.roster())[0].name).toBe("BOOTROM");
    expect(f.calls[0].url).toBe("https://house.example/fields/api/roster");
    expect(f.calls[0].headers).toEqual({ authorization: "Bearer eua_x" });
  });
  it("pages a conversation by the last id held, and takes Fields' 202 for a message said", async () => {
    const f = fake((c) => (c.method === "POST" ? { status: 202, body: { message: { id: 9, text: "hi" } } } : { status: 200, body: { thinking: null, messages: [] } }));
    const r = new Relay("https://h", "t", f.fetch);
    await r.messages(ID, 41);
    expect(f.calls[0].url).toBe(`https://h/fields/api/comms/${ID}/messages?after=41`);
    await r.messages(ID);
    expect(f.calls[1].url).toBe(`https://h/fields/api/comms/${ID}/messages`);
    expect((await r.say(ID, "hi")).id).toBe(9);
    expect(JSON.parse(f.calls[2].body!)).toEqual({ text: "hi" });
    expect(f.calls[2].headers["content-type"]).toBe("application/json");
  });
  it("never puts anything but a conversation's id in its path", async () => {
    const f = fake(() => ({ status: 200, body: {} }));
    await expect(new Relay("https://h", "t", f.fetch).messages("../dmail")).rejects.toBeInstanceOf(Refused);
    expect(f.calls).toHaveLength(0);
  });
  it("opens a direct conversation by its lane, a group with its name and whether it is entangled", async () => {
    const f = fake(() => ({ status: 200, body: { comm: { id: ID } } }));
    const r = new Relay("https://h", "t", f.fetch);
    await r.open(["game"]);
    await r.open(["game", "art"], "Doors", true);
    expect(f.calls.map((c) => JSON.parse(c.body!))).toEqual([{ members: ["game"], entangled: false }, { members: ["game", "art"], name: "Doors", entangled: true }]);
  });
  it("says Fields' own words when it refuses, and plain ones when it has none", async () => {
    const f = fake((c) => (c.url.endsWith("dmail") ? { status: 403, body: {} } : { status: 409, body: { error: "BOOTROM is still answering." } }));
    const r = new Relay("https://h", "t", f.fetch);
    await expect(r.say(ID, "x")).rejects.toMatchObject({ message: "BOOTROM is still answering.", status: 409 });
    await expect(r.mailbox()).rejects.toMatchObject({ message: words(403), status: 403 });
  });
  it("reads the faces the site keeps beside Fields, and goes without when it has none", async () => {
    const f = fake(() => ({ status: 200, body: { faces: { game: "sad" }, feels: { game: "lonely" } } }));
    expect(await new Relay("https://h", "t", f.fetch).faces()).toEqual({ faces: { game: "sad" }, feels: { game: "lonely" } });
    expect(f.calls[0].url).toBe("https://h/fields/api/faces");
    expect(await new Relay("https://h", "t", fake(() => ({ status: 404, body: {} })).fetch).faces()).toEqual({ faces: {}, feels: {} });
    expect(await new Relay("https://h", "t", fake(() => ({ status: 200, body: { faces: { game: "sad" } } })).fetch).faces()).toEqual({ faces: { game: "sad" }, feels: {} });
  });
  it("D-MAIL's every answer is the whole mailbox", async () => {
    const box = { inbox: [], company: [], email: [], sent: [], unread: 0, waiting: 0, cap: 5 };
    const f = fake(() => ({ status: 200, body: box }));
    expect(await new Relay("https://h", "t", f.fetch).mail({ do: "read", id: 7 })).toEqual(box);
    expect(JSON.parse(f.calls[0].body!)).toEqual({ do: "read", id: 7 });
  });
});

function store(start: unknown = null) {
  let v: string | null = start === null ? null : JSON.stringify(start);
  return { get: async () => v, set: async (x: string) => { v = x; }, remove: async () => { v = null; }, now: () => (v ? JSON.parse(v) : null) };
}
const nofetch = async () => { throw new Error("no call expected"); };

describe("who is talking", () => {
  it("asks when nothing is kept, and on another app's token (that is asked first)", async () => {
    expect(await new Sessions(store(), nofetch).resume()).toBeNull();
    expect(await new Sessions(store({ site: "https://h", name: "chris", avatar: null, tokens: { daebook: "eua_d" } }), nofetch).resume()).toBeNull();
  });
  it("resumes a member by COMMS's own token", async () => {
    const s = await new Sessions(store({ site: "https://h", name: "chris", avatar: null, tokens: { comms: "eua_c" } }), nofetch).resume();
    expect(s?.who).toBe("chris");
    expect(s?.relay.site).toBe("https://h");
  });
  it("deletes a member's own account with the password again, then lets every token go", async () => {
    const st = store({ site: "https://h/", name: "ash", avatar: null, tokens: { comms: "eua_c", daebook: "eua_d" } });
    const f = fake((c) => (JSON.parse(c.body!).password === "right" ? { status: 200, body: { ok: true } } : { status: 401, body: { error: "That password doesn't match." } }));
    const s = new Sessions(st, f.fetch);
    await expect(s.deleteAccount("wrong")).rejects.toThrow("That password doesn't match.");
    expect(st.now().tokens.comms).toBe("eua_c");
    await s.deleteAccount("right");
    expect(f.calls[1].url).toBe("https://h/api/apps/delete-account");
    expect(f.calls[1].headers.authorization).toBe("Bearer eua_c");
    expect(st.now()?.tokens?.comms).toBeUndefined();
  });
});
