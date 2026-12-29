#!/usr/bin/env python3
"""Writer for data/papers/ml/conv-attention-icml2016.json
Paper: A Convolutional Attention Network for Extreme Summarization of Source Code
Allamanis, Peng, Sutton. ICML 2016. arXiv:1602.03001
"""
import json

p = {}
p["id"] = "conv-attention-icml2016"
p["title"] = ("A Convolutional Attention Network for Extreme Summarization of "
              "Source Code")
p["authors"] = ["Miltiadis Allamanis", "Hao Peng", "Charles Sutton"]
p["year"] = 2016
p["conference"] = "ICML"
p["venue"] = "ICML 2016"
p["domain"] = "ml"
p["arxiv_id"] = "1602.03001"
p["pdf_url"] = "https://arxiv.org/pdf/1602.03001"
p["sources"] = ["arxiv"]
p["code_url"] = "http://groups.inf.ed.ac.uk/cup/codeattention"
p["award"] = None
p["difficulty"] = 3
p["time_to_read"] = {"quick": 12, "full": 35}
p["verified"] = True
p["tags"] = ["code summarization", "attention", "convolution", "copy mechanism",
             "method naming", "sequence-to-sequence", "java", "pointer networks"]

p["one_liner"] = ("Replaces recurrent attention with convolutions over code "
                  "tokens and adds a copy mechanism, letting a neural model "
                  "name Java methods from their bodies.")

p["tldr"] = ("Naming a method from its body is extreme summarization. "
             "Allamanis et al. replace RNN attention with convolutions over "
             "code tokens and a copy mechanism for out-of-vocabulary "
             "subtokens, beating tf-idf and standard attention on 10 Java "
             "projects.")

p["problem"] = ("Method names are project-specific one-line summaries: "
                "'setUseBrowserCache' describes what a whole method body "
                "does. Generating a name from the body is extreme "
                "summarization - compress long, structured input into a "
                "three-subtoken title - and method bodies average 72 tokens "
                "(median 25, std dev 156), far longer than the summaries. "
                "Prior approaches hard-coded hand-engineered features over "
                "the code structure or restricted themselves to snippets "
                "with signature information, so neither generalizes to "
                "arbitrary method bodies. A fixed output vocabulary also "
                "fails outright on names containing identifiers never seen "
                "in training - 4.4% of test subtokens are out-of-vocabulary "
                "on average.")

p["why_it_matters"] = ("Automatic naming helps developers read, search and "
                       "refactor code. This paper showed attention need not "
                       "be recurrent: two small 1-D convolutions over code "
                       "token embeddings compute attention weights in "
                       "parallel and beat both tf-idf nearest-neighbour and "
                       "standard RNN attention across 10 popular Java "
                       "projects. Its copy mechanism (a meta-attention "
                       "lambda mixing a vocabulary distribution with a "
                       "pointer over the code) emits names whose subtokens "
                       "never appeared in training. Both ideas - "
                       "convolutional attention and copying input tokens - "
                       "became standard ingredients of later code-intelligence "
                       "models.")

p["keywords"] = [
    {"term": "Extreme summarization",
     "meaning": "Compressing a long input into a title-length summary; here, method names.",
     "foundation": "encoder-decoder"},
    {"term": "Convolutional attention",
     "meaning": "Attention weights computed by convolutions over the input instead of an RNN.",
     "foundation": "convolution"},
    {"term": "Copy mechanism",
     "meaning": "Emitting tokens by copying them directly from the input code.",
     "foundation": "attention"},
    {"term": "Meta-attention lambda",
     "meaning": "Mixes generated-vocabulary and copied-token distributions at each step.",
     "foundation": "softmax"},
    {"term": "GRU decoder",
     "meaning": "Gated recurrent state carrying generation context across subtokens.",
     "foundation": "rnn-lstm"},
    {"term": "Hybrid search",
     "meaning": "Breadth-first plus beam search over candidate names at inference.",
     "foundation": "decoding"},
]

p["remember"] = [
    "Two 1-D convolutions replace RNN attention and beat it on 10 Java projects.",
    "Meta-attention lambda decides per step: generate from vocabulary or copy code.",
    "Copying gives 10.5% rank-1 accuracy on OOV subtokens where baselines score zero.",
]

p["idea_in_5"] = ("Method names are extreme summaries of code bodies. Standard "
                  "attention reads the body with an RNN, but names depend on "
                  "location- and topic-specific code regions. Here, two 1-D "
                  "convolutions over token embeddings compute attention weights "
                  "directly, in parallel. A meta-attention lambda mixes a "
                  "generated-vocabulary distribution with a copy distribution "
                  "pointing at code tokens, so unseen identifiers can be "
                  "emitted. Trained per project, this beats tf-idf and standard "
                  "attention on F1 at rank 5 across 10 Java projects.")

