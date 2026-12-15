// WRITE: a new letter to one daemon's lane, with a subject. It answers in its own time.
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { Daemon } from "@daemons/kit/components";
import type { Engineer } from "../relay";
import { letter, MAX_BODY, MAX_SUBJECT } from "../letters";
import { rosterOrder } from "../talk";
import { Button, field, Page, RED, Said, Words } from "./ui";

export function Write({ roster, busy, back, send }: { roster: Engineer[]; busy: boolean; back: () => void; send: (lane: string, subject: string, body: string) => Promise<boolean> }) {
  const [lane, setLane] = useState(""), [subject, setSubject] = useState(""), [body, setBody] = useState(""), [said, setSaid] = useState("");
  const go = async () => {
    const l = letter(lane, subject, body);
    if (typeof l === "string") return setSaid(l);
    setSaid("");
    if (await send(lane, subject, body)) back();
  };
  return (
    <Page title="A NEW LETTER" back={back}>
      <Words dim>To</Words>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {rosterOrder(roster).map((e) => (
          <Pressable key={e.lane} accessibilityRole="radio" accessibilityState={{ selected: lane === e.lane }} onPress={() => setLane(e.lane)}
            style={{ alignItems: "center", padding: 6, borderRadius: 10, borderWidth: 2, borderColor: lane === e.lane ? RED : "transparent" }}>
            <Daemon id={e.species} size={44} named={false} /><Words size={11} bold>{e.name}</Words>
          </Pressable>
        ))}
      </View>
      <TextInput style={field} placeholder="subject" maxLength={MAX_SUBJECT} value={subject} onChangeText={setSubject} />
      <TextInput style={[field, { minHeight: 160 }]} multiline placeholder="the letter" maxLength={MAX_BODY} value={body} onChangeText={setBody} />
      <Button label="SEND" disabled={busy} onPress={go} />
      {said ? <Said text={said} /> : null}
    </Page>
  );
}
