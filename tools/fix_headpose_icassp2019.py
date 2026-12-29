import json, os, tempfile

P = "data/papers/vision/headpose-icassp2019.json"
s = open(P, encoding="utf-8").read()

FIXES = [
# 1. Fig 1 caption: paper says "work-flow" (hyphenated), twice, adjacent
(r"""Overview of Deep Fake workflow (Left) and our method (Right). In (Deep Fake workflow): (a) is the original image.""",
 r"""Overview of Deep Fake work-flow (Left) and our method (Right). In (Deep Fake work-flow): (a) is the original image."""),
# 2. unsupported dataset claim for Fig 3
(r"""Histograms on UADFV show real frames concentrating below 0.02""",
 r"""Histograms show real frames concentrating below 0.02"""),
# 3. unverifiable page count
(r"""The paper is four pages; Fig. 1 and Fig. 3 carry most of the argument.""",
 r"""Fig. 1 and Fig. 3 carry most of the argument."""),
# 4. derived number 0.15 in walkthrough why -> printed Table 1 numbers
(r"""Full 6D disagreement beats orientation-only by 0.15 AUROC.""",
 r"""Full 6D disagreement reaches 0.890 frame AUROC versus 0.738 for orientation-only."""),
# 5. pseudocode dot-product typo
(r"""d = 1 - va(vc)/(||va|| ||vc||)""",
 r"""d = 1 - va.vc/(||va|| ||vc||)"""),
# --- method ASCII math -> $...$ ---
(r"""an affine transformation M warps the detected face""",
 r"""an affine transformation $M$ warps the detected face"""),
(r"""mapped back with the inverse transformation M-1, its mask is refined""",
 r"""mapped back with the inverse transformation $M^{-1}$, its mask is refined"""),
(r"""the rotation R, translation t and scale s that best explain the projections""",
 r"""the rotation $R$, translation $t$ and scale $s$ that best explain the projections"""),
(r"""the head pose rotation is then R transposed, because R is orthonormal""",
 r"""the head pose rotation is then $R$ transposed, because $R$ is orthonormal"""),
(r"""The first estimate, (Ra, ta), uses every landmark""",
 r"""The first estimate, $(R_a, t_a)$, uses every landmark"""),
(r"""the second, (Rc, tc), uses only the central subset""",
 r"""the second, $(R_c, t_c)$, uses only the central subset"""),
(r"""obtained by rotating the world z-axis w = [0, 0, 1]T with each estimated rotation, va = RaT w and vc = RcT w, compared through the cosine distance 1 - va dot vc / (||va|| ||vc||), which lies in [0, 2] with 0 meaning agreement""",
 r"""obtained by rotating the world $z$-axis $w = [0, 0, 1]^{T}$ with each estimated rotation, $v_a = R_a^{T} w$ and $v_c = R_c^{T} w$, compared through the cosine distance $1 - v_a \\cdot v_c / (\\|v_a\\| \\, \\|v_c\\|)$, which lies in $[0, 2]$ with $0$ meaning agreement"""),
(r"""the differences of the rotation matrices Ra - Rc and of the translation vectors ta - tc are flattened""",
 r"""the differences of the rotation matrices $R_a - R_c$ and of the translation vectors $t_a - t_c$ are flattened"""),
# --- key_equations symbols -> LaTeX ---
(r"""{"symbol": "X, Y, Z", "meaning": "landmark coordinates in the camera frame"}""",
 r"""{"symbol": "$X, Y, Z$", "meaning": "landmark coordinates in the camera frame"}"""),
(r"""{"symbol": "U, V, W", "meaning": "landmark coordinates in the world (3D face model) frame"}""",
 r"""{"symbol": "$U, V, W$", "meaning": "landmark coordinates in the world (3D face model) frame"}"""),
(r"""{"symbol": "R", "meaning": "3x3 rotation matrix of the camera pose"}""",
 r"""{"symbol": "$R$", "meaning": "$3 \\times 3$ rotation matrix of the camera pose"}"""),
(r"""{"symbol": "t", "meaning": "3x1 translation vector of the camera pose"}""",
 r"""{"symbol": "$t$", "meaning": "$3 \\times 1$ translation vector of the camera pose"}"""),
(r"""{"symbol": "x, y", "meaning": "detected 2D pixel coordinates of the landmark"}""",
 r"""{"symbol": "$x, y$", "meaning": "detected 2D pixel coordinates of the landmark"}"""),
(r"""{"symbol": "s", "meaning": "unknown scale factor (inverse depth)"}""",
 r"""{"symbol": "$s$", "meaning": "unknown scale factor (inverse depth)"}"""),
(r"""{"symbol": "fx, fy", "meaning": "focal lengths in x and y, approximated by the image width"}""",
 r"""{"symbol": "$f_x, f_y$", "meaning": "focal lengths $f_x$ and $f_y$, approximated by the image width"}"""),
(r"""{"symbol": "cx, cy", "meaning": "optical center, approximated by the image center"}""",
 r"""{"symbol": "$c_x, c_y$", "meaning": "optical center $c_x, c_y$, approximated by the image center"}"""),
(r"""{"symbol": "n", "meaning": "number of landmarks in the subset being solved (38 whole-face, 21 central)"}""",
 r"""{"symbol": "$n$", "meaning": "number of landmarks in the subset being solved (38 whole-face, 21 central)"}"""),
(r"""{"symbol": "K", "meaning": "3x3 intrinsics matrix of the previous equation"}""",
 r"""{"symbol": "$K$", "meaning": "$3 \\times 3$ intrinsics matrix of the previous equation"}"""),
(r"""{"symbol": "xi, yi", "meaning": "2D image coordinates of landmark i"}""",
 r"""{"symbol": "$x_i, y_i$", "meaning": "2D image coordinates of landmark $i$"}"""),
(r"""{"symbol": "Ui, Vi, Wi", "meaning": "3D model coordinates of landmark i"}""",
 r"""{"symbol": "$U_i, V_i, W_i$", "meaning": "3D model coordinates of landmark $i$"}"""),
(r"""{"symbol": "R", "meaning": "estimated camera rotation from the PnP solve"}""",
 r"""{"symbol": "$R$", "meaning": "estimated camera rotation from the PnP solve"}"""),
(r"""{"symbol": "R^T", "meaning": "head pose rotation, its transpose"}""",
 r"""{"symbol": "$R^{T}$", "meaning": "head pose rotation, its transpose"}"""),
(r"""{"symbol": "va", "meaning": "orientation vector from whole-face landmarks (R_a^T applied to w)"}""",
 r"""{"symbol": "$v_a$", "meaning": "orientation vector from whole-face landmarks ($R_a^{T}$ applied to $w$)"}"""),
(r"""{"symbol": "vc", "meaning": "orientation vector from central landmarks (R_c^T applied to w)"}""",
 r"""{"symbol": "$v_c$", "meaning": "orientation vector from central landmarks ($R_c^{T}$ applied to $w$)"}"""),
(r"""{"symbol": "Ra, Rc", "meaning": "rotations estimated from whole-face / central landmarks"}""",
 r"""{"symbol": "$R_a, R_c$", "meaning": "rotations estimated from whole-face / central landmarks"}"""),
(r"""{"symbol": "w", "meaning": "world z-axis unit vector [0, 0, 1]^T"}""",
 r"""{"symbol": "$w$", "meaning": "world $z$-axis unit vector $[0, 0, 1]^{T}$"}"""),
(r"""{"symbol": "d", "meaning": "cosine distance between va and vc"}""",
 r"""{"symbol": "$d$", "meaning": "cosine distance between $v_a$ and $v_c$"}"""),
(r"""{"symbol": "va . vc", "meaning": "dot product of the orientation vectors"}""",
 r"""{"symbol": "$v_a \\cdot v_c$", "meaning": "dot product of the orientation vectors"}"""),
(r"""{"symbol": "||va||, ||vc||", "meaning": "their Euclidean norms (both unit after normalization)"}""",
 r"""{"symbol": "$\\|v_a\\|, \\|v_c\\|$", "meaning": "their Euclidean norms (both unit after normalization)"}"""),
(r"""{"symbol": "f", "meaning": "final feature vector for the SVM"}""",
 r"""{"symbol": "$f$", "meaning": "final feature vector for the SVM"}"""),
(r"""{"symbol": "Ra - Rc", "meaning": "3x3 rotation difference, flattened to 9 entries"}""",
 r"""{"symbol": "$R_a - R_c$", "meaning": "$3 \\times 3$ rotation difference, flattened to 9 entries"}"""),
(r"""{"symbol": "ta - tc", "meaning": "translation difference, 3 entries"}""",
 r"""{"symbol": "$t_a - t_c$", "meaning": "translation difference, 3 entries"}"""),
(r"""{"symbol": "standardize", "meaning": "subtract mean, divide by standard deviation"}""",
 r"""{"symbol": "$\\text{standardize}$", "meaning": "subtract mean, divide by standard deviation"}"""),
# --- toy_example ---
(r"""give pose Ra; the 21 central points give Rc. Real image: va and vc point within""",
 r"""give pose $R_a$; the 21 central points give $R_c$. Real image: $v_a$ and $v_c$ point within"""),
# --- walkthrough ---
(r"""affine warp M aligns central landmarks""",
 r"""affine warp $M$ aligns central landmarks"""),
(r"""M-1 maps it back""",
 r"""$M^{-1}$ maps it back"""),
(r"""gives (Ra, ta); head rotation is RaT.""",
 r"""gives $(R_a, t_a)$; head rotation is $R_a^{T}$."""),
(r"""gives (Rc, tc).""",
 r"""gives $(R_c, t_c)$."""),
(r"""Orientation vectors va = RaT w and vc = RcT w; cosine distance 1 - va.vc/(||va|| ||vc||).""",
 r"""Orientation vectors $v_a = R_a^{T} w$ and $v_c = R_c^{T} w$; cosine distance $1 - v_a \\cdot v_c / (\\|v_a\\| \\, \\|v_c\\|)."""),
(r"""Flatten Ra - Rc and ta - tc, standardize""",
 r"""Flatten $R_a - R_c$ and $t_a - t_c$, standardize"""),
# --- results_tables row labels ---
(r"""["va - vc (orientation only)", "0.738", "0.888"]""",
 r"""["$v_a - v_c$ (orientation only)", "0.738", "0.888"]"""),
(r"""["ra - rc (Rodrigues vectors)", "0.798", "0.898"]""",
 r"""["$r_a - r_c$ (Rodrigues vectors)", "0.798", "0.898"]"""),
(r"""["Ra - Rc (rotation matrices)", "0.853", "0.913"]""",
 r"""["$R_a - R_c$ (rotation matrices)", "0.853", "0.913"]"""),
(r"""["(va - vc) & (ta - tc)", "0.840", "0.949"]""",
 r"""["$(v_a - v_c)$ and $(t_a - t_c)$", "0.840", "0.949"]"""),
(r"""["(ra - rc) & (ta - tc)", "0.866", "0.954"]""",
 r"""["$(r_a - r_c)$ and $(t_a - t_c)$", "0.866", "0.954"]"""),
(r"""["(Ra - Rc) & (ta - tc)", "0.890", "0.974"]""",
 r"""["$(R_a - R_c)$ and $(t_a - t_c)$", "0.890", "0.974"]"""),
# --- discussion question, glossary, keyword ---
(r"""translation differences (ta - tc) help more""",
 r"""translation differences ($t_a - t_c$) help more"""),
(r"""affine warp M that moves detected landmarks""",
 r"""affine warp $M$ that moves detected landmarks"""),
(r"""affine warp M mapping landmarks to a canonical 64x64 patch""",
 r"""affine warp $M$ mapping landmarks to a canonical 64x64 patch"""),
# --- limitations: avoid bare "=" ---
(r"""(focal length = image width, center = image center, no distortion)""",
 r"""(focal length taken as the image width, center taken as the image center, no distortion)"""),
]

for old, new in FIXES:
    assert s.count(old) == 1, "count %d for %r" % (s.count(old), old[:70])
    s = s.replace(old, new)

json.loads(s)
fd, tmp = tempfile.mkstemp(dir=os.path.dirname(P), suffix=".tmp")
with os.fdopen(fd, "w", encoding="utf-8") as f:
    f.write(s)
os.replace(tmp, P)
print("OK", len(FIXES), "fixes applied")