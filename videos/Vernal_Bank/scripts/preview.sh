#!/bin/bash
# join the silent chunks in out/ and lay the voice under them -> $1
for f in out/c_000.mp4 out/c_180.mp4 out/c_360.mp4 out/c_510.mp4 out/c_end.mp4; do echo "file '$PWD/$f'"; done > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i audio/voice/voice_tight.wav -map 0:v -map 1:a -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart -t 23.4 "$1"
