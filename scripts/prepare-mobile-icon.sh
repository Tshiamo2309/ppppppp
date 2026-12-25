#!/usr/bin/env bash
set -euo pipefail

BACKGROUND="${APP_ICON_BACKGROUND:-white}"
mkdir -p resources

if [[ "$BACKGROUND" != "white" && "$BACKGROUND" != "black" ]]; then
  echo "APP_ICON_BACKGROUND must be white or black"
  exit 1
fi

# Draw the standalone PowerPlay P/play mark used by the supplied launcher
# artwork, on the learner white or administrator black background.
cat > resources/icon.svg <<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="green" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#00e51d"/>
      <stop offset="0.48" stop-color="#00c92a"/>
      <stop offset="1" stop-color="#006b3b"/>
    </linearGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#008b39"/>
      <stop offset="1" stop-color="#004b32"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="$BACKGROUND"/>
  <path d="M 245 100 C 205 78 151 93 126 139 C 107 174 113 213 127 252 L 277 796 C 296 863 361 897 424 869 L 873 604 C 948 560 950 468 876 427 L 315 117 C 291 104 268 98 245 100 Z" fill="url(#green)"/>
  <path d="M 126 252 L 277 796 C 296 863 361 897 424 869 L 524 810 L 374 442 Z" fill="url(#shade)" opacity=".72"/>
  <text x="286" y="748" font-family="Arial, Helvetica, sans-serif" font-size="610" font-weight="900" fill="#ffffff">P</text>
  <path d="M 506 393 Q 520 382 537 392 L 672 470 Q 697 485 672 501 L 537 579 Q 506 596 506 566 Z" fill="url(#shade)"/>
</svg>
SVG

convert -background "$BACKGROUND" -density 300 resources/icon.svg -resize 1024x1024 resources/icon.png
identify resources/icon.png
