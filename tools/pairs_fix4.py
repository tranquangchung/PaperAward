# Restores eaten "$G"/"$E" prefixes in gatys figure_anim captions (scan 2026-12-28)
PAIRS = [
    ("vision/gatys-texture-synthesis-nips2015.json",
     r'a Gram matrix ^l_{ij}=\sum_k F^l_{ik}F^l_{jk}$',
     r'a Gram matrix $G^l_{ij}=\sum_k F^l_{ik}F^l_{jk}$', 1),
    ("vision/gatys-texture-synthesis-nips2015.json",
     r'the loss ^l$ compares',
     r'the loss $E^l$ compares', 1),
]