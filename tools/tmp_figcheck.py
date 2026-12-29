import re, sys
text = open(sys.argv[1]).read()
norm = re.sub(r'\s+', ' ', text)
phrases = [
    "period of training",
    "phase change period",
    "highlight",
    "2D loss derivative plot",
    "per-token-loss analysis",
    "We show",
    "Figure",
    "caption",
    "left:",
    "Right:",
    "attention patterns",
    "copying behavior",
    "induction heads form",
    "never develop",
    "do not form",
]
for p in phrases:
    idx = norm.find(p)
    print(("FOUND" if idx >= 0 else "MISS ") + " | " + p)
    if idx >= 0:
        print("   ..." + norm[max(0,idx-120):idx+200] + "...")