# toy numbers for assets/anim/f-vector-quantization.js
import math

z = (0.9, 0.1)
codes = {"A": (1, 0), "B": (0, 1), "C": (0.7, 0.7), "D": (-0.5, 0.9)}
d = {k: round(math.dist(z, v), 3) for k, v in codes.items()}
assert d["A"] == 0.141 and d["B"] == 1.273 and d["C"] == 0.632 and d["D"] == 1.612, d
assert min(d, key=d.get) == "A"

assert round(abs(2.6 - 2), 1) == 0.6
assert round(abs(2.6 - 3), 1) == 0.4          # 1-D snap: 2.6 -> 3, error 0.4
assert round(8 / 100 * 1000) == 80            # 8 frames at 100 fps = 80 ms
assert 8 // 4 == 2                            # 8 frames -> 4 codes -> 2x compression

u = [0.5, 0.3, 0.2, 0.0]
H = -sum(p * math.log(p) for p in u if p > 0)
assert round(H, 3) == 1.030, H
ln4 = round(math.log(4), 3)
assert ln4 == 1.386
assert round(H / math.log(4) * 100) == 74
assert math.log2(4) == 2                      # bits per frame with K = 4
print("ALL OK")