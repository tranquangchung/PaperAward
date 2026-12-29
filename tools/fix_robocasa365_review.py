#!/usr/bin/env python3
"""Fixes for data/papers/vision/robocasa365-vision2026.json (review #30).
10 fixes: lifelong-phase error (x2), 'long-horizon' overstatement (x6),
pseudocode ATOMIC[:300] bug + MimicGen input, diagram A-->H edge.
"""
import json
import os
import tempfile

PATH = 'data/papers/vision/robocasa365-vision2026.json'

with open(PATH, encoding='utf-8') as f:
    d = json.load(f)

FIXES = []

def sub(container, key, old, new):
    v = container[key]
    assert isinstance(v, str) and v.count(old) == 1, (
        f'guard failed for {key!r}: expected exactly 1 of {old!r}, got '
        f'{v.count(old) if isinstance(v, str) else type(v)}')
    container[key] = v.replace(old, new)
    FIXES.append(key)

# --- Fix 1: method — lifelong phases (paper lines 629-631) ---
sub(d, 'method',
    '(four sequential phases of 20 new tasks each with progressively longer '
    'horizons, measuring retention after every phase)',
    '(phase 1 covers the 65 atomic tasks; phases 2-4 each add 20 new composite '
    'tasks with 2-3, 4-5, and 6+ stages, measuring retention after every phase)')

# --- Fix 2: metrics[2] context — same error ---
sub(d['metrics'][2], 'context',
    'four sequential phases, each with 20 new tasks',
    'four sequential phases: 65 atomic tasks, then 20 composite tasks each')

# --- Fix 3: method — 'long-horizon' overstatement (most tasks = 1-2 subtasks) ---
sub(d, 'method',
    '300 composite long-horizon chores (83 existing plus 217 new)',
    '300 composite chores (83 existing plus 217 new; most need one or two '
    'subtasks, the longest 15 or more)')

# --- Fix 4: idea_in_5 ---
sub(d, 'idea_in_5',
    '300 long-horizon composite tasks',
    '300 composite tasks')

# --- Fix 5: why_it_matters ---
sub(d, 'why_it_matters',
    'LLM-generated long-horizon tasks',
    'LLM-generated composite tasks')

# --- Fix 6: keywords 'Composite tasks' meaning (<=15 words) ---
sub(next(k for k in d['keywords'] if k['term'] == 'Composite tasks'), 'meaning',
    'Long-horizon chores chaining multiple skills, e.g., preparing a snack.',
    'Chores chaining robot skills, e.g., preparing a snack; most need 1-2 subtasks.')

# --- Fix 7: glossary 'composite task' ---
sub(next(g for g in d['glossary'] if g['term'] == 'composite task'), 'explanation',
    'A long-horizon chore chaining several skills via LLM-generated blueprints; '
    '300 are defined here.',
    'A chore chaining several skills via LLM-generated blueprints; most need '
    'one or two subtasks, the longest 15 or more; 300 are defined here.')

# --- Fix 8: paper_figures Figure 3 what_to_see ---
sub(next(pf for pf in d['paper_figures'] if pf['label'] == 'Figure 3'),
    'what_to_see',
    '300 long-horizon chores across 6 activity families',
    '300 composite chores across 6 activity families')

# --- Fix 9: walkthrough step 3 why ---
sub(next(w for w in d['walkthrough'] if 'long-horizon tasks without hand-authoring'
         in w['why']), 'why',
    'Language-driven composition scales long-horizon tasks without hand-authoring '
    'hundreds of chore programs.',
    'Language-driven composition scales composite tasks without hand-authoring '
    'hundreds of chore programs.')

# --- Fix 10: pseudocode HUMAN_PRE (paper lines 350-353: 65 atomic + 235 composite) ---
pc = d['pseudocode']
old_hl = 'HUMAN_PRE  = teleop(ATOMIC[:300], n=100)         # 30k demos, ~400 h'
new_hl = 'HUMAN_PRE  = teleop(ATOMIC + COMPOSITE[:235], n=100)  # 300 tasks (65+235), 30k demos, ~400 h'
assert pc['code'].count(old_hl) == 1, 'pseudocode HUMAN_PRE line guard failed'
pc['code'] = pc['code'].replace(old_hl, new_hl)

old_syn = 'SYNTH = mimicgen(HUMAN_PRE, seeds=100)           # ~10k demos/task, 1,615 h'
new_syn = 'SYNTH = mimicgen(atomic_demos(60), seeds=100)          # ~10k demos/task, 1,615 h'
assert pc['code'].count(old_syn) == 1, 'pseudocode SYNTH line guard failed'
pc['code'] = pc['code'].replace(old_syn, new_syn)
FIXES.append('pseudocode')

# --- Fix 11: diagram — 30k human demos cover composite tasks too ---
old_dg = 'A --> H[30k human demos, ~400 h]'
new_dg = 'A --> H[30k human demos, ~400 h]\n    C --> H'
assert d['diagram']['mermaid'].count(old_dg) == 1, 'diagram edge guard failed'
d['diagram']['mermaid'] = d['diagram']['mermaid'].replace(old_dg, new_dg)
FIXES.append('diagram')

# --- Leftover scan (pseudocode raw text is legitimate; excluded from prose scan) ---
blob = json.dumps(d, ensure_ascii=False)
for bad in ['phases of 20 new tasks each',
            'each with 20 new tasks',
            'composite long-horizon chores',
            'long-horizon composite tasks',
            'LLM-generated long-horizon tasks',
            'Long-horizon chores chaining',
            'A long-horizon chore chaining',
            '300 long-horizon chores',
            'ATOMIC[:300]',
            'scales long-horizon tasks without']:
    assert bad not in blob, f'leftover found: {bad!r}'

# --- Word-count assertions ---
for w in d['walkthrough']:
    assert len(w['why'].split()) <= 25, f"walkthrough why over 25w: {w['title']}"
    assert len(w['what'].split()) <= 30, f"walkthrough what over 30w: {w['title']}"
kt = next(k for k in d['keywords'] if k['term'] == 'Composite tasks')['meaning']
assert len(kt.split()) <= 15, f'keyword meaning over 15w: {len(kt.split())}'
assert len(d['idea_in_5'].split()) <= 80, 'idea_in_5 over 80w'

out = json.dumps(d, indent=2, ensure_ascii=False) + '\n'
fd, tmp = tempfile.mkstemp(dir='data/papers/vision', suffix='.tmp')
with os.fdopen(fd, 'w', encoding='utf-8') as f:
    f.write(out)
os.replace(tmp, PATH)
print(f'OK: {len(FIXES)} field edits, written atomically to {PATH}')