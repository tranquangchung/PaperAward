#!/bin/bash
# usage: bash tools/wait_file.sh <path> <target_bytes>
# blocks until the file on disk is at least target_bytes, then prints one line.
f="$1"
n="$2"
while [ "$(stat -c%s "$f")" -lt "$n" ]; do
  sleep 5
done
echo "FILE COMPLETE $f $(stat -c%s "$f")"