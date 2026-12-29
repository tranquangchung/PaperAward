import sys

p = "/tmp/build_orz.py"
d = open(p, encoding="utf-8").read()
bad = "\\ud835" + "\\uDC06" + "values"
good = "\U0001D706" + " values"
if bad in d:
    d = d.replace(bad, good)
    open(p, "w", encoding="utf-8").write(d)
    print("fixed")
else:
    print("not found")