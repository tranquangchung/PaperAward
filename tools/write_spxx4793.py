import json, os

d = {}
d["id"] = "sortformer-icml2025"
d["title"] = "Sortformer: A Novel Approach for Permutation-Resolved Speaker Supervision in Speech-to-Text Systems"
d["authors"] = [
    "Taejin Park", "Ivan Medennikov", "Kunal Dhawan", "Weiqing Wang",
    "He Huang", "Nithin Rao Koluguri", "Krishna C. Puvvada",
    "Jagadeesh Balam", "Boris Ginsburg",
]
d["year"] = 2025
d["conference"] = "ICML"
d["venue"] = "ICML 2025"
d["domain"] = "speech"
d["arxiv_id"] = "2409.06656"
d["pdf_url"] = "https://arxiv.org/pdf/2409.06656"
d["code_url"] = "https://github.com/NVIDIA/NeMo"
d["award"] = None
d["difficulty"] = 4
d["verified"] = True
d["tags"] = ["speaker diarization", "ASR", "multi-speaker", "permutation problem", "NVIDIA", "ICML 2025"]
d["tldr"] = "Sortformer trains a diarizer whose activity rows are sorted by when each speaker first talks, fixing speaker identity by arrival order. Those permutation-resolved speaker tokens then supervise multi-speaker ASR, cutting WER on AMI and CH109."
d["one_liner"] = "Sorting diarization labels by speakers' arrival times makes speaker identity stable, which is exactly what multi-speaker ASR needs as a training signal."

d["problem"] = (
    "Standard end-to-end diarizers (EEND-style) predict a K x T matrix of speech-activity "
    "probabilities, one row per speaker slot. But speaker slots are arbitrary: nothing says slot 2 "
    "means the same person in two different recordings, so training must find the label assignment "
    "that minimizes the loss (permutation invariant learning, PIL) - a K! search per batch. Worse, "
    "if you want the diarizer's output to *supervise* a multi-speaker ASR model (telling it which "
    "speaker said which word), the arbitrary slot numbering is useless: '<spk2>' means something "
    "different in every utterance, so the ASR model can never learn to attach speaker tokens to "
    "content. Speaker identity needs a definition that is stable across recordings."
)
d["why_it_matters"] = (
    "Meeting transcription (AMI, CallHOME-style audio) needs both who-said-what and what-was-said. "
    "Sortformer makes the diarizer's speaker labels permutation-resolved for free - identity becomes "
    "'arrival order' - and shows those labels are a cheap, drop-in supervision signal for multi-speaker "
    "ASR. Both pieces improve their own task (better DER, lower WER/cpWER) and it costs almost nothing "
    "to train: +2.26% epoch time over the PIL baseline."
)
d["idea_in_5"] = (
    "Speech arrives in a stable order: whoever talks first defines identity 1, the next new speaker "
    "defines 2, and so on. Sortformer re-sorts each ground-truth activity matrix by first-speech "
    "time and trains plain binary cross-entropy on the sorted rows (Sort Loss) - no permutation "
    "search. A hybrid loss mixing Sort and PIL beats either alone. The sorted activity then "
    "conditions a multi-speaker ASR model through sinusoidal speaker kernels. On AMI and CH109 it "
    "beats unsupervised fine-tuning in WER."
)
d["remember"] = [
    "Sort Loss: BCE on activity rows sorted by speakers' arrival times.",
    "Hybrid loss (Sort + PIL) beats either objective alone on DER.",
    "Sinusoidal kernels inject sorted speaker identity into ASR encoder states.",
]
d["analogy"] = (
    "A classroom roll call: instead of letting students swap name tags freely (the permutation problem), "
    "the teacher lists them in the order they first spoke that day. Sortformer keeps the list ordered by "
    "arrival, so every later note - including the ASR supervision - refers to a stable person."
)
d["sources"] = [
    "https://arxiv.org/abs/2409.06656",
    "https://github.com/NVIDIA/NeMo",
]

d["paper_figures"] = [
    {
        "file": "assets/figs/spxx4793/fig2-dataflow.png",
        "label": "Figure 2",
        "section": "3",
        "what_to_see": "The overall dataflow of speaker supervision from Sortformer model integrated into the proposed MS-ASR system.",
    },
    {
        "file": "assets/figs/spxx4793/fig1-teaser.png",
        "label": "Figure 1",
        "section": "1",
        "what_to_see": "Sortformer resolves permutation problem by following the arrival-time order of the speech segments.",
    },
    {
        "file": "assets/figs/spxx4793/fig3-arch.png",
        "label": "Figure 3",
        "section": "3",
        "what_to_see": "Sortformer architecture with hybrid loss.",
    },
    {
        "file": "assets/figs/spxx4793/fig4-kernels.png",
        "label": "Figure 4",
        "section": "4",
        "what_to_see": "Sinusoidal kernels are applied to represent speaker supervisions on top of the ASR embeddings.",
    },
    {
        "file": "assets/figs/spxx4793/fig5-transcription.png",
        "label": "Figure 5",
        "section": "4",
        "what_to_see": "Three types of transcriptions for multi-speaker ASR model training.",
    },
]

