// The few pieces every screen uses: the page, its tabs, a button, words. The house's paper from the kit, and PACKET's two
// colours (CONTENT's sand, VECTOR's red): COMMS is a messenger, carrying what it cannot read to where it must go.
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { sheetLook } from "@daemons/kit/components";

export const PAPER = sheetLook("paper");
export const INK = PAPER.ink, DIM = "#6b6252", DESK = "#e7e1d2", SAND = "#c6bca8", RED = "#ce4646";

export function Head({ title, back, right }: { title: string; back?: () => void; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10 }}>
      {back && <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={back} hitSlop={12}><Text style={{ fontSize: 22, color: INK, marginRight: 12 }}>‹</Text></Pressable>}
      <Text accessibilityRole="header" numberOfLines={1} style={{ flex: 1, fontSize: 15, fontWeight: "800", letterSpacing: 2, color: INK }}>{title}</Text>
      {right}
    </View>
  );
}

export function Page({ title, back, right, children }: { title: string; back?: () => void; right?: ReactNode; children: ReactNode }) {
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: DESK }}>
      <Head title={title} back={back} right={right} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 12 }}>{children}</ScrollView>
    </SafeAreaView>
  );
}

export function Button({ label, onPress, quiet, disabled }: { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={{ paddingVertical: 12, paddingHorizontal: 16, borderRadius: 9, alignItems: "center", opacity: disabled ? 0.45 : 1,
               backgroundColor: quiet ? "transparent" : INK, borderWidth: 1, borderColor: INK }}>
      <Text style={{ color: quiet ? INK : PAPER.bg, fontWeight: "700", letterSpacing: 1 }}>{label}</Text>
    </Pressable>
  );
}

export const Small = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" onPress={onPress} hitSlop={10}><Text style={{ color: RED, fontWeight: "800", letterSpacing: 1 }}>{label}</Text></Pressable>
);

export const Words = ({ children, dim, size, bold }: { children: ReactNode; dim?: boolean; size?: number; bold?: boolean }) =>
  <Text style={{ color: dim ? DIM : INK, fontSize: size ?? 15, lineHeight: (size ?? 15) * 1.45, fontWeight: bold ? "700" : "400" }}>{children}</Text>;

export const Said = ({ text }: { text: string }) => <Text style={{ color: "#a33", marginVertical: 4 }}>{text}</Text>;

export const field = { borderWidth: 1, borderColor: PAPER.rule, borderRadius: 8, padding: 12, color: INK, backgroundColor: "#fffdf6" } as const;

export type Tab = "fields" | "dmail" | "me";
/** the tabs along the bottom: D-MAIL only for the lead, as the site keeps it */
export function Tabs({ at, lead, unread, go }: { at: Tab; lead: boolean; unread: number; go: (t: Tab) => void }) {
  const tabs: [Tab, string][] = [["fields", "FIELDS"], ...(lead ? [["dmail", unread ? `D-MAIL · ${unread}` : "D-MAIL"] as [Tab, string]] : []), ["me", "ME"]];
  return (
    <SafeAreaView edges={["bottom"]} style={{ flexDirection: "row", backgroundColor: PAPER.bg, borderTopWidth: 1, borderTopColor: PAPER.rule }}>
      {tabs.map(([t, label]) => (
        <Pressable key={t} accessibilityRole="tab" accessibilityState={{ selected: at === t }} onPress={() => go(t)} style={{ flex: 1, paddingVertical: 12, alignItems: "center" }}>
          <Text style={{ fontWeight: "800", letterSpacing: 1.5, color: at === t ? RED : DIM }}>{label}</Text>
        </Pressable>
      ))}
    </SafeAreaView>
  );
}
