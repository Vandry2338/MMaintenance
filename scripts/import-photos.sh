#!/usr/bin/env bash
# Moves the Higgsfield photos you downloaded into the project, web-sized.
#
# Takes every ehc__*.png in ~/Downloads (or the folder you pass), turns
# "ehc__services__electrical.png" into public/media/services/electrical.jpg,
# resized to at most 2400 px wide and saved as JPEG (about 0.3 to 0.6 MB each).
# Uses macOS's built-in sips; nothing to install. Your downloads are not deleted.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC="${1:-$HOME/Downloads}"
shopt -s nullglob
files=("$SRC"/ehc__*.png)
if [[ ${#files[@]} -eq 0 ]]; then
  echo "No ehc__*.png files in $SRC"
  exit 1
fi
count=0
for f in "${files[@]}"; do
  name="$(basename "$f" .png)"
  name="${name#ehc__}"
  # Chrome adds " (1)" to repeated downloads; ignore those copies.
  [[ "$name" == *" ("* ]] && continue
  rel="${name//__//}"
  out="public/media/$rel.jpg"
  mkdir -p "$(dirname "$out")"
  sips -s format jpeg -s formatOptions 80 -Z 2400 "$f" --out "$out" >/dev/null
  count=$((count + 1))
  echo "  $out"
done
echo "Imported $count photos into public/media."