p["analogy"] = ("Writing a book title after reading the manuscript: you glance "
                "at the passages that matter most, most titles reuse words "
                "straight from the text, and you rarely invent brand-new "
                "vocabulary. The convolutions just decide those glances with a "
                "sliding window instead of reading left to right.")

p["prerequisites"] = ("Familiarity with sequence-to-sequence models, attention, "
                      "GRU/LSTM units, 1-D convolution, and beam search.")

p["prerequisites_v2"] = [
    {"concept": "Attention",
     "one_line": "A weighted average over input positions, letting a decoder focus on relevant tokens.",
     "learn": "attention"},
    {"concept": "1-D convolution",
     "one_line": "A sliding window mixing neighbouring positions - here it turns local code context into attention features.",
     "learn": "convolution"},
    {"concept": "GRU",
     "one_line": "A gated recurrent unit summarizing everything generated so far into one state vector.",
     "learn": "rnn-lstm"},
    {"concept": "Encoder-decoder",
     "one_line": "Read an input sequence into a representation, then generate an output sequence from it.",
     "learn": "encoder-decoder"},
    {"concept": "Pointer / copy networks",
     "one_line": "Pointing at input tokens as outputs, which enables out-of-vocabulary words.",
     "learn": "attention"},
]

p["read_first"] = []
p["read_next"] = []
p["reading_guide"] = ("Read sections 1-3 for the task and the two attention "
                      "blocks; equations 1-6 define everything. Section 4 has "
                      "the datasets and Table 2 (averaged results); Figures 2-3 "
                      "are worth the time - they show exactly what the model "
                      "attends to and how lambda decides copy-vs-generate.")

p["metrics"] = [
    {"name": "Subtoken F1@1 / F1@5",
     "meaning": "F1 over the subtokens of predicted names, at the top suggestion and the top 5.",
     "better": "higher",
     "context": "Averaged over 10 projects: copy_attention 44.7/59.6 vs tf-idf 40.0/52.1 (Table 2)."},
    {"name": "Exact match",
     "meaning": "The whole predicted name equals the real name - every subtoken correct.",
     "better": "higher",
     "context": "At rank 5, copy_attention hits 33.7% vs 29.3% for tf-idf (Table 2)."},
    {"name": "OOV accuracy",
     "meaning": "Share of out-of-vocabulary test subtokens that are predicted correctly.",
     "better": "higher",
     "context": "copy_attention 10.5% at rank 1 and 19.4% at rank 5; tf-idf and standard attention score 0."},
]

p["results_takeaways"] = [
    {"claim": "Convolutional attention beats recurrent attention for naming methods.",
     "evidence": "Averaged over 10 projects, conv_attention reaches F1@5 of 57.7 vs 45.2 for standard attention (Bahdanau et al., 2015), and precision@5 of 73.7 vs 47.1.",
     "source": "Table 2"},
    {"claim": "Adding the copy mechanism on top gives the best results of all models.",
     "evidence": "copy_attention averages F1@1 of 44.7 and F1@5 of 59.6, vs 40.0 and 52.1 for the tf-idf nearest-neighbour baseline; about 35% of its output subtokens appear in the method body, which is why copying helps.",
     "source": "Table 2"},
    {"claim": "Only the copy model can name methods containing unseen identifiers.",
     "evidence": "About 4.4% of test subtokens are out-of-vocabulary on average; copy_attention gets 10.5% OOV accuracy at rank 1 and 19.4% at rank 5, while tf-idf and standard attention score zero.",
     "source": "OOV evaluation"},
]

