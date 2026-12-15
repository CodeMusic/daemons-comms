# Putting COMMS on TestFlight

On the Mac, signed in to Xcode with the team's Apple account.

1. App Store Connect: make the app, bundle id `com.codemusic.comms`, name "COMMS" (DRAFT).
2. The bundle id needs the **Keychain Sharing** capability with the group `com.codemusic.daemons` (every daemon app
   lists the same group, so one sign-in reaches them all). `app.json` already asks for it.
3. Build:
   ```sh
   npm ci
   EXPO_PUBLIC_COMMS_SITE=https://your-site npx expo prebuild -p ios --clean
   open ios/*.xcworkspace
   ```
   In Xcode: the scheme in Release, Any iOS Device, Product > Archive, then Distribute App > TestFlight.
4. Raise `ios.buildNumber` in `app.json` before the next upload.

The site's address can also be typed on SIGN IN, so a build without one still works.

COMMS is for members of the house, not the public: on the App Store it goes out as an **unlisted** app (DAEMONS
`docs/app-store.md`), or stays on TestFlight for the people let in.
