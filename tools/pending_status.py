#!/usr/bin/env python3
"""Report backlog: audits with verdict 'fixes', plus claim-dir state, sorted by mtime."""
import json, os, time

aud = 'data/audits'
rows = []
for fn in os.listdir(aud):
    if not fn.endswith('.json'):
        continue
    p = os.path.join(aud, fn)
    try:
        d = json.load(open(p))
    except Exception:
        continue
    if d.get('verdict') != 'fixes':
        continue
    pid = d.get('id', fn[:-5])
    cdir = os.path.join('.claims', 'review-' + pid)
    st = os.path.join(cdir, 'status')
    if os.path.isdir(cdir):
        state = ('STATUS ' + open(st).read().strip()[:40]) if os.path.isfile(st) else 'NO-STATUS'
    else:
        state = 'no-claim'
    rows.append((os.path.getmtime(p), pid, state))

rows.sort(reverse=True)
for mt, pid, state in rows[:40]:
    print(time.strftime('%m-%d %H:%M', time.gmtime(mt)), pid, state)