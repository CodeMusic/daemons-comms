// D-MAIL, for the lead only (as the site keeps it): the letters, newest first; a daemon's signed with its sprite. WRITE for a
// new one. A daemon answers in its own time, so this is read again each minute.
import { Pressable, Text, View } from "react-native";
import { Daemon } from "@daemons/kit/components";
import type { Engineer, Mailbox } from "../relay";
import { boxLine, rows } from "../letters";
import { when } from "../talk";
import { INK, Page, PAPER, RED, Small, Words } from "./ui";

export type Box = "inbox" | "company" | "sent";
const BOXES: [Box, string][] = [["inbox", "TO YOU"], ["company", "THE COMPANY'S"], ["sent", "SENT"]];

export function Mail({ box, show, roster, pick, open, write }:
  { box: Mailbox; show: Box; roster: Engineer[]; pick: (b: Box) => void; open: (id: number) => void; write: () => void }) {
  const list = rows(box, roster, show);
  return (
    <Page title="D-MAIL" right={<Small label="WRITE" onPress={write} />}>
      <Words dim>{boxLine(box)}</Words>
      <View style={{ flexDirection: "row", gap: 16 }}>
        {BOXES.map(([b, label]) => (
          <Pressable key={b} accessibilityRole="tab" accessibilityState={{ selected: show === b }} onPress={() => pick(b)}>
            <Words bold={show === b} dim={show !== b} size={13}>{label}</Words>
          </Pressable>
        ))}
      </View>
      {!list.length && <Words dim>No letters here.</Words>}
      {list.map((r) => (
        <Pressable key={r.id} accessibilityRole="button" onPress={() => open(r.id)}
          style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: PAPER.bg, borderRadius: PAPER.radius, padding: 12,
                   borderLeftWidth: 4, borderLeftColor: r.read ? PAPER.bg : RED }}>
          {r.from.species !== null ? <Daemon id={r.from.species} size={40} named={false} />
            : <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: INK, alignItems: "center", justifyContent: "center" }}>
                <Text style={{ color: PAPER.bg, fontWeight: "800" }}>{r.from.name.slice(0, 1).toUpperCase()}</Text></View>}
          <View style={{ flex: 1 }}>
            <Words bold={!r.read}>{r.subject}</Words>
            <Words dim size={13}>{show === "sent" ? "to " : ""}{r.from.name} · {r.kind} · {when(r.at)}</Words>
          </View>
        </Pressable>
      ))}
    </Page>
  );
}
