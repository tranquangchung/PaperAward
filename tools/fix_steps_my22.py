#!/usr/bin/env python3
"""Align pseudocode '# Step N' counts with walkthrough step counts for my 5 files.
Dry-run by default; --apply writes. Exact-anchor match: skips file if anchors missing
(race-safe against concurrent rewrites by other workers)."""
import json, sys

FIX = {}

# ---- bahdanau 5 walk / 6 pseudo -> 5: fold emit into Step 4, training becomes Step 5
FIX["data/papers/nlp/bahdanau-iclr2015.json"] = (
    ["def decode_step(y_prev", "# Step 0: train jointly"],
    """def decode_step(y_prev, s_prev, annotations):
    # Step 1: read the source twice - h_j = [fwd_RNN; bwd_RNN], 1000 units each direction
    scores = [alignment_mlp(s_prev, h_j) for h_j in annotations]   # Step 2: score every source word
    weights = softmax(scores)                                      # Step 3: soft alignment weights
    context = sum(w * h for w, h in zip(weights, annotations))     # Step 4: mix - context = sum a_ij h_j
    s_new = decoder_rnn(y_prev, context, s_prev)                   #      state folds it in, emits y_i
    return output_softmax(decoder_dense(s_new))
# Step 5: retrain end to end - SGD + Adadelta, minibatch 80, ~5 days on 348M words""",
)

# ---- chinchilla 5 walk / 4 pseudo -> 5: add Step 5 (train prescribed model + evaluate)
FIX["data/papers/nlp/chinchilla-arxiv2022.json"] = (
    ["# Step 1: choose a compute budget", "D_opt = (C / 6 / N_opt)"],
    """# Step 1: choose a compute budget C (e.g. Gopher's 5.76e23 FLOPs)
# Step 2: gather runs varying N and D with matched cosine LR schedules
# Step 3: fit the parametric law by robust regression
for run in runs:                    # 400+ pretraining runs pooled
    pred = E + A / N[run]**0.34 + B / D[run]**0.28
    loss += huber(pred, log_L[run], delta=1e-3)   # L-BFGS refines A,B,E
# Step 4: solve the constrained optimum in closed form
a = 0.28 / (0.34 + 0.28)            # ~0.45 for N
b = 0.34 / (0.34 + 0.28)            # ~0.55 for D
N_opt = G * (C / 6)**a              # paper's closed form; ~40B at Gopher's budget
D_opt = (C / 6 / N_opt)             # tokens follow: N_opt * D_opt = C / 6
# Step 5: train the prescribed model, then evaluate it broadly
chinchilla = train(N=70e9, D=1.4e12)   # 70B params, 1.4T tokens, cosine over its horizon
evaluate(chinchilla)                   # Pile, MMLU, BIG-bench, QA - beats Gopher-280B""",
)

# ---- encodec 5 walk / 3 pseudo -> 5: replace bare decode_step with train_step (Steps 4-5)
FIX["data/papers/speech/encodec-arxiv2022.json"] = (
    ["def encode_step(wav_24khz):", "def decode_step(tokens):"],
    """def encode_step(wav_24khz):
    # Step 1: causal conv encoder -> 75 frames/s
    frames = encoder(wav_24khz)          # strides (2,4,5,8), ELU, causal
    # Step 2: sample which codebooks this batch uses
    n_q = 4 * uniform_int(1, N_q // 4)   # variable bandwidth trick
    # Step 3: residual vector quantization
    resid, tokens = frames, []
    for k in range(n_q):
        idx = codebook[k].nearest(resid) # 1024 entries, EMA-updated
        tokens.append(idx)
        resid = resid - codebook[k](idx)
    return tokens                        # n_q x 75 ints per second

def train_step(wav):
    tokens = encode_step(wav)                   # n_q drawn per batch: 2 (1.5 kbps) .. 32 (24 kbps)
    recon = transformer_decoder(tokens)         # Step 5: small Transformer decoder + compressor
    disc = msstft_critic(wav, recon)            # Step 4: 2D convs, complex STFTs, win 2048..128
    return balance(all_losses)                  # ~6 terms, running gradient-norm weights""",
)

