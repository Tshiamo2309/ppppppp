#!/usr/bin/env bash
set -euo pipefail

BACKGROUND="${APP_ICON_BACKGROUND:-white}"
mkdir -p resources

if [[ "$BACKGROUND" != "white" && "$BACKGROUND" != "black" ]]; then
  echo "APP_ICON_BACKGROUND must be white or black"
  exit 1
fi

# Build a square launcher source using the PowerPlay brand mark on the
# requested learner (white) or administration (black) background.
convert -size 1024x1024 "xc:$BACKGROUND" \
  \( assets/powerplay-logo.png -resize 820x820 \) \
  -gravity center -composite resources/icon.png

identify resources/icon.png
