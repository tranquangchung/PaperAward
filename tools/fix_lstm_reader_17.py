import json, io
p = "data/papers/nlp/lstm-reader-emnlp2016.json"
d = json.load(io.open(p, encoding="utf-8"))
w = d["walkthrough"]

def rep(obj, old, new, tag):
    assert old in obj, tag
    return obj.replace(old, new)

s = w[1]
s["detail"] = rep(s["detail"],
    r"via $\tanh(W_h h_i + W_x \mathbf{x}_t)$ dotted with a shared vector $v$, plus the same form for memory slots.",
    r"via $\tanh(W_h h_i + W_x \mathbf{x}_t + W_{\tilde{h}} \tilde{h}_{t-1})$ dotted with a shared vector $v$. Scores run over the hidden tape only; the same distribution is then reused for the memory tape.", "s1d")
s["io"] = rep(s["io"],
    r"$\{h_i, c_i\}_{i<t}$, $\mathbf{x}_t$ -> scores $\{e_i\}$",
    r"$\{h_i\}_{i<t}$, $\mathbf{x}_t$, $\tilde{h}_{t-1}$ -> scores $\{a^i_t\}$", "s1io")

s = w[2]
s["detail"] = rep(s["detail"],
    r"the adaptive summaries $\hat{h}_t$ and $\hat{c}_t$ are the weighted sums of the hidden and memory tapes.",
    r"the adaptive summaries $\tilde{h}_t$ and $\tilde{c}_t$ are the weighted sums of the hidden and memory tapes, using that same distribution $s_t$ for both tapes.", "s2d")
s["io"] = rep(s["io"], r"$(\hat{h}_t, \hat{c}_t)$", r"$(\tilde{h}_t, \tilde{c}_t)$", "s2io")
s["why"] = rep(s["why"], r"relevant to $x_t$", r"relevant to $\mathbf{x}_t$", "s2y")

s = w[3]
s["detail"] = rep(s["detail"], r"$\hat{h}_t$", r"$\tilde{h}_t$", "s3d")
s["io"] = rep(s["io"],
    r"$(\hat{h}_t, \mathbf{x}_t)$ -> $i_t, f_t, o_t, g_t$",
    r"$(\tilde{h}_t, \mathbf{x}_t)$ -> $i_t, f_t, o_t, \hat{c}_t$", "s3io")

s = w[4]
s["detail"] = rep(s["detail"],
    r"$c_t = f_t \odot \hat{c}_t + i_t \odot g_t$",
    r"$c_t = f_t \odot \tilde{c}_t + i_t \odot \hat{c}_t$", "s4d")
s["io"] = rep(s["io"], r"$f_t, i_t, g_t, \hat{c}_t$", r"$f_t, i_t, \hat{c}_t, \tilde{c}_t$", "s4io")
s["why"] = rep(s["why"], r"$\hat{c}_t$", r"$\tilde{c}_t$", "s4y")

pc = d["pseudocode"]
assert any("memory_tape" in l for l in pc), "pc-memline"
d["pseudocode"] = [
    "for t = 1 .. T:",
    "    scores = [v * tanh(W_h h_i + W_x x_t + W_ht h_prev) for i in hidden_tape]  # h_prev = h-tilde summary from t-1",
    "    s_t = softmax(scores)                      # step 2-3; same s_t weights both tapes",
    "    h_tilde = sum_i s_t[i] * h_i ;  c_tilde = sum_i s_t[i] * c_i",
    "    i_t, f_t, o_t, c_hat = gates([h_tilde, x_t])   # step 4; c_hat via tanh",
    "    c_t = f_t * c_tilde + i_t * c_hat          # step 5 (non-Markov)",
    "    h_t = o_t * tanh(c_t)",
    "    append h_t, c_t to tapes                   # step 6",
    "return h_T   # or, for two-sequence tasks, gate inter-attention into the target tape",
]

io.open(p, "w", encoding="utf-8").write(json.dumps(d, indent=2, ensure_ascii=False) + "\n")
print("OK")