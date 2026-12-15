import { describe, expect, it } from "vitest";
import type { Engineer, Letter, Mailbox } from "../src/relay";
import { boxLine, find, letter, reply, rows, sender } from "../src/letters";

const roster: Engineer[] = [{ lane: "game", species: 1, name: "BOOTROM", field: "Worlds", presence: null, open: 0 }];
const l = (id: number, from: string | null, at: string, read = false, to: string | null = null): Letter =>
  ({ id, thread: 1, from, role: null, to, up: false, kind: "reply", subject: `s${id}`, body: "b", tickets: [], at, status: "inbox", reached: at, read });
const box: Mailbox = { inbox: [l(1, "game", "2026-12-14T10:00:00Z", true), l(2, "ann@example.com", "2026-12-15T10:00:00Z")], company: [],
                       email: [], sent: [l(3, null, "2026-12-15T11:00:00Z", true, "game")], unread: 1, waiting: 2, cap: 5 };

describe("D-MAIL", () => {
  it("knows a letter from a daemon (by its sprite), from the lead, and from a person outside", () => {
    expect(sender("game", roster)).toEqual({ kind: "daemon", name: "BOOTROM", species: 1, lane: "game" });
    expect(sender(null, roster).kind).toBe("you");
    expect(sender("ann@example.com", roster)).toMatchObject({ kind: "person", species: null });
    expect(sender("story", roster)).toMatchObject({ name: "STORY", species: null });
  });
  it("lists the newest first; the sent box by whom it went to", () => {
    expect(rows(box, roster).map((r) => [r.id, r.read])).toEqual([[2, false], [1, true]]);
    expect(rows(box, roster, "sent")[0].from.name).toBe("BOOTROM");
    expect(find(box, 3)?.to).toBe("game");
    expect(find(box, 99)).toBeNull();
  });
  it("writes an answer or a new letter, or says why it cannot go", () => {
    expect(reply(box.inbox[0], "  ")).toBe("Write something first.");
    expect(reply(box.inbox[0], " Thanks. ")).toEqual({ do: "send", re: 1, body: "Thanks." });
    expect(letter("game", "", "x")).toBe("Give it a subject.");
    expect(letter("game", "x".repeat(141), "x")).toMatch(/140/);
    expect(letter("game", "Doors", "How are they?")).toEqual({ do: "send", to: "game", subject: "Doors", body: "How are they?" });
  });
  it("says what waits", () => {
    expect(boxLine(box)).toBe("1 unread. 2 held back by the week's cap of 5.");
    expect(boxLine({ ...box, unread: 0, waiting: 0 })).toBe("Nothing unread.");
  });
});
