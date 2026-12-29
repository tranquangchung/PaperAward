import json

P = "data/papers/nlp/joint-ee-naacl2016.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/joint-ee-naacl2016/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "The joint extraction model for the sentence 'a man died when a tank fired in Baghdad', reading from the bottom embeddings up to trigger and argument role predictions."
        },
        {
            "caption": "Sentence encoding: each word gets a word embedding stacked with an entity type embedding and dependency tree relation embeddings, forming the input column for every position in the sentence.",
            "focus": [[0.28, 0.55, 0.82, 0.98]]
        },
        {
            "caption": "A bidirectional recurrent neural network scans the encoded sentence left to right and right to left, producing a hidden vector at each position.",
            "focus": [[0.28, 0.5, 0.82, 0.74]]
        },
        {
            "caption": "Local context vectors are extracted around the trigger and entity mention candidates, and a feature generator turns them into local argument features.",
            "focus": [[0.03, 0.02, 0.5, 0.56]]
        },
        {
            "caption": "Memory matrices store what each recurrent state has seen so far, so predictions can draw on context well beyond a fixed window.",
            "focus": [[0.33, 0.13, 0.52, 0.3]]
        },
        {
            "caption": "Finally the prediction outputs on the right: trigger predictions identify event words, argument role predictions mark entity mentions, and the memory vectors and matrices feed the whole cascade.",
            "focus": [[0.4, 0.08, 1.0, 0.56]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")