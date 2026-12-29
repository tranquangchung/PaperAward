#!/usr/bin/env python3
"""Convert raw LaTeX in paper_figures[].caption (esc()-rendered, plain text)
to plain notation. Surgical: only rewrites the exact escaped caption strings
in the raw file; skips existing $...$ spans; asserts each old string occurs
exactly once before replacing."""
import json
import re
import sys

GREEK = {
    'alpha': 'alpha', 'beta': 'beta', 'gamma': 'gamma', 'delta': 'delta',
    'epsilon': 'epsilon', 'varepsilon': 'epsilon', 'zeta': 'zeta',
    'eta': 'eta', 'theta': 'theta', 'iota': 'iota', 'kappa': 'kappa',
    'lambda': 'lambda', 'mu': 'mu', 'nu': 'nu', 'xi': 'xi', 'pi': 'pi',
    'rho': 'rho', 'sigma': 'sigma', 'tau': 'tau', 'upsilon': 'upsilon',
    'phi': 'phi', 'varphi': 'phi', 'chi': 'chi', 'psi': 'psi',
    'omega': 'omega', 'ell': 'ell',
    'Gamma': 'Gamma', 'Delta': 'Delta', 'Theta': 'Theta', 'Lambda': 'Lambda',
    'Xi': 'Xi', 'Pi': 'Pi', 'Sigma': 'Sigma', 'Phi': 'Phi', 'Psi': 'Psi',
    'Omega': 'Omega',
}


def _sub_repl(m):
    g = m.group(1)
    return '_' + (g if len(g) == 1 else '(' + g + ')')


def conv_segment(s):
    # \mathbf{X} \mathrm{X} \text{X} ... -> X
    s = re.sub(r'\\(?:mathbf|mathrm|text|operatorname|boldsymbol|mathit'
               r'|mathsf|mathcal)\{([^{}]*)\}', r'\1', s)
    # \hat{X} \bar{X} \vec{X} \tilde{X} \widehat{X} -> hat(X) etc.
    s = re.sub(r'\\(hat|bar|vec|tilde|widehat)\{([^{}]*)\}', r'\1(\2)', s)
    s = s.replace('\\ddagger', '‡').replace('\\dagger', '†')
    s = s.replace('\\times', '×').replace('\\cdot', '·')
    s = s.replace('\\mid', '|')
    s = re.sub(r'\\in\b', ' in ', s)
    s = re.sub(r'_\{([^{}]*)\}', _sub_repl, s)

    def _sup_repl(m):
        g = m.group(1)
        if len(g) > 1 and g.startswith('(') and g.endswith(')'):
            return '^' + g
        return '^(' + g + ')'

    s = re.sub(r'\^\{([^{}]*)\}', _sup_repl, s)
    # remaining macros: \alpha -> alpha; unknown \foo -> foo
    s = re.sub(r'\\([a-zA-Z]+)',
               lambda m: GREEK.get(m.group(1), m.group(1)), s)
    s = s.replace('\\{', '{').replace('\\}', '}')
    s = re.sub(r'  +', ' ', s)
    return s


def convert(caption):
    # Split on $...$ spans; convert only the outside parts.
    parts = re.split(r'(\$[^$]*\$)', caption)
    out = []
    for i, p in enumerate(parts):
        if i % 2 == 1:  # inside $...$ span: leave untouched
            out.append(p)
        else:
            out.append(conv_segment(p))
    new = ''.join(out)
    return new if new != caption else None


def main(paths):
    total = 0
    for path in paths:
        with open(path, encoding='utf-8') as f:
            raw = f.read()
        data = json.loads(raw)
        figs = data.get('paper_figures') or []
        raw_new = raw
        changed = 0
        for fig in figs:
            cap = fig.get('caption')
            if not isinstance(cap, str):
                continue
            new = convert(cap)
            if new is None:
                continue
            old_esc = json.dumps(cap, ensure_ascii=False)[1:-1]
            new_esc = json.dumps(new, ensure_ascii=False)[1:-1]
            if raw_new.count(old_esc) != 1:
                print('SKIP (not unique):', path, repr(cap[:60]))
                continue
            raw_new = raw_new.replace(old_esc, new_esc)
            changed += 1
        if changed:
            json.loads(raw_new)  # sanity: still valid JSON
            with open(path, 'w', encoding='utf-8') as f:
                f.write(raw_new)
            print(f'{path}: {changed} caption(s) converted')
            total += changed
    print('total converted:', total)


if __name__ == '__main__':
    main(sys.argv[1:])