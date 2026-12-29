import json

P = "data/papers/nlp/diffcse-naacl2022.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/diffcse-naacl2022/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "DiffCSE in one view: the left branch is standard SimCSE, while the right branch adds a fixed generator that creates an electronic counterpart of the input, and a discriminator learns which tokens were replaced."},
        {"caption": "Baseline SimCSE: the sentence encoder embeds the original sentence, and the representation of the current token is pulled toward its dropout positive and pushed away from negatives through the contrastive loss shown at the top left.", "focus": [[0.09, 0.28, 0.40, 0.97]]},
        {"caption": "The input sentence is first transformed by random masking: two words are swapped out for mask tokens, giving the middle sentence with holes where the replaced words used to be.", "focus": [[0.40, 0.78, 1.0, 0.99]]},
        {"caption": "A frozen generator, that is a masked language model whose parameters are not updated, fills the holes with plausible replacement words, producing the electronic sentence shown just above it.", "focus": [[0.52, 0.55, 0.99, 0.84]]},
        {"caption": "The hidden states of every token in the original and electronic sentences are fed side by side into the discriminator, the same encoder reused for both streams.", "focus": [[0.55, 0.38, 0.93, 0.57]]},
        {"caption": "Finally a replaced token detection loss trains the discriminator: it must output one for each token that the generator replaced and zero for every token kept from the original sentence, exactly the labels shown above the sequence.", "focus": [[0.51, 0.02, 0.91, 0.44]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")