// Who is talking: a member of the house, by the one sign-in (daemons-kit: the shared keychain, "Sign in as @name?"). COMMS
// has no visitors (the apps spec, section 3: Fields for the people let into them, D-MAIL for the lead). The site's address
// is the build's (EXPO_PUBLIC_COMMS_SITE) or the one typed on SIGN IN.
import { keychain, OneSignIn, type Fetch, type KeyStore } from "@daemons/kit/signin";
import { Relay } from "./relay";

/** the team's prefix and the group every daemon app lists in its entitlements (app.json) */
export const ACCESS_GROUP = "DR37K85CJL.com.codemusic.daemons";
export const BUILT_SITE = (process.env.EXPO_PUBLIC_COMMS_SITE ?? "").trim();

export type Session = { relay: Relay; who: string };

export class Sessions {
  readonly signin: OneSignIn;
  constructor(store: KeyStore = keychain(ACCESS_GROUP), private readonly fetch: Fetch = globalThis.fetch as unknown as Fetch) {
    this.signin = new OneSignIn(store, this.fetch, "comms");
  }
  /** this app's own sign-in; null: ask */
  async resume(): Promise<Session | null> {
    const k = await this.signin.kept();
    return k?.tokens.comms ? { relay: new Relay(k.site, k.tokens.comms, this.fetch), who: k.name ?? "" } : null;
  }
  async signIn(site: string, name: string, password: string): Promise<Session> {
    await this.signin.signIn(site, name, password);
    return (await this.resume())!;
  }
  /** the person said yes to "Sign in as @name?" */
  async useFound(): Promise<Session | null> {
    return (await this.signin.useFound()) ? this.resume() : null;
  }
  signOut() { return this.signin.signOutAll(); }
  /** DELETE MY ACCOUNT (App Review 5.1.1(v)): a member's own, with the password again; the kit's, for every app (v0.2.0) */
  deleteAccount(password: string) { return this.signin.deleteAccount(password); }
}
