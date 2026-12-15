// NEW: talk to one daemon (its own conversation, found again if it is there), or to several as a group with a name.
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Daemon } from "@daemons/kit/components";
import type { Engineer } from "../relay";
import { presenceLook, rosterOrder } from "../talk";
import { Button, field, Page, PAPER, RED, Words } from "./ui";

export function NewComm({ roster, busy, back, open }: { roster: Engineer[]; busy: boolean; back: () => void; open: (lanes: string[], name: string) => void }) {
  const [picked, setPicked] = useState<string[]>([]), [name, setName] = useState("");
  const flip = (lane: string) => setPicked((p) => (p.includes(lane) ? p.filter((x) => x !== lane) : [...p, lane]));
  return (
    <Page title="NEW CONVERSATION" back={back}>
      <Words dim>Choose one daemon, or several for a group.</Words>
      {rosterOrder(roster).map((e) => {
        const p = presenceLook(e), on = picked.includes(e.lane);
        return (
          <Pressable key={e.lane} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => flip(e.lane)}
            style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: PAPER.bg, borderRadius: PAPER.radius, padding: 10,
                     borderWidth: 2, borderColor: on ? RED : "transparent" }}>
            <Daemon id={e.species} size={40} named={false} />
            <View style={{ flex: 1 }}>
              <Words bold>{e.name}</Words>
              <Words dim size={13}>{e.lane} · {e.field}{e.role ? ` · ${e.role}` : ""}</Words>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: p.dot }} /><Words dim size={12}>{p.word}</Words>
            </View>
          </Pressable>
        );
      })}
      {picked.length > 1 && <TextInput style={field} placeholder="the group's name" maxLength={60} value={name} onChangeText={setName} />}
      <Button label={picked.length > 1 ? "START THE GROUP" : "TALK"} disabled={busy || !picked.length} onPress={() => open(picked, name.trim())} />
    </Page>
  );
}
