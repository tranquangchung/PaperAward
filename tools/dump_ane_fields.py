import json

p = "data/papers/nlp/attention-not-explanation-naacl2019.json"
d = json.load(open(p))
print("TAKEAWAY2:", json.dumps(d["results_takeaways"][2], ensure_ascii=False))
print("REMEMBER2:", json.dumps(d["remember"][2], ensure_ascii=False))
print("TOY:", json.dumps(d["toy_example"], ensure_ascii=False))
print("SELFCHECK2:", json.dumps(d["self_check"][2], ensure_ascii=False))
print("IDEA5:", json.dumps(d["idea_in_5"], ensure_ascii=False))
print("LIMITATIONS:", json.dumps(d["limitations"], ensure_ascii=False))
pc = d["pseudocode"]
print("PSEUDO_TYPE:", type(pc).__name__)
code = pc["code"] if isinstance(pc, dict) else pc
print("PSEUDO_TAIL:", json.dumps(code[-260:], ensure_ascii=False))