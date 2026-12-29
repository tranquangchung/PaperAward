# Fix mha-pruning-acl2019.json per round-2 audit (exact bytes from file dump)
import json
P = 'data/papers/nlp/mha-pruning-acl2019.json'
raw = open(P).read()
FIXES = [
    # 1a. Table 2 first BLEU column = pruned from trained model
    ('"BLEU (gated, all attentions)"',
     '"BLEU (pruned from trained model)"'),
    # 1b. Table 2 second BLEU column = retrained from scratch (same head counts)
    ('"BLEU (gated, encoder only)"',
     '"BLEU (retrained from scratch)"'),
    # 1c. note explains both columns
    ('the gated column fine-tunes the already-trained model.',
     'the first BLEU column prunes the already-trained model, the second retrains from scratch with the same head counts.'),
    # 2. experiments: head-importance sentence was reversed vs paper
    ('Lower-layer heads are retained more readily than higher-layer ones, and decoder heads are pruned more aggressively than encoder heads.',
     'The model prefers to prune encoder self-attention heads first, while decoder-encoder heads are the most important; within the decoder, self-attention heads are retained in the lower layers and decoder-encoder heads in the higher ones.'),
    # 3. method: decoder-freezing + 0.2-0.6 BLEU belong to the encoder-only experiments
    ('The resulting pruned model is then fine-tuned with the decoder weights frozen, which the authors show is 0.2–0.6 BLEU better than pruning a model that was trained from scratch with the gates.',
     'In the encoder-only experiments the decoder is frozen during fine-tuning, so functions of the pruned encoder heads cannot migrate into it; there, fine-tuning the trained model beats training from scratch by 0.2–0.6 BLEU.'),
    # 4. method: positional = 90% OF THE TIME max attention at relative position +/-1
    ('Positional heads put at least 90% of their attention mass on the immediately adjacent token (relative position ±1) and act as local copy operations.',
     'Positional heads spend at least 90% of the time pointing their maximum attention at one specific relative position (±1, an adjacent token) and act as local copy operations.'),
]
for old, new in FIXES:
    n = raw.count(old)
    assert n == 1, f"expected 1 occurrence, got {n}: {old[:70]!r}"
    raw = raw.replace(old, new)
json.loads(raw)
open(P, 'w').write(raw)
print(f"OK: {len(FIXES)} fixes applied")