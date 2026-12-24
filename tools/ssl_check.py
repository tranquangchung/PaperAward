import math

def softmax(v):
    m = max(v)
    e = [math.exp(x - m) for x in v]
    s = sum(e)
    return [x / s for x in e]

p = softmax([2.0, 0.5, 0.0])
print("softmax [2, 0.5, 0] =", [round(x, 3) for x in p], "sum =", round(sum(p), 6))
assert [round(x, 3) for x in p] == [0.736, 0.164, 0.1]

print("batch: 24 examples, 3 labeled -> raw-usable =", 24 - 3)

d_pos = math.dist((0.0, 0.0), (0.2, 0.0))
d_neg = math.dist((0.0, 0.0), (1.2, 1.6))
print("contrastive: d(same) =", d_pos, " d(diff) =", d_neg, " ratio =", d_neg / d_pos)
assert d_pos == 0.2 and d_neg == 2.0

print("pretrain/finetune ratio: 1,000,000 / 1,000 =", 1_000_000 // 1_000)
print("ALL OK")