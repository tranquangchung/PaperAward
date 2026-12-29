import re
raw = open('/data/tranquangchung/workspace/My_App/PaperAward/.cache/dimp-iccv2019.txt', encoding='utf-8').read()
LIG = str.maketrans({'ﬁ':'fi','ﬂ':'fl','ﬃ':'ffi','ﬀ':'ff','ﬄ':'ffl','–':'-','—':'-','−':'-','′':"'",'’':"'",'‘':"'",'“':'"','”':'"'})
t = re.sub(r'\s+', ' ', raw.translate(LIG))
pats = [
    r'57',
    r'FPS with ResNet|backbone and',
    r'decay',
    r'10 recursions',
    r'first frame|frame 1',
    r'20 frames',
    r'distractor',
    r'60',
    r'quarter|fourth|1/4',
    r'width of the target',
    r'. = 10|β = ',
    r'102|10 2',
    r'58\.7|60\.0 |62\.6|63\.3',
    r'61\.7',
    r'10\%',
    r'5 times|× 5|5×',
    r'sampling rate|stride',
]
for p in pats:
    hits = list(re.finditer(p, t))
    print(f'== {p}: {len(hits)} hits')
    for m in hits[:4]:
        s = max(0, m.start()-80); e = min(len(t), m.end()+90)
        print('   ...' + t[s:e])