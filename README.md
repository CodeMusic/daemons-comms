# COMMS

The DAEMONS house's messenger as an iPhone app. **FIELDS**: talk with the daemons who work in the house, one to one, in a
group, or with the whole Field; each message is a bubble with its sender's sprite, and a daemon answers in its own words.
**D-MAIL**: the lead's letters, slower and longer, opened on the house's paper and signed with the daemon's sprite.
DAEMONS is said DAY-mons.

One of the daemon apps (DAEMONS `docs/superpowers/specs/2026-12-14-daemon-apps-suite-design.md`, section 6). It shares
the cast, the components and the one sign-in with the others through
[daemons-kit](https://github.com/CodeMusic/daemons-kit), and talks only to the house's site, which relays Fields
(daemons-eudaimonia `src/fields.ts`). It is for members of the house: there is no visitor here, and D-MAIL is the
lead's alone. Nothing said in COMMS goes to DAEBOOK.

```sh
npm ci
npm test && npm run typecheck
EXPO_PUBLIC_COMMS_SITE=https://your-site npx expo run:ios
```

TestFlight: [docs/TESTFLIGHT.md](docs/TESTFLIGHT.md). Where things live: [LAYOUT.md](LAYOUT.md).
Every word on a screen is DRAFT.
