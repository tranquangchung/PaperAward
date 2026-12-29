#!/usr/bin/env python3
"""Toy MAS (monotonic alignment search) for the Glow-TTS paper page.
3 text tokens, 5 mel frames; logN[j][i] = log N(z_j; mu_i, sigma_i)."""
import math

logN = [
    [-0.5, -3.0, -4.0],   # frame 1
    [-0.4, -3.2, -4.1],   # frame 2
    [-3.0, -0.6, -3.5],   # frame 3
    [-3.6, -3.1, -0.7],   # frame 4
    [-4.0, -3.3, -0.5],   # frame 5
]
T_mel, T_text = 5, 3

Q = [[float("-inf")] * T_mel for _ in range(T_text)]
for j in range(T_mel):                      # first row: all frames on token 1
    Q[0][j] = sum(logN[k][0] for k in range(j + 1))
for i in range(1, T_text):
    for j in range(i, T_mel):
        Q[i][j] = max(Q[i - 1][j - 1], Q[i][j - 1]) + logN[j][i]

print("Q grid (rows = tokens 1..3, cols = frames 1..5):")
for i in range(T_text):
    print("  ", ["%6.1f" % v for v in Q[i]])

A = [0] * T_mel
A[T_mel - 1] = T_text - 1
for j in range(T_mel - 2, -1, -1):
    best = None
    for i in (A[j + 1] - 1, A[j + 1]):  # 0-based: candidates i in {A(j+1)-1, A(j+1)}
        if 0 <= i <= j and (best is None or Q[i][j] > Q[best][j]):
            best = i
    A[j] = best

dur = [0] * T_text
for j in range(T_mel):
    dur[A[j]] += 1
print("Q_final = %.1f" % Q[T_text - 1][T_mel - 1])
print("A* (0-based token per frame) =", A, "-> 1-based", [a + 1 for a in A])
print("durations d =", dur)