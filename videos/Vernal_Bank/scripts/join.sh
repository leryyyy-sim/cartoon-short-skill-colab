#!/bin/bash
# usage: join.sh <chunkDir> <out.mp4>   joins the chunks and lays the voice-over under them (voice untouched)
for f in "$1"/c_*.mp4; do echo "file '$(realpath "$f")'"; done > "$1/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$1/list.txt" -i audio/voice/voice_tight.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -r 30 -c:a aac -b:a 256k -movflags +faststart -t 23.4 "$2"