p["method"] = (
    "Task setup. The input is a method body c: a sequence of subtokens obtained "
    "by splitting camelCase and snake_case identifiers, with a special SELF token "
    "standing for tokens identical to the method name being predicted. The model "
    "never sees the method signature - only the body - and must generate a name "
    "m of subtokens autoregressively. Two attention components share the same "
    "feature extractor: conv_attention produces a vocabulary distribution, and "
    "copy_attention additionally points at code tokens to copy."
    "\n\nAttention features. The code subtokens are looked up in an embedding "
    "matrix E (with padding), then passed through a ReLU convolution layer and a "
    "second linear convolution layer. The result is multiplied element-wise with "
    "the decoder hidden state $h_{t-1}$ (broadcast over positions), which turns the "
    "features into a query that depends on what has been generated so far, and "
    "the output is L2-normalised. Because convolutions see only local windows, "
    "the features are location-specific: they capture 'what kind of code is here' "
    "rather than the whole history."
    "\n\nAttention weights. A third convolution maps these features to one score "
    "per position, and a SOFTMAX turns the scores into a non-negative, "
    "unit-norm weight vector of length LEN(c). The paper marginalises two such "
    "weight computations: alpha for content attention and kappa for copying. "
    "Both weight vectors live over code positions rather than vocabulary "
    "positions, which is exactly what makes copying possible: the model can "
    "point at identifiers that occur in this body even if training never saw "
    "them."
    "\n\nconv_attention. The weights alpha average the embeddings of the code "
    "tokens into a single context vector n-hat; multiplying n-hat by E and "
    "adding a bias b, then applying SOFTMAX and TOMAP, gives a distribution "
    "over the output vocabulary V. This handles subtokens whose words are known "
    "from training."
    "\n\nDecoder state. Generation context lives in a GRU state h_t updated with "
    "the embedding x_t of the previous predicted subtoken: reset and update "
    "gates blend the previous state with a candidate, and the new state mixes "
    "them. During training a scheduled-sampling-style regularisation feeds the "
    "model's own predicted embedding as input at the given dropout rate, so the "
    "decoder learns to recover from its own mistakes."
    "\n\ncopy_attention. A second attention_weights call produces kappa, a "
    "pointing distribution over code positions, while a sigmoid convolution "
    "(with a max) produces the meta-attention probability lambda of copying vs "
    "generating. The step distribution is lambda times the copy distribution "
    "plus (1 - lambda) times the vocabulary distribution. Equivalently, the "
    "probability of subtoken m_t is a mixture: lambda times the summed kappa "
    "mass on code positions equal to m_t, plus (1 - lambda) times the vocabulary "
    "probability, where the UNK probability is penalised by a factor e^-10 when "
    "simple attention would have used it. The paper reports that variations of "
    "this objective did not affect performance. Motivation: about 35% of the "
    "output subtokens actually appear in the method body."
    "\n\nTraining and inference. Models are trained per project on 65/5/30 file "
    "splits (train/validation/test); joint training across projects yielded "
    "significantly worse results, so each project gets its own model. "
    "Optimisation uses RMSProp with Nesterov momentum, dropout, parametric "
    "leaky ReLUs and gradient clipping; the vocabulary bias b is initialised to "
    "the log of the empirical subtoken frequency. Hyperparameters are tuned by "
    "Bayesian optimisation (Spearmint) maximising F1 at rank 5. At inference "
    "time the model runs a hybrid breadth-first and beam search over candidate "
    "names: candidates live in a max-heap, anything worse than the kth full "
    "suggestion is pruned, the heap has a size limit, and search stops after 100 "
    "steps. Because F1 scores names as sets of subtokens rather than ordered "
    "strings, the search keeps several complete candidate names and returns "
    "them as a ranked list, letting a developer pick the best suggestion."
)

