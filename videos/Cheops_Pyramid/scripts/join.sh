#!/bin/bash
# usage: bash scripts/join.sh <chunkDir> <out.mp4>   joins the chunks and lays audio/voice.mp3 from 0.0 s (only +2.5 dB, nothing cut)
set -e; for f in $(ls "$1"/c_*.mp4 | sort -V); do echo "file '$(realpath "$f")'"; done > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i audio/voice.mp3 -map 0:v -map 1:a -af "volume=2.5dB" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$2"
