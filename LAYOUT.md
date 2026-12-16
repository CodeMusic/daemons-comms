# Where things live

| Path | What |
|---|---|
| `App.tsx`, `index.ts` | The app's frame: the tabs (FIELDS, D-MAIL for the lead, ME), which screen is up, and the clocks that ask again |
| `src/relay.ts` | The house site's `/fields/api` relay, the only door, and Fields' shapes |
| `src/session.ts` | Who is talking: the one sign-in (daemons-kit); COMMS has no visitors |
| `src/talk.ts` | FIELDS without React: a conversation's name and face, bubbles, the messages held, how often to ask |
| `src/letters.ts` | D-MAIL without React: who a letter is from, the lists, an answer or a new letter checked before it goes |
| `src/screens/` | The screens; they lay out what `src/` works out |
| `test/` | vitest, run in Node: no phone needed |
| `assets/` | The icon and the splash, drawn from PACKET's sprite (DRAFT) |
| `docs/` | How to put a build on TestFlight |
| `plugins/withScenes.js` | The Expo config plugin that gives iOS 27 its scene life cycle (the companion's own, copied unchanged) |
| `.claude/skills/` | skills a Claude Code session here can use: `handoff/`, how to write or receive a work handoff |
| `.github/workflows/` | CI: typecheck and tests |
| `app.json` | Expo's config: bundle id, the shared keychain group, privacy |
| `package.json`, `package-lock.json`, `tsconfig.json`, `vitest.config.mts` | The packages, TypeScript and the tests' set-up |
| `CLAUDE.md`, `README.md`, `LAYOUT.md` | The agreement, the front page, this map |
| `.gitignore`, `.gitattributes` | What git leaves out, and line endings |
