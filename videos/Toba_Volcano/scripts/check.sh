#!/bin/bash
# check.sh <clip name> <sheet.png>: 10 frames of a clip on one sheet; saves the last frame as images/<name>_last.png
ffmpeg -v error -y -i clips/$1.mp4 -vf "fps=2,scale=280:-1,tile=5x2" -frames:v 1 "$2"
ffmpeg -v error -y -sseof -0.2 -i clips/$1.mp4 -update 1 images/$1_last.png
ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,nb_frames -of csv=p=0 clips/$1.mp4
