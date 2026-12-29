import json

path = "data/papers/nlp/multirc-naacl2018.json"
with open(path) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fa = {
    "figure": "assets/figs/multirc-naacl2018/fig1.png",
    "source": "Examples from our MultiRC corpus. Each example shows relevant excerpts from a paragraph; multi-sentence question that can be answered by combining information from multiple sentences of the paragraph; and corresponding answer-options. The correct answer(s) is indicated by a *. Note that there can be multiple correct answers per question.",
    "steps": [
        {"caption": "Two examples from the MultiRC corpus. Each is built the same way: an excerpt of a paragraph split into numbered sentences (S3, S5, S10, ...), a question that cannot be answered from a single sentence, and a list of answer options. The asterisks mark the correct option(s) — and a question can have several.", "focus": None},
        {"caption": "First example's paragraph: sentences are quoted verbatim with their original IDs, keeping only the ones relevant to the story — Mary hits a bleeding man in the garage (S5), the man is kindergarten teacher Timothy Emser (S10), her boyfriend Rick retrieves evidence from the grave (S12), and \"He stalks Mary many ways\" (S15).", "focus": [[0.0, 0.0, 1.0, 0.38]]},
        {"caption": "The question \"Who is stalking Mary?\" requires chaining S10 (Emser = Timothy), S15 (\"He\" stalks Mary), and the context that \"he\" is not Rick. The options include decoys like D) Rick and E) Murdoch, and two answers are starred: A) Timothy and C) The man she hit — the same fact described two ways, both correct.", "focus": [[0.0, 0.38, 1.0, 0.53]]},
        {"caption": "Second example's paragraph plays by the same rules: scattered sentences (S1, S2, S6, S8, S11, S12, S13) about how mammals and human children learn through play. The question \"What do human children learn by playing games and sports?\" is only answerable by combining S8 and S13.", "focus": [[0.0, 0.53, 1.0, 0.79]]},
        {"caption": "Again multiple options are correct: A) \"They learn to follow rules and work together\" and C) \"skills that they will need as adult\" both carry a *, while B) hunting skills does not. This multi-answer design is what makes surface matching insufficient — a model must actually integrate the sentences to select every correct option.", "focus": [[0.0, 0.79, 1.0, 1.0]]},
    ],
}

d["figure_anim"] = fa
with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")