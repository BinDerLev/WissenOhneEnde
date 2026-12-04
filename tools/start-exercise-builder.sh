#!/bin/sh
# Startet den lokalen Übungs-Builder mit der Oberfläche und der Katalog-API.
here=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd) || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js fehlt. Installiere es von https://nodejs.org und starte das Skript erneut." >&2
  exit 1
fi
exec node "$here/exercise-builder-server.cjs" "$@"