p["key_equations"] = [
    {"name": "Attention features",
     "latex": "\\mathrm{L_{feat}} = \\mathrm{CONV1D}\\big(\\mathrm{RELU}\\big(\\mathrm{CONV1D}(C, K_{l1})\\big), K_{l2}\\big) \\odot h_{t-1}",
     "explanation": ("The code embeddings C are convolved twice (with ReLU "
                     "between), then multiplied element-wise with the decoder "
                     "state $h_{t-1}$ broadcast over positions, and finally "
                     "L2-normalised. The output has one k2-dimensional feature "
                     "vector per code position."),
     "intuition": ("Sliding windows read local code around each position; the "
                   "hidden state acts as the query, so features depend on what "
                   "is being generated."),
     "symbols": [
         {"symbol": "$C$", "meaning": "Embedded, padded code subtokens of the method body"},
         {"symbol": "$K_{l1}, K_{l2}$", "meaning": "Kernels of the two 1-D convolution layers"},
         {"symbol": "$h_{t-1}$", "meaning": "GRU state after predicting the previous subtoken"},
         {"symbol": "$\\odot$", "meaning": "Element-wise (Hadamard) product, broadcast over positions"},
         {"symbol": "$\\mathrm{L_{feat}}$", "meaning": "Location-specific attention features, one vector per code position"},
     ]},
    {"name": "Attention weights",
     "latex": "\\alpha = \\mathrm{SOFTMAX}\\big(\\mathrm{CONV1D}(\\mathrm{L_{feat}}, K)\\big)",
     "explanation": ("A final convolution scores every code position from the "
                     "features, and SOFTMAX converts scores to weights: a "
                     "non-negative vector of unit L2 norm with one entry per "
                     "code token. The same operation with kernel $K_{copy}$ "
                     "produces the copy weights kappa."),
     "intuition": ("One more convolution turns features into per-token "
                   "relevance scores; softmax makes them a probability-like "
                   "weight vector."),
     "symbols": [
         {"symbol": "$\\alpha$", "meaning": "Convolutional attention weights over code positions"},
         {"symbol": "$K$", "meaning": "Scoring convolution kernel"},
         {"symbol": "$\\mathrm{L_{feat}}$", "meaning": "Attention features from the previous equation"},
         {"symbol": "$\\mathrm{SOFTMAX}$", "meaning": "Normalises scores to non-negative unit-norm weights"},
     ]},
    {"name": "Convolutional attention context",
     "latex": "\\hat{n} = \\sum_{i} \\alpha_i E_{c_i}, \\qquad n = \\mathrm{SOFTMAX}\\big(E\\, \\hat{n}^{\\mathsf{T}} + b\\big)",
     "explanation": ("The weights alpha pool the embeddings of the code tokens "
                     "into one context vector n-hat. Projecting n-hat back "
                     "through the embedding matrix and a bias, then softmax and "
                     "TOMAP, yields a distribution over the output vocabulary - "
                     "this is what conv_attention emits."),
     "intuition": ("Weighted average of attended code embeddings, projected "
                   "back onto words the model knows how to say."),
     "symbols": [
         {"symbol": "$\\hat{n}$", "meaning": "Attention-weighted context vector over code embeddings"},
         {"symbol": "$E_{c_i}$", "meaning": "Embedding of the i-th code subtoken"},
         {"symbol": "$b$", "meaning": "Bias vector, initialised to log empirical subtoken frequency"},
         {"symbol": "$n$", "meaning": "Logits over the output vocabulary"},
     ]},
    {"name": "Copy attention and meta-attention",
     "latex": "\\kappa = \\mathrm{attention\\_weights}(\\mathrm{L_{feat}}, K_{copy}), \\qquad \\lambda = \\max\\big(\\sigma(\\mathrm{CONV1D}(\\mathrm{L_{feat}}, K_{\\lambda}))\\big)",
     "explanation": ("kappa is a second attention_weights run that points at "
                     "individual code tokens to copy. lambda is a sigmoid over "
                     "convolved features (with a max) giving the probability of "
                     "copying rather than generating at this step."),
     "intuition": ("kappa says which code token to copy; lambda says how often "
                   "to copy instead of drawing from the known vocabulary."),
     "symbols": [
         {"symbol": "$\\kappa$", "meaning": "Copy attention: pointing distribution over code positions"},
         {"symbol": "$\\lambda$", "meaning": "Meta-attention probability of copying vs generating"},
         {"symbol": "$K_{copy}, K_{\\lambda}$", "meaning": "Kernels for the copy and meta-attention convolutions"},
         {"symbol": "$\\sigma$", "meaning": "Sigmoid squashing function"},
     ]},
    {"name": "Output distribution",
     "latex": "P(m_t \\mid h_{t-1}, c) = \\lambda \\sum_{i} \\kappa_i \\, \\mathbb{I}[c_i = m_t] + (1 - \\lambda)\\, \\mu_{r_{m_t}}",
     "explanation": ("The probability of the next name subtoken m_t is a "
                     "mixture: lambda times the copy mass on code positions "
                     "whose token equals m_t (an indicator), plus (1-lambda) "
                     "times the vocabulary probability mu at index r of m_t. "
                     "When simple attention would predict UNK, its probability "
                     "is penalised by the factor e^-10."),
     "intuition": ("Each subtoken is either copied from a specific spot in the "
                   "code or generated from the model's known vocabulary."),
     "symbols": [
         {"symbol": "$m_t$", "meaning": "The t-th subtoken of the predicted method name"},
         {"symbol": "$c$", "meaning": "Method body (sequence of code subtokens)"},
         {"symbol": "$\\mathbb{I}[\\cdot]$", "meaning": "Indicator function: 1 if the code token equals m_t"},
         {"symbol": "$\\mu_{r_{m_t}}$", "meaning": "Vocabulary probability of subtoken m_t (UNK penalised by e^-10)"},
         {"symbol": "$\\lambda$", "meaning": "Copy-vs-generate mixing probability from meta-attention"},
     ]},
    {"name": "GRU state update",
     "latex": "r_t = \\sigma(x_t W_{xr} + h_{t-1} W_{hr} + b_r), \\quad u_t = \\sigma(x_t W_{xu} + h_{t-1} W_{hu} + b_u)",
     "explanation": ("The decoder is a GRU: reset and update gates blend the "
                     "previous state $h_{t-1}$ with a candidate state, and the "
                     "new state h_t mixes old and candidate according to u_t. "
                     "The input x_t is the embedding of the previously "
                     "predicted subtoken (or, in scheduled-sampling-style "
                     "training, sometimes the model's own prediction)."),
     "intuition": ("Standard gated recurrence; gates control how much past "
                   "naming context carries into the next prediction."),
     "symbols": [
         {"symbol": "$x_t$", "meaning": "Embedding of the previous predicted subtoken"},
         {"symbol": "$h_{t-1}, h_t$", "meaning": "GRU state before and after this step"},
         {"symbol": "$r_t, u_t$", "meaning": "Reset and update gates in (0, 1)"},
         {"symbol": "$W_{\\cdot}, b_{\\cdot}$", "meaning": "Gate weight matrices and biases"},
     ]},
]

