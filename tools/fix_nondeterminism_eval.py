import json

PATH = "data/papers/nlp/nondeterminism-eval-arxiv2024.json"
d = json.load(open(PATH))

t1 = d["results_takeaways"][0]["evidence"]
assert "; only AlpacaEval favors sampling." in t1
d["results_takeaways"][0]["evidence"] = t1.replace(
    "; only AlpacaEval favors sampling.",
    "; AlpacaEval is the main exception, plus Llama-3-8B-Instruct on MMLU-Redux.",
)

t2 = d["results_takeaways"][1]
assert t2["source"] == "Tables 2 and 3"
d["results_takeaways"][1]["source"] = "Table 2"

m = d["metrics"]
gap = [x for x in m if x["name"] == "Best-worst gap"]
assert len(gap) == 1
assert gap[0]["context"] == "Exceeds 27 points on HumanEval for several models."
gap[0]["context"] = "Exceeds 27 points on HumanEval for Yi-1.5-9B and Qwen2-7B."

with open(PATH, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("OK")