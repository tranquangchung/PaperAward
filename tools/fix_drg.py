import json

path = 'data/papers/nlp/drg-naacl2018.json'
raw = open(path, encoding='utf-8').read()

pairs = [
    # method: scope top-10/perplexity selection to DELETEANDRETRIEVE (paper lines 539-545)
    ("The top ten candidates are scored by perplexity under a separately trained neural "
     "language model, and the most fluent one is kept.",
     "For DELETEANDRETRIEVE, following Guu et al. (2018), the system generates an output "
     "using the markers of each of the top ten candidates and keeps the output with the "
     "lowest perplexity under a separately trained language model on the target-domain "
     "training data."),
    # walkthrough step 2: selection happens after generation, not before
    ("Find the target-attribute corpus sentence whose content is closest, rerank the top "
     "ten by language-model perplexity, and keep the best.",
     "Find the target-attribute corpus sentence whose content is closest and keep the top "
     "ten as candidates for regeneration."),
    # walkthrough step 3: note the per-candidate generation + perplexity pick
    ("Feed content and the borrowed target markers, plus $v_{tgt}$, to the RNN decoder, "
     "which writes a fluent sentence weaving the markers in.",
     "Feed content and the borrowed target markers, plus $v_{tgt}$, to the RNN decoder, "
     "which writes a fluent sentence weaving the markers in; DELETEANDRETRIEVE generates a "
     "candidate from each of the top ten and keeps the output with the lowest "
     "language-model perplexity."),
]

for old, new in pairs:
    assert raw.count(old) == 1, old
    raw = raw.replace(old, new)

json.loads(raw)
open(path, 'w', encoding='utf-8').write(raw)
print('OK')