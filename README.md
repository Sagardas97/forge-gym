# Forge Gym

[Source available · Noncommercial](#license)

An offline workout log for Android 8 and newer. Keep Android System WebView up to date. No account, analytics SDK or internet permission.

<img src="docs/train.png" width="23%" alt="Routine and weekly goal"> <img src="docs/log.png" width="23%" alt="Workout in progress"> <img src="docs/guide.png" width="23%" alt="Exercise technique"> <img src="docs/progress.png" width="23%" alt="Weekly progress chart">

Screenshots use simulated workout history. New installations start empty with five editable templates.

## Your first session

1. Select a day. Use **Edit day** to rename or reorder. Tap a photo for instructions or the pencil to change sets, reps and rest. Browse the movement library or add your own activity.
2. Tap **Start workout**. Time a warm-up or enter minutes and optional km. Enter kg and reps for strength sets. Checking a set starts rest and carries its load into remaining empty rows. Tap a checked set again to correct it.
3. **Finish** keeps checked sets and advances the routine. Review your recap, edit the log in History and compare four or eight calendar weeks in Progress. Changes to the active session apply only to that session.
4. Pick a weekly target and weight increment in Settings. Training days count once per local day, starting Monday. After two matching successful sessions Forge may suggest one increment, capped at 10%. Adjust for your equipment, recovery and technique. Suggestions never change loads automatically.

Volume counts external kg times reps. Enter total load consistently. Cardio minutes exclude warm-ups. Sessions use elapsed wall time. Timers recover from timestamps on resume. The rest sound requires the app to be in the foreground.

## Privacy and recovery

Data lives in app-private WebView storage. Clearing storage or uninstalling removes local data. Back up regularly. **Settings → Create encrypted backup** uses AES-256-GCM, random salt and nonce, and PBKDF2-HMAC-SHA256 with 600,000 rounds. Choose a trusted folder or a cloud provider such as Google Drive in the Android picker. This is a manual snapshot. The provider manages uploads. Keep your password separately. There is no password recovery.

Restore validates the archive and asks before replacing existing records. Legacy v1 JSON backups are supported. Appearance and sound are device preferences. CSV is plaintext and is for analysis only. Do not commit exports or signing files.

## Build and update

Install JDK 17, zip, Android SDK platform 35 and build-tools 35.0.0. Set ANDROID_HOME and run `bash build.sh`. The result is `build/Forge.apk`. GitHub Actions also builds on push or manual dispatch, runs browser checks and starts the app on an API 35 emulator. For daily use download Forge.apk from [Releases](https://github.com/Sagardas97/forge-gym/releases/latest). Back up in Settings before switching from a differently signed preview. Android requires removing that preview before installing the release. Restore your file afterwards. Signed releases can update earlier releases directly.

Push builds without secrets are labeled Forge-Preview. Manual Actions builds require the original key by default and fail if unavailable. Forge-Release builds verify the pinned certificate in verify-release.sh. Use REQUIRE_RELEASE=1 bash build.sh to enforce the same check locally. A clean checkout without secrets creates a preview key by default. For updates always reuse the original signing key, keep an offline copy and increase versionCode in AndroidManifest.xml. A fresh signing key cannot update an existing install.

- Local release builds read `private/forge.p12` and `private/release.pass` (single line, same key and store password).
- On main, Actions can use repository secrets FORGE_KEYSTORE_BASE64 (base64 PKCS12 bytes) and FORGE_KEYSTORE_PASSWORD. Only add secrets to a repository you control. Review changes to workflows and build scripts before merging.
- For a new fork, create your own keystore using keytool and pin your own certificate in verify-release.sh. Never include it in a pull request.

## Contributing

The Android host in Main.java handles offline WebView configuration, file access, haptics and sound. The UI, local data model and validation are in assets/app.js. Additional screens, charts, timer logic and encryption live in assets/features.js. Exercise metadata is in assets/library.js.

Serve assets on localhost for development. Run `pip install playwright`, `python -m playwright install chromium`, then `python tests/workout.py`. With a booted Android emulator and a built APK, run `bash tests/android.sh`. Use synthetic data for tests and screenshots.

## Credits

Exercise instructions and demonstration photos are adapted from [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) under the Unlicense. Barlow Condensed is distributed with its [OFL](assets/OFL.txt). The [gym photograph](https://images.unsplash.com/photo-1517836357463-d25dfeac3438) is covered by the [Unsplash License](https://unsplash.com/license).

## License

Forge Gym is source-available under the [PolyForm Noncommercial License 1.0.0](LICENSE) starting with the commit that introduced this notice. You may use and modify the project for personal and other permitted purposes. When sharing copies, follow the license’s distribution and notice requirements.

Required Notice: Copyright (c) 2026 Sagar Das

For commercial use outside the license’s permissions, contact [Sagardas97](https://github.com/Sagardas97) for a separate license. No trademark rights are granted. Please use distinct branding for forks and do not imply official endorsement.

The [previous revision](https://github.com/Sagardas97/forge-gym/tree/eca7a39b73e296782e28c8e3a6337178603ec471) and earlier material published under MIT remain available under the [original MIT terms](licenses/MIT-legacy.txt). Third-party code, fonts, images and other assets retain their respective licenses.
