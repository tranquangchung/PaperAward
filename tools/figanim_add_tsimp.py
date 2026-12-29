import json
P = "data/papers/nlp/tsimp-tacl2015.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/tsimp-tacl2015/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "A manual audit of what \"simplification\" actually does in the Newsela corpus. Two pie charts show the human classification of randomly sampled aligned sentence pairs — one for each simplification level — revealing that most edits are deletions and paraphrases rather than true splits into simpler sentences."
        },
        {
            "caption": "The left chart covers the two-level simplicity setting: 34% of aligned pairs are not simpler at all, 30% involve deletion only, 12% are paraphrase only, 14% combine deletion with paraphrase, 10% are splitting, and none are unaligned. So even at the coarser level, roughly two thirds of pairs involve some reduction of content.",
            "focus": [[0.0, 0.0, 0.48, 1.0]]
        },
        {
            "caption": "The right chart covers the four-level setting, and the picture shifts sharply: 68% of pairs are deletion plus paraphrase, only 18% are paraphrase only, and just 6% each are deletion only or not simpler. Splitting essentially disappears (0%), showing that aggressive simplicity targets are met almost entirely by cutting and rewording content rather than by splitting sentences.",
            "focus": [[0.52, 0.0, 1.0, 1.0]]
        },
        {
            "caption": "Read together, the two distributions show that simplification in this corpus is dominated by content deletion combined with paraphrasing, especially at higher simplicity levels, and that sentence splitting plays almost no role — a caution for any model trained to treat simplicity as syntactic restructuring."
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")