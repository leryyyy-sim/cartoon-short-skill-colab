#!/bin/bash
# get.sh <url> <file>: download one Syntx result
curl -sSf --retry 4 -m 120 -o "$2" "$1" && ls -la "$2"
