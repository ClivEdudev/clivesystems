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