p["walkthrough"] = [
    {"title": "Tokenise the method body",
     "what": "Split the body of setUseBrowserCache into subtokens on camelCase boundaries; add SELF tokens; no signature is used.",
     "why": "The task is body-only naming; subtokens make it a small sequence task."},
    {"title": "Embed and convolve twice",
     "what": "Look up each code token in embedding matrix E, then two 1-D convolutions (ReLU between) build per-position features.",
     "why": "Attention should see what kind of code is here, not the whole history."},
    {"title": "Query with the decoder state",
     "what": "Multiply features element-wise with $h_{t-1}$, broadcast over positions, then L2-normalise.",
     "why": "The same code region matters differently depending on what is generated so far."},
    {"title": "Score every position",
     "what": "One more convolution plus SOFTMAX yields alpha: non-negative, unit-norm weights, one per code token.",
     "why": "Turns features into a per-token relevance distribution for content words."},
    {"title": "Pool into a vocabulary distribution",
     "what": "alpha-weighted embeddings n-hat are projected through E plus bias, then SOFTMAX and TOMAP give probabilities over known subtokens.",
     "why": "Produces name pieces like 'set' or 'use' that exist in the training vocabulary."},
    {"title": "Compute copy weights and lambda",
     "what": "A second attention_weights run gives kappa pointing at code tokens; a sigmoid convolution gives meta-attention lambda.",
     "why": "About 35% of real name subtokens literally appear in the method body."},
    {"title": "Mix copy and generate",
     "what": "P(m_t) = lambda * copy mass + (1 - lambda) * vocabulary probability; UNK is penalised by e^-10.",
     "why": "Lets the model emit identifiers never seen in the training vocabulary."},
    {"title": "Advance the GRU",
     "what": "The previous subtoken's embedding updates the gated state; training feeds the model's own prediction at a dropout rate.",
     "why": "Names are ordered - 'use' after 'set' changes the context for the next token."},
    {"title": "Predict the full name",
     "what": "For setUseBrowserCache the model emits set, use, browser, cache, END with lambda = 0.012, 0.974, 0.969, 0.583, 0.066.",
     "why": "Low lambda for common English words, high lambda for copied identifiers."},
    {"title": "Search over names",
     "what": "Hybrid breadth-first and beam search: candidates in a max-heap, prune below the kth full suggestion, stop after 100 steps.",
     "why": "Short output space, but ranking needs several diverse candidates for F1@5."},
]

p["pseudocode"] = {
    "lang": "python",
    "code": (
        "def attention_features(c, h_prev, E):\n"
        "    C = lookup_and_pad(c, E)                    # embedded code subtokens\n"
        "    L1 = relu(conv1d(C, K_l1))\n"
        "    L2 = conv1d(L1, K_l2) * h_prev              # broadcast, element-wise\n"
        "    return L2 / norm(L2)                        # (LEN(c)+const) x k2\n"
        "\n"
        "def attention_weights(L_feat, K):\n"
        "    return softmax(conv1d(L_feat, K))           # non-negative, unit norm, len LEN(c)\n"
        "\n"
        "def conv_attention(c, h_prev, E):\n"
        "    L_feat = attention_features(c, h_prev, E)\n"
        "    alpha  = attention_weights(L_feat, K_att)\n"
        "    n_hat  = sum(alpha[i] * E[c[i]])            # pooled context\n"
        "    n      = softmax(E @ n_hat.T + b)\n"
        "    return to_map(n, V)                         # distribution over vocabulary\n"
        "\n"
        "def copy_attention(c, h_prev, E):\n"
        "    L_feat = attention_features(c, h_prev, E)\n"
        "    kappa  = attention_weights(L_feat, K_copy)  # points at code tokens\n"
        "    lam    = max(sigmoid(conv1d(L_feat, K_lambda)))\n"
        "    return lam * pos_to_vocab(kappa, c) + (1 - lam) * to_map(n, V)\n"
        "\n"
        "def gru_step(x_t, h_prev):\n"
        "    r = sigmoid(x_t @ W_xr + h_prev @ W_hr + b_r)\n"
        "    u = sigmoid(x_t @ W_xu + h_prev @ W_hu + b_u)\n"
        "    cand = tanh(x_t @ W_xc + r * (h_prev @ W_hc) + b_c)\n"
        "    return (1 - u) * h_prev + u * cand\n"
    ),
}

