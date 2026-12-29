import json
P = "data/papers/nlp/kobayashi-caug-naacl2018.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/kobayashi-caug-naacl2018/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Contextual augmentation: a bidirectional LM conditioned on the sentence label replaces one word, turning each sentence into many new training examples that keep the label."},
        {"caption": "Start from the original sentence 'the actors are fantastic' with its class label positive - the language model will be conditioned on that label.", "focus": [[0.02, 0.88, 0.94, 0.98]]},
        {"caption": "The sentence is fed word by word into the label-conditioned bidirectional RNN language model, which reads the whole context around each position.", "focus": [[0.0, 0.72, 1.0, 0.89]]},
        {"caption": "At the slot of actors, the model outputs a probability distribution over words that fit both the context and the positive label.", "focus": [[0.20, 0.43, 0.48, 0.63]], "labels": [{"x": 0.10, "y": 0.47, "text": "predictions"}]},
        {"caption": "Sampling from this distribution gives paradigmatic candidates: performances, films, movies, stories - all words that fit the positive context.", "focus": [[0.68, 0.43, 1.0, 0.63]]},
        {"caption": "Each candidate replaces actors, producing augmented sentences like 'the performances are fantastic' that keep the same positive label.", "focus": [[0.05, 0.17, 1.0, 0.43]]},
        {"caption": "Takeaway: one sentence expands into many label-consistent paraphrases, giving CNN or RNN classifiers richer data and beating synonym augmentation.", "focus": [[0.05, 0.17, 1.0, 0.43]]}
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False))
    f.write("\n")
print("written", len(d["figure_anim"]["steps"]), "steps")