#!/bin/bash
# usage: sheet.sh out.jpg COLSxROWS files...
o=$1; g=$2; shift 2; i=0; d=$(mktemp -d); for f in "$@"; do ffmpeg -v error -y -i "$f" -vf scale=360:-2 "$d/$(printf %03d $i).png"; i=$((i+1)); done
ffmpeg -v error -y -i "$d/%03d.png" -vf "tile=$g:padding=6" -frames:v 1 -q:v 3 "$o"; rm -r "$d"
