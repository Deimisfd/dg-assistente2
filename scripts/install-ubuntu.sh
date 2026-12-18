#!/usr/bin/env bash
set -euo pipefail
if [[ $# -ne 1 || ! -f "$1" ]]; then
  echo "Uso: $0 caminho/para/DG-IA-1.2.0-linux-x64.deb" >&2
  exit 2
fi
if ! command -v apt >/dev/null 2>&1; then
  echo "Este instalador requer apt (Ubuntu/Debian)." >&2
  exit 1
fi
PACKAGE="$(realpath "$1")"
sudo apt install "$PACKAGE"
echo "Instalação concluída. Abra pelo menu de aplicativos ou execute: dg-ia"
