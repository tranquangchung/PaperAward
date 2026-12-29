import json
P = "data/papers/nlp/tag-emnlp2017.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/tag-emnlp2017/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "The position-aware neural sequence model for relation extraction, drawn on the example sentence \"Mike and Lisa got married\". Reading bottom-up: word embeddings feed a chain of hidden states, relative-position features from the entity pair are injected at every step, attention weights are computed, and everything is pooled into one sentence representation used for the relation decision."
        },
        {
            "caption": "At the bottom, each word of the sentence is embedded (the green boxes), and these embeddings form the input to the recurrent chain above. In the example, the subject \"Mike\" and the object \"Lisa\" are highlighted, since their positions relative to the sentence are the key signal.",
            "focus": [[0.0, 0.40, 1.0, 0.58]]
        },
        {
            "caption": "Below each hidden state sits a dashed green block holding two relative-position features: the signed distance from the current word back to the subject entity, and the signed distance back to the object entity. For instance, at the word \"Lisa\" these are 2 and 0, marking it as the object. These position features are concatenated with the hidden state at every time step, which is what makes the model position-aware.",
            "focus": [[0.0, 0.58, 1.0, 0.86]]
        },
        {
            "caption": "The hidden states then flow left to right through a recurrent chain (blue boxes), each conditioned on its word embedding and its relative-position features. An orange query box on the right receives the final hidden state and helps produce the attention distribution over the words.",
            "focus": [[0.0, 0.26, 1.0, 0.40]]
        },
        {
            "caption": "Each position in the sentence receives an attention weight (the arrows labeled with the small letters at the top), so the network can down-weight filler words and up-weight informative ones. All weighted hidden states are pooled into the single sentence representation at the very top (the red box), which encodes the whole sentence for classifying the relation between the subject and object.",
            "focus": [[0.0, 0.0, 1.0, 0.25]]
        },
        {
            "caption": "The result is a compact sentence vector that has seen, for every word, both its meaning in context and its position relative to the entity pair. The relation classifier reads this vector to decide the relation type for the example, and the same architecture is applied to every sentence in the TACRED corpus."
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")