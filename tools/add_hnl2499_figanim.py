import json

path = "data/papers/nlp/hnl2499.json"
d = json.load(open(path))
assert d.get("figure_anim") is None, "figure_anim already set"

fig = d["paper_figures"][0]

steps = [
    {
        "caption": "Prospective reflection runs after every conversation session. A finished dialogue session on the left is compared against a current memory bank on the right, whose rows pair a topic summary with the raw dialogue behind it.",
        "focus": None,
    },
    {
        "caption": "The finished session — alternating user and agent messages — is decomposed and summarized into specific topics. Here that yields two candidate memories: 'User likes running.' and 'User is allergic to eggs.'",
        "focus": [[0.0, 0.02, 0.52, 0.40]],
    },
    {
        "caption": "The current memory bank already holds topic summaries such as 'User is an undergrad.', 'User enjoys hiking.' and 'User is 19 years old.' The new candidates are retrieved against these existing entries to check for relevance.",
        "focus": [[0.50, 0.06, 1.0, 0.33]],
    },
    {
        "caption": "Relevant memories are merged, the rest added: 'User enjoys hiking.' becomes 'User likes hiking and running.' (yellow merge highlight), while 'User is allergic to eggs.' is a fresh fact and is appended directly (green addition highlight), keeping the bank organized for future retrieval.",
        "focus": [[0.45, 0.30, 1.0, 0.63]],
    },
]

d["figure_anim"] = {
    "figure": fig["file"],
    "source": fig["caption"],
    "steps": steps,
}

with open(path, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")