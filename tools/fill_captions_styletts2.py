import json

pj = 'data/papers/speech/styletts2-neurips2023.json'
mf = '.cache/figs/2306.07691/manifest.json'
cap = {e['number']: e['caption'] for e in json.load(open(mf))}

# Figure 1 caption assembled verbatim from the paper text (figcrop missed it).
cap[1] = (
    "Figure 1: Training and inference scheme of StyleTTS 2 for the single-speaker case. For the "
    "multi-speaker case, the acoustic and prosodic style encoders (denoted as E) first take "
    "reference audio xref of the target speaker and produce a reference style vector c = E(xref). "
    "The style diffusion model then takes c as a reference to sample sp and sa that correspond to "
    "the speaker in xref. (a) Acoustic modules pre-training and joint training. To accelerate "
    "training, the pre-training first optimize modules inside the blue box; the joint training "
    "then follows to optimize all components except the pitch extractor, which is used to provide "
    "the ground truth label for pitch curves. The duration predictor is trained with only Ldur. "
    "(b) SLM adversarial training and inference. WavLM is pre-trained and not tuned. Unlike (a), "
    "the duration predictor is trained E2E with all components using Lslm (eq. 5) via "
    "differentiable upsampling. This process is separate from (a) during training as the input "
    "texts can be different, but the gradients are accumulated for both processes in each batch "
    "to update the parameters."
)

d = json.load(open(pj))
for fig in d['paper_figures']:
    num = int(fig['label'].split()[1])
    fig['caption'] = cap[num]
json.dump(d, open(pj, 'w'), indent=1, ensure_ascii=False)
print('captions filled:', [f['label'] for f in d['paper_figures']])