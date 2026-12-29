#!/usr/bin/env python3
"""Fix overclaims in attention-not-explanation-naacl2019.json.

The paper only shows that the feed-forward average encoder's attention
correlates BETTER with LOO importance (Figure 5); it hedges that alternative
attention specifications may yield different conclusions. Several fields on
our page overclaim ("markedly better on both properties", "recurrence is the
culprit", "bi-attentive"). These edits soften those to what the paper states.
The "myself"/"was" adversarial-highlight mentions are kept: they match the
Figure 1 heatmap (verified by viewing assets/figs/.../fig1.png).
"""
import json

path = "data/papers/nlp/attention-not-explanation-naacl2019.json"

with open(path, "r", encoding="utf-8") as f:
    data = json.load(f)

fixes = []

# Fix 1: results_takeaways[2] claim and evidence
claim = data["results_takeaways"][2]["claim"]
assert "property of recurrence" in claim
data["results_takeaways"][2]["claim"] = "Attention unfaithfulness is worst for recurrent encoders."
fixes.append("softened takeaway[2] claim")

evidence = data["results_takeaways"][2]["evidence"]
assert "behaves better on both counterfactual probes" in evidence
data["results_takeaways"][2]["evidence"] = (
    "The average encoder's attention weights correlate about 0.375 points higher with LOO importance on average; "
    "the authors note alternative attention specifications may yield different conclusions."
)
fixes.append("softened takeaway[2] evidence, dropped unsupported counterfactual claim")

# Fix 2: remember[2]
remember = data["remember"][2]
assert "Recurrence, not attention itself, breaks faithfulness" in remember
data["remember"][2] = "Recurrent attention often breaks faithfulness; feed-forward correlates better."
fixes.append("softened remember[2]")

# Fix 4: self_check[2].a
sc = data["self_check"][2]
assert "showing the failure is specific to recurrent encoders rather than to attention as a mechanism" in sc["a"]
data["self_check"][2]["a"] = sc["a"].replace(
    "showing the failure is specific to recurrent encoders rather than to attention as a mechanism",
    "suggesting recurrence is part of the failure, though the authors stress alternative attention specifications may yield different conclusions"
)
fixes.append("softened self_check[2].a")

# Fix 5: idea_in_5 last sentence
idea = data["idea_in_5"]
old_last = "A feed-forward encoder tracks importance better on both probes, so the failure belongs to recurrence, not to attention itself."
assert old_last in idea
new_last = "A feed-forward encoder tracks LOO importance better, hinting recurrence is part of the story."
data["idea_in_5"] = idea.replace(old_last, new_last)
fixes.append("idea_in_5: softened last sentence")

# Fix 6: limitations two sub-edits
lim = data["limitations"]

# 6a: noise framing
old_noise = "the feed-forward encoder, which is less noise-sensitive, correlates better on average"
assert old_noise in lim
new_noise = "were low correlations due simply to noise, a feed-forward encoder would not correlate better on average"
lim = lim.replace(old_noise, new_noise)

# 6b: variants framing
old_variants = "Only a handful of vanilla attention variants are tested; bi-attentive and structured attention are excluded."
assert old_variants in lim
new_variants = "Only a handful of vanilla attention variants are tested, particularly focused on RNNs (here, BiLSTMs); structured attention appears only as future work."
lim = lim.replace(old_variants, new_variants)

data["limitations"] = lim
fixes.append("limitations: fixed noise-rebuttal framing, removed 'bi-attentive', clarified structured attention")

# Fix 7: pseudocode step 8 comment
pseudo = data["pseudocode"]
assert isinstance(pseudo, dict)
code = pseudo["code"]
old_step8 = "# Step 8: compare encoder families (Figure 5) -> recurrence is the culprit"
assert old_step8 in code
pseudo["code"] = code.replace(old_step8, "# Step 8: compare encoder families (Figure 5) -> feed-forward correlates better with LOO")
data["pseudocode"] = pseudo
fixes.append("pseudocode step 8: softened comment")

# Fix 8: walkthrough step "Blame the encoder"
matched = False
for step in data["walkthrough"]:
    if isinstance(step, dict) and "behaves better on both probes" in step.get("what", ""):
        step["what"] = "Compare encoder families: the feed-forward average encoder correlates better with LOO importance (about $+0.375$, Figure 5)."
        step["why"] = "Hints that recurrence may be part of the failure, though alternative attention specifications may differ."
        matched = True
        break
assert matched, "walkthrough encoder-comparison step not found"
fixes.append("walkthrough: softened encoder-comparison what/why")

# Fix 9 (NEW): method field tail overclaim
old_method = "the feed-forward average encoder is markedly better on both properties, locating the problem in recurrence rather than in attention itself"
assert old_method in data["method"]
new_method = "the feed-forward average encoder correlates better with LOO importance, hinting that recurrence may be part of the failure, though the authors note alternative attention specifications may yield different conclusions"
data["method"] = data["method"].replace(old_method, new_method)
fixes.append("method: softened encoder-comparison tail")

# Write back
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)
    f.write("\n")

print(f"OK - applied {len(fixes)} fixes")
for f in fixes:
    print(f"  - {f}")