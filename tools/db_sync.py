#!/usr/bin/env python3
"""Sync the JSON content files into the SQLite database db/paperaward.sqlite.

The DB is the organised, queryable, backed-up home of everything:
  papers, authors, keywords, awards, figures, sources, paper_links,
  foundations, citations_history, versions (EVERY distinct content of every
  item, so no edit is ever lost), and `search` (FTS5 full-text index).

Workers keep writing JSON files (one per item); this script upserts them.
Files that do not parse are skipped (a worker is still writing them) — the
DB keeps the last good version. Safe to run any time, idempotent.

Usage: python3 tools/db_sync.py [--quiet]
"""
import datetime, glob, hashlib, json, os, sqlite3, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DB = os.path.join(ROOT, 'db', 'paperaward.sqlite')

SCHEMA = """
PRAGMA journal_mode=DELETE;  -- WAL needs shared memory; on the quarkfs network FS it read 200+ GB per sync
CREATE TABLE IF NOT EXISTS papers (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, year INTEGER, conference TEXT, venue TEXT,
  domain TEXT, award TEXT, arxiv_id TEXT, pdf_url TEXT, code_url TEXT,
  one_liner TEXT, key_idea TEXT, difficulty TEXT,
  citations INTEGER, citations_checked TEXT,
  has_animation INTEGER, n_figures INTEGER,
  json_path TEXT, content_hash TEXT, first_seen TEXT, updated_at TEXT,
  doc TEXT NOT NULL                      -- the full JSON document
);
CREATE TABLE IF NOT EXISTS authors (paper_id TEXT, position INTEGER, name TEXT,
  PRIMARY KEY (paper_id, position));
CREATE TABLE IF NOT EXISTS keywords (paper_id TEXT, term TEXT, meaning TEXT, foundation_id TEXT);
CREATE TABLE IF NOT EXISTS awards (paper_id TEXT, award TEXT, kind TEXT);
CREATE TABLE IF NOT EXISTS figures (paper_id TEXT, position INTEGER, label TEXT, section TEXT,
  file TEXT, caption TEXT, what_to_see TEXT);
CREATE TABLE IF NOT EXISTS sources (paper_id TEXT, url TEXT);
CREATE TABLE IF NOT EXISTS paper_links (src TEXT, dst TEXT, kind TEXT);  -- read_first / read_next
CREATE TABLE IF NOT EXISTS foundations (
  id TEXT PRIMARY KEY, title TEXT, group_name TEXT, one_liner TEXT, has_animation INTEGER,
  json_path TEXT, content_hash TEXT, first_seen TEXT, updated_at TEXT, doc TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS citations_history (paper_id TEXT, date TEXT, count INTEGER,
  PRIMARY KEY (paper_id, date));
CREATE TABLE IF NOT EXISTS versions (kind TEXT, item_id TEXT, content_hash TEXT, saved_at TEXT,
  doc TEXT, PRIMARY KEY (kind, item_id, content_hash));
CREATE TABLE IF NOT EXISTS reviews (paper_id TEXT, round INTEGER, reviewer TEXT, verdict TEXT,
  n_issues INTEGER, scores TEXT, doc TEXT, PRIMARY KEY (paper_id, round, reviewer));
CREATE TABLE IF NOT EXISTS review_status (paper_id TEXT PRIMARY KEY, stage TEXT, round INTEGER, doc TEXT);
CREATE VIRTUAL TABLE IF NOT EXISTS search USING fts5(
  paper_id UNINDEXED, title, authors, keywords, ideas, method, figures, tokenize='porter unicode61');
CREATE INDEX IF NOT EXISTS ix_kw_term ON keywords(term);
CREATE INDEX IF NOT EXISTS ix_kw_found ON keywords(foundation_id);
CREATE INDEX IF NOT EXISTS ix_kw_paper ON keywords(paper_id);
CREATE INDEX IF NOT EXISTS ix_auth_name ON authors(name);
CREATE INDEX IF NOT EXISTS ix_papers_year ON papers(year);
"""


def _sc(v):
    return v if v is None or isinstance(v, (str, int, float)) else json.dumps(v, ensure_ascii=False)


def txt(v):
    if v is None: return ''
    if isinstance(v, str): return v
    if isinstance(v, (list, tuple)): return ' '.join(txt(x) for x in v)
    if isinstance(v, dict): return ' '.join(txt(x) for x in v.values())
    return str(v)


