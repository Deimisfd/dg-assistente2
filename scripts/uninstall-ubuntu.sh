#!/usr/bin/env bash
set -euo pipefail
if ! command -v apt >/dev/null 2>&1; then
  echo "Este desinstalador requer apt (Ubuntu/Debian)." >&2
  exit 1
fi
read -r -p "Deseja remover o DG IA deste computador? [s/N] " answer
case "$answer" in
  s|S|sim|SIM) sudo apt remove dg-ia ;;
  *) echo "Operação cancelada."; exit 0 ;;
esac