d["keywords"] = [
    {"term": "permutation invariant learning (PIL)", "meaning": "Picks each batch's lowest-loss label assignment - the K! search Sortformer replaces.", "foundation": "EEND-style diarization"},
    {"term": "Sort Loss", "meaning": "Binary cross-entropy on speaker rows sorted by first-speech time (Eq. 11).", "foundation": "cross-entropy"},
    {"term": "arrival-time order", "meaning": "Identity = when they first talk: row k is the k-th speaker to speak.", "foundation": ""},
    {"term": "speaker kernel", "meaning": "Fixed sinusoidal vector added to ASR encoder states to mark speaker identity (Eq. 14).", "foundation": "sinusoidal positional encoding"},
    {"term": "DER", "meaning": "Diarization error rate: fraction of audio mislabeled as missed speech, false alarm, or speaker confusion.", "foundation": ""},
    {"term": "cpWER", "meaning": "Concatenated minimum-permutation WER: word error rate after matching hypothesis speakers to reference speakers optimally.", "foundation": "WER"},
    {"term": "SST (serialized output training)", "meaning": "Serializes multiple speakers' transcripts into one stream with speaker tokens; segment- or word-level.", "foundation": ""},
]

d["prerequisites_v2"] = [
    {"concept": "End-to-end neural diarization (EEND)", "one_line": "A model that predicts, for each speaker slot, a per-frame speech-activity probability over the recording.", "learn": "eend-vc-icassp2023"},
    {"concept": "Permutation invariant learning (PIL)", "one_line": "Loss that tries all K! speaker-label assignments and keeps the one with lowest error - the problem Sortformer removes.", "learn": ""},
    {"concept": "Binary cross-entropy", "one_line": "Per-frame loss for independent yes/no predictions; Sort Loss is plain BCE on re-sorted labels.", "learn": "attention-is-all-you-need"},
    {"concept": "Transformer encoder", "one_line": "Self-attention stack over frame embeddings; without positional embeddings it is permutation equivariant, which Sortformer's positional embeddings fix.", "learn": "attention-is-all-you-need"},
    {"concept": "CTC / attention ASR", "one_line": "The speech-to-text backbones (here Canary and Fast Conformer) that receive speaker-token supervision.", "learn": ""},
]

d["prerequisites"] = "Familiarity with ASR (WER), speaker diarization, and Transformer basics helps; the Sort Loss and speaker kernels are explained from scratch."

d["method"] = (
    "**Background - EEND and the permutation problem.** An end-to-end diarizer maps audio "
    "features X to a K x T matrix P = f(X) where entry P[k,t] is the probability that speaker "
    "slot k is active at frame t, computed with independent sigmoids (Eq. 1). The model factorizes "
    "the joint activity posterior over speakers and frames - no softmax competition between slots - "
    "which is what lets multiple speakers be active at the same time. The catch: speaker slots have "
    "no identity of their own. If speaker A talks for the first half and B the second, the model may "
    "label that (A on row 1, B on row 2) or (A on row 2, B on row 1) - both are correct. Training "
    "with permutation invariant learning (PIL, Eqs. 4-6) therefore computes the loss for the best "
    "of all K! assignments per batch. This works for diarization, but the resulting slot numbers "
    "still mean nothing across recordings, so they cannot condition an ASR model.\n\n"
    "**Sort Loss - identity by arrival time.** Sortformer defines a speaker's identity as when they "
    "first speak: $\\Psi(y_k) = \\min\\{t' : y_{k,t'} \\neq 0\\}$ is the first-speech time of row k (Eq. 7). The "
    "training target Y is re-sorted so that $\\Psi(y_{\\eta(1)}) \\le \\Psi(y_{\\eta(2)}) \\le \\cdots$ (Eq. 8), i.e. the "
    "earliest speaker is always row 1, the next new speaker row 2, and so on; eta (Eqs. 9-10) is the "
    "resulting row permutation. With labels fixed to arrival order, plain binary cross-entropy - the "
    "Sort Loss, Eq. 11, the mean of per-row BCE terms L_BCE(y_eta(k), q_k) - becomes a valid "
    "training objective with no permutation search. Because arrival order exists in every "
    "recording, the learned speaker index now means the same thing everywhere: 'the k-th person to "
    "talk'. The paper notes (Appendices E-F) that Sortformer must add positional embeddings to its "
    "speaker-query Transformer: self-attention without them is permutation equivariant, which would "
    "undo the ordering the loss enforces.\n\n"
    "**Hybrid loss.** Sort Loss alone and PIL alone each leave something on the table, so the paper "
    "trains with L_hybrid = alpha * L_Sort + (1 - alpha) * L_PIL (Eq. 12) and uses alpha = 0.5 "
    "throughout. On diarization error rate the hybrid model beats both single-loss models on every "
    "column of Table 1, and it costs almost nothing: 1043.1 s per epoch vs 1022.3 s for Sort-only "
    "and 1020 s for PIL-only (+2.26%), and +0.78% inference runtime (297.9 s to 300.2 s on batch "
    "100, RTX A6000 Ada).\n\n"
    "**Diarizer architecture.** The diarizer is a Transformer (Sortformer): an L-size NEST encoder "
    "stack (115M parameters) over frame-level audio features, 18 Transformer layers with hidden "
    "size 192, plus two feed-forward layers producing the 4-sigmoid activity outputs; 123M "
    "parameters total, trained 90-second samples, AdamW (lr 1e-4, weight decay 1e-3, 2500 warmup "
    "steps), batch 4 on 8x V100. Training data: 2,030 h real (Fisher, AMI IHM, DIHARD3-dev, "
    "VoxConverse v0.3, ICSI, AISHELL-4, CALLHOME) plus 5,150 h simulated with overlap ratio 0.12.\n\n"
    "**Bridging timestamps and tokens - speaker supervision for ASR.** The multi-speaker ASR "
    "(MS-ASR) system takes diarizer output P and injects it into a Fast Conformer ASR encoder "
    "(Canary-style) via differentiable sinusoidal speaker kernels (Fig. 4). For each slot k, the "
    "kernel is gamma_k = [sin(2*pi*k*z/M)]_{z=1..M}, where M is the ASR encoder-state dimension "
    "and z indexes embedding bins; stacking gives Gamma (Eq. 14 context). The encoder state A is "
    "combined with the diarization output additively: A_tilde = A / ||A||_2 + Gamma^T P (Eq. 14). "
    "Each speaker's activity modulates the encoder state with a distinct, fixed sinusoidal pattern, "
    "so the decoder learns which speaker-token pattern carries which words - without any separate "
    "speaker-recognition module. The transcripts used for training come in three formats (Fig. 5): "
    "multi-speaker transcription, segment-level objective (SST), and word-level objective (SST); "
    "word-level targets assign a <spk_k> token before every word.\n\n"
    "**Adapters for big ASR models.** Fully fine-tuning pretrained ASR forgets its other tasks, so "
    "the 1.12B Canary variant is trained with adapters (dim 256) inserted in encoder and decoder "
    "(75K updates) instead of full weights, while the 170M and 293M systems fine-tune encoder and "
    "decoder fully (the 170M baseline trains 50K steps, batch 64, AdamW peak lr 3e-4, weight decay "
    "1e-3). MS-ASR training data is a 230 h corpus: 138 h of up-to-4-speaker audio (AMI IHM, ICSI, "
    "DipCo) plus a 30K-segment Fisher subset drawn from 2,000 h of two-speaker audio to fix speaker "
    "imbalance. Evaluation covers AMI test (up to 4 speakers) and CH109, a two-speaker subset of 109 "
    "CallHOME American English sessions."
)

