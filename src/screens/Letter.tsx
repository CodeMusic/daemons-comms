// A letter, opened on the house's paper and signed with its daemon's sprite; an answer written under it.
import { useState } from "react";
import { TextInput, View } from "react-native";
import { Daemon, Sheet } from "@daemons/kit/components";
import type { Engineer, Letter as L } from "../relay";
import { kindWords, MAX_BODY, sender } from "../letters";
import { when } from "../talk";
import { Button, field, Page, Said, Words } from "./ui";

export function Letter({ letter, roster, busy, back, answer }:
  { letter: L; roster: Engineer[]; busy: boolean; back: () => void; answer: (body: string) => Promise<boolean> }) {
  const [body, setBody] = useState(""), [said, setSaid] = useState("");
  const from = sender(letter.from, roster), to = letter.to ? sender(letter.to, roster) : null;
  const mine = from.kind === "you";
  return (
    <Page title={kindWords(letter.kind)} back={back}>
      <Sheet>
        <View style={{ gap: 10 }}>
          <Words dim size={13}>{when(letter.at)}{letter.tickets.length ? `  ·  ${letter.tickets.join(", ")}` : ""}</Words>
          <Words bold size={18}>{letter.subject || "(no subject)"}</Words>
          {mine && to && <Words dim>To {to.name}</Words>}
          <Words>{letter.body}</Words>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 }}>
            {from.species !== null && <Daemon id={from.species} size={48} named={false} />}
            <Words bold>{mine ? "You" : from.name}</Words>
          </View>
        </View>
      </Sheet>
      {!mine && (
        <View style={{ gap: 8 }}>
          <TextInput style={[field, { minHeight: 110 }]} multiline placeholder={`Answer ${from.name}`} maxLength={MAX_BODY} value={body} onChangeText={setBody} />
          <Button label="SEND THE ANSWER" disabled={busy || !body.trim()} onPress={async () => { setSaid(""); if (await answer(body)) { setBody(""); setSaid("Sent."); } }} />
          {said ? <Words dim>{said}</Words> : null}
          {from.kind === "person" && <Said text="A person outside: your answer is emailed to them." />}
        </View>
      )}
    </Page>
  );
}