# ---- data2vec 5 walk / 4 pseudo -> 5: add Step 5 (labeled fine-tune)
FIX["data/papers/speech/data2vec-icml2022.json"] = (
    ["def data2vec_step", "return loss"],
    """def data2vec_step(wav, student, teacher):   # speech: LS-960, K=8, L2 loss
    # Step 1 - two views: the student masks spans; the teacher sees everything
    x_masked = mask_spans(wav, p=0.065, len=10)   # ~49% of frames hidden
    # Step 2 - teacher encodes the full clip; average its top K=8 blocks, normalize
    a = [block_out(teacher, wav, i) for i in range(L-8, L)]
    y = instance_norm(mean(a))
    # Step 3 - student predicts the target, only at masked frames
    f = student(x_masked)
    loss = l2(f[masked], y[masked])
    # Step 4 - teacher EMA-tracks the student (fp32, tau ramped to 0.9999)
    teacher.theta = 0.9999 * teacher.theta + 0.0001 * student.theta
    return loss

# Step 5 - fine-tune with labels: encoder on a small labeled ASR set (speech: 100h)
fine_tune(student, labeled_set)                 # targets dropped; CTC / seq2seq head""",
)

# ---- roformer 5 walk / 3 pseudo -> 5: markers follow W1-W5 (constraint, 2D, ladder, orth, swap)
FIX["data/papers/nlp/roformer-arxiv2021.json"] = (
    ["# Step 1: precompute the frequency ladder once", "score = sum(q[j] * k[j]"],
    """# Step 1: constraint - the q-k score must depend on embeddings and (m - n) only (Eq. 11)
# Step 2: 2D case - read each pair as a complex number; rotate q by e^{i m theta}, k by e^{i n theta}
theta = [10000 ** (-2 * i / d) for i in range(d // 2)]   # Step 3: ladder over d/2 pairs, block-diagonal
for i in range(d // 2):
    qc, qs = q[2*i], q[2*i+1]        # query pair at position m
    kc, ks = k[2*i], k[2*i+1]        # key pair at position n
    aq, ak = m * theta[i], n * theta[i]
    q[2*i],   q[2*i+1] = qc*cos(aq) - qs*sin(aq), qc*sin(aq) + qs*cos(aq)
    k[2*i],   k[2*i+1] = kc*cos(ak) - ks*sin(ak), kc*sin(ak) + ks*cos(ak)
score = sum(q[j] * k[j] for j in range(d)) / sqrt(d)   # angles combine to (n - m) theta_i
# Step 4: rotations are orthogonal - norms preserved, decay only via (m - n); never touch V
# Step 5: swap in - replace absolute encodings on q, k of any Transformer; eval WMT14/GLUE/Enwik8""",
)

APPLY = "--apply" in sys.argv
for path, (anchors, new_code) in FIX.items():
    d = json.load(open(path))
    pc = d.get("pseudocode")
    if not isinstance(pc, dict):
        print(f"SKIP {path}: pseudocode is {type(pc).__name__}, expected dict")
        continue
    old = pc.get("code", "")
    missing = [a for a in anchors if a not in old]
    if missing:
        print(f"SKIP {path}: anchors missing {missing} (file changed?)")
        continue
    cap = pc.get("caption", "")
    if path.endswith("encodec-arxiv2022.json"):
        pc["caption"] = "One training step of the codec: variable codebook count, RVQ cascade, then the MS-STFT critic and balanced losses."
    print(f"{path}: caption={cap!r} lines {len(old.splitlines())} -> {len(new_code.splitlines())}")
    if APPLY:
        pc["code"] = new_code
        with open(path, "w") as f:
            json.dump(d, f, indent=2, ensure_ascii=False)
            f.write("\n")
print("done")