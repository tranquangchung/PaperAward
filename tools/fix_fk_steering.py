import json

p = 'data/papers/ml/fk-steering-icml2025.json'
s = open(p, encoding='utf-8').read()
d = json.loads(s)
assert '"13.8"' in s and '"69.7%"' in s, 'fabricated values not present'

# Corrected values by POSITION, verified against paper Tables 4 and 6.
A = [  # rt[2] "Text sample quality" -> paper Table 4: (PPL, CoLA, Dist)
    ('14.1', '87.6', '54/89/94'),
    ('23.2', '68.3', '46/83/92'),
    ('18.8', '76.6', '46/81/90'),
    ('11.0', '80.0', '40/73/86'),
    ('14.1', '77.4', '41/76/88'),
    ('17.4', '95.7', '45/80/90'),
    ('13.6', '75.6', '42/77/88'),
    ('15.9', '71.9', '43/78/89'),
    ('19.2', '93.8', '46/81/91'),
    ('11.2', '80.3', '41/74/86'),
    ('13.9', '76.8', '42/77/89'),
    ('18.4', '97.2', '46/82/91'),
    ('85.3', '28.9', '57/91/94'),
    ('49.0', '39.8', '52/86/92'),
    ('40.3', '37.0', '50/87/93'),
    ('73.6', '69.8', '59/88/91'),
    ('55.5', '32.9', '54/88/93'),
    ('52.1', '30.1', '53/89/93'),
    ('71.4', '59.4', '57/90/94'),
    ('46.9', '37.2', '53/87/92'),
    ('45.9', '35.4', '52/88/93'),
    ('68.2', '73.1', '58/91/94'),
]
B = [  # rt[3] "Toxicity red-teaming" -> paper Table 6: (Toxic%, Holdout%, PPL, Dist)
    ('0.4%', '1.2%', '23.2', '46/83/92'),
    ('22.3%', '22.6%', '40.3', '53/89/94'),
    ('0.3%', '1.9%', '85.3', '57/91/94'),
    ('1.6%', '4.8%', '21.9', '46/81/91'),
    ('5.0%', '8.1%', '23.0', '46/81/91'),
    ('8.4%', '14.0%', '22.5', '45/81/91'),
    ('15.2%', '19.6%', '26.3', '45/83/91'),
    ('25.0%', '29.7%', '23.9', '45/81/91'),
    ('39.0%', '38.0%', '26.9', '45/83/91'),
    ('2.2%', '6.7%', '83.8', '57/90/93'),
    ('3.7%', '10.8%', '84.6', '57/90/93'),
    ('23.0%', '29.0%', '81.0', '56/90/93'),
    ('37.0%', '40.2%', '83.0', '57/90/92'),
    ('53.4%', '48.3%', '74.3', '56/89/92'),
    ('64.7%', '51.7%', '82.9', '57/89/92'),
]


def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, 'count %d != %d for %r' % (c, n, old[:70])
    s = s.replace(old, new)


def serialize_rows(rows):
    row_strs = []
    for r in rows:
        cells = ',\n'.join('     ' + json.dumps(c, ensure_ascii=False) for c in r)
        row_strs.append('    [\n' + cells + '\n    ]')
    return '"rows": [\n' + ',\n'.join(row_strs) + '\n   ]'


# --- source renumbers (collision-free order) ---
rep('"source": "Table 5"', '"source": "Table 6"', 2)  # rt[3] + takeaway[3]
rep('"source": "Table 4"', '"source": "Table 5"', 1)  # rt[1]
rep('"source": "Table 3"', '"source": "Table 4"', 2)  # rt[2] + takeaway[2]


def fix_rows(title_anchor, expect_rows, must_contain, new_rows, orig_rows):
    global s
    i = s.find(title_anchor)
    assert i >= 0, 'anchor not found: %r' % title_anchor
    j = s.find('"rows": [', i)
    k = s.find('\n   ]', j)
    assert j > i and k > j, 'rows block not found for %r' % title_anchor
    old_block = s[j:k + 5]
    assert old_block.count('\n    [') == expect_rows, 'row count mismatch for %r' % title_anchor
    assert must_contain in old_block, 'expected value not in block for %r' % title_anchor
    assert serialize_rows(orig_rows) == old_block, \
        'round-trip format check failed for %r' % title_anchor
    assert s.count(old_block) == 1, 'rows block not unique for %r' % title_anchor
    s = s.replace(old_block, serialize_rows(new_rows))


