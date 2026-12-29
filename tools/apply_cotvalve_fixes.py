import json

P = "data/papers/nlp/cot-valve-acl2025.json"
d = json.load(open(P, encoding="utf-8"))

# R1: method para 1 - the +alpha vector is the trained conciseness LoRA direction
# (paper Eq.2: "steers the model towards generating a more concise chain"),
# while theta2-theta1 is the distillation difference used for MixChain-Z data
# interpolation (paper: "linear interpolation, enabling the transition from
# theta1 to theta2" ... "employ CoT-Valve between a reasoning model and a base
# LLM to generate the solutions").
old1 = "CoT-Valve treats this vector as a knob."
new1 = ("CoT-Valve interpolates along this vector to synthesize MixChain-Z "
        "solutions, but the actual knob is a trained LoRA direction - written "
        "$\\Delta\\theta$ in the paper's objective - that steers the model "
        "towards generating more concise chains.")
m = d["method"]
assert m.count(old1) == 1, "R1 not found/ambiguous"
d["method"] = m.replace(old1, new1)

# R2: idea_in_5 - same decoupling, minimal words
old2 = ("A reasoning model is a base LLM plus a distilled update "
        "$\\Delta\\theta$. CoT-Valve reuses that update as a knob: at "
        "$\\theta + \\alpha\\Delta\\theta$ the same model slides from long to "
        "short chains.")
new2 = ("A reasoning model is a base LLM plus a distilled update, and "
        "CoT-Valve interpolates along it to build its training data. The knob "
        "is a trained LoRA direction: at $\\theta + \\alpha\\Delta\\theta$ the "
        "same model slides from long to short chains.")
i = d["idea_in_5"]
assert i.count(old2) == 1, "R2 not found/ambiguous"
d["idea_in_5"] = i.replace(old2, new2)

# R3: walkthrough step 2 - bind the alpha-knob delta to the trained LoRA
old3 = "Evaluate the model at theta + alpha times delta; alpha in (0,1)"
new3 = ("Evaluate the frozen reasoning model at theta + alpha times a trained "
        "LoRA delta; alpha in (0,1)")
w = d["walkthrough"][1]["what"]
assert w.count(old3) == 1, "R3 not found/ambiguous"
d["walkthrough"][1]["what"] = w.replace(old3, new3)

# all asserts passed -> write
with open(P, "w", encoding="utf-8") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("3 edits applied")