p["diagram"] = {
    "caption": ("Code subtokens are convolved into location-specific features; the "
                "decoder state $h_{t-1}$ queries them. SOFTMAX over a final "
                "convolution produces alpha (pooled into a vocabulary "
                "distribution) and kappa (pointing at code tokens), and "
                "meta-attention lambda mixes the two."),
    "mermaid": (
        "flowchart LR\n"
        "  C[\"code subtokens c\"] --> E[\"embeddings E\"]\n"
        "  E --> CV1[\"CONV1D + ReLU\"]\n"
        "  CV1 --> CV2[\"CONV1D\"]\n"
        "  H[\"decoder state h(t-1)\"] --> MW[\"element-wise product\"]\n"
        "  CV2 --> MW\n"
        "  MW --> N1[\"L2 norm: L_feat\"]\n"
        "  N1 --> A1[\"CONV1D + SOFTMAX\"]\n"
        "  A1 --> AL[\"alpha weights\"]\n"
        "  A1 --> KA[\"kappa weights\"]\n"
        "  AL --> POOL[\"pool embeddings: n_hat\"]\n"
        "  POOL --> VOC[\"softmax + TOMAP: vocabulary distribution\"]\n"
        "  N1 --> LAM[\"sigmoid conv: lambda\"]\n"
        "  KA --> COPY[\"copy code tokens\"]\n"
        "  VOC --> MIX[\"mix: lambda * copy + (1-lambda) * vocab\"]\n"
        "  COPY --> MIX\n"
        "  LAM --> MIX\n"
        "  MIX --> OUT[\"next name subtoken\"]\n"
    ),
}

p["results_tables"] = [
    {"title": "Averaged across the 10 evaluation projects (Table 2)",
     "columns": ["Model", "F1@1", "F1@5", "ExactMatch@1", "ExactMatch@5",
                 "Precision@1", "Precision@5", "Recall@1", "Recall@5"],
     "rows": [
         ["tf-idf nearest neighbour", "40.0", "52.1", "24.3", "29.3", "41.6", "55.2", "41.8", "51.9"],
         ["Standard Attention (Bahdanau et al., 2015)", "33.6", "45.2", "17.4", "24.9", "35.2", "47.1", "35.1", "42.1"],
         ["conv_attention", "43.6", "57.7", "20.6", "29.8", "57.4", "73.7", "39.4", "51.9"],
         ["copy_attention", "44.7", "59.6", "23.5", "33.7", "58.9", "74.9", "40.1", "54.2"],
     ]},
    {"title": "Per-project F1 for copy_attention (Table 1)",
     "columns": ["Project", "F1@1 (%)", "F1@5 (%)"],
     "rows": [
         ["cassandra", "48.1", "63.1"],
         ["elasticsearch", "31.7", "47.2"],
         ["gradle", "36.3", "54.0"],
         ["hadoop-common", "38.4", "55.8"],
         ["hibernate-orm", "58.7", "69.3"],
         ["intellij-community", "33.8", "51.5"],
         ["liferay-portal", "65.9", "78.0"],
         ["presto", "46.7", "60.2"],
         ["spring-framework", "36.8", "51.9"],
         ["wildfly", "44.7", "61.7"],
     ]},
    {"title": "Ablations (libgdx and simpler state)",
     "columns": ["Setting", "Effect on F1@1"],
     "rows": [
         ["Standard attention, original token order", "41.8% (libgdx)"],
         ["Standard attention, code tokens shuffled", "26.2% - biRNN misses long-range topical features"],
         ["copy_attention, code tokens shuffled", "still +1% vs tf-idf"],
         ["copy_attention, GRU replaced by embedding state", "F1 drops by less than 1%, slightly faster"],
     ]},
]