d["walkthrough"] = [
    {"step": 1, "title": "Encode the meeting audio",
     "what": "The Sortformer diarizer (NEST encoder + 18 Transformer layers) turns audio features into a K x T matrix of per-slot activity probabilities P.",
     "why": "Every downstream signal - loss and speaker supervision - is computed from P."},
    {"step": 2, "title": "Take the ground-truth activity matrix Y",
     "what": "Annotations give, for each true speaker k and frame t, whether that speaker is talking.",
     "why": "Labels, unlike predictions, come with a known identity per row."},
    {"step": 3, "title": "Compute first-speech times",
     "what": "For each row k of Y, $\\Psi(y_k)$ is the first frame $t'$ with $y_{k,t'} \\neq 0$ (Eq. 7).",
     "why": "Arrival time is the identity definition Sortformer adopts."},
    {"step": 4, "title": "Sort rows by arrival",
     "what": "Reorder Y's rows so first-speech times are increasing; call this permutation eta (Eqs. 8-10).",
     "why": "After sorting, row k always means 'the k-th person to speak', in every recording."},
    {"step": 5, "title": "Apply Sort Loss",
     "what": "Plain binary cross-entropy between the sorted rows and P: mean over k of L_BCE(y_eta(k), q_k) (Eq. 11).",
     "why": "No K! permutation search - the sorting already fixed the assignment."},
    {"step": 6, "title": "Mix in the PIL branch",
     "what": "Final loss L_hybrid = 0.5 * L_Sort + 0.5 * L_PIL (Eq. 12), where L_PIL is the best-assignment BCE (Eqs. 4-6).",
     "why": "Hybrid beats Sort-only and PIL-only on every DER column of Table 1."},
    {"step": 7, "title": "Export speaker supervision",
     "what": "At inference the diarizer's P (arrival-ordered slots) modulates ASR encoder states via sinusoidal kernels: A_tilde = A/||A||_2 + Gamma^T P (Eq. 14).",
     "why": "This is how diarization timestamps become word-level speaker tokens for the ASR decoder."},
    {"step": 8, "title": "Train / decode the MS-ASR model",
     "what": "A Fast Conformer decoder is trained on word-level SST transcripts (<spk_k> before every word) with adapters on the 1.12B variant.",
     "why": "Yields transcriptions that say who said what - the 26.93% baseline WER drops to 18.04% (Table 2, row 6)."},
]

