import re, sys
TXT = ".cache/dimp-iccv2019.txt"
LIG = str.maketrans({'ﬁ':'fi','ﬂ':'fl','ﬃ':'ffi','ﬀ':'ff','ﬄ':'ffl','–':'-','—':'-','−':'-','′':"'","’":"'"})
t = open(TXT, encoding='utf-8').read().translate(LIG)
t = re.sub(r'\s+', ' ', t)
pats = [
 r'0\.05', r'T\s*=\s*0', r'threshold',
 r'10\^?2|100', r'beta', r'10\^\{?2\}?',
 r'100 knots|N\s*=\s*100|knots', r'0\.1',
 r'4\s*[x×]\s*4', r'stride',
 r'61\.6|63\.8|58\.2|58\.7|60\.0|62\.6|63\.3|61\.7',
 r'0\.440|0\.414', r'6\.3',
 r'56\.9|53\.2|51\.5', r'74\.0|74\.',
 r'71\.7|49\.2|61\.1',
 r'61\.9', r'65\.3',
 r'66\.0|69\.6',
 r'57\s*FPS|43\s*FPS|FPS',
 r'GTX 1080|TITAN',
 r'50 epochs|epochs', r'20,?000 videos|20000',
 r'24\s*h|24 hours',
 r'15 (samples|augmented)|augmented samples',
 r'10 iterations|recursions|every 20 frames|20 frames',
 r'50 (models|targets|previous)|memory',
 r'10% of|10 %|1\.5',
 r'60 pixels|every 60',
 r'quarter|fourth',
 r'16', r'GOT-10k|LaSOT|TrackingNet|NFS|UAV123|OTB',
]
seen = 0
for p in pats:
    hits = [m.start() for m in re.finditer(p, t, re.I)]
    print(f"== {p}: {len(hits)} hits")
    for h in hits[:3]:
        print("   ...", t[max(0,h-70):h+90].strip())
        seen += 1
print("total shown", seen)