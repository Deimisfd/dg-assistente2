#!/usr/bin/env bash
# Acrescenta ao AndroidManifest as permissões de internet e microfone
# e a declaração que o Android exige para usar o reconhecimento de voz.
set -euo pipefail
MANIFEST="android/app/src/main/AndroidManifest.xml"

python3 - "$MANIFEST" <<'PY'
import sys
path = sys.argv[1]
s = open(path, encoding="utf-8").read()

perms = [
    "android.permission.INTERNET",
    "android.permission.RECORD_AUDIO",
    "android.permission.MODIFY_AUDIO_SETTINGS",
]
add = "".join('    <uses-permission android:name="%s" />\n' % p for p in perms if p not in s)
if "android.speech.RecognitionService" not in s:
    add += (
        "    <queries>\n"
        "        <intent>\n"
        '            <action android:name="android.speech.RecognitionService" />\n'
        "        </intent>\n"
        "    </queries>\n"
    )
if add:
    s = s.replace("</manifest>", add + "</manifest>")
open(path, "w", encoding="utf-8").write(s)
print("AndroidManifest atualizado.")
PY