d["pseudocode"] = {
    "lang": "python",
    "code": "\n".join([
        "for x, y in diar_loader:                # audio, GT activity Y (K x T)",
        "    P = sortformer(x)                   # K x T sigmoid activity probabilities",
        "    t0 = [first_speech_time(y[k]) for k in range(K)]   # Eq. 7",
        "    eta = argsort(t0)                   # arrival-order permutation, Eqs. 8-10",
        "    L_sort = bce(y[eta], P)             # Eq. 11: plain BCE on sorted rows",
        "    L_pil = bce(y[argmin_assignment(y, P)], P)   # best-assignment BCE, Eqs. 4-6",
        "    loss = 0.5 * L_sort + 0.5 * L_pil   # Eq. 12 hybrid loss, alpha = 0.5",
        "    loss.backward(); optimizer.step()",
        "",
        "# inference: P gives who-talks-when in arrival order;",
        "# speaker supervision for ASR via sinusoidal kernels (Eq. 14):",
        "#     A_tilde = A / norm(A) + Gamma.T @ P",
    ]),
    "caption": "One Sortformer training step: sort labels by arrival time, train BCE plus the PIL branch, average.",
}

d["diagram"] = {
    "caption": "Sortformer dataflow: diarizer output becomes arrival-ordered speaker activity, which supervises the MS-ASR encoder via sinusoidal kernels.",
    "mermaid": "\n".join([
        "flowchart LR",
        "  A[meeting audio] --> D[Sortformer diarizer]",
        "  D --> S[speaker activity sorted by arrival]",
        "  S --> K[sinusoidal speaker kernels]",
        "  K --> E[ASR encoder states]",
        "  E --> T[decoder transcript with spk tokens]",
        "  S --> L[L_hybrid = 0.5 Sort + 0.5 PIL]",
    ]),
}

d["key_equations"] = [
    {
        "title": "Diarization as multi-label binary classification (Eq. 1)",
        "latex": r"P(\xi_1,\ldots,\xi_T \mid x_1,\ldots,x_T) \;=\; \prod_{k=1}^{K}\prod_{t=1}^{T} P\big(y_{k,t}\mid x_1,\ldots,x_T\big)",
        "intuition": "Each (speaker, frame) pair gets an independent yes/no score; sigmoids don't compete, so two speakers can be on in the same frame - basis for overlapping speech.",
        "explanation": "The diarizer reads frame embeddings x_1..x_T and outputs P = f(X), a K x T matrix of posteriors (Eq. 2). Sortformer assumes conditional independence of $y_{k,t}$ given the features and therefore uses sigmoid rather than softmax at the output layer. Y = [y_1..y_K]^T stacks per-speaker label rows; P = [q_1..q_K]^T stacks the matching posterior rows.",
        "symbols": [
            {"symbol": r"K", "meaning": "number of speaker slots (classes)"},
            {"symbol": r"T", "meaning": "number of audio frames"},
            {"symbol": r"x_t \in \mathbb{R}^D", "meaning": "frame embedding, D-dimensional"},
            {"symbol": r"\xi_t \in \mathbb{R}^K", "meaning": "class-presence vector at frame t"},
            {"symbol": r"y_{k,t} \in \{0,1\}", "meaning": "ground-truth activity of speaker k at frame t"},
            {"symbol": r"P(y_{k,t}\mid\cdot)", "meaning": "sigmoid probability of that activity"},
            {"symbol": r"\hat{y}_{k,t}", "meaning": "binarized prediction from $p_{k,t}$"},
        ],
    },
    {
        "title": "Sort Loss - BCE on arrival-ordered rows (Eqs. 3, 7, 11)",
        "latex": r"\Psi(y_k) = \min\{\,t' \mid y_{k,t'} \neq 0\,\} = t^0_k, \qquad \mathcal{L}_{\mathrm{Sort}}(Y,P) = \frac{1}{K}\sum_{k=1}^{K} \mathcal{L}_{\mathrm{BCE}}\big(y_{\eta(k)},\, q_k\big)",
        "intuition": "Give each speaker row a name by when they first speak, sort the labels that way, and plain cross-entropy suffices - the K! permutation search of PIL disappears entirely.",
        "explanation": "Psi(y_k) is the first-speech frame t^0_k of row k (Eq. 7). The sorting function eta reorders the ground-truth rows so Psi(y_eta(1)) ≤ ... ≤ Psi(y_eta(K)) (Eqs. 8-10). Then Sort Loss is just the mean of per-row binary cross-entropies L_BCE(y, p) = -(y log p + (1-y) log(1-p)) (Eq. 3) between sorted rows y_eta(k) and prediction rows q_k. The model thereby performs 'neural sorting': the ordering is learned inside the Transformer's matrix multiplications (Eq. 13).",
        "symbols": [
            {"symbol": r"\Psi(y_k)", "meaning": "arrival-time function: first non-silence frame of row k"},
            {"symbol": r"t^0_k", "meaning": "frame index where speaker k first talks"},
            {"symbol": r"\eta", "meaning": "permutation sorting the rows by arrival time"},
            {"symbol": r"y_{\eta(k)}", "meaning": "ground-truth row k after sorting"},
            {"symbol": r"q_k \in [0,1]^T", "meaning": "predicted posterior row for slot k"},
            {"symbol": r"\mathcal{L}_{\mathrm{BCE}}", "meaning": "binary cross-entropy of Eq. 3"},
            {"symbol": r"K", "meaning": "total number of speakers"},
        ],
    },
    {
        "title": "Hybrid loss (Eq. 12)",
        "latex": r"\mathcal{L}_{\mathrm{hybrid}} = \alpha\,\mathcal{L}_{\mathrm{Sort}} + (1-\alpha)\,\mathcal{L}_{\mathrm{PIL}}, \qquad \alpha = 0.5",
        "intuition": "Sorting can be wrong (first-speech mislabels, worse as K grows), so keep the permutation-search branch as a safety net; together the losses beat either alone.",
        "explanation": "L_PIL is the standard permutation-invariant loss: min over all K! permutations pi of the assignment of BCE between permuted labels Y_pi and predictions P (Eqs. 4-6). The paper reports arrival-time estimation 'is not always correct' and grows more error-prone with more speakers, motivating the blend; alpha = 0.5 is used for all reported experiments, and the hybrid model wins every column of Table 1.",
        "symbols": [
            {"symbol": r"\alpha", "meaning": "mixing weight, empirically set to 0.5"},
            {"symbol": r"\mathcal{L}_{\mathrm{Sort}}", "meaning": "Sort Loss of Eq. 11"},
            {"symbol": r"\mathcal{L}_{\mathrm{PIL}}", "meaning": "best-assignment BCE, Eqs. 4-6"},
            {"symbol": r"\Pi", "meaning": "set of all K! permutations of speaker indices"},
            {"symbol": r"\pi, Y_\pi", "meaning": "a permutation and the label matrix rows reordered by it"},
        ],
    },
    {
        "title": "Sinusoidal speaker kernels for ASR supervision (Eq. 14)",
        "latex": r"\gamma_k = \Big[\sin\big(\tfrac{2\pi k z}{M}\big)\Big]_{z=1}^{M}, \qquad \tilde{A} \;=\; \frac{A}{\lVert A\rVert_2} + \Gamma^{\top} P",
        "intuition": "Each speaker slot gets a fixed sinusoidal fingerprint; adding activity-weighted fingerprints to normalized encoder states tells the decoder who talks - no separate speaker-recognition module.",
        "explanation": "$\\Gamma \\in \\mathbb{R}^{K \\times M}$ stacks the kernels of all K speakers, where M is the ASR encoder-state dimension and z indexes embedding bins (Fig. 4). The diarizer output P modulates the kernels additively onto the L2-normalized encoder state A. The resulting A_tilde flows into the Fast Conformer decoder, which is trained on word-level SST transcripts with a <spk_k> token before every word (Fig. 5). Because P is arrival-ordered, slot k always means the same kind of identity in every recording.",
        "symbols": [
            {"symbol": r"\gamma_k", "meaning": "sinusoidal kernel vector of speaker slot k"},
            {"symbol": r"\kappa_{k,z} = \sin(2\pi k z / M)", "meaning": "kernel entry at embedding bin z"},
            {"symbol": r"\Gamma \in \mathbb{R}^{K\times M}", "meaning": "stacked kernels of all slots"},
            {"symbol": r"A", "meaning": "ASR encoder state (dimension M)"},
            {"symbol": r"\tilde{A}", "meaning": "speaker-encoded ASR state fed to decoder"},
            {"symbol": r"P", "meaning": "diarizer output matrix (arrival-ordered)"},
            {"symbol": r"M", "meaning": "ASR encoder-state dimension"},
        ],
    },
]

