import json

P = "data/papers/nlp/gpt1-openai2018.json"
d = json.load(open(P))
assert d.get("figure_anim") is None, "figure_anim already set"

fa = {
    "figure": "assets/figs/gpt1-openai2018/fig1.png",
    "source": "(left) Transformer architecture and training objectives used in this work. "
              "(right) Input transformations for fine-tuning on different tasks. "
              "We convert all structured inputs into token sequences to be processed by our "
              "pre-trained model, followed by a linear+softmax layer.",
    "steps": [
        {
            "caption": "GPT-1 fine-tuning: one pre-trained Transformer (left) is reused across four NLP tasks by "
                       "reformatting every task into a token sequence (right). The same weights and architecture are "
                       "kept; only the input layout and the small output head change from task to task.",
            "focus": None,
        },
        {
            "caption": "The model is a 12-layer Transformer: token and position embeddings feed a stack of blocks "
                       "(Masked Multi Self Attention, Layer Norm, Feed Forward, each with residual connections). "
                       "On top sit two heads - Text Prediction (the language-model objective) and a Task Classifier "
                       "used for supervised fine-tuning.",
            "focus": [0.01, 0.0, 0.22, 1.0],
        },
        {
            "caption": "Classification (e.g. sentiment): the text is laid out as Start, text, Extract, and the "
                       "Extract token's final state is fed through a Linear + softmax layer to predict the label.",
            "focus": [0.23, 0.0, 0.80, 0.14],
        },
        {
            "caption": "Sentence pair tasks (entailment, similarity) pack two sentences into one sequence separated by "
                       "a Delim token. For similarity the two orderings (Text 1, Text 2) and (Text 2, Text 1) are run "
                       "through the Transformer separately and their representations are added before the Linear layer.",
            "focus": [0.23, 0.18, 0.99, 0.56],
        },
        {
            "caption": "Multiple choice (e.g. questions with answers): each answer gets its own token sequence with the "
                       "context, and each produces its own Linear + softmax score; the scores of all $N$ answers are "
                       "combined to pick the winner.",
            "focus": [0.23, 0.63, 1.0, 1.0],
        },
    ],
}
d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")