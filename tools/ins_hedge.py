import json

p = 'data/papers/ml/hedge-neurips2014.json'
fa = {
    "figure": "assets/figs/hedge-neurips2014/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "One iteration of the parameter server loop: servers hold the global model $w$, workers each see only a slice of the data and a small working set of $w$.",
            "focus": []
        },
        {
            "caption": "Step 4, pull: a worker fetches only its working set of $w$ from the servers - 7.8% of the model on average with 100 workers, 0.15% with 10,000.",
            "focus": [[0.075, 0.365, 0.35, 0.425], [0.36, 0.365, 0.475, 0.42], [0.55, 0.255, 0.875, 0.41]]
        },
        {
            "caption": "Steps 1-2, compute: on its cached slice, the worker computes gradient $g_1$ from local weights $w_1$ without talking to the servers.",
            "focus": [[0.55, 0.05, 0.935, 0.25]]
        },
        {
            "caption": "Step 2, push: the worker pushes $g_1$ to the servers, which sum the gradients $g_1 + ... + g_m$ sent by all $m$ workers.",
            "focus": [[0.55, 0.05, 0.935, 0.13], [0.38, 0.06, 0.535, 0.12], [0.075, 0.16, 0.35, 0.235]]
        },
        {
            "caption": "Step 3, update: the servers update the global weights $w$ from the summed gradients; bounded staleness decides which version of $w$ a worker pulls.",
            "focus": [[0.06, 0.155, 0.36, 0.435]]
        },
        {
            "caption": "Every worker repeats this loop; HEDGE trades strict consistency for bounded staleness and communication filters, yet still proves convergence.",
            "focus": [[0.045, 0.055, 0.385, 0.475], [0.52, 0.005, 0.95, 0.44], [0.52, 0.535, 0.96, 0.97]]
        }
    ]
}

s = open(p).read()
assert s.count('"figure_anim": null') == 1, 'null placeholder not found'
assert json.loads(s)['figure_anim'] is None
old = '"figure_anim": null'
new = '"figure_anim": ' + json.dumps(fa, indent=2).replace('\n', '\n  ')
s2 = s.replace(old, new, 1)
assert s2.count('"figure_anim"') == 1
json.loads(s2)
open(p, 'w').write(s2)
print('ok')