d["metrics"] = [
    {"name": "DER (diarization error rate)", "meaning": "Share of audio wrongly labeled: missed speech + false alarm + speaker confusion; lower is better.", "better": "lower", "context": "Table 1: DIHARD3 (≤4 speakers, 0.0 s collar), CALLHOME-part2 (nSpk=2/3/4, 0.25 s), CH109 (nSpk=2, 0.25 s); all evaluations include overlapping speech."},
    {"name": "WER (word error rate)", "meaning": "Substitutions + deletions + insertions over reference words; for multi-speaker audio it is computed after matching hypothesis to reference speakers.", "better": "lower", "context": "Tables 2-3: AMI test (≤4 speakers), CH109, and LibriSpeechMix (1/2/3-speaker mixtures)."},
    {"name": "cpWER (concatenated minimum-permutation WER)", "meaning": "WER computed on concatenated hypotheses and references after the optimal speaker-to-speaker matching; lower is better.", "better": "lower", "context": "Table 2 alongside WER on AMI-test and CH109; undefined for the no-supervision baseline row."},
]

d["results_tables"] = [
    {
        "title": "Table 1 - Diarization error rate (all evaluations include overlapping speech)",
        "columns": ["System (params)", "DH3 nSpk<=4 / 0.0s", "CH-part2 nSpk=2 / 0.25s", "CH-part2 nSpk=3 / 0.25s", "CH-part2 nSpk=4 / 0.25s", "CH109 nSpk=2 / 0.25s"],
        "rows": [
            ["MSDD 31.1M (clustering)", "29.40", "11.41", "16.45", "19.49", "8.24"],
            ["EEND-EDA 6.4M", "15.55", "7.83", "12.29", "17.59", "-"],
            ["EEND-GLA-Large 10.7M", "13.64", "7.11", "11.88", "14.37", "-"],
            ["AED-EEND 11.6M", "-", "6.18", "11.51", "18.44", "-"],
            ["Sortformer-PIL 123M (no postproc.)", "18.33", "7.28", "11.57", "18.80", "5.66"],
            ["Sortformer-Sort-Loss 123M (no postproc.)", "17.88", "7.42", "12.68", "19.42", "9.08"],
            ["Sortformer-Hybrid 123M (no postproc.)", "16.28", "6.49", "10.01", "14.14", "6.27"],
            ["Sortformer-Hybrid 123M (postproc.)", "14.76", "5.87", "8.46", "12.59", "6.86"],
        ],
        "take": "Sort Loss alone is roughly on par with PIL; the hybrid beats both on every column, and postprocessing (CALLHOME/CH109) pushes DER further down.",
    },
    {
        "title": "Table 2 - Sortformer-MS-Canary on short segments (AMI test <=4 spks; CH109 2 spks); WER / cpWER in %",
        "columns": ["#", "Obj. level", "Params", "Train diar. supv.", "Infer diar. supv.", "Spk. model fine-tune", "Adapter", "AMI WER/cpWER", "CH109 WER/cpWER"],
        "rows": [
            ["0 baseline", "-", "170M", "-", "-", "-", "-", "26.93 / -", "21.81 / -"],
            ["1", "word", "170M", "-", "-", "-", "-", "19.67 / 32.94", "18.57 / 24.80"],
            ["2", "word", "293M", "Sortformer", "Sortformer", "no", "-", "20.08 / 28.17", "18.65 / 22.22"],
            ["3", "word", "293M", "Sortformer", "Sortformer", "yes", "-", "19.47 / 32.74", "19.53 / 26.97"],
            ["4", "word", "293M", "ground truth", "Sortformer", "-", "-", "19.48 / 26.83", "18.74 / 24.39"],
            ["5", "segment", "1.12B", "Sortformer", "Sortformer", "-", "256", "18.58 / 28.59", "17.74 / 22.19"],
            ["6", "word", "1.12B", "Sortformer", "Sortformer", "-", "256", "18.04 / 26.71", "16.46 / 21.45"],
        ],
        "take": "Word-level SST supervision with 1.12B Canary + adapters (row 6) wins both benchmarks: 18.04% WER on AMI (vs 26.93% baseline), 16.46% on CH109.",
    },
    {
        "title": "Table 3 - WER on LibriSpeechMix (1/2/3-speaker mixtures, %); cross (‡) = audio mixtures with a fixed per-speaker delay",
        "columns": ["ASR system", "Params", "Spk. supv.", "1mix", "2mix", "3mix"],
        "rows": [
            ["Canary ASR", "170M", "no", "2.19", "21.37", "48.71"],
            ["(Puvvada et al., 2024)", "1B", "no", "1.65", "20.49", "47.32"],
            ["SOT-ASR", "135.6M", "no", "4.6", "11.2", "24.0"],
            ["SOT-ASR-SQR (Kanda et al., 2020)", "135.6M", "no", "4.2", "8.7", "20.2"],
            ["DOM-SOT (Shi et al., 2024)", "33M", "no", "5.17", "5.56‡", "9.96‡"],
            ["MT-LLM (Meng et al., 2025)", "8.4B", "yes", "2.3", "5.2", "10.2"],
            ["MS-Canary", "170M", "no", "2.74", "6.55", "12.14"],
            ["Sortformer-MS-Canary", "293M", "yes", "2.26", "4.61", "9.05"],
        ],
        "take": "Relative error reduction vs MS-Canary: 30% on 2mix and 25% on 3mix, while beating the 8.4B MT-LLM at 293M parameters.",
    },
]

