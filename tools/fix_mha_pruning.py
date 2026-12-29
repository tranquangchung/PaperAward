import json

P = 'data/papers/nlp/mha-pruning-acl2019.json'
raw = open(P).read()

FIXES = [
    # 1. results_tables[0]: Table 2 columns are "BLEU from trained" and "BLEU from
    #    scratch" (both gate ALL attention types); the current second column label
    #    "encoder only" and the note's fine-tuning clause are wrong.
    (r'"BLEU (gated, all attentions)", "BLEU (gated, encoder only)"',
     r'"BLEU (pruned from trained model)", "BLEU (retrained from scratch)"'),
    (r'Almost 3/4 of encoder heads and more than 1/3 of decoder heads can be pruned without noticeable loss; the gated column fine-tunes the already-trained model.',
     r'Almost 3/4 of encoder heads and more than 1/3 of decoder heads can be pruned without noticeable loss; pruning the already-trained model loses less than retraining from scratch with the same head counts.'),
    # 2. experiments: layer/importance sentence is reversed. Paper: encoder
    #    self-attention heads are pruned FIRST; decoder-encoder heads most
    #    important; in the decoder, self-attention heads retained in LOWER layers.
    (r'Lower-layer heads are retained more readily than higher-layer ones, and decoder heads are pruned more aggressively than encoder heads.',
     r'The model prefers to prune encoder self-attention heads first, while decoder-encoder heads are the most important; within the decoder, self-attention heads are retained in the lower layers and decoder-encoder heads in the higher ones.'),
    # 3. method: decoder freezing and the 0.2-0.6 BLEU fine-tuning advantage are
    #    scoped to the encoder-only experiment series (tex L497-498).
    (r'The resulting pruned model is then fine-tuned with the decoder weights frozen, which the authors show is 0.2\u20130.6 BLEU better',
     r'In the encoder-only experiments the decoder is frozen during fine-tuning (so pruned encoder functions cannot migrate into it), and fine-tuning the trained model beats training from scratch by 0.2\u20130.6 BLEU'),
    # 4. method: positional definition is ">=90% OF THE TIME max attention on a
    #    specific relative position", not "90% of attention mass" (tex L290).
    (r'Positional heads put at least 90% of their attention mass on the immediately adjacent token (relative position \u00b11) and act as local copy operations.',
     r'Positional heads spend at least 90% of the time pointing their maximum attention at one specific relative position (\u00b11, an adjacent token) and act as local copy operations.'),
]

for old, new in FIXES:
    n = raw.count(old)
    assert n == 1, f"expected 1 occurrence, got {n}: {old[:70]!r}"
    raw = raw.replace(old, new)

json.loads(raw)
open(P, 'w').write(raw)
print(f"OK: {len(FIXES)} fixes applied")