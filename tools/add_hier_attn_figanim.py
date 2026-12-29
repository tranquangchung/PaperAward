import json

path = "data/papers/nlp/hierarchical-attention-naacl2016.json"
d = json.load(open(path))
assert d.get("figure_anim") is None, "figure_anim already set"

fig = d["paper_figures"][0]

steps = [
    {
        "caption": "A raw Yelp review is fed to the classifier as plain text. The paper uses it to motivate hierarchical attention: the review splits into sentences, sentences split into words, and not every word or sentence matters equally for the overall sentiment.",
        "focus": None,
    },
    {
        "caption": "The first sentence, 'pork belly = delicious', carries strong positive meaning. Inside it, the highlighted word 'delicious' does most of the work — a word-level attention model should give it a large weight.",
        "focus": [[0.0, 0.0, 0.56, 0.25]],
    },
    {
        "caption": "The third sentence, 'these were a-m-a-z-i-n-g', is the other strong one. Stretching the word letter by letter is an explicit intensifier, so the letters spell out 'amazing' — again the highlighted region is where word-level attention should concentrate.",
        "focus": [[0.0, 0.25, 0.96, 0.56]],
    },
    {
        "caption": "Sentences are delimited by punctuation such as periods and question marks — the '||' markers show the cuts. This is why the model is hierarchical: word vectors are pooled into a sentence vector first, then sentence vectors are pooled into the document vector.",
        "focus": [[0.36, 0.0, 0.78, 0.56]],
    },
    {
        "caption": "The remaining sentences ('and tasty cocktails', 'next time I in Phoenix, I will go back here', 'Highly recommend') are plainer filler. Sentence-level attention should down-weight them relative to the first and third sentences when scoring the review.",
        "focus": [[0.0, 0.50, 1.0, 1.0]],
    },
]

d["figure_anim"] = {
    "figure": fig["file"],
    "source": fig["caption"],
    "steps": steps,
}

with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")