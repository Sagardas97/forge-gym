#!/usr/bin/env bash
set -eu
bt=${BT:-$ANDROID_HOME/build-tools/35.0.0}
api=${API:-$ANDROID_HOME/platforms/android-35/android.jar}
mkdir -p build/classes
"$bt/aapt" package -f -M AndroidManifest.xml -S res -A assets -I "$api" -F build/raw.apk
if [[ -n "${ECJ:-}" ]]; then
 java -jar "$ECJ" -1.8 -classpath "$api" -d build/classes Main.java
else
 javac -source 8 -target 8 -classpath "$api" -d build/classes Main.java
fi
"$bt/d8" --min-api 26 --lib "$api" --output build build/classes/fit/forge/logbook/*.class
(cd build && zip -q raw.apk classes.dex)
"$bt/zipalign" -f 4 build/raw.apk build/aligned.apk
if [[ "${REQUIRE_RELEASE:-0}" == 1 && ! -s private/forge.p12 ]]; then echo "Missing Forge release key" >&2; exit 1; fi
if [[ -f private/forge.p12 ]]; then
  "$bt/apksigner" sign --ks private/forge.p12 --ks-pass file:private/release.pass --out build/Forge.apk build/aligned.apk
else
  echo 'Preview only. Configure the release key to build installable updates.'
  if [[ ! -f build/test.jks ]]; then
    keytool -genkeypair -keystore build/test.jks -storepass android -keypass android -alias test -keyalg RSA -validity 3650 -dname CN=Preview
  fi
  "$bt/apksigner" sign --ks build/test.jks --ks-pass pass:android --out build/Forge.apk build/aligned.apk
fi
"$bt/apksigner" verify build/Forge.apk
if [[ -f private/forge.p12 ]]; then bash verify-release.sh; fi
