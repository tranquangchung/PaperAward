import json

P = 'data/papers/vision/cheng2020-cvpr2020.json'
d = json.load(open(P))

# 1) idea_in_5 sentence 3
old = 'Feed the mixture parameters from a hyperprior plus 5x5-mask context.'
new = 'Condition the mixture parameters on a hyperprior, and price the hyper-latent side information with a learned factorized prior.'
assert d['idea_in_5'].count(old) == 1
d['idea_in_5'] = d['idea_in_5'].replace(old, new)
assert d['idea_in_5'].count('. ') + 1 == 5, d['idea_in_5']

# 2) walkthrough[4]
w = d['walkthrough'][4]
assert w['title'] == 'Add masked context'
w['title'] = 'Price the hyperprior side bits'
w['what'] = "The quantized hyper-latent z is coded with a factorized density psi: each element's discretized prior is convolved with a unit uniform, and elements are independent."
w['why'] = 'The side information costs bits too; a careful prior keeps the rate term of the loss honest and saves those bits.'

# 3) pseudocode step 5
old5 = '    # Step 5: masked 5x5 context from already-decoded neighbors\n    cond = cond + mask_conv(decoded_neighbors)'
new5 = '    # Step 5: factorized prior psi prices the side information (eq. 4)\n    p_zhat = discretize(psi_density)      # learned density convolved with U(-1/2, 1/2)'
assert d['pseudocode'].count(old5) == 1
d['pseudocode'] = d['pseudocode'].replace(old5, new5)
assert d['pseudocode'].count('# Step ') == 8

# 4) diagram.caption
c = d['diagram']['caption']
assert c.count('masked context') == 1
d['diagram']['caption'] = c.replace('masked context setting', 'factorized prior setting')

# 5) figure_anim.steps[3].caption
s = d['figure_anim']['steps'][3]
assert 'mask context' in s['caption']
s['caption'] = "Quantized latents feed the arithmetic coder, each code's probability priced by the discretized three-Gaussian mixture conditioned on the hyperprior."

json.dump(d, open(P, 'w'), indent=2, ensure_ascii=False)
open(P, 'a').write('\n')
json.load(open(P))
print('OK 5 fixes applied, json reloaded')