d["results_takeaways"] = [
    {
        "claim": "Hybrid loss beats Sort-only and PIL-only diarizers on every DER column.",
        "evidence": "E.g. on DIHARD3 16.28 vs 17.88 (Sort) and 18.33 (PIL) DER without postprocessing; CALLHOME nSpk=4: 14.14 vs 19.42 / 18.80.",
        "source": "Table 1",
    },
    {
        "claim": "Word-level SST supervision on 1.12B Canary with adapters gives the best ASR results.",
        "evidence": "18.04% WER / 26.71% cpWER on AMI-test and 16.46% / 21.45% on CH109, vs 26.93% / 21.81% for the unsupervised 170M baseline.",
        "source": "Table 2, rows 0 and 6",
    },
    {
        "claim": "On LibriSpeechMix, Sortformer-MS-Canary cuts relative error 30% (2mix) and 25% (3mix) vs MS-Canary.",
        "evidence": "4.61% WER on 2mix and 9.05% on 3mix, ahead of the 8.4B-parameter MT-LLM (5.2 / 10.2).",
        "source": "Table 3",
    },
]

d["experiments"] = (
    "Q: Does Sort Loss alone match PIL on diarization?\n"
    "A: Roughly yes. On CALLHOME-part2 (nSpk=2) Sort-Loss gives 7.42 DER vs 7.28 for PIL, and on "
    "DIHARD3 17.88 vs 18.33 - the paper describes Sort Loss alone as performing comparably to PIL, "
    "so sorting is a free replacement, not the main win.\n\n"
    "Q: Then why use the hybrid loss?\n"
    "A: Arrival-time estimation is not always correct and gets worse as the speaker count grows, so "
    "keeping the PIL branch as a safety net matters: the hybrid model beats both single-loss variants "
    "on every column of Table 1 (e.g. 5.87 vs 6.52 DER on CALLHOME nSpk=2 with postprocessing). The "
    "cost is small - hybrid epoch time is 1043.1 s vs 1022.3 s (Sort-only) and 1020 s (PIL-only), "
    "+2.26%.\n\n"
    "Q: How good is the diarizer itself?\n"
    "A: The 123M hybrid Sortformer reaches 16.28 DER on DIHARD3 without postprocessing (14.76 with), "
    "competitive with dedicated diarizers such as EEND-GLA-Large (13.64) and AED-EEND (CH-p2 nSpk=2: "
    "6.18), while also being the source of the ASR supervision signal.\n\n"
    "Q: What does speaker supervision buy the ASR model?\n"
    "A: A lot. The unsupervised 170M baseline gets 26.93% WER on AMI-test; word-level SST with "
    "Sortformer supervision reaches 19.67% at 170M and 18.04% at 1.12B with adapters. Notably, row 4 "
    "(ground-truth diarization for training, Sortformer at inference) reaches 19.48% - Sortformer "
    "supervision (row 2: 20.08%) is close to it, meaning the diarizer's own errors cost little.\n\n"
    "Q: Word-level or segment-level objectives?\n"
    "A: Word-level, consistently: at 1.12B it gives 18.04/26.71 (AMI) and 16.46/21.45 (CH109) vs "
    "segment-level 18.58/28.59 and 17.74/22.19 (Table 2 rows 5-6).\n\n"
    "Q: Should the speaker model be fine-tuned with the diarization supervision?\n"
    "A: The paper's own rows disagree in direction: at 293M, fine-tuning the speaker model improves "
    "AMI WER (19.47 vs 20.08) but hurts both AMI cpWER (32.74 vs 28.17) and CH109 WER (19.53 vs "
    "18.65). The larger adapter-based runs do not fine-tune the speaker model at all.\n\n"
    "Q: How does it compare on LibriSpeechMix?\n"
    "A: 4.61% on 2mix and 9.05% on 3mix - a 30% / 25% relative error reduction over MS-Canary and "
    "better than the 8.4B MT-LLM (5.2 / 10.2) at a third of the size. DOM-SOT's 2mix/3mix numbers "
    "were measured on fixed-delay mixtures, so they are not directly comparable.\n\n"
    "Q: What are the stated limits?\n"
    "A: The authors note arrival-time sorting is error-prone as speaker count grows (motivating the "
    "hybrid), evaluate only up to 4 speakers here, and list streaming diarization, target-speaker "
    "ASR, and speech translation/summarization as future work."
)

