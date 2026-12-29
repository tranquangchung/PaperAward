# Wrap raw prose math flagged by scan 2026-12-28 (contrastive-representation + fair-resource-allocation)
PAIRS = [
    ("ml/contrastive-representation-distillation-iclr2020.json",
     r'inner products: h(T,S) = exp(gT(T)^{T} gS(S)/tau) divided',
     r'inner products: $h(T,S) = \exp(g_T(T)^{\top} g_S(S)/\tau)$ divided', 1),
    ("ml/fair-resource-allocation-iclr2020.json",
     r'The gradient of F_$k^{q+1}$ carries',
     r'The gradient of $F_k^{q+1}$ carries', 1),
    ("ml/fair-resource-allocation-iclr2020.json",
     r'larger current loss F_k receives',
     r'larger current loss $F_k$ receives', 1),
]