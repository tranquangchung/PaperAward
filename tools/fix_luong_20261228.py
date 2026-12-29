import json

p = "data/papers/nlp/luong-attention-emnlp2015.json"
t = open(p, encoding="utf-8").read()

reps = [
    # FIX #2: unit errors — 20.7 / 16.5 are BLEU, not ppl (Fig 6 legend, Table 1 baselines)
    ("phrase-based system reaches 20.7 ppl;", "phrase-based system reaches 20.7 BLEU;", 1),
    ("RNNsearch (Jean et al. 2015) reaches 16.5 ppl, 19.0 BLEU",
     "RNNsearch (Jean et al. 2015) reaches 16.5 BLEU, 19.0 BLEU", 1),
    # 19.0 was RNNsearch+unk BLEU, not Luong's ppl; Luong's comparable number is 20.9 BLEU after unk
    ("the model's perplexity (19.0) beats the WMT'14 phrase-based winner (20.7)",
     "the model's 20.9 BLEU (after unknown replacement) beats the WMT'14 phrase-based winner (20.7)", 1),
    # FIX #3: tldr — 25.9 is the 8-model ensemble score (Table 2), not single local-p
    ("Local-p wins: 25.9 BLEU, new SOTA on WMT'15 English→German.",
     "Local-p is best on WMT'14; an 8-model ensemble hits 25.9 BLEU, new SOTA on WMT'15 English→German.", 1),
]

for old, new, exp in reps:
    c = t.count(old)
    assert c == exp, (old, c, exp)
    t = t.replace(old, new)

d = json.loads(t)
open(p, "w", encoding="utf-8").write(t)

# word-count check for tldr (cap 40)
tl = d["tldr"].split()
print("OK tldr_words=%d" % len(tl))