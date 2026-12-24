#!/usr/bin/env python3
"""Print only the SPEC_V2 learning-layer fields of paper JSONs for auditing."""
import json, sys

FIELDS = ["one_liner", "idea_in_5", "keywords", "toy_example", "pseudocode",
          "results_table", "results_takeaways", "must_read", "analogy",
          "remember", "self_check", "prerequisites_v2", "walkthrough"]

for path in sys.argv[1:]:
    d = json.load(open(path))
    print("=" * 20, path, f"(id={d.get('id')})", "=" * 20)
    for f in FIELDS:
        if f not in d:
            continue
        v = d[f]
        if f in ("keywords",):
            print(f"--- {f} ---")
            for k in v:
                fl = f"  [foundation={k['foundation']}]" if "foundation" in k else ""
                print(f"  {k['term']}: {k.get('meaning','')}{fl}")
        elif f in ("results_table", "must_read"):
            print(f"--- {f} ---")
            print(json.dumps(v, indent=1, ensure_ascii=False))
        elif f == "pseudocode":
            print(f"--- {f} ---")
            if isinstance(v, dict):
                print(v.get("lang", ""), v.get("caption", ""))
                print(v.get("code", ""))
            else:
                print(v)
        else:
            print(f"--- {f} ---")
            print(json.dumps(v, indent=1, ensure_ascii=False))
    print()