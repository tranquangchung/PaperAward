p = 'data/papers/nlp/copynet-acl2016.json'
s = open(p).read()
reps = [
    # key_equations[3].latex — tex:332: \sigma wraps only h_j^top W_c
    (r'\\sigma\\\\left(h_j^\\\\top W_c s_t\\\\right)', r'\\sigma\\\\left(h_j^\\\\top W_c\\\\right) s_t'),
    # key_equations[3].explanation — sigma acts on projected hidden state, then dot with s_t
    ('applied to the interaction of the source hidden state and decoder state',
     'applied to the projected source hidden state, then dotted with the decoder state'),
    # toy_example
    (r'$\\sigma(h_6^\\top W_c s_4)$', r'$\\sigma(h_6^\\top W_c) s_4$'),
    # prose method field
    (r'$\\psi_c(y_t = x_j) = \\sigma(h_j^\\top W_c s_t)$',
     r'$\\psi_c(y_t = x_j) = \\sigma(h_j^\\top W_c) s_t$'),
    # pseudocode (Unicode); same char length keeps comment alignment
    ('σ(h_jᵀ W_c s_t)', 'σ(h_jᵀ W_c) s_t'),
]
for old, new in reps:
    n = s.count(old)
    assert n == 1, (old, n)
    s = s.replace(old, new)
open(p, 'w').write(s)
print('OK', len(reps), 'fixes')