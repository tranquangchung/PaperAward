import json

p = 'data/papers/ml/qam-iclr2026.json'
d = json.load(open(p))

eq = d['key_equations'][3]
old_latex = eq['latex']
assert r"\min_k Q_{\bar\phi_k}" in old_latex, old_latex
eq['latex'] = r"Q_{\mathrm{target}} = r + \gamma \left[ \bar{Q}_{\mathrm{mean}}(s', a') - \rho\, \bar{Q}_{\mathrm{std}}(s', a') \right]"

old_expl = eq['explanation']
assert "most pessimistic ensemble member's bootstrap target" in old_expl
eq['explanation'] = ("Each of the $K = 10$ critics regresses toward the reward plus a pessimistic "
    "bootstrap target: the ensemble mean of the EMA target critics minus $\\rho$ times the "
    "ensemble's standard deviation. The penalty shrinks over-optimistic values at actions the "
    "dataset barely covers, keeping $\\nabla_a Q$ honest where the adjoint needs it most.")

eq['symbols'] = [
    {"symbol": r"$\bar{Q}_{\mathrm{mean}}(s', a')$",
     "meaning": "mean of the $K = 10$ EMA target critics at the next state and action"},
    {"symbol": r"$\bar{Q}_{\mathrm{std}}(s', a')$",
     "meaning": "standard deviation across the $K = 10$ target critics - the pessimism spread"},
    {"symbol": r"$r, \gamma$", "meaning": "reward and discount factor"},
    {"symbol": "$s', a'$",
     "meaning": "next state from the dataset; $a'$ sampled from the fine-tuned flow $f_\\theta$"},
    {"symbol": r"$\rho$",
     "meaning": "pessimism weight ($0.5$ for puzzle/scene/cube/antmaze, $0$ for humanoidmaze)"},
]

pc = d['pseudocode']
assert isinstance(pc, str)
old_line = "min_k Q_target(s', a') - rho * std_k Q_target(s', a')"
assert old_line in pc
pc = pc.replace(old_line, "mean_k Q_target(s', a') - rho * std_k Q_target(s', a')", 1)
d['pseudocode'] = pc

json.dump(d, open(p, 'w'), indent=2, ensure_ascii=False)
print('OK')