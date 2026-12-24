import { describe, expect, it } from "vitest";
import type { Comm, Engineer, Message } from "../src/relay";
import { bubbles, canSay, entangled, faceOf, lastId, merge, pollAfter, rosterOrder, thinkingLine, title, who } from "../src/talk";

const eng = (lane: string, species: number, name: string, field = "Worlds", state = "idle"): Engineer =>
  ({ lane, species, name, field, presence: { state, seen: null }, open: 0 });
const roster = [eng("game", 1, "BOOTROM", "Worlds", "working"), eng("art", 9, "ARTSAI", "Companions", "away"), eng("ops", 4, "SENTRY", "Platform", "offline")];
const comm = (kind: Comm["kind"], members: string[], name = ""): Comm => ({ id: "c", owner: "a1", name, kind, members, entangled: false, band: "engineering", via: "web", made: "" });
const msg = (id: number, kind: "person" | "daemon" | "notice", fromId: string, name: string, species: number | null = null): Message =>
  ({ id, comm: "c", from: { kind, id: fromId, name, species }, text: `m${id}`, at: "2026-12-15T13:00:00Z", mode: "fields", cites: [] });

describe("a conversation", () => {
  it("is called by its daemon, its group's name, or the whole Field, and wears that face", () => {
    expect(title(comm("direct", ["art"], "art"), roster)).toBe("ARTSAI");
    expect(faceOf(comm("direct", ["art"]), roster)).toBe(9);
    expect(title(comm("group", ["game", "art"], "Doors"), roster)).toBe("Doors");
    expect(title(comm("group", ["game", "art"]), roster)).toBe("BOOTROM, ARTSAI");
    expect(title(comm("unified", []), roster)).toBe("UNIFIED FIELD");
    expect(who(comm("unified", []), roster)).toBe("everyone in the Field");
    expect(faceOf(comm("unified", []), roster)).toBe(16);
  });
  it("holds each message once, in Fields' order, and asks after the newest", () => {
    const held = merge([msg(41, "person", "a1", "Ann")], [msg(44, "daemon", "game", "BOOTROM", 1), msg(41, "person", "a1", "Ann")]);
    expect(held.map((m) => m.id)).toEqual([41, 44]);
    expect(lastId(held)).toBe(44);
    expect(lastId([])).toBe(0);
  });
  it("draws mine on the right, a daemon with its sprite, a notice between, and names the first of a run", () => {
    const b = bubbles([msg(1, "person", "a1", "Ann"), msg(2, "daemon", "game", "BOOTROM", 1), msg(3, "daemon", "game", "BOOTROM", 1),
                       msg(4, "notice", "fields", "FIELDS"), msg(5, "person", "a2", "Bo")], "a1");
    expect(b.map((x) => x.side)).toEqual(["mine", "theirs", "theirs", "notice", "theirs"]);
    expect(b.map((x) => x.species)).toEqual([null, 1, 1, null, null]);
    expect(b.map((x) => x.first)).toEqual([true, true, false, true, true]);
    const f = bubbles([msg(2, "daemon", "game", "BOOTROM", 1), msg(6, "daemon", "art", "ARTSAI", 9)], "a1", { faces: { game: "sad", art: "nonsense" }, feels: { game: "lonely" } });
    expect(f.map((x) => x.mood)).toEqual(["sad", null]);
    expect(f.map((x) => x.feeling)).toEqual(["lonely", null]);
  });
  it("asks every second while someone answers, then less often as the room stays quiet", () => {
    expect(pollAfter("", 0)).toBe(1000);
    expect(pollAfter("BOOTROM", 40)).toBe(1000);
    expect(pollAfter(null, 3)).toBe(4000);
    expect(pollAfter(null, 15)).toBe(15000);
    expect(thinkingLine(null)).toBeNull();
    expect(thinkingLine("BOOTROM")).toBe("BOOTROM is answering...");
  });
  it("sends only words, not too many, and not while someone is still answering", () => {
    expect(canSay("  ", null)).toBe(false);
    expect(canSay("hello", "BOOTROM")).toBe(false);
    expect(canSay("x".repeat(4001), null)).toBe(false);
    expect(canSay("hello", null)).toBe(true);
  });
  it("calls a group across Fields entangled; lists the working first", () => {
    expect(entangled(["game", "art"], roster)).toBe(true);
    expect(entangled(["game"], roster)).toBe(false);
    expect(rosterOrder(roster).map((e) => e.lane)).toEqual(["game", "art", "ops"]);
  });
});
