#!/usr/bin/env python3
"""Apply review fixes to pyroomacoustics-icassp2018.json (guarded atomic write)."""
import json, os, tempfile, sys

F = 'data/papers/speech/pyroomacoustics-icassp2018.json'
d = json.load(open(F))

def sub(container, key, old, new):
    v = container[key]
    assert isinstance(v, str) and v.count(old) == 1, f'guard fail for {key!r}: {old[:60]!r}'
    container[key] = v.replace(old, new)

# 1. one_liner: "ten lines" invented (paper demos are 28 and 22 lines)
sub(d, 'one_liner', 'in ten lines of Python', 'in a few lines of Python')

# 2. why_it_matters: paper says "none allow room shapes other than rectangular.
#    Furthermore, most rely on MATLAB." -> not "MATLAB-only and rectangular-only"
sub(d, 'why_it_matters',
    'open RIR generators were MATLAB-only and rectangular-only, so polyhedral rooms meant writing your own physics.',
    'open RIR generators allowed only rectangular rooms, and most lived in MATLAB, so polyhedral rooms meant writing your own physics.')

# 3. method: wrap raw math in $...$ (math-in-dollars rule)
sub(d, 'method',
    'at delay ||r-s||/c seconds, i.e. sample index (Fs/c)||r-s||, scaled by geometric spreading 1/(4*pi*||r-s||) and by wall absorption (1-alpha) raised to the reflection order g_en(s) of s.',
    'at delay $\\lVert r-s\\rVert/c$ seconds, i.e. sample index $\\frac{F_s}{c}\\lVert r-s\\rVert$, scaled by geometric spreading $1/(4\\pi\\lVert r-s\\rVert)$ and by wall absorption $(1-\\alpha)$ raised to the reflection order $g_{en}(s)$ of $s$.')

# 4. method: "does not ring" rationale not in paper; paper: "Tw controls the width of
#    the window and thus the degree of approximation to a full sinc" + Eq 2 window is zero at edges
sub(d, 'method',
    'tapered by a raised-cosine window so that truncating the sinc does not ring.',
    'tapered to zero at the window edges by the raised-cosine factor of Equation 2; $T_w$ sets how closely the window approximates a full sinc.')

# 5. key_equations[1].intuition: same invented ringing rationale; <=30 words
ke = d['key_equations'][1]
assert ke['name'] == 'Windowed-sinc impulse', ke['name']
old = ke['intuition']
assert old.count('ringing edges') == 1, old
ke['intuition'] = ('Equation 2 multiplies the sinc by a raised-cosine factor; $T_w$ sets the '
                   'window width and how close the result gets to a full sinc.')
assert len(ke['intuition'].split()) <= 30, ke['intuition']

# 6. walkthrough step 4 why: wrap raw math
w = d['walkthrough'][4]
assert w['title'] == 'Build the RIRs', w['title']
sub(w, 'why',
    'Delays encode geometry, (1-alpha)^order over 4*pi*distance encodes bounces and spreading.',
    'Delays encode geometry; $(1-\\alpha)^{g}$ over $4\\pi\\,\\lVert r-s\\rVert$ encodes bounces and spreading.')

# 7. limitations: paper allows per-wall absorption; avoid implying the package assumes one factor
sub(d, 'limitations',
    'The image source model assumes uniform, frequency-independent absorption and wavelengths small relative to the reflectors, so late reverberation and diffraction are approximations.',
    'The image source model is geometric acoustics: it assumes wavelengths small relative to the reflectors and frequency-independent absorption, so late reverberation and diffraction are approximations. The paper assumes one identical absorption factor for all walls for simplicity, though the package allows a different factor per wall.')

# 8. key_equations symbols: plain ASCII -> LaTeX markup (symbols-are-latex rule)
wrap = {'r', 's_0', 's', 'n', 'c', 't', 'g_en(s)'}
seen = 0
for ke in d['key_equations']:
    for sym in ke['symbols']:
        if sym['symbol'] in wrap:
            assert sym['symbol'].startswith('$') is False
            sym['symbol'] = '$' + ('g_{en}(s)' if sym['symbol'] == 'g_en(s)' else sym['symbol']) + '$'
            seen += 1
assert seen == 7, seen  # r, s_0, s, n, c, t, g_en(s)

# leftover scan: invented/overstated/raw-math strings must be gone from whole doc
blob = json.dumps(d, ensure_ascii=False)
for bad in ['ten lines', 'MATLAB-only and rectangular-only', 'does not ring',
            'ringing edges', '||r-s||', '(1-alpha)', '4*pi*', 'g_en(s)']:
    assert bad not in blob, f'leftover: {bad!r}'

# word-count caps on edited fields
assert len(d['one_liner'].split()) <= 25, d['one_liner']
assert len(w['why'].split()) <= 25, w['why']
assert len(d['method'].split()) >= 600, len(d['method'].split())

fd, tmp = tempfile.mkstemp(dir='data/papers/speech', suffix='.tmp')
with os.fdopen(fd, 'w') as f:
    f.write(json.dumps(d, indent=2, ensure_ascii=False) + '\n')
os.replace(tmp, F)
print('OK: 7 fixes applied')