# Vaqt for Android

Trusted Web Activity wrapper around https://clivesystems.netlify.app/vaqt/ (package `uz.clive.vaqt`),
generated with Bubblewrap. The app shows the live Vaqt full-screen, works offline through Vaqt's
service worker and syncs through c-ID. It updates whenever the site updates; rebuild only to change
the icon, name or version.

The site proves it owns the app with `public/.well-known/assetlinks.json` (the signing key's SHA-256).
Without that file Android shows a browser bar at the top.

## Rebuild
1. Android SDK (platform 36, build-tools 35) and JDK 17+; set `sdk.dir` in `local.properties`.
2. Bump `versionCode` / `versionName` in `app/build.gradle`.
3. `./gradlew assembleRelease`
4. Sign with the same key (`vaqt-release.keystore`, alias `vaqt`; never committed):
   `zipalign -p 4 app/build/outputs/apk/release/app-release-unsigned.apk aligned.apk`
   `apksigner sign --ks vaqt-release.keystore --ks-key-alias vaqt --out Vaqt.apk aligned.apk`

Lose the key and installed copies can't be updated: keep it safe.

## Building with GitHub (no key on your computer)
Add two repository secrets once (Settings → Secrets and variables → Actions):
`VAQT_KEYSTORE_B64` (base64 of the keystore) and `VAQT_KEYSTORE_PASSWORD`.
Then Actions → "Vaqt Android build" → Run workflow, with a new version name and a higher version code.
The signed APK appears as a download on the run. The workflow refuses to finish if the APK isn't signed with Vaqt's key.

## Released builds
| Version | SHA-256 of the APK |
|---|---|
| 1.0.0 (code 1) | `532e37b54d7eb79674750c70144a999a9ce8e47fbc19541b8addc8e61ecd81d2` |

Signing key fingerprint (must match `public/.well-known/assetlinks.json`):
`F3:49:57:15:D6:78:92:9A:EF:18:A1:7C:9C:2E:03:CD:0E:22:7C:FA:63:B6:82:20:79:B6:41:C3:82:F8:46:D1`
