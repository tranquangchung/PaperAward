"""Compute all toy-example numbers for the 14 foundation pages. Prints labeled results."""
import math

def p(label, *args):
    print(f"{label}: {' '.join(str(a) for a in args)}")

print("=== 1 convolution ===")
x = [1, 4, 2, 6, 3]
w = [1, 0, -1]
out = [x[i] * w[0] + x[i+1] * w[1] + x[i+2] * w[2] for i in range(len(x) - 2)]
p("conv1d out (x=[1,4,2,6,3], w=[1,0,-1])", out)
p("image 32x32, 5x5 kernel s1 ->", (32 - 5) // 1 + 1)
p("then 2x2 maxpool ->", ((32 - 5) // 1 + 1) // 2)
p("then 3x3 conv ->", (((32 - 5) // 1 + 1) // 2) - 2)

print("=== 2 residual ===")
plain = 1.0
res = 1.0
for _ in range(3):
    plain *= 0.1
    res = 0.1 * res + res
p("plain 3 layers w=0.1: 1 ->", round(plain, 6))
p("residual 3 layers w=0.1: 1 ->", round(res, 6))
p("(1.1)^3 =", round(1.1 ** 3, 6))

print("=== 3 normalization ===")
xb = [1, 3, 3, 1]
mu = sum(xb) / 4
var = sum((v - mu) ** 2 for v in xb) / 4
xhat = [(v - mu) / math.sqrt(var) for v in xb]
p("batch [1,3,3,1]: mu, var, std", (mu, var, math.sqrt(var)))
p("normalized", [round(v, 3) for v in xhat])
y = [2 * v + 1 for v in xhat]
p("gamma=2 beta=1 -> y", y)

print("=== 4 self-supervised ===")
p("initial 4-class uniform loss -ln(0.25)", round(-math.log(0.25), 3))
p("after learning p=0.7: -ln(0.7)", round(-math.log(0.7), 3))
p("p=0.9: -ln(0.9)", round(-math.log(0.9), 3))

print("=== 5 contrastive ===")
sims = [0.9, 0.2, 0.1]
tau = 0.5
exps = [math.exp(s / tau) for s in sims]
prob = exps[0] / sum(exps)
p("sims 0.9/0.2/0.1, tau=0.5: e^(s/tau)", [round(e, 3) for e in exps])
p("P(positive)", round(prob, 3))
p("InfoNCE loss -ln(P)", round(-math.log(prob), 3))

print("=== 6 masked prediction ===")
logits = [2.0, 1.0, 0.0, -1.0, -2.0]
m = max(logits)
ex = [math.exp(l - m) for l in logits]
probs = [e / sum(ex) for e in ex]
p("softmax logits [2,1,0,-1,-2]", [round(pr, 3) for pr in probs])
p("loss for correct (index 0): -ln(p0)", round(-math.log(probs[0]), 3))
p("15% of 20 tokens =", 0.15 * 20)

print("=== 7 vector quantization ===")
cb = [(0, 0), (2, 2), (5, 1), (9, 3)]
pts = [(0.4, 0.3), (2.3, 2.1), (5.4, 0.9)]
for pt in pts:
    ds = [math.dist(pt, e) for e in cb]
    k = ds.index(min(ds))
    p(f"point {pt} -> entry {k} {cb[k]}, err={min(ds):.3f}", (cb[k], round(min(ds), 3)))
# LBG update toy
grp = [(0.4, 0.3), (0.6, 0.5), (0.5, 0.4)]
mean = (sum(a for a, b in grp) / 3, sum(b for a, b in grp) / 3)
p("LBG: centroid of group ->", tuple(round(v, 3) for v in mean))

print("=== 8 fine-tuning ===")
p("head 2000 / total 12,000,000 params =", str(round(2000 / 12e6 * 100, 4)) + "%")
p("labels: 1000 fine-tune vs 10000 from scratch ->", str(10000 / 1000) + "x less")

print("=== 9 rlhf ===")
rA, rB = 2.0, 1.0
probA = 1 / (1 + math.exp(-(rA - rB)))
p("sigmoid(2-1) = P(A beats B)", round(probA, 3))
p("loss -ln(P)", round(-math.log(probA), 3))

print("=== 10 autoencoder / VAE ===")
xv = (3.0, 1.0)
z = (xv[0] + xv[1]) / 2
xhat = (z, z)
p("x=(3,1) -> z=(x1+x2)/2 =", z, "-> xhat", xhat)
p("AE recon error ||x-xhat||", round(math.dist(xv, xhat), 3))
mu, sigma = 2.0, 0.5
kl = 0.5 * (mu ** 2 + sigma ** 2 - 1 - 2 * math.log(sigma))
p("VAE KL(0.5(mu^2+var-1-2ln sigma)) at mu=2 sigma=0.5", round(kl, 3))
zsample = mu + sigma * 0.8
xhats = (zsample, zsample)
p("sampled z=mu+0.8*sigma =", round(zsample, 2), "-> err", round(math.dist(xv, xhats), 3))

print("=== 11 gan ===")
d_fake, d_real = 0.3, 0.8
p("G loss -ln(1-D(fake))=-ln(0.7)", round(-math.log(1 - d_fake), 3))
p("D loss -[ln(0.8)+ln(0.7)]", round(-(math.log(d_real) + math.log(1 - d_fake)), 3))

print("=== 12 diffusion ===")
x0, abar, eps = 0.25, 0.64, 0.5
s_a, s_1ma = math.sqrt(abar), math.sqrt(1 - abar)
xt = s_a * x0 + s_1ma * eps
p("sqrt(abar), sqrt(1-abar)", (round(s_a, 3), round(s_1ma, 3)))
p("xt = 0.8*0.25 + 0.6*0.5 =", round(xt, 3))
eps_hat = 0.4
p("MSE(eps_hat=0.4, eps=0.5)", round((eps - eps_hat) ** 2, 3))

print("=== 13 iou / mAP ===")
gt = (0, 0, 10, 10)
pr = (1, 1, 9, 9)
inter = max(0, min(gt[2], pr[2]) - max(gt[0], pr[0])) * max(0, min(gt[3], pr[3]) - max(gt[1], pr[1]))
union = 100 + 64 - inter
p("GT area 100, pred area 64, inter", inter, "union", union, "IoU", round(inter / union, 3))
# VOC11 AP: preds sorted by conf [TP TP FP TP], 3 GT cats
rec, prec = [], []
tp = fp = 0
for label in ["TP", "TP", "FP", "TP"]:
    tp += label == "TP"
    fp += label == "FP"
    rec.append(tp / 3)
    prec.append(tp / (tp + fp))
p("rec", [round(r, 3) for r in rec], "prec", [round(q, 3) for q in prec])
mrec = [0] + rec + [1]
mpre = [0] + prec + [0]
for i in range(len(mpre) - 2, -1, -1):
    mpre[i] = max(mpre[i], mpre[i + 1])
ii = [i for i in range(len(mrec)) if i == 0 or mrec[i] != mrec[i - 1]]
mrec = [mrec[i] for i in ii]
mpre = [mpre[i] for i in ii]
p("dedup mrec", mrec, "mpre", [round(v, 3) for v in mpre])
ap = 0
for i in range(11):
    r = i / 10
    p_at = next(mpre[j] for j in range(len(mrec)) if mrec[j] >= r)
    ap += p_at
p("VOC11 AP (cat)", round(ap / 11, 3))
p("mAP with dog AP 0.727", round((ap / 11 + 0.727) / 2, 3))

print("=== 14 classification metrics ===")
TP, FP, FN, TN = 8, 2, 3, 7
tot = TP + FP + FN + TN
acc = (TP + TN) / tot
P = TP / (TP + FP)
R = TP / (TP + FN)
F1 = 2 * P * R / (P + R)
p("TP8 FP2 FN3 TN7: acc", round(acc, 3), "P", round(P, 3), "R", round(R, 3), "F1", round(F1, 3))
p("imbalance: 195/200 neg -> all-neg acc", 195 / 200, "recall", 0.0)