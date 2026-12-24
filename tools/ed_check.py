import math

print("S1 context: 2 before + 3 after =", 2 + 3)

joint = 0.5 * 0.4 * 0.25
print("S2 joint p = 0.5*0.4*0.25 =", round(joint, 4))
assert round(joint, 2) == 0.05

w = [0.6, 0.3, 0.1]
print("S3 weights sum =", round(sum(w), 6))
assert round(sum(w), 6) == 1.0

en = "the cat sat on the mat".split()
fr = "le chat s'est assis sur le tapis".split()
sm = "cat sat".split()
cap = "a cat sat on a mat".split()
print("S4 chips: en =", len(en), " fr =", len(fr), " summary =", len(sm), " caption =", len(cap))
assert (len(en), len(fr), len(sm), len(cap)) == (6, 7, 2, 6)

H = -(0.6 * math.log(0.6) + 0.3 * math.log(0.3) + 0.1 * math.log(0.1))
Hmax = math.log(3)
print("S5 entropy H =", round(H, 3), " max ln3 =", round(Hmax, 3), " ratio =", round(H / Hmax, 3))
assert round(H, 3) == 0.898 and round(Hmax, 3) == 1.099 and round(H / Hmax, 2) == 0.82
print("ALL OK")