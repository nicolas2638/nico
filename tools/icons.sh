#!/bin/bash
set -euo pipefail
mkdir -p build
# Shared app mark, rendered with librsvg on the Linux asset runner.
rsvg-convert -w 1024 -h 1024 web/icon.svg -o build/icon.png
sed 's/rx="31"/rx="0"/' web/icon.svg | rsvg-convert -w 1024 -h 1024 -o build/square.png
convert build/square.png -alpha off -type TrueColor PNG24:build/rgb.png
mv build/rgb.png build/square.png
convert build/icon.png -define icon:auto-resize=256,128,64,48,32,16 build/Hub.ico
convert build/icon.png -resize 192x192 build/launcher.png
convert -size 320x180 xc:'#191734' \( build/icon.png -resize 100x100 \) -gravity North -geometry +0+16 -composite -gravity South -font DejaVu-Sans-Bold -pointsize 26 -fill white -annotate +0+18 'Nicolas Hub' build/banner.png
