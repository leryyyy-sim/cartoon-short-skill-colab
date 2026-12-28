#!/bin/bash
# 4K 60 fps final in 3-second parts, two at a time (one part needs ~4.5 GB of memory; four ran out of 15 GB). Run again to continue: finished parts are kept.
cd "$(dirname "$0")/.." ; mkdir -p parts
part() { i=$1; a=$((i*3)); b=$((a+3)); [ $i = 16 ] && b=48.7; f=parts/p$(printf %02d $i); [ -f $f.ok ] && exit 0
  node ../../.claude/skills/oneshot/bin/oneshot.mjs render comp.html --final --blur 12 --workers 1 --from $a --to $b --out $f.mp4 > $f.log 2>&1 && touch $f.ok; }
export -f part
seq 0 16 | xargs -P 2 -I{} bash -c 'part {}'
[ $(ls parts/*.ok | wc -l) = 17 ] || { echo "parts missing"; exit 1; }
for i in $(seq -w 0 16); do echo "file 'p$i.mp4'"; done > parts/list.txt
ffmpeg -v error -y -f concat -safe 0 -i parts/list.txt -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -t 48.7 -movflags +faststart final.mp4 && ls -la final.mp4
