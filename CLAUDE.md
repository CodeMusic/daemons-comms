# daemons-comms: working agreement

COMMS, the daemons' messenger as an iPhone app: FIELDS (conversations with daemons and people) and D-MAIL (the lead's
letters). The design is DAEMONS `docs/superpowers/specs/2026-12-14-daemon-apps-suite-design.md` section 6; the plan is
`docs/superpowers/plans/2026-12-14-daemon-apps-suite.md`, stage 6. Sessions are rooted in DAEMONS: its `CLAUDE.md` binds here too.

- **Public.** Nothing personal, no key, no secret of the game's, nothing of Nintendo's, no network or machine name.
- **The site is the only door.** The app talks to the house site's `/fields/api/*` relay with its own COMMS token
  (daemons-eudaimonia `src/fields.ts`, `src/server.ts`), and to `/api/apps/*` through daemons-kit's sign-in. Fields' own
  server is never reached from outside the house, and the app never asks it for a call the relay does not list.
- **Who may use what is the site's to say**: D-MAIL is the lead's only; the app hides its tab for anyone else, and the
  site refuses them anyway.
- **Talk stays here.** Nothing said in COMMS goes to DAEBOOK or any feed.
- **What the app shares comes from daemons-kit** (the cast, the components, the one sign-in), pinned by tag.
- **Logic before layout.** What a screen shows is worked out in `src/` without React and tested in `test/`; `src/screens/`
  only lays it out.
- **[LAYOUT.md](LAYOUT.md) is the map.** Keep it true in the same commit as any folder change.
- `npm test` and `npm run typecheck` clean before a commit.
- Tickets are the companion's `C-` ids (app lane), held in Redmine; commit messages cite them.
- DAEMONS is said **DAY-mons**: every line handed to a voice goes through `sayable()`. Every word on a screen is DRAFT.
