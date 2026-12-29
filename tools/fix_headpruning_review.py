import io
P = "data/papers/ml/headpruning-neurips2019.json"
s = io.open(P, encoding="utf-8").read()
reps = [
    # E1: paper never prints 0.8355; round to 0.835
    ("right: BERT accuracy around 0.8355)", "right: BERT accuracy around 0.835)", 1),
    ("scores cluster around the baseline accuracy of about 0.8355",
     "scores cluster around the baseline accuracy of about 0.835", 1),
    # E2: "8 of 96" is scoped to WMT encoder self-attention (Table 1); Fig 1a shows all heads
    ("In WMT En-Fr translation, only 8 of 96 heads significantly affect BLEU",
     "In WMT En-Fr translation, only 8 of 96 encoder self-attention heads significantly affect BLEU", 1),
    ("so the left panel shows all 96 WMT heads.", "so the left panel shows all WMT heads.", 1),
    ("only 8 of 96 heads change BLEU significantly",
     "only 8 of 96 encoder self-attention heads change BLEU significantly", 1),
    ("only 8 of 96 WMT heads move BLEU significantly",
     "only 8 of 96 WMT encoder self-attention heads move BLEU significantly", 1),
    ("Only 8 of 96 WMT heads significantly affect BLEU, and keeping one head per layer",
     "Only 8 of 96 WMT encoder self-attention heads significantly affect BLEU, and keeping one head per layer", 1),
    ("Only 8 of 96 WMT heads significantly affect BLEU; most heads are redundant.",
     "Only 8 of 96 encoder heads significantly affect BLEU; most heads are redundant.", 1),
    # E4: Fig 5 late-epoch lines flat from about 40% pruned
    ("late-epoch lines stay flat until about 40-50% pruned",
     "late-epoch lines stay flat until about 40% pruned", 1),
    # E7: paper text: "up to 60% (SST-2) or 50% (CoLA, MRPC)"
    ("(c) MRPC F-1 flat to about 60%", "(c) MRPC F-1 flat to about 50%", 1),
    # E5: paper: "8 (out of 96) heads ... half of which actually result in a higher BLEU"
    ("about half of all heads", "half of the 8 significant heads", 1),
    # E2b: method conflated Figure 1 (all heads) with Table 1 (96 encoder self-attn heads)
    ("In the WMT14 large Transformer (6 layers, 16 heads), the authors mask each of the 96 heads individually and re-score BLEU on newstest2013. The resulting distribution (Figure 1) is the paper's central evidence: nearly all heads leave the score at the unmasked baseline, only 8 of 96 differ significantly ($p < 0.01$), and about half actually improve BLEU when removed - the model carries redundancy it never learned to use.",
     "In the WMT14 large Transformer, the authors mask every attention head individually and re-score BLEU on newstest2013. The resulting distribution (Figure 1) is the paper's central evidence: nearly all heads leave the score at the unmasked baseline. Zooming in on the 96 encoder self-attention heads (Table 1), only 8 differ significantly ($p < 0.01$), and half of those actually improve BLEU when removed - the model carries redundancy it never learned to use.", 1),
]
for old, new, n in reps:
    c = s.count(old)
    assert c == n, (old[:60], c)
    s = s.replace(old, new)
io.open(P, "w", encoding="utf-8").write(s)
print("OK", len(reps), "replacements")