d["impact"] = (
    "Sortformer turned a diarization nuisance - the permutation problem - into the bridge between "
    "the two tasks: because identity is defined by arrival time, the same speaker rows that train the "
    "diarizer can condition an ASR model with standard cross-entropy, no specialized loss needed "
    "(the paper argues this is the first end-to-end diarizer + multi-speaker ASR integration at the "
    "computational-graph level). NVIDIA shipped the diarizer in NeMo (a 4-speaker checkpoint is on "
    "Hugging Face), and the hybrid-loss recipe plus sinusoidal-kernel supervision have become a "
    "reference design for speaker-attributed transcription."
)
d["limitations"] = (
    "Sort Loss relies on arrival-time estimates that are wrong more often as the number of speakers "
    "grows - the paper uses the hybrid loss partly for this reason. Experiments cover at most four "
    "speakers; diarization quality is evaluated with collars (0.25 s on CALLHOME/CH109) and with "
    "postprocessing variants, and Table 3's DOM-SOT row uses fixed-delay mixtures (marked with a "
    "cross). MS-ASR training data is modest (230 h) and drawn from meeting-style corpora. The paper "
    "lists streaming diarization, target-speaker ASR, and translation/summarization as future work."
)
d["reading_guide"] = (
    "Read Section 3.1-3.3 first (the Sort Loss and hybrid loss are the whole idea), then Figure 2 "
    "and Section 4.2 for how diarization output becomes ASR supervision, then Tables 1-3 for the "
    "evidence. Appendices E-F explain why positional embeddings are required for the sorting to "
    "stick; Appendix B describes the postprocessing used on CALLHOME/CH109."
)

