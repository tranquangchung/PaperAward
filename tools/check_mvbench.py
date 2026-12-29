import json, re

txt = open('.cache/texts/2311.17005.txt', encoding='utf-8', errors='ignore').read()
lines = txt.splitlines()

def show(label, pat, cap=3, w=110):
    hits = [l.strip()[:w] for l in lines if re.search(pat, l)]
    if hits:
        print(f"OK  {label}: {len(hits)} hit(s)")
        for h in hits[:cap]:
            print(f"    | {h}")
    else:
        print(f"MISS {label}")

show("200 QAs", r'200.{0,20}(question|QA|sample|pair)|question.{0,20}200')
show("5-35 seconds", r'\d+\s*(?:to|-|–)\s*\d+\s*seconds|seconds.{0,30}(?:long|filter)|less than')
show("rank 16 / alpha 32 / dropout 0.1", r'rank.{0,15}16|alpha.{0,15}32|0\.1.{0,15}dropout|dropout.{0,15}0\.1', cap=4)
show("34 datasets", r'\b34\b.{0,40}(?:dataset|instruction|task)|(?:dataset|instruction).{0,40}\b34\b')
show("epochs", r'\b\d+ epoch', cap=4)
show("4 frames / 8 frames", r'\b[48] frames', cap=4)
show("17K", r'\b17K\b|17,000')
show("100K", r'\b100K\b|100,000')
show("1.1M", r'\b1\.1M\b')
show("0.9M", r'\b0\.9M\b')
show("1.2M", r'\b1\.2M\b')
show("36.4", r'36\.4')
show("34.3", r'34\.3')
show("42.1", r'42\.1')
show("50.5", r'50\.5')
show("13B", r'13B', cap=5)
show("51.4", r'51\.4', cap=4)
show("51.6", r'51\.6', cap=4)
show("42.4/45.3 EVA-CLIP", r'42\.4|45\.3', cap=4)
show("38.5 frozen chain", r'38\.5', cap=4)
show("47.0 qformer unfrozen", r'47\.0', cap=4)
show("384 res", r'384', cap=4)
show("63.8 STAR", r'63\.8', cap=3)
show("46.4 TVQA", r'46\.4', cap=3)
show("63.6/54.4 EgoSchema", r'63\.6|54\.4', cap=4)
show("83.4 IntentQA", r'83\.4', cap=3)
show("78.6/68.6 NExT-QA", r'78\.6|68\.6', cap=4)
show("MSVD/MSRVTT/ANet QA", r'56\.3|64\.9|70\.0|45\.0|49\.3|54\.1|26\.5|35\.2|49\.1', cap=4)
show("task abbrev header", r'(?:Scene Transition|Action Antonym|Moving Direction).{0,80}', cap=3, w=130)

# figure captions verbatim check
jp = json.load(open('data/papers/vision/mvbench-cvbench.json', encoding='utf-8')) if False else json.load(open('data/papers/vision/mvbench-cvpr2024.json', encoding='utf-8'))
def norm(s):
    return re.sub(r'\s+', ' ', s).strip().lower()
T = norm(txt)
for f in jp.get('paper_figures', []):
    cap = norm(f.get('caption', ''))
    print(("OK  cap " if cap and cap in T else "MISS cap ") + f.get('id', '?') + ": " + f.get('caption', '')[:90])