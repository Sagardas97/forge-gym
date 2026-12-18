#!/usr/bin/env bash
set -euo pipefail
bt=${BT:-$ANDROID_HOME/build-tools/35.0.0}
apk=${1:-build/Forge.apk}
expected=cdcea0848fab65860cd7d3d766a6bdbcad88811b882fabea5beafa23e1a55564
certs=$("$bt/apksigner" verify --print-certs "$apk")
digest=$(awk '/^Signer #[0-9]+ certificate SHA-256 digest:/ {print $NF}' <<< "$certs")
if [[ "$digest" != "$expected" ]]; then
  echo 'Release certificate mismatch. Refusing to distribute this APK.' >&2
  exit 1
fi
echo "Verified Forge release certificate $digest"
sha256sum "$apk"
