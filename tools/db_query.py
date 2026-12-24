#!/usr/bin/env python3
"""Quick search of the PaperAward DB.
  python3 tools/db_query.py "masked prediction speech"     full-text search (ranked, then by citations)
  python3 tools/db_query.py --sql "SELECT ..."             any SQL
  python3 tools/db_query.py --stats                        counts"""
import os, sqlite3, sys
con = sqlite3.connect(os.path.join(os.path.dirname(__file__), '..', 'db', 'paperaward.sqlite'))
a = sys.argv[1:]
if not a: print(__doc__); sys.exit()
if a[0] == '--sql':
    for r in con.execute(a[1]): print(*r, sep=' | ')
elif a[0] == '--stats':
    for t in ('papers', 'foundations', 'authors', 'keywords', 'awards', 'figures', 'versions', 'citations_history'):
        print(t, con.execute(f'SELECT count(*) FROM {t}').fetchone()[0])
    for r in con.execute('SELECT domain, count(*) FROM papers GROUP BY 1'): print(' ', *r)
else:
    q = ' '.join(a)
    rows = con.execute("""SELECT p.id, p.year, p.citations, snippet(search, -1, '[', ']', '…', 12)
      FROM search JOIN papers p ON p.id = search.paper_id WHERE search MATCH ?
      ORDER BY bm25(search), p.citations DESC LIMIT 20""", (q,)).fetchall()
    for r in rows: print(f'{r[0]:40} {r[1]}  cit={r[2]}  {r[3]}')
