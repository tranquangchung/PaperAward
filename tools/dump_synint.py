import json, sys

d = json.load(open('data/papers/ml/synint-icml2017.json'))
which = sys.argv[1] if len(sys.argv) > 1 else 'all'

def show(name, val, maxlen=4000):
    s = json.dumps(val, ensure_ascii=False, indent=1)
    if len(s) > maxlen:
        s = s[:maxlen] + f' ...TRUNC({len(s)})'
    print(f'===== {name} =====')
    print(s)

if which in ('all', 'short'):
    for k in ['tldr', 'one_liner', 'why_it_matters', 'idea_in_5', 'problem',
              'what', 'why', 'analogy', 'remember', 'prerequisites']:
        if k in d:
            show(k, d[k], 1200)

if which in ('all', 'eqs'):
    show('key_equations', d.get('key_equations'), 9000)

if which in ('all', 'method'):
    show('method', d.get('method'), 6500)
    show('walkthrough', d.get('walkthrough'), 6000)
    show('pseudocode', d.get('pseudocode'), 3500)

if which in ('all', 'results'):
    show('results_tables', d.get('results_tables'), 6000)
    show('results_takeaways', d.get('results_takeaways'), 4000)

if which in ('all', 'figs'):
    show('paper_figures', d.get('paper_figures'), 6000)
    show('figure_anim', d.get('figure_anim'), 3000)

if which in ('all', 'misc'):
    for k in ['limitations', 'impact', 'self_check', 'toy_example',
              'experiments', 'reading_guide', 'animation', 'diagram']:
        if k in d:
            show(k, d[k], 3500)