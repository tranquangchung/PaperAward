#!/usr/bin/env python3
"""List currently-held (empty) claim dirs under .claims/, with mtime.

A claim dir with no files = active hold (by whoever created it).
A claim dir with a status file = closed. Prints one line per ACTIVE dir:
  <dir>  <mtime>
"""
import os
import sys
import time

base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".claims")
base = os.path.normpath(base)

active = []
closed = 0
for name in sorted(os.listdir(base)):
    d = os.path.join(base, name)
    if not os.path.isdir(d):
        continue
    entries = os.listdir(d)
    if entries:
        closed += 1
    else:
        mt = time.strftime("%m-%d %H:%M", time.localtime(os.path.getmtime(d)))
        active.append((name, mt))

for name, mt in active:
    print(f"{name}  {mt}")
print(f"--- {len(active)} active, {closed} closed", file=sys.stderr)