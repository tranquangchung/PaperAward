import sys

x = [1, 4, 2, 6, 3]
w = [1, 0, -1]


def conv(sig, ker, stride=1, pad=0):
    if pad:
        sig = [0] * pad + list(sig) + [0] * pad
    out = []
    for i in range(0, len(sig) - len(ker) + 1, stride):
        out.append(sum(a * b for a, b in zip(sig[i:i + len(ker)], ker)))
    return out


s1 = conv(x, w)
s2 = conv(x, w, stride=2)
s3 = conv(x, w, pad=1)
print("stride1:", s1)
print("stride2:", s2)
print("pad1:   ", s3)
print("lens:", len(s1), len(s2), len(s3))
print("dense weights:", len(x) * len(s1), "conv weights:", len(w))
print("receptive field 2x k=3:", 3 + 3 - 1)
# long-signal variant used earlier for cross-check
X = [1, 2, 3, 4, 5, 4, 3, 2, 1]
W = [-1, 0, 1]
print("long:", conv(X, W))
sys.exit(0)