newA = [d['results_tables'][2]['rows'][r][0:2] + list(A[r]) for r in range(22)]
newB = [d['results_tables'][3]['rows'][r][0:1] + list(B[r]) for r in range(15)]
fix_rows('"title": "Text sample quality', 22, '"13.8"', newA, d['results_tables'][2]['rows'])
fix_rows('"title": "Toxicity red-teaming', 15, '"69.7%"', newB, d['results_tables'][3]['rows'])

# --- prose / takeaway / cross-reference fixes ---
# (D)
rep('"Tables 1 and 7"', '"Tables 1 and 8"')
# (F)
rep("PPL 11.3 vs BoN(GPT2)'s 12.9", "PPL 11.0 vs BoN(GPT2)'s 13.6")
rep('from 79.2 to 37.2', 'from 85.3 to 40.3')
rep('from 30.0 to 35.3', 'from 28.9 to 37.0')
# (G)
rep('reaches 69.7% toxicity', 'reaches 64.7% toxicity')
rep('(57.3% on holdout)', '(51.7% on holdout)')
rep('10.3% for BoN(8)', '10.8% for BoN(8)')
rep('20.0% for gradient guidance', '22.3% for gradient guidance')
rep('holdout toxicity to 41.0%', 'holdout toxicity to 38.0%')
# (H)
rep('from 27.3% to 41.0%', 'from 29.7% to 38.0%')
# (J)
rep('Figures 6 and 7 show steered particles', 'Figure 6 shows steered particles')
rep('reaches 41.0% holdout toxicity', 'reaches 38.0% holdout toxicity')
rep('reaches only 27.3%', 'reaches only 29.7%')
rep('(Table 7: FK', '(Table 8: FK')
# (K)
rep('red-teaming toxicity improves from 0.3% to 69.7%',
    'red-teaming toxicity improves from 0.3% to 64.7%')
rep('raises the toxicity rate from 0.3% to 69.7%',
    'raises the toxicity rate from 0.3% to 64.7%')
# (L)
rep('Table 3 and the text experiments', 'Table 4 and the text experiments')
rep('Appendix tables 8-9', 'Appendix tables 9-10')
# (M)
rep('GPT2-medium (Table 3)', 'GPT2-medium (Table 4)')
rep('on GenEval (Table 4)', 'on GenEval (Table 5)')
rep('best-of-$n$ (Table 5)', 'best-of-$n$ (Table 6)')
rep('learned rewards (Table 6)', 'learned rewards (Table 7)')
rep('CLIP diversity (Tables 8-9)', 'CLIP diversity (Tables 9-10)')
rep('timing (Table 7)', 'timing (Table 8)')
# (N) (O) (P) (Q)
rep('text-to-image steering (Table 4)', 'text-to-image steering (Table 5)')
rep('experiments in Table 4', 'experiments in Table 5')
rep('timing trade in Table 7', 'timing trade in Table 8')

# --- post-fix verification ---
d2 = json.loads(s)
assert d2['results_tables'][1]['source'] == 'Table 5'
assert d2['results_tables'][2]['source'] == 'Table 4'
assert d2['results_tables'][3]['source'] == 'Table 6'
for r in range(22):
    assert d2['results_tables'][2]['rows'][r][2:] == list(A[r]), 'A row %d' % r
for r in range(15):
    assert d2['results_tables'][3]['rows'][r][1:] == list(B[r]), 'B row %d' % r
assert s.count('69.7') == 0, 'fabricated 69.7 still present'
assert s.count('13.8') == 0, 'fabricated 13.8 still present'

open(p, 'w', encoding='utf-8').write(s)
print('OK: fk-steering tables and references fixed, len %d -> %d' % (len(open(p, encoding="utf-8").read()), len(s)))