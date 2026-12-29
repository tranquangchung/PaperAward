#!/usr/bin/env python3
"""Copy /tmp/pvt_text.txt into .cache/texts/2102.12122.txt with a source header."""
header = ("===SOURCE ar5iv 2102.12122 (arXiv HTML conversion; PDF download truncated)===\n")
with open("/tmp/pvt_text.txt", encoding="utf-8") as f:
    body = f.read()
with open(".cache/texts/2102.12122.txt", "w", encoding="utf-8") as f:
    f.write(header + body)
print("saved", len(body), "chars")