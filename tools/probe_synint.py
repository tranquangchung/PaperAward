import json

P = "data/papers/ml/synint-icml2017.json"
d = json.load(open(P))
bs = chr(92)


def scan(obj, path=""):
    if isinstance(obj, str):
        j = obj.find(bs + "$")
        if j != -1:
            print("DOLLAR", path, repr(obj[max(0, j - 12):j + 18]))
    elif isinstance(obj, dict):
        for k, v in obj.items():
            scan(v, path + "." + k)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            scan(v, path + "[%d]" % i)


scan(d)

m = d["method"]
j = m.find(bs + "theta/dt")
print("method ctx:", repr(m[max(0, j - 70):j + 25]) if j != -1 else "NOT FOUND")

e7 = d["key_equations"][7]["explanation"]
j = e7.find(bs + "theta/dt")
print("eq7 ctx:", repr(e7[max(0, j - 70):j + 25]) if j != -1 else "NOT FOUND")

pc = d["pseudocode"]
print("pc keys:", list(pc.keys()), "lang:", pc.get("lang"))
print("--- code ---")
print(pc["code"])
print("--- end ---")

for i, s in enumerate(d["walkthrough"]):
    for fld in ("title", "what", "why"):
        t = s.get(fld, "")
        if "SGD" in t or "optimizer" in t or "reset" in t:
            print("wt%d.%s: %s" % (i, fld, t[:200]))