"""Shared helper: insert SPEC_V2 fields after 'verified' in a paper JSON."""
import json


def apply(path, fields, tldr=None, key_equations=None):
    with open(path) as f:
        data = json.load(f)
    if tldr is not None:
        data["tldr"] = tldr
    if key_equations is not None:
        data["key_equations"] = key_equations
    out = {}
    inserted = False
    for k, v in data.items():
        if k in fields:
            continue  # skip stale v2 field; the fresh value goes in after 'verified'
        out[k] = v
        if k == "verified":
            for fk, fv in fields.items():
                out[fk] = fv
            inserted = True
    if not inserted:
        out.update(fields)
    with open(path, "w") as f:
        json.dump(out, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("applied:", path)