p["experiments"] = """Data (Section 4). The authors cloned eleven popular Java projects from GitHub "
(top by z-score of watchers plus forks via GHTorrent, each over 10 MB of source). "
libgdx serves as the development set; the other ten - cassandra, elasticsearch, "
gradle, hadoop-common, hibernate-orm, intellij-community, liferay-portal, presto, "
"spring-framework, wildfly - are evaluation projects. Overridden, abstract and "
"constructor methods are removed; names are split on camelCase/snake_case; a SELF "
"token stands for subtokens identical to the name. Each project gets its own model, "
trained on a 65/5/30 file split; joint training yielded significantly worse results.

Model sizes and tuning. conv_attention uses k1=k2=8 filters, word-embedding width "
24, two convolution widths 29 and 10, 50% dropout and decoder size D=128. "
copy_attention uses k1=32, k2=16, widths 18, 19 and 2, 40% dropout, D=128. "
Hyperparameters come from Bayesian optimisation (Spearmint) maximising F1@5. "
Training uses RMSProp with Nesterov momentum, dropout, parametric leaky ReLUs and "
gradient clipping; the bias b is initialised to log empirical subtoken frequency.

Baselines and metrics. tf-idf nearest neighbour (find similar methods by vectorised "
body similarity, reuse their names) and standard attention (a biRNN encoder-decoder "
with Bahdanau et al., 2015 attention). Metrics: exact match and subtoken-level "
precision/recall/F1 at rank 1 and 5; BLEU is close to F1 because average output "
length is only 3 subtokens.

Main results (Table 2, averaged over 10 projects). copy_attention wins overall: "
F1@1 44.7 and F1@5 59.6 vs 40.0/52.1 for tf-idf and 33.6/45.2 for standard "
attention; exact match at rank 5 is 33.7% vs 29.3% (tf-idf) and 24.9% (standard "
attention). Convolution alone already beats standard attention by 12.5 F1 points at "
rank 5. Per-project F1 varies widely, from elasticsearch (31.7/47.2) to "
liferay-portal (65.9/78.0).

Out-of-vocabulary results. On average 4.4% of test subtokens are OOV. "
copy_attention gets 10.5% OOV accuracy at rank 1 and 19.4% at rank 5; tf-idf and "
standard attention get exactly zero, since neither can emit an unseen subtoken.

Ablations. Shuffling token order (destroying sequential features but keeping "
topicality and locality) leaves copy_attention about +1% above tf-idf at F1@1, "
while standard attention collapses from 41.8% to 26.2% - evidence the biRNN fails "
at long-range topical attention. Replacing the GRU with a simpler state built from "
the previous two predicted subtoken embeddings costs less than 1% F1 and trains "
slightly faster.

Qualitative (Figures 2-3). For setUseBrowserCache, lambda is 0.012 for 'set', "
0.974 for 'use', 0.969 for 'browser', 0.583 for 'cache' and 0.066 for END: the "
model generates common English-like pieces and copies the identifier-like ones. "
Copy weights kappa are far peakier than the content weights alpha. For isBullet, "
the model detects the == operator and emits 'is', ignoring the variable prefix and "
the 'flag' token."""

p["limitations"] = ("Models are trained per project, not jointly - joint training "
                    "was significantly worse - so a new project needs its own "
                    "training data and tuning. Evaluation is Java-only on ten "
                    "open-source projects; the paper does not test other languages "
                    "or closed-source code. Only method bodies are used (no "
                    "signatures), and names are compared as subtoken sets, which "
                    "can credit partially-correct names. The qualitative claim that "
                    "lambda correlates with 'English-ness' vs 'identifier-ness' is "
                    "illustrative from two examples, not systematically measured.")

p["impact"] = ("This was the first neural attention model that works on arbitrary "
               "code snippets without hand-engineered features, and it popularised "
               "two ideas that recurred throughout code intelligence: convolutional "
               "(non-recurrent) attention, later reused in CNN-based code "
               "summarisers and code models, and pointer/copy mechanisms for "
               "out-of-vocabulary tokens, now standard in code summarisation and "
               "transformation models. The task framing - method naming as extreme "
               "summarisation - also anchored the code-summarisation benchmark line "
               "that followed.")

