import re, sys
t = open('/data/tranquangchung/workspace/My_App/PaperAward/.cache/camembert-acl2020.txt').read()
n = re.sub(r'\s+', '', t)
for p in sys.argv[1:]:
    hits = [m.start() for m in re.finditer(re.escape(p), n)]
    print(f'== {p} ({len(hits)} hits)')
    for i in hits[:3]:
        print('  ...' + n[max(0, i - 70):i + 90] + '...')