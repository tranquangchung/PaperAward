#!/usr/bin/env python3
"""Restore JSON files from db/paperaward.sqlite.
  python3 tools/db_restore.py --history <item-id>          list saved versions of a paper/foundation
  python3 tools/db_restore.py --item <item-id> [--version <hash>] [--out DIR]
        write that version (default: latest) as JSON (default DIR: .cache/restore/)
  python3 tools/db_restore.py --all --out DIR              export every live paper + foundation
Never overwrites data/ unless you pass --out data (then it writes to the real path)."""
import json, os, sqlite3, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
con = sqlite3.connect(os.path.join(ROOT, 'db', 'paperaward.sqlite'))
a = sys.argv
def arg(k, d=None): return a[a.index(k) + 1] if k in a else d
out = arg('--out', os.path.join(ROOT, '.cache', 'restore'))
def write(kind, iid, doc):
    d = json.loads(doc)
    if out == 'data':
        row = con.execute('SELECT json_path FROM %s WHERE id=?' % ('papers' if kind == 'paper' else 'foundations'), (iid,)).fetchone()
        path = os.path.join(ROOT, row[0]) if row else os.path.join(ROOT, 'data', 'foundations' if kind == 'foundation' else 'papers', iid + '.json')
    else:
        path = os.path.join(out, kind + 's', iid + '.json')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(d, open(path, 'w', encoding='utf-8'), indent=2, ensure_ascii=False); open(path, 'a').write('\n')
    print('wrote', os.path.relpath(path, ROOT))
if '--history' in a:
    for r in con.execute('SELECT kind, content_hash, saved_at, length(doc) FROM versions WHERE item_id=? ORDER BY saved_at', (arg('--history'),)):
        print(*r)
elif '--item' in a:
    iid, v = arg('--item'), arg('--version')
    q = 'SELECT kind, doc FROM versions WHERE item_id=?' + (' AND content_hash=?' if v else '') + ' ORDER BY saved_at DESC LIMIT 1'
    r = con.execute(q, (iid, v) if v else (iid,)).fetchone()
    if not r: sys.exit('no such item/version')
    write(r[0], iid, r[1])
elif '--all' in a:
    for iid, doc in con.execute('SELECT id, doc FROM papers'): write('paper', iid, doc)
    for iid, doc in con.execute('SELECT id, doc FROM foundations'): write('foundation', iid, doc)
else:
    print(__doc__)
