#!/usr/bin/env bash
# Atualiza o AndroidManifest de forma idempotente para permissões de áudio/rede
# e visibilidade do serviço de reconhecimento de fala.
set -euo pipefail
MANIFEST="${1:-android/app/src/main/AndroidManifest.xml}"
if [[ ! -f "$MANIFEST" ]]; then
  echo "Manifesto não encontrado: $MANIFEST" >&2
  exit 1
fi
python3 - "$MANIFEST" <<'PY'
import sys
from pathlib import Path
path = Path(sys.argv[1])
text = path.read_text(encoding="utf-8")
for permission in ["android.permission.INTERNET", "android.permission.RECORD_AUDIO", "android.permission.MODIFY_AUDIO_SETTINGS"]:
    marker = f'<uses-permission android:name="{permission}"'
    if marker not in text:
        text = text.replace("</manifest>", f'    <uses-permission android:name="{permission}" />\n</manifest>')
query = """        <intent>
            <action android:name="android.speech.RecognitionService" />
        </intent>"""
if "<queries>" not in text:
    text = text.replace("</manifest>", f"    <queries>\n{query}\n    </queries>\n</manifest>")
elif "android.speech.RecognitionService" not in text:
    text = text.replace("</queries>", f"\n{query}\n    </queries>", 1)
path.write_text(text, encoding="utf-8")
print(f"Manifesto atualizado: {path}")
PY
