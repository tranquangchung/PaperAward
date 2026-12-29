import json

p = 'data/papers/ml/neural-attention-distillation-iclr2021.json'
with open(p) as f:
    d = json.load(f)

fa = d['figure_anim']
# step5: include full "Student" label on the right
fa['steps'][4]['focus'] = [[0.65, 0.26, 0.945, 0.49]]
# step6: avoid naming the white "Clean CNN" circle (outside the box)
fa['steps'][5]['caption'] = ("This matching repeats after every residual group; "
    "the result is a clean model - the backdoor is gone and clean accuracy barely moves.")

with open(p, 'w') as f:
    json.dump(d, f, indent=1, ensure_ascii=False)
    f.write('\n')
print('fixed steps 5,6')