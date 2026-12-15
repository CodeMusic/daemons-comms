// ME: who is signed in, the privacy page, signing out, deleting one's own account (App Review 5.1.1(v)), and the other apps.
import { useState } from "react";
import { Alert, Linking, TextInput, View } from "react-native";
import { MoreApps, Sheet } from "@daemons/kit/components";
import { Button, field, Page, Said, Words } from "./ui";

export function Me({ who, lead, privacy, signOut, deleteAccount }:
  { who: string; lead: boolean; privacy: string; signOut: () => void; deleteAccount: (password: string) => Promise<void> }) {
  const [deleting, setDeleting] = useState(false), [password, setPassword] = useState(""), [said, setSaid] = useState("");
  const ask = () => Alert.alert("Delete your account?", "Your account goes, on every daemon app. This cannot be undone.", [
    { text: "Keep it", style: "cancel" },
    { text: "Delete", style: "destructive", onPress: () => { void deleteAccount(password).catch((e) => setSaid(e instanceof Error ? e.message : String(e))); } },
  ]);
  return (
    <Page title="ME">
      <Sheet>
        <Words bold>@{who}</Words>
        <Words dim>{lead ? "The lead: Fields and D-MAIL." : "A member: the Fields you are let into."}</Words>
      </Sheet>
      <Button label="PRIVACY, AND WHO TO WRITE TO" quiet onPress={() => void Linking.openURL(privacy)} />
      <Button label="SIGN OUT" quiet onPress={signOut} />
      {!lead && (deleting ? (
        <View style={{ gap: 8 }}>
          <TextInput style={field} placeholder="your password, to be sure" secureTextEntry value={password} onChangeText={setPassword} />
          <Button label="DELETE MY ACCOUNT" disabled={!password} onPress={ask} />
          <Button label="NOT NOW" quiet onPress={() => { setDeleting(false); setPassword(""); }} />
        </View>
      ) : <Button label="DELETE MY ACCOUNT" quiet onPress={() => setDeleting(true)} />)}
      {said ? <Said text={said} /> : null}
      <MoreApps here="comms" />
    </Page>
  );
}
