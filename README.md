# forge-gym
An offline five-day gym log for Android 8+ with an up-to-date Android System WebView.

Choose a day and edit its routine before starting. Strength entries use reps and kg. Warm-ups and cardio use minutes and optional km. Check completed sets to start the rest countdown. Finish saves only checked sets and advances to the next day. Changes during a session apply to that session only.

History shows elapsed time, training volume and heaviest loads. Body tracks weight in kg and measurements in cm. Data exports CSV or a full JSON backup including any unfinished session. Restore replaces local records. Keep exports private and outside this repository. No network permission is requested.

## Build

GitHub Actions builds on push or manual dispatch. Download Forge-Android from the successful run and unzip it. For local builds set ANDROID_HOME, install platform 35, build tools 35.0.0, JDK 17 and zip, then run `bash build.sh`. Output is build/Forge.apk.

Each clean build generates a temporary test signing key. Back up before uninstalling to switch builds, then restore from Data. For production, configure stable private signing before distributing updates.
