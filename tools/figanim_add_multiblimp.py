import json
P = "data/papers/nlp/multiblimp-tacl2026.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/multiblimp-tacl2026/fig1.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "Pipeline of MultiBLiMP minimal-pair creation: configure a language, dependency and feature; extract candidate sentences from a treebank; validate agreement; find inflected matches; then generate, downsample and balance the dataset."},
    {"caption": "Stage 0, configuration: pick a language L, a dependency D (e.g., subject-verb or subject-particle), and a grammatical feature such as number, gender or person. The example shown is French, subject-particle, gender.", "focus": [[0.0, 0.0, 0.52, 0.25]]},
    {"caption": "Stage 1, candidate extraction: filter treebank sentences for the chosen dependency using parse annotations, here an nsubj relation linking a masculine singular pronoun to a verb with a participle form.", "focus": [[0.0, 0.27, 0.26, 0.92]]},
    {"caption": "Stage 2, agreement validation: count how often the two features co-occur in the treebank and compute the agreement likelihood; rare or impossible combinations are rejected, so only realistic configurations proceed.", "focus": [[0.27, 0.27, 0.47, 0.92]]},
    {"caption": "Stage 3, inflection: look up valid forms in UniMorph for the context sentence, inflect the feature, and verify that the inflected form truly differs — yielding a validated minimal pair such as the correct and incorrect French particles.", "focus": [[0.48, 0.27, 0.77, 0.92]]},
    {"caption": "Stage 4, dataset creation: generate the minimal pairs, then downsample and balance them so each language and phenomenon gets an equal number of pairs, giving a fair cross-lingual benchmark.", "focus": [[0.78, 0.27, 1.0, 0.92]]}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")