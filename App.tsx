// COMMS (the daemon apps, stage 6): FIELDS (a conversation with daemons and people, a bubble per message with its sender's
// sprite) and D-MAIL (the lead's letters, on the house's paper, signed with a sprite). Everything comes through the house
// site's /fields/ relay (src/relay.ts); Fields itself is never reached from outside. Every word DRAFT.
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, AppState, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Refused, type Comm, type Engineer, type Mailbox, type Me as M, type Message, type Showing } from "./src/relay";
import { Sessions, type Session } from "./src/session";
import { entangled, lastId, merge, pollAfter, title } from "./src/talk";
import { find, MAILBOX_EVERY, reply } from "./src/letters";
import { Comms } from "./src/screens/Comms";
import { Letter } from "./src/screens/Letter";
import { Mail, type Box } from "./src/screens/Mail";
import { Me } from "./src/screens/Me";
import { NewComm } from "./src/screens/NewComm";
import { SignIn } from "./src/screens/SignIn";
import { Talk } from "./src/screens/Talk";
import { Write } from "./src/screens/Write";
import { DESK, Page, Said, Tabs, type Tab } from "./src/screens/ui";

type Screen = { at: "list" } | { at: "talk"; comm: Comm } | { at: "new" } | { at: "letter"; id: number } | { at: "write" };
const sessions = new Sessions();

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [me, setMe] = useState<M | null>(null), [roster, setRoster] = useState<Engineer[]>([]), [comms, setComms] = useState<Comm[]>([]);
  const [tab, setTab] = useState<Tab>("fields"), [screen, setScreen] = useState<Screen>({ at: "list" });
  const [held, setHeld] = useState<Message[]>([]), [thinking, setThinking] = useState<string | null>(null), [quiet, setQuiet] = useState(0);
  const [showing, setShowing] = useState<Showing>({ faces: {}, feels: {} });
  const [box, setBox] = useState<Mailbox | null>(null), [show, setShow] = useState<Box>("inbox");
  const [said, setSaid] = useState(""), [busy, setBusy] = useState(false), [awake, setAwake] = useState(true);
  const heldRef = useRef<Message[]>([]); heldRef.current = held;

  useEffect(() => { void sessions.resume().then(setSession).catch(() => setSession(null)); }, []);
  useEffect(() => { const s = AppState.addEventListener("change", (st) => setAwake(st === "active")); return () => s.remove(); }, []);
  const out = useCallback(async () => { await sessions.signOut(); setSession(null); setMe(null); setBox(null); }, []);
  const fail = useCallback((e: unknown) => {
    if (e instanceof Refused && e.status === 401) return void out();
    setSaid(e instanceof Error ? e.message : String(e));
  }, [out]);

  const load = useCallback(async (s: Session) => {
    try {
      const m = await s.relay.me();
      if (!m) return void out();
      setMe(m);
      const [r, c, f] = await Promise.all([s.relay.roster(), s.relay.comms(), s.relay.faces()]);
      setRoster(r); setComms(c); setShowing(f); setSaid("");
      if (m.admin) setBox(await s.relay.mailbox().catch(() => null));
    } catch (e) { fail(e); }
  }, [fail, out]);
  useEffect(() => { if (session) void load(session); }, [session, load]);

  // a conversation is asked again on src/talk.ts's clock, only while it is open and the phone is awake
  const talking = screen.at === "talk" ? screen.comm.id : null;
  useEffect(() => {
    if (!session || !talking || !awake) return;
    const t = setTimeout(async () => {
      try {
        const r = await session.relay.messages(talking, lastId(heldRef.current));
        setHeld((h) => merge(h, r.messages)); setThinking(r.thinking);
        setQuiet((q) => (r.thinking === null && !r.messages.length ? q + 1 : 0));
      } catch (e) { fail(e); setQuiet((q) => q + 1); }
    }, pollAfter(thinking, quiet));
    return () => clearTimeout(t);
  }, [session, talking, awake, thinking, quiet, fail]);
  // the lead's letters, read again each minute
  useEffect(() => {
    if (!session || !me?.admin || !awake) return;
    const t = setInterval(() => { void session.relay.mailbox().then(setBox).catch(() => {}); }, MAILBOX_EVERY);
    return () => clearInterval(t);
  }, [session, me, awake]);

  const act = async <T,>(f: () => Promise<T>, then: (x: T) => void) => {
    setBusy(true); setSaid("");
    try { then(await f()); return true; } catch (e) { fail(e); return false; } finally { setBusy(false); }
  };

  if (session === undefined) return <View style={{ flex: 1, backgroundColor: DESK, justifyContent: "center" }}><ActivityIndicator /></View>;
  if (!session) return <SafeAreaProvider><SignIn sessions={sessions} done={setSession} /></SafeAreaProvider>;
  if (!me) return <SafeAreaProvider><Page title="COMMS">{said ? <Said text={said} /> : <ActivityIndicator />}</Page></SafeAreaProvider>;

  const s = session, lead = me.admin;
  const openComm = (comm: Comm) => { setHeld([]); setThinking(null); setQuiet(0); setScreen({ at: "talk", comm }); };
  const go = (t: Tab) => { setTab(t); setScreen({ at: "list" }); setSaid(""); if (t === "fields") void load(s); };
  let page;
  if (tab === "me") {
    page = <Me who={me.name} lead={lead} privacy={s.relay.privacyUrl()} signOut={() => void out()}
      deleteAccount={(pw) => sessions.deleteAccount(pw).then(() => { setSession(null); setMe(null); })} />;
  } else if (tab === "dmail" && lead && box) {
    if (screen.at === "letter") {
      const l = find(box, screen.id);
      page = l ? <Letter letter={l} roster={roster} busy={busy} back={() => setScreen({ at: "list" })}
        answer={(body) => { const a = reply(l, body); return typeof a === "string" ? (setSaid(a), Promise.resolve(false)) : act(() => s.relay.mail(a), setBox); }} />
        : <Page title="D-MAIL" back={() => setScreen({ at: "list" })}><Said text="That letter is gone." /></Page>;
    } else if (screen.at === "write") {
      page = <Write roster={roster} busy={busy} back={() => setScreen({ at: "list" })}
        send={(to, subject, body) => act(() => s.relay.mail({ do: "send", to, subject: subject.trim(), body: body.trim() }), setBox)} />;
    } else {
      page = <Mail box={box} show={show} roster={roster} pick={setShow} write={() => setScreen({ at: "write" })}
        open={(id) => { setScreen({ at: "letter", id }); const l = find(box, id); if (l && !l.read && show === "inbox") void s.relay.mail({ do: "read", id }).then(setBox).catch(() => {}); }} />;
    }
  } else if (screen.at === "talk") {
    const c = screen.comm;
    page = <Talk name={title(c, roster)} me={me.id} held={held} showing={showing} thinking={thinking} said={said} back={() => { setScreen({ at: "list" }); void load(s); }}
      say={(text) => act(() => s.relay.say(c.id, text), (m) => { setHeld((h) => merge(h, [m])); setThinking(""); setQuiet(0); })} />;
  } else if (screen.at === "new") {
    page = <NewComm roster={roster} busy={busy} back={() => setScreen({ at: "list" })}
      open={(lanes, name) => void act(() => s.relay.open(lanes, lanes.length > 1 ? name : undefined, entangled(lanes, roster)), openComm)} />;
  } else {
    page = <Comms comms={comms} roster={roster} open={openComm} start={() => setScreen({ at: "new" })} />;
  }
  const full = screen.at === "talk" && tab === "fields";
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: DESK }}>
        <View style={{ flex: 1 }}>{page}</View>
        {said && !full ? <View style={{ position: "absolute", left: 16, right: 16, bottom: 80, backgroundColor: "#fff3ec", borderRadius: 8, padding: 10 }}><Said text={said} /></View> : null}
        {!full && <Tabs at={tab} lead={lead} unread={box?.unread ?? 0} go={go} />}
      </View>
    </SafeAreaProvider>
  );
}
