import json

P = "data/papers/ml/sft-rl-icml2025.json"
d = json.load(open(P))

# 1. reading_guide: data construction is Appendix A, V-IRL environment is B
old = "Appendix B covers data construction."
new = "Appendices A and B cover data construction, rewards, and environment details."
assert old in d["reading_guide"]
d["reading_guide"] = d["reading_guide"].replace(old, new)

# 2. method: +10/-1/-5 is Figure 2's illustrative example, not the training
#    reward scheme; Appendix A uses +5/-1/-1/-2/-3
old = (r"In GeneralPoints the rewards are outcome-based: $+10$ for a correct formula, "
       r"$-1$ for a wrong calculation, and $-5$ for using an illegal number.")
new = (r"The rewards are outcome-based. In Appendix A the GeneralPoints verifier pays "
       r"$+5$ for a legal equation that equals the target, $-1$ for a legal equation "
       r"that misses the target or exceeds the five allowed verification steps, $-2$ "
       r"for equations using numbers not among the given cards, and $-3$ for any "
       r"other illegal equation; GP-VL adds a $-1.5$ penalty for failing card "
       r"recognition. The paper's Figure 2 example instead displays $+10$ for a "
       r"correct final formula, $-1$ for a wrong calculation, and $-5$ for an "
       r"illegal number.")
assert old in d["method"]
d["method"] = d["method"].replace(old, new)

# 3. toy_example: Figure 11's verifier shows only the text note; -1 comes from
#    the Figure 2 reward table
old = (r'so the verifier replies $-1$ with the note "You failed this trial because '
       r'your formula is incorrect."')
new = (r'so the verifier flags the failure with the note "You failed this trial '
       r'because your formula is incorrect."')
assert old in d["toy_example"]
d["toy_example"] = d["toy_example"].replace(old, new)

# 4. walkthrough step 3: scope the +10/-1/-5 to the Figure 2 example
old = r"the verifier returns a scalar reward ($+10$/$-1$/$-5$ in GeneralPoints) plus text feedback"
new = r"the verifier returns a scalar reward plus text feedback (the paper's Figure 2 example shows $+10$/$-1$/$-5$)"
assert old in d["walkthrough"][2]["what"]
d["walkthrough"][2]["what"] = d["walkthrough"][2]["what"].replace(old, new)

# 5. self_check: same scoping
old = r"a scalar outcome reward r_t (e.g. +10/-1/-5 in GeneralPoints) used as the RL signal"
new = r"a scalar outcome reward r_t (Appendix A pays +5 for a correct legal equation in GeneralPoints) used as the RL signal"
assert old in d["self_check"][1]["a"]
d["self_check"][1]["a"] = d["self_check"][1]["a"].replace(old, new)

# 6. key_equations 4th entry: keep the Figure 2 latex, fix the overclaiming
#    explanation and the +10 symbol meaning
old = ("The GeneralPoints verifier's outcome reward scale from the paper's example: "
       "correct formulas earn +10, arithmetic mistakes cost -1, and using numbers "
       "outside the rule costs -5.")
new = ("The outcome rewards from the paper's Figure 2 example: correct formulas earn "
       "+10, arithmetic mistakes cost -1, and illegal numbers cost -5. The training "
       "reward scheme in Appendix A instead pays +5 for a correct legal equation, "
       "-1 for a wrong target or exceeding five verification steps, -2 for numbers "
       "outside the given cards, and -3 for other illegal equations.")
assert old in d["key_equations"][3]["explanation"]
d["key_equations"][3]["explanation"] = d["key_equations"][3]["explanation"].replace(old, new)

old = "reward when the formula uses all four cards and evaluates to the target"
new = "reward for a correct final formula in the Figure 2 example"
assert old in d["key_equations"][3]["symbols"][1]["meaning"]
d["key_equations"][3]["symbols"][1]["meaning"] = new

json.dump(d, open(P, "w"), indent=2, ensure_ascii=False)
open(P, "a").write("\n")
print("OK: 6 fixes applied")