def main():
    # one sync at a time (autosync loop, deploys, manual runs): skip if another is running
    import fcntl
    _lk = open(os.path.join(ROOT, 'db/.sync.pylock'), 'w')
    try: fcntl.flock(_lk, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        print('db_sync: another sync is running, skipped'); return
    quiet = '--quiet' in sys.argv
    os.makedirs(os.path.dirname(DB), exist_ok=True)
    con = sqlite3.connect(DB, timeout=300)
    con.executescript(SCHEMA)
    now = datetime.datetime.now().isoformat(timespec='seconds')
    cits = {}
    cf = os.path.join(ROOT, 'data', 'citations.json')
    if os.path.exists(cf):
        cits = json.load(open(cf))
    stats = dict(papers=0, new_versions=0, skipped=0, foundations=0)
    seen = set()
    for f in sorted(glob.glob(os.path.join(ROOT, 'data/papers/*/*.json'))):
        raw = open(f, encoding='utf-8').read()
        try:
            d = json.loads(raw)
            assert isinstance(d, dict) and d.get('id') and d.get('title')
        except Exception:
            stats['skipped'] += 1
            continue
        pid = d['id']; seen.add(pid)
        canon = json.dumps(d, ensure_ascii=False, sort_keys=True)
        h = hashlib.sha256(canon.encode()).hexdigest()[:16]
        if con.execute('INSERT OR IGNORE INTO versions VALUES (?,?,?,?,?)',
                       ('paper', pid, h, now, canon)).rowcount:
            stats['new_versions'] += 1
        c = cits.get(pid) or {}
        anim = isinstance(d.get('animation'), dict) and bool(d['animation'].get('src'))
        figs = [x for x in (d.get('paper_figures') or []) if isinstance(x, dict)]
        first = con.execute('SELECT first_seen FROM papers WHERE id=?', (pid,)).fetchone()
        con.execute('DELETE FROM papers WHERE id=?', (pid,))
        con.execute('INSERT INTO papers VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', (
            pid, *[_sc(d.get(k)) for k in ('title', 'year', 'conference', 'venue', 'domain',
            'award', 'arxiv_id', 'pdf_url', 'code_url', 'one_liner', 'idea_in_5', 'difficulty')],
            c.get('count'), c.get('checked'), int(anim), len(figs),
            os.path.relpath(f, ROOT), h, first[0] if first else now, now, canon))
        for t in ('authors', 'keywords', 'awards', 'figures', 'sources'):
            con.execute(f'DELETE FROM {t} WHERE paper_id=?', (pid,))
        con.execute('DELETE FROM paper_links WHERE src=?', (pid,))
        con.execute('DELETE FROM search WHERE paper_id=?', (pid,))
        for i, a in enumerate(d.get('authors') or []):
            con.execute('INSERT INTO authors VALUES (?,?,?)', (pid, i, txt(a)))
        for k in d.get('keywords') or []:
            if isinstance(k, dict) and k.get('term'):
                con.execute('INSERT INTO keywords VALUES (?,?,?,?)',
                            (pid, k['term'], k.get('meaning'), k.get('foundation')))
        for a in [x.strip() for x in txt(d.get('award')).split('·') if x.strip()]:
            kind = 'test-of-time' if any(s in a.lower() for s in ('test of time', 'test-of-time', 'longuet', 'helmholtz', 'koenderink')) else 'paper'
            con.execute('INSERT INTO awards VALUES (?,?,?)', (pid, a, kind))
        for i, x in enumerate(figs):
            con.execute('INSERT INTO figures VALUES (?,?,?,?,?,?,?)', (pid, i, x.get('label'),
                        x.get('section'), x.get('file'), x.get('caption'), x.get('what_to_see')))
        for s in d.get('sources') or []:
            con.execute('INSERT INTO sources VALUES (?,?)', (pid, txt(s)))
        for kind in ('read_first', 'read_next'):
            for x in d.get(kind) or []:
                dst = x.get('id') if isinstance(x, dict) else x
                if dst: con.execute('INSERT INTO paper_links VALUES (?,?,?)', (pid, txt(dst), kind))
        if c.get('count') is not None and c.get('checked'):
            con.execute('INSERT OR REPLACE INTO citations_history VALUES (?,?,?)', (pid, c['checked'], c['count']))
        con.execute('INSERT INTO search VALUES (?,?,?,?,?,?,?)', (
            pid, d.get('title'), txt(d.get('authors')),
            txt([(k.get('term'), k.get('meaning')) for k in d.get('keywords') or [] if isinstance(k, dict)]) + ' ' + txt(d.get('tags')),
            txt([d.get('one_liner'), d.get('tldr'), d.get('idea_in_5'), d.get('analogy'), d.get('problem'),
                 d.get('why_it_matters'), d.get('remember'), d.get('limitations'), d.get('impact')]),
            txt([d.get('walkthrough'), (d.get('pseudocode') or {}).get('code') if isinstance(d.get('pseudocode'), dict) else d.get('pseudocode'),
                 d.get('method'), d.get('key_equations')]),
            txt([(x.get('caption'), x.get('what_to_see')) for x in figs])))
        stats['papers'] += 1
    for f in sorted(glob.glob(os.path.join(ROOT, 'data/foundations/*.json'))):
        try:
            d = json.load(open(f, encoding='utf-8')); fid = d.get('id') or os.path.basename(f)[:-5]
        except Exception:
            stats['skipped'] += 1; continue
        canon = json.dumps(d, ensure_ascii=False, sort_keys=True)
        h = hashlib.sha256(canon.encode()).hexdigest()[:16]
        if con.execute('INSERT OR IGNORE INTO versions VALUES (?,?,?,?,?)',
                       ('foundation', fid, h, now, canon)).rowcount:
            stats['new_versions'] += 1
        first = con.execute('SELECT first_seen FROM foundations WHERE id=?', (fid,)).fetchone()
        con.execute('INSERT OR REPLACE INTO foundations VALUES (?,?,?,?,?,?,?,?,?,?)', (
            fid, d.get('title'), d.get('group'), d.get('one_liner'),
            int(isinstance(d.get('animation'), dict)), os.path.relpath(f, ROOT), h,
            first[0] if first else now, now, canon))
        stats['foundations'] += 1
    # review process (REVIEW_PROCESS.md)
    import re as _re
    for f in glob.glob(os.path.join(ROOT, 'data/reviews/*/*.json')):
        pid = os.path.basename(os.path.dirname(f)); name = os.path.basename(f)
        try: r = json.load(open(f, encoding='utf-8'))
        except Exception: continue
        if name == 'status.json':
            con.execute('INSERT OR REPLACE INTO review_status VALUES (?,?,?,?)',
                        (pid, r.get('stage'), r.get('round'), json.dumps(r, ensure_ascii=False)))
            continue
        m = _re.match(r'r(\d+)-(\w+)\.json$', name)
        if m:
            con.execute('INSERT OR REPLACE INTO reviews VALUES (?,?,?,?,?,?,?)', (
                pid, int(m.group(1)), m.group(2), r.get('verdict'), len(r.get('issues') or []),
                json.dumps(r.get('scores'), ensure_ascii=False), json.dumps(r, ensure_ascii=False)))
    # every other site/review JSON: keep a versioned snapshot (kind, id) in `versions`
    EXTRA = [('dataset', 'data/datasets/*.json'), ('arena_board', 'data/arena/*.json'),
             ('review_qwen', 'data/reviews_claude/*.json'), ('review_round2', 'data/reviews_round2/*.json'),
             ('audit_paper', 'data/audits/*.json'), ('audit_dataset', 'data/audits_datasets/*.json'),
             ('audit_foundation', 'data/audits_foundations/*.json'),
             ('site_file', 'data/challenges.json'), ('site_file', 'data/deadlines.json'),
             ('site_file', 'data/test_of_time.json'), ('site_file', 'data/paths.json'),
             ('site_file', 'data/queue_backlog.json'), ('site_file', 'data/queue_new.json')]
    stats.setdefault('extra', 0)
    for kind, pat in EXTRA:
        for f in sorted(glob.glob(os.path.join(ROOT, pat))):
            try: d = json.load(open(f, encoding='utf-8'))
            except Exception: stats['skipped'] += 1; continue
            iid = os.path.basename(f)[:-5]
            canon = json.dumps(d, ensure_ascii=False, sort_keys=True)
            h = hashlib.sha256(canon.encode()).hexdigest()[:16]
            if con.execute('INSERT OR IGNORE INTO versions VALUES (?,?,?,?,?)', (kind, iid, h, now, canon)).rowcount:
                stats['new_versions'] += 1
            stats['extra'] += 1
    # items whose JSON file was deleted stay in `versions` (history) but leave the live tables
    gone = [r[0] for r in con.execute('SELECT id FROM papers') if r[0] not in seen]
    for pid in gone:
        if not os.path.exists(os.path.join(ROOT, con.execute('SELECT json_path FROM papers WHERE id=?', (pid,)).fetchone()[0])):
            for t, col in (('papers', 'id'), ('authors', 'paper_id'), ('keywords', 'paper_id'), ('awards', 'paper_id'),
                           ('figures', 'paper_id'), ('sources', 'paper_id'), ('search', 'paper_id'), ('paper_links', 'src')):
                con.execute(f'DELETE FROM {t} WHERE {col}=?', (pid,))
    con.commit()
    con.close()
    if not quiet or stats['new_versions']:
        print('db_sync: {papers} papers, {foundations} foundations, {new_versions} new version(s), '
              '{extra} other file(s), {skipped} file(s) skipped (unreadable / being written)'.format(**stats))


if __name__ == '__main__':
    main()
