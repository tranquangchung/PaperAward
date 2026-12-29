import fitz
doc = fitz.open(".cache/1806.10574.pdf")
for pno in range(len(doc)):
    page = doc[pno]
    words = page.get_text("words")
    if any("ProtoPNet" in w[4] and w[1] < 300 for w in words) and any("Baseline" in w[4] for w in words):
        # find header row y
        hdr = [w for w in words if w[4] in ("ProtoPNet", "Baseline (%)", "Base", "ProtoPNet (%)")]
        if not hdr:
            continue
        ys = min(w[1] for w in hdr)
        rows = [w for w in words if ys - 5 <= w[1] <= ys + 120]
        rows.sort(key=lambda w: (round(w[1] / 4), w[0]))
        line = []
        cury = None
        for w in rows:
            if cury is None or abs(w[1] - cury) > 4:
                if line:
                    print(f"p{pno} y={cury:.0f} | " + " | ".join(line))
                line = []
                cury = w[1]
            line.append(f"{w[4]}@{w[0]:.0f}")
        if line:
            print(f"p{pno} y={cury:.0f} | " + " | ".join(line))
        print("=====")