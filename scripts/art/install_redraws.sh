#!/bin/sh
# Turns finished drawings of redraws.json into game pictures, under the old file names.
#   scripts/art/install_redraws.sh RAW_FOLDER
# The old pictures are read from art-source/2d-originals, so running it again is safe.
set -eu
raw=$1
work=$(mktemp -d)
cd "$(dirname "$0")/../.."
swiftc -O scripts/art/cutout.swift -o "$work/cutout"
swiftc -O scripts/art/faces.swift -o "$work/faces"
mkdir "$work/painted" "$work/ages" "$work/sticker"
for picture in "$raw"/*-solo.png; do
  id=$(basename "$picture" -solo.png)
  # the game loads the eight outfit pictures as PNG, so those skip the WebP step
  case $id in
    ao-da-*) folder=ages type=webp ;;
    female-*|male-*) folder=sticker type=png ;;
    *) folder=painted type=webp ;;
  esac
  # the old picture of the 10-year-old is shorter than that of the 6-year-old
  like=$id; [ "$id" != ao-da-10 ] || like=ao-da-6
  # these five old pictures show the woman smaller than everyone else
  case $id in painted-0224|painted-0230|painted-0234|painted-0235|painted-0240) like=painted-0233 ;; esac
  "$work/cutout" "$picture" "$work/$folder/$id-cut.png" "art-source/2d-originals/$folder/$like.$type"
  [ "$type" = webp ] || cp "$work/$folder/$id-cut.png" "src/assets/$folder/$id.png"
done
for folder in painted ages; do
  [ -n "$(ls "$work/$folder")" ] || continue
  "${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" --background --factory-startup \
    --python scripts/art/to_webp.py -- "$work/$folder" "src/assets/$folder" | grep wrote
done
# only painted pictures have a face box; ages use the default one
if [ -n "$(ls "$work/painted")" ]; then
  "$work/faces" "$work"/painted/*-cut.png | python3 scripts/art/set_faces.py
fi
rm -r "$work"
