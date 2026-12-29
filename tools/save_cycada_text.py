hdr = "===SOURCE ar5iv 1711.03213 (arXiv HTML conversion; PDF download truncated)===\n"
src = open("/tmp/cycada_text.txt").read()
with open(".cache/texts/1711.03213.txt", "w") as f:
    f.write(hdr + src)
print("saved", len(src))