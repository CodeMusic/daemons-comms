// One conversation: a bubble per message, a daemon's with its sprite beside it; the line that says who is answering; the
// box to say something. App.tsx asks Fields again on the clock src/talk.ts sets.
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Daemon } from "@daemons/kit/components";
import { bubbles, canSay, MAX_SAY, thinkingLine, when } from "../talk";
import type { Message, Showing } from "../relay";
import { DESK, DIM, field, Head, INK, PAPER, RED, Said } from "./ui";

export function Talk({ name, me, held, showing, thinking, said, back, say }:
  { name: string; me: string; held: Message[]; showing: Showing; thinking: string | null; said: string; back: () => void; say: (text: string) => Promise<boolean> }) {
  const [text, setText] = useState(""), scroll = useRef<ScrollView>(null);
  const list = bubbles(held, me, showing), line = thinkingLine(thinking);
  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50); }, [held.length, line]);
  const send = async () => { if (await say(text.trim())) setText(""); };
  return (
    <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: DESK }}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Head title={name} back={back} />
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 12, gap: 6 }}>
          {list.map((b) => b.side === "notice" ? (
            <Text key={b.id} style={{ alignSelf: "center", color: DIM, fontSize: 12, fontStyle: "italic", textAlign: "center", marginVertical: 6 }}>{b.text}</Text>
          ) : (
            <View key={b.id} style={{ flexDirection: "row", justifyContent: b.side === "mine" ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 6, marginTop: b.first ? 8 : 0 }}>
              {b.side === "theirs" && <View style={{ width: 36 }}>{b.first && b.species !== null ? <Daemon id={b.species} size={36} mood={b.mood} feeling={b.feeling} named={false} /> : null}</View>}
              <View style={{ maxWidth: "78%", backgroundColor: b.side === "mine" ? INK : PAPER.bg, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12,
                             borderBottomRightRadius: b.side === "mine" ? 4 : 14, borderBottomLeftRadius: b.side === "mine" ? 14 : 4 }}>
                {b.side === "theirs" && b.first && <Text style={{ color: RED, fontWeight: "800", fontSize: 12, marginBottom: 2 }}>{b.name}</Text>}
                <Text selectable style={{ color: b.side === "mine" ? PAPER.bg : INK, fontSize: 15, lineHeight: 21 }}>{b.text}</Text>
                <Text style={{ color: b.side === "mine" ? "#bdb5a2" : DIM, fontSize: 11, marginTop: 2 }}>
                  {when(b.at)}{b.cites.length ? `  ·  ${b.cites.join(", ")}` : ""}
                </Text>
              </View>
            </View>
          ))}
          {line && <Text style={{ color: DIM, fontStyle: "italic", marginTop: 8 }}>{line}</Text>}
        </ScrollView>
        {said ? <View style={{ paddingHorizontal: 12 }}><Said text={said} /></View> : null}
        <View style={{ flexDirection: "row", gap: 8, padding: 10, borderTopWidth: 1, borderTopColor: PAPER.rule, backgroundColor: PAPER.bg }}>
          <TextInput style={[field, { flex: 1, maxHeight: 120 }]} multiline placeholder="Say something" maxLength={MAX_SAY} value={text} onChangeText={setText} />
          <Pressable accessibilityRole="button" accessibilityLabel="Send" disabled={!canSay(text, thinking)} onPress={send}
            style={{ justifyContent: "center", paddingHorizontal: 14, borderRadius: 9, backgroundColor: RED, opacity: canSay(text, thinking) ? 1 : 0.4 }}>
            <Text style={{ color: "#fff", fontWeight: "800", letterSpacing: 1 }}>SEND</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
