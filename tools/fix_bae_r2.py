import json

P = 'data/papers/nlp/bae-emnlp2020.json'
d = json.load(open(P))

# Fix 1: Table 4 caption advertises accuracy but columns hold naturalness only
cap = d['results_tables'][1]
old = 'Human ratings (1-5 Likert) of naturalness and annotator sentiment accuracy on 100 samples per dataset; originals score 4.19-4.35.'
new = 'Human ratings (1-5 Likert) of naturalness on 100 samples per dataset; originals score 4.19-4.35.'
assert cap['caption'].count(old) == 1
cap['caption'] = cap['caption'].replace(old, new)

# Fix 2: wordLSTM BAE-R+I range is 4.0-9.0 (Table 1), not 4-22%
old = 'drops to 4-22% under BAE-R+I'
new = 'drops to 4-9% under BAE-R+I'
assert d['experiments'].count(old) == 1
d['experiments'] = d['experiments'].replace(old, new)

# Fix 3: paper says BERT is MORE robust (L310-315), and still drops to 11-32% (Table 1)
assert d['remember'][1] == 'Drop accuracy 40-80% on 7 datasets; BERT no safer than LSTM/CNN.'
d['remember'][1] = 'Accuracy falls 40-80% on 7 datasets; even BERT drops to 11-32%.'

# Fix 4: 'bad' is negative like 'poor' - no sentiment flip; reword USE filter step
old = "The POS filter keeps adjectives; the USE filter drops 'bad' (sentence sentiment flipped, similarity below 0.8)."
new = "The POS filter keeps adjectives; the USE filter scores each candidate against the original sentence and drops any with similarity below 0.8."
assert d['toy_example'].count(old) == 1
d['toy_example'] = d['toy_example'].replace(old, new)

with open(P, 'w') as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write('\n')
json.load(open(P))
print('OK 4 fixes applied')