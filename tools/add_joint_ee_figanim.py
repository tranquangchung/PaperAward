import json

path = "data/papers/nlp/joint-event-extraction-naacl2016.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None, "figure_anim already set"

fa = {
    "figure": "assets/figs/joint-event-extraction-naacl2016/fig1.png",
    "source": (
        'The joint EE model for the input sentence "a man died when a tank fired in '
        'Baghdad" with local context window d = 1. We only demonstrate the memory '
        'matrices G^arg/trg_i in this figure. Green corresponds to the trigger '
        'candidate "died" at the current step while violet and red are for the entity '
        'mentions "man" and "Baghdad" respectively.'
    ),
    "steps": [
        {
            "caption": (
                "The full joint event extraction model. Sentence encoding at the bottom "
                "feeds a bidirectional RNN; hidden vectors are combined with candidate "
                "features (top) and passed up through three output layers - memory "
                "vectors/matrices, trigger prediction, and argument role prediction. "
                "Green tracks the trigger candidate \"died\", violet \"man\", red \"Baghdad\"."
            ),
            "focus": None,
        },
        {
            "caption": (
                "The sentence encoding and recurrent layer: each word gets word "
                "embeddings, entity type embeddings, and dependency tree relation "
                "embeddings stacked into one column; the bidirectional RNN turns these "
                "columns into hidden vectors, with the columns for \"died\" (green) "
                "highlighted at the current step."
            ),
            "focus": [[0.30, 0.48, 1.0, 1.0]],
        },
        {
            "caption": (
                "The feature representation inputs: a local argument feature generator "
                "(Li et al., 2013) builds feature vectors over the local context window "
                "(d = 1), and the memory matrices G^arg/trg_i store accumulated evidence "
                "for each trigger-argument pair across the sentence."
            ),
            "focus": [[0.22, 0.0, 0.55, 0.30]],
        },
        {
            "caption": (
                "The three prediction output layers on the right: memory vectors/matrices "
                "at the top, then argument role prediction (long feature rows for the "
                "entities \"Baghdad\" and \"man\" with red and violet slots marking the "
                "predicted roles), and trigger prediction - a single cell per token that "
                "lights up green for the trigger candidate \"died\"."
            ),
            "focus": [[0.40, 0.08, 1.0, 0.58]],
        },
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")