p["glossary"] = [
    {"term": "Method name summary",
     "explanation": "The short identifier (e.g. setUseBrowserCache) that names a method; here the prediction target."},
    {"term": "Subtoken",
     "explanation": "A name or code identifier split at camelCase/snake_case boundaries; the unit F1 is computed over."},
    {"term": "SELF token",
     "explanation": "A special input token marking code subtokens identical to the method name being predicted."},
    {"term": "Meta-attention (lambda)",
     "explanation": "Per-step probability of copying a code token instead of generating from the vocabulary."},
    {"term": "TOMAP",
     "explanation": "The paper's mapping from score vectors to distributions over the output vocabulary."},
    {"term": "Spearmint",
     "explanation": "A Bayesian-optimisation tool used to tune hyperparameters against F1@5."},
]

p["self_check"] = [
    {"q": "Why convolve the code tokens instead of using an RNN for attention?",
     "a": "Names depend on location- and topic-specific regions of the body. Convolutions capture these with local windows in parallel; the shuffle ablation shows the biRNN loses long-range topical features (41.8% to 26.2% F1@1) while the convolutional model does not."},
    {"q": "What problem does the copy mechanism solve, and how much does it matter?",
     "a": "About 4.4% of test subtokens are out-of-vocabulary; only copy_attention can emit them (10.5% correct at rank 1, 19.4% at rank 5; baselines score 0), and it posts the best overall F1."},
    {"q": "Why is training done per project?",
     "a": "Joint training across projects yielded significantly worse results, so each of the ten evaluation projects gets its own model with its own vocabulary."},
]

p["discussion_questions"] = [
    "The simpler state (previous two subtoken embeddings) loses under 1% F1 - when is a full GRU worth it for very short outputs?",
    "lambda = max(sigmoid(...)) is bounded away from zero; what would unconstrained meta-attention change?",
    "Could the convolutional attention features be shared across projects to avoid per-project training?",
    "F1 treats names as subtoken sets - would an edit-distance metric change the ranking of the four models?",
]

p["paper_figures"] = [
    {"file": "assets/figs/hml3137/fig1-architecture.png",
     "label": "Figure 1",
     "section": "Model architecture",
     "what_to_see": ("Left: the GRU decoder state queries attention_features; "
                     "right: SOFTMAX over a convolution produces alpha and "
                     "kappa weight vectors over code tokens."),
     "caption": ("Figure 1. The architecture of the convolutional attentional "
                 "network. attention_features learns location-specific attention "
                 "features given an input sequence $\{m_i\}$ and a context vector "
                 "$h_{t-1}$. Given these features attention_weights —using a "
                 "convolutional layer and a SOFTMAX— computes the final attention "
                 "weight vectors such as α and κ in this figure.")},
    {"file": "assets/figs/hml3137/fig2-copy-attention-setusebrosecache.png",
     "label": "Figure 2",
     "section": "Qualitative evaluation",
     "what_to_see": ("Per-subtoken attention for setUseBrowserCache: yellow "
                     "(alpha) is spread out, purple (kappa) is peaky; lambda is "
                     "tiny for 'set' but 0.974 for 'use'."),
     "caption": ("Figure 2. Visualization of copy_attention used to compute "
                 "$P(m_t|m_0 \\ldots m_{t-1}, c)$ for setUseBrowserCache in libgdx. The "
                 "darker the color of a subtoken, they higher its attention "
                 "weight. This relationship is linear. Yellow indicates the "
                 "convolutional attention weight of the conv_attention component, "
                 "while purple the attention of the copy mechanism. Since the "
                 "values of α are usually spread across the tokens the colors show "
                 "a normalized α, i.e. α/∥α∥∞. In contrast, the copy attention "
                 "weights κ are usually very peaky and we plot them as-is. "
                 "Underlined subtokens are out-of-vocabulary. λ shows the "
                 "meta-attention probability of using the copy attention κ vs. the "
                 "convolutional attention α. More visualizations of libgdx methods "
                 "can be found at http://groups.inf.ed.ac.uk/cup/codeattention/.")},
    {"file": "assets/figs/hml3137/fig3-copy-attention-isbullet.png",
     "label": "Figure 3",
     "section": "Qualitative evaluation",
     "what_to_see": ("For isBullet the model detects the == operator and copies "
                     "'is', ignoring the 'flag' variable prefix."),
     "caption": ("Figure 3. Visualization of copy_attention modeling "
                 "P(mt|m0 . . . mt−1, c) for isBullet in libgdx. The "
                 "copy_attention captures location-invariant features and the "
                 "topicality of the input code sequence. For information about the "
                 "visualization see Figure 2.")},
]

out = "data/papers/ml/conv-attention-icml2016.json"
with open(out, "w") as f:
    json.dump(p, f, indent=2, ensure_ascii=False)
print("wrote", out)
