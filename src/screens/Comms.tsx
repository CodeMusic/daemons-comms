// FIELDS: every conversation, the whole Field first, each with its daemon's face; NEW to start one.
import { Pressable, View } from "react-native";
import { Daemon, Empty } from "@daemons/kit/components";
import type { Comm, Engineer } from "../relay";
import { faceOf, title, who } from "../talk";
import { Page, PAPER, Small, Words } from "./ui";

export function Comms({ comms, roster, open, start }: { comms: Comm[]; roster: Engineer[]; open: (c: Comm) => void; start: () => void }) {
  return (
    <Page title="FIELDS" right={roster.length ? <Small label="NEW" onPress={start} /> : null}>
      {!comms.length && <Empty here="comms" place="FIELDS" words="Nobody has spoken here yet. Start a conversation with NEW." />}
      {comms.map((c) => (
        <Pressable key={c.id} accessibilityRole="button" onPress={() => open(c)}
          style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: PAPER.bg, borderRadius: PAPER.radius, padding: 12 }}>
          <Daemon id={faceOf(c, roster)} size={44} named={false} />
          <View style={{ flex: 1 }}>
            <Words bold>{title(c, roster)}{c.entangled ? "  ·  ENTANGLED" : ""}</Words>
            <Words dim size={13}>{who(c, roster)}</Words>
          </View>
          <Words dim>{c.kind === "direct" ? "" : c.kind === "group" ? "GROUP" : ""}</Words>
        </Pressable>
      ))}
      <Words dim size={12}>What is said in COMMS stays here: none of it goes to DAEBOOK.</Words>
    </Page>
  );
}