d["glossary"] = [
    {"term": "EEND", "explanation": "End-to-end neural diarization: frame-level multi-label classification of speaker activity, trained with PIL."},
    {"term": "PIT / PIL", "explanation": "Permutation invariant training/learning: per batch, try all K! label assignments and keep the one with the lowest loss."},
    {"term": "Sort Loss", "explanation": "Binary cross-entropy on ground-truth rows sorted by first-speech time; replaces the permutation search."},
    {"term": "arrival time", "explanation": "The frame where a speaker first talks (Psi, Eq. 7); Sortformer's definition of speaker identity."},
    {"term": "SST", "explanation": "Serialized output training: multiple speakers' text merged into one stream interleaved with speaker tokens."},
    {"term": "speaker kernel", "explanation": "Fixed sinusoidal vector per speaker slot, added (weighted by activity) to ASR encoder states to mark identity."},
    {"term": "adapter", "explanation": "Small trainable modules inserted into a frozen pretrained model; here they let the 1.12B Canary learn multi-speaker ASR without forgetting other tasks."},
    {"term": "collar", "explanation": "Tolerance window (here 0.25 s) around reference speech boundaries that is exempt from DER scoring."},
    {"term": "CH109", "explanation": "Two-speaker subset of 109 sessions from the CallHOME American English Speech corpus, used as an evaluation set."},
    {"term": "cpWER", "explanation": "WER after optimally matching hypothesis speakers to reference speakers on concatenated transcripts."},
]

d["self_check"] = [
    {"q": "Why can't plain EEND speaker labels supervise an ASR model?",
     "a": "Their slot numbers are arbitrary per recording (PIL makes any assignment equally valid), so '<spk2>' never means the same speaker across utterances - the ASR model can't learn a stable token-content association."},
    {"q": "What exactly does Sortformer sort, and by what?",
     "a": "The rows of the ground-truth activity matrix Y, ordered by each speaker's first-speech frame Psi(y_k) = t^0_k (Eq. 7), giving the permutation eta used by the Sort Loss."},
    {"q": "Why keep a PIL branch if sorting works?",
     "a": "Arrival-time estimates can be wrong - more so with many speakers - so the hybrid loss (alpha = 0.5) hedges; it beats Sort-only and PIL-only on every DER column of Table 1 for +2.26% epoch time."},
]

d["discussion_questions"] = [
    "Would arrival-time identity survive a recording where speakers join late (e.g. a phone call transfer)? What would 'the k-th speaker to talk' mean then?",
    "Table 2 row 3 shows fine-tuning the speaker model helps AMI WER but hurts cpWER - what kind of error is being traded?",
    "Could the sinusoidal kernel encoding be replaced by learned speaker embeddings, and what would that cost in permutation resolution?",
    "The hybrid loss costs only +2.26% epoch time - where else could 'sort by a canonical order + plain CE' replace combinatorial loss search?",
]

d["time_to_read"] = {"quick": 10, "full": 35}
d["read_first"] = []
d["read_next"] = []

out = "data/papers/speech/sortformer-icml2025.json"
with open(out, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
print("wrote", out)

# ---- cap checks (mirrors validate.py limits) ----
def wc(s):
    return len(str(s).split())

d2 = json.load(open(out))
checks = [
    ("tldr<=40w", wc(d2["tldr"]) <= 40, wc(d2["tldr"])),
    ("what<=30w", all(wc(w["what"]) <= 30 for w in d2["walkthrough"]), max(wc(w["what"]) for w in d2["walkthrough"])),
    ("why<=25w", all(wc(w["why"]) <= 25 for w in d2["walkthrough"]), max(wc(w["why"]) for w in d2["walkthrough"])),
    ("method>=600w", wc(d2["method"]) >= 600, wc(d2["method"])),
    ("remember 3x15w", len(d2["remember"]) == 3 and all(wc(r) <= 15 for r in d2["remember"]), [wc(r) for r in d2["remember"]]),
    ("analogy<=50w", wc(d2["analogy"]) <= 50, wc(d2["analogy"])),
    ("metrics<=3", len(d2["metrics"]) <= 3, len(d2["metrics"])),
    ("takeaways<=3", len(d2["results_takeaways"]) <= 3, len(d2["results_takeaways"])),
    ("claim<=20w", all(wc(t["claim"]) <= 20 for t in d2["results_takeaways"]), max(wc(t["claim"]) for t in d2["results_takeaways"])),
    ("self_check==3", len(d2["self_check"]) == 3, len(d2["self_check"])),
    ("pc caption<=20w", wc(d2["pseudocode"]["caption"]) <= 20, wc(d2["pseudocode"]["caption"])),
    ("pc lines 8-20", 8 <= len(d2["pseudocode"]["code"].strip().splitlines()) <= 20, len(d2["pseudocode"]["code"].strip().splitlines())),
    ("mermaid<=9", len(d2["diagram"]["mermaid"].strip().splitlines()) <= 9, len(d2["diagram"]["mermaid"].strip().splitlines())),
    ("symbols<=20", all(len(e["symbols"]) <= 20 for e in d2["key_equations"]), max(len(e["symbols"]) for e in d2["key_equations"])),
    ("dollar parity", d2["method"].count("$") % 2 == 0, d2["method"].count("$")),
]
fails = [c for c in checks if not c[1]]
for name, ok, val in checks:
    print(("OK  " if ok else "FAIL"), name, val)
if fails:
    raise SystemExit("CAP CHECK FAILED: %s" % [f[0] for f in fails])
print("ALL CAPS OK")
