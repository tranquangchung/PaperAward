import json

P = 'data/papers/nlp/mplug-emnlp2022.json'
s = open(P, encoding='utf-8').read()
assert '"figure_anim"' not in s, 'figure_anim already present - do NOT rerun'

anim = {
    "figure": "assets/figs/mplug-emnlp2022/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {"caption": "The mPLUG architecture: two separate encoders feed a skip-connected fusion network, and a decoder turns the fused features into text.", "focus": []},
        {"caption": "Inputs enter two unimodal encoders side by side: a visual encoder for the image and a text encoder for the prefix.", "focus": [[0.035, 0.875, 0.183, 0.98], [0.182, 0.875, 0.31, 0.98]]},
        {"caption": "An image-text contrastive loss, ITC, aligns the two sets of features before any fusion happens.", "focus": [[0.13, 0.845, 0.2, 0.895], [0.03, 0.77, 0.33, 0.85]]},
        {"caption": "Fusion block one is connected attention: cross-modal self-attention over the combined features, then an FFN - it runs 1x.", "focus": [[0.04, 0.28, 0.335, 0.47]]},
        {"caption": "The next Sx blocks are asymmetric co-attention: only the text stream is updated, so image features stay fixed.", "focus": [[0.17, 0.515, 0.335, 0.79]]},
        {"caption": "A text decoder reads the fused features through cross-attention and generates the answer with Mx layers.", "focus": [[0.368, 0.345, 0.536, 0.71]]},
        {"caption": "Four pre-training objectives - MaskLM, ITM, ITC and Prefix LM - train the model end to end.", "focus": [[0.095, 0.135, 0.195, 0.192], [0.18, 0.135, 0.255, 0.192], [0.13, 0.845, 0.2, 0.895], [0.39, 0.19, 0.477, 0.25]]}
    ]
}

i = s.rstrip().rfind('}')
body = ',\n "figure_anim": ' + json.dumps(anim, indent=1).replace('\n', '\n ') + '\n'
out = s[:i] + body + s[i:]
json.loads(out)
open(P, 'w', encoding='utf-8').write(out)
print('inserted, steps:', len(anim['steps']))