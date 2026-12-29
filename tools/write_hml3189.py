import json, pathlib
ROOT = pathlib.Path("/data/tranquangchung/workspace/My_App/PaperAward")
OUT = ROOT / "data/papers/ml/dstagnn-icml2022.json"
P = {}

P["id"] = "dstagnn-icml2022"
P["title"] = "DSTAGNN: Dynamic Spatial-Temporal Aware Graph Neural Network for Traffic Flow Forecasting"
P["authors"] = ["Shiyong Lan", "Yitong Ma", "Weikang Huang", "Wenwu Wang", "Hongyu Yang", "Piaoyang Li"]
P["year"] = 2022
P["conference"] = "ICML"
P["venue"] = "ICML 2022"
P["domain"] = "ml"
P["difficulty"] = 3
P["arxiv_id"] = None
P["pdf_url"] = "https://proceedings.mlr.press/v162/lan22a/lan22a.pdf"
P["code_url"] = "https://github.com/SYLan2019/DSTAGNN"
P["award"] = None
P["verified"] = True
P["sources"] = ["https://proceedings.mlr.press/v162/lan22a.html", "https://github.com/SYLan2019/DSTAGNN"]

P["tldr"] = "Traffic forecasters usually trust the fixed road map, but distant sensors can behave alike. DSTAGNN mines historical flow to learn a spatial-temporal aware graph, plugs it into attention and graph convolution, and beats 10 baselines on four PEMS datasets."

P["one_liner"] = "DSTAGNN replaces the fixed road graph with a graph learned from traffic history, so attention and convolution see real flow dependencies."

P["analogy"] = "Imagine a delivery planner who assumes every street only connects to its physical neighbors. DSTAGNN instead measures which neighborhoods actually receive packages from each other at similar times of day, redraws the delivery map around those habits, and plans routes on the new map."

P["idea_in_5"] = "Traffic sensors form a graph, and most forecasters use the fixed physical road map as that graph. But two distant sensors can behave alike because of similar commute patterns, not adjacency. DSTAGNN mines historical flow to build a Spatial-Temporal Relevance Graph and a Spatial-Temporal Aware Graph. Each block's attention and Chebyshev convolution then run on these learned graphs instead of the static one. Stacked blocks forecast 12 steps ahead and beat 10 baselines on PEMS03-08."

P["problem"] = "Traffic flow forecasting must predict speeds at every sensor of a road network for the next $T$ timesteps, given the past $M$ timesteps of all $N$ sensors. Spatio-temporal graph neural networks model this by putting the road network on a graph: nodes are sensors, edges are road connections, and graph convolutions aggregate neighboring information. The catch is that the graph is treated as fixed and given by the physical road map. Two intersections that are not neighbors can still show nearly identical flow curves because drivers visit them for the same purposes at the same hours; two adjacent sensors can behave very differently during an incident. A static adjacency cannot express these dynamic spatial-temporal dependencies, so forecast quality is capped by a graph structure that carries almost no traffic information."

P["why_it_matters"] = "Travel-time prediction underpins navigation apps, traffic control, and emergency routing, and even small error improvements at scale change millions of commutes. More importantly for the machine learning side, the paper shows a general recipe: derive a data-driven graph from time-series history with optimal-transport distances, then use that graph inside both attention and graph convolution. That pattern transfers to any sensor-network forecasting problem where physical adjacency is a weak prior, such as energy grids or weather stations."

P["impact"] = "DSTAGNN became a widely used reference in traffic forecasting, with hundreds of citations and public code. Its STAG construction (daily profiles + Wasserstein distance + top-k sparsification) is reused or compared against in later dynamic-graph traffic models, and the paper is a standard baseline in benchmark studies on PEMS03-08. The M-GTU temporal module also entered the traffic-forecasting toolbox as an alternative to dilated or gated temporal convolutions."

P["limitations"] = "The paper has no dedicated limitations section, so caveats come from its own experimental scope. STAG is built once from training-set history, so the learned graph does not adapt to events unseen in training. Evaluation covers only four California PEMS datasets with single-channel speed data on a 1-hour horizon; behavior on other modalities (volume, occupancy), longer horizons, or non-highway networks is untested. The ablations are conducted on PEMS04 only. Figure 5's caption mentions PEMS-BAY while the datasets section lists only PEMS03-08, an inconsistency in the paper's own text."

P["keywords"] = [
    {"term": "traffic flow forecasting", "meaning": "predicting future sensor speeds or flows over a road network"},
    {"term": "spatio-temporal aware graph (STAG)", "meaning": "graph whose edge weights come from learned flow similarity, not roads"},
    {"term": "spatial-temporal relevance graph", "meaning": "sparse version of STAG used to bias spatial attention"},
    {"term": "Wasserstein distance", "meaning": "optimal-transport cost between two daily traffic profiles"},
    {"term": "multi-head spatial attention", "meaning": "attention over sensor pairs amended by a learnable STAG mask"},
    {"term": "multi-scale GTU (M-GTU)", "meaning": "three gated tanh units with kernels 3, 5, 7 pooled for temporal features"},
]

P["experiments"] = "Four standard PEMS speed datasets: PEMS03 (358 sensors), PEMS04 (307), PEMS07 (883), PEMS08 (170), each aggregated to 5-minute intervals, split 6:2:2, zero-mean normalized. Task: predict 1 hour (12 steps) from 1 hour of history. Compared against 10 baselines (FC-LSTM, TCN, DCRNN, STGCN, ASTGCN, STSGCN, STFGNN, STGODE, Z-GCNETs, AGCRN; asterisked ones re-implemented by the authors). DSTAGNN wins the best MAE/MAPE/RMSE on all four datasets. Ablations on PEMS04 remove STA, multi-head attention, M-GTU, and the block output residual; removing STA hurts most."

P["metrics"] = [
    {"name": "MAE", "meaning": "mean absolute error between predicted and true speed", "better": "lower", "context": "primary accuracy metric; DSTAGNN best on all four datasets"},
    {"name": "MAPE", "meaning": "mean absolute percentage error over true speeds", "better": "lower", "context": "relative-error metric reported alongside MAE in Table 2"},
    {"name": "RMSE", "meaning": "root mean squared error, penalizing large misses more", "better": "lower", "context": "third column of Table 2; DSTAGNN best on all four datasets"},
]

P["prerequisites"] = "Graph neural networks and graph convolution (Chebyshev spectral view), multi-head attention, residual connections, and LSTMs for the FC-LSTM baseline are useful background. Optimal transport / Wasserstein distance is only touched lightly: you need the intuition that it is a cost of moving one distribution into another."

P["prerequisites_v2"] = [
    {"concept": "Graph Neural Networks", "one_line": "neural networks that aggregate features along graph edges", "learn": "graph-neural-networks"},
    {"concept": "Multi-Head Attention", "one_line": "parallel attention heads that attend to different relation subspaces", "learn": "multi-head-attention"},
    {"concept": "Residual Connections", "one_line": "adding a block's input to its output to ease optimization", "learn": "residual-connection"},
    {"concept": "RNN/LSTM", "one_line": "recurrent networks with gates, the classic sequence baseline", "learn": "rnn-lstm"},
    {"concept": "Softmax", "one_line": "turns scores into a probability distribution", "learn": "softmax"},
]

P["read_first"] = ["dcrnn-iclr2018"]
P["read_next"] = ["agcrn-neurips2020"]

P["reading_guide"] = "Read Section 1 for the fixed-graph critique, then Section 3.1 for the task setup (Eq. 2). The core contribution is Section 3.2.1 (STAG): daily profiles, Wasserstein cost, and the two derived graphs. Sections 3.2.2-3.2.3 show how those graphs enter attention (Eq. 11) and convolution (Eq. 13). Skim the baselines list, then read Table 2 and Figure 4 for evidence. Section 4.4 and Figure 5 give the qualitative story."

P["time_to_read"] = {"quick": 25, "full": 75}

P["results_takeaways"] = [
    {"claim": "DSTAGNN beats all 10 baselines on MAE, MAPE, and RMSE on every PEMS dataset.",
     "evidence": "PEMS03 MAE 15.57 vs 15.98 AGCRN and 16.50 STGODE; PEMS04 MAE 19.30 vs 19.50 Z-GCNETs; PEMS07 MAE 21.42 vs 21.67 DSTAGNN-G; PEMS08 MAE 15.67 vs 15.76 Z-GCNETs.",
     "source": "Table 2, Section 4.4.2"},
    {"claim": "The learned STAG, not just extra capacity, drives the gains.",
     "evidence": "Ablation on PEMS04: removing STA (RemSTA) degrades the most across all 12 prediction steps; keeping the full model is best at every step.",
     "source": "Figure 4, Section 4.4.3"},
    {"claim": "Attention learned on top of $A_{STRG}$ discovers meaningful spatial dependencies.",
     "evidence": "Figure 5 shows attention mass concentrating on intersections and on a coherent set of surrounding nodes for a target sensor, across heads.",
     "source": "Figure 5, Section 4.4.4"}
]

P["remember"] = [
    "STAG: daily flow profiles + Wasserstein distance give a data-driven sensor graph.",
    "The learned graph feeds BOTH spatial attention (via $A_{STRG}$) and graph convolution (via $A_{STAG}$).",
    "Best MAE/MAPE/RMSE vs 10 baselines on PEMS03, 04, 07, 08; 1-hour, 12-step horizon."
]

P["key_equations"] = [
    {"name": "Forecasting task (Eq. 2)",
     "latex": "\\hat{X}^{(t+1):(t+T)} = F\\left[X^{(t-M+1):t}; G\\right]",
     "explanation": "The model $F$ maps the last $M$ timesteps of all $N$ sensors plus a graph $G$ to predictions for the next $T$ timesteps. In the experiments $M = 12$ and $T = 12$ (one hour of 5-minute aggregates each).",
     "intuition": "Whatever the architecture, the job is: past flows plus a graph in, future flows out.",
     "symbols": [
        {"symbol": "$X^{(t-M+1):t}$", "meaning": "history of $M$ timesteps over all sensors"},
        {"symbol": "$G$", "meaning": "graph structure supplied to the model"},
        {"symbol": "$F$", "meaning": "the forecasting model being trained"},
        {"symbol": "$\\hat{X}^{(t+1):(t+T)}$", "meaning": "predicted flow for the next $T$ timesteps"},
        {"symbol": "$M, T$", "meaning": "history and forecast lengths (12 and 12 here)"}
     ]},
    {"name": "Daily traffic profile share (Eq. 3)",
     "latex": "m_{nd} = \\frac{\\|w_{nd}\\|_2}{Z_n}, \\quad Z_n = \\sum_{d=1}^{D} \\|w_{nd}\\|_2",
     "explanation": "For sensor $n$, each of $D$ days gives a flow vector $w_{nd}$ over $I$ 15-minute intervals. Normalizing each day's $\\ell_2$ norm by the total over all days turns the daily curves into shares, i.e., probability profiles of when the day's activity happens.",
     "intuition": "Compress each day's flow curve into one distribution over time-of-day, so days become comparable shapes.",
     "symbols": [
        {"symbol": "$w_{nd}$", "meaning": "flow vector of sensor $n$ on day $d$"},
        {"symbol": "$m_{nd}$", "meaning": "normalized share (profile) of day $d$"},
        {"symbol": "$Z_n$", "meaning": "sum of daily norms for sensor $n$"},
        {"symbol": "$D, I$", "meaning": "number of days and intervals per day"}
     ]},
    {"name": "Spatial-Temporal Adaptability Distance (Eq. 5)",
     "latex": "d_{STAD}(n_1, n_2) = \\inf_{\\gamma \\in \\Pi[P_{n_1}, P_{n_2}]} \\iint \\gamma(x, y)\\, (1 - \\cos(w_{n_1 i}, w_{n_2 j}))\\, dx\\, dy",
     "explanation": "The paper's central distance. Each sensor is represented by its daily-profile distributions; the cost of matching profile point $x$ of one sensor to point $y$ of another is $1 - \\cos$ of the underlying flow vectors. The infimum runs over all couplings $\\gamma$ (transport plans with the profiles as marginals), so the distance is a Wasserstein distance whose ground metric is cosine dissimilarity of flow patterns. Result: $A_{STAD}[i,j] = 1 - d_{STAD}(i,j) \\in [0,1]$, a dense similarity matrix with no road information.",
     "intuition": "Two sensors are close when their whole daily rhythms can be cheaply matched, not when roads connect them.",
     "symbols": [
        {"symbol": "$d_{STAD}(n_1, n_2)$", "meaning": "adaptability distance between two sensors"},
        {"symbol": "$\\gamma$", "meaning": "a transport plan coupling the two profiles"},
        {"symbol": "$\\Pi[P_{n_1}, P_{n_2}]$", "meaning": "all couplings with the two profiles as marginals"},
        {"symbol": "$\\cos(w_{n_1 i}, w_{n_2 j})$", "meaning": "cosine similarity of underlying flow vectors"},
        {"symbol": "$A_{STAD}$", "meaning": "dense similarity matrix, $1 - d_{STAD}$ elementwise"}
     ]},
    {"name": "Residual temporal attention (Eq. 7)",
     "latex": "A^{(l)} = \\frac{Q^{(l)} K^{(l)\\top}}{\\sqrt{d_h}} + A^{(l-1)}",
     "explanation": "Each ST block's temporal attention computes the usual scaled dot-product scores from queries and keys, but ADDS the previous block's attention matrix $A^{(l-1)}$ instead of a plain residual on outputs. The block output is then $O^{(l)} = \\mathrm{Softmax}(A^{(l)}) V^{(l)}$, so attention information accumulates across depth.",
     "intuition": "Deeper blocks keep refining the same attention map instead of starting from scratch.",
     "symbols": [
        {"symbol": "$A^{(l)}$", "meaning": "attention score matrix of block $l$"},
        {"symbol": "$Q^{(l)}, K^{(l)}, V^{(l)}$", "meaning": "queries, keys, values of block $l$"},
        {"symbol": "$d_h$", "meaning": "head dimension used for scaling"},
        {"symbol": "$L$", "meaning": "number of stacked ST blocks"}
     ]},
    {"name": "STAG-amended spatial attention (Eq. 11)",
     "latex": "P^{(h)} = \\mathrm{Softmax}\\left( (Y_E W_k^{(h)\\prime})^\\top (Y_E W_q^{(h)\\prime}) / \\sqrt{d_h} + W_m^{(h)} \\odot A_{STRG} \\right)",
     "explanation": "Spatial attention of head $h$ combines data-driven scores (queries/keys from the block embedding $Y_E$) with a learned mask $W_m^{(h)}$ applied elementwise to the Spatial-Temporal Relevance Graph $A_{STRG}$. Attention therefore AMENDS the learned graph rather than replacing it: where the mask is near zero, the graph prior dominates.",
     "intuition": "The learned relevance graph votes on every sensor pair, and attention can override it only where data insists.",
     "symbols": [
        {"symbol": "$P^{(h)}$", "meaning": "spatial attention matrix of head $h$"},
        {"symbol": "$Y_E$", "meaning": "embedding entering the ST block"},
        {"symbol": "$W_q^{(h)\\prime}, W_k^{(h)\\prime}$", "meaning": "query/key projections of head $h$"},
        {"symbol": "$W_m^{(h)}$", "meaning": "learnable mask, one per head"},
        {"symbol": "$A_{STRG}$", "meaning": "sparse relevance graph from STAD scores"},
        {"symbol": "$\\odot$", "meaning": "elementwise (Hadamard) product"}
     ]},
    {"name": "Chebyshev graph convolution (Eq. 13)",
     "latex": "g_\\theta *_G x = \\sum_{k=0}^{K-1} \\theta_k \\left( T_k(\\tilde{L}) \\odot P^{(k)} \\right) x",
     "explanation": "The spatial convolution uses the scaled Laplacian $\\tilde{L} = \\frac{2}{\\lambda_{max}}(D - A^*) - I_N$ built from $A^* = A_{STAG}$ - the learned graph replaces the road map. Each Chebyshev term is elementwise-modulated by the $k$-th head's attention matrix $P^{(k)}$, so convolution aggregates over STAG neighborhoods weighted by attention.",
     "intuition": "Spectral graph convolution, but on the learned graph and gated by attention.",
     "symbols": [
        {"symbol": "$g_\\theta$", "meaning": "approximate convolution kernel with coefficients $\\theta_k$"},
        {"symbol": "$T_k(\\tilde{L})$", "meaning": "$k$-th Chebyshev polynomial of scaled Laplacian"},
        {"symbol": "$\\tilde{L}$", "meaning": "scaled Laplacian of $A_{STAG}$"},
        {"symbol": "$A^*$", "meaning": "the graph used by convolution ($A_{STAG}$ here)"},
        {"symbol": "$P^{(k)}$", "meaning": "spatial attention matrix of head $k$"},
        {"symbol": "$x$", "meaning": "graph signal being convolved"},
        {"symbol": "$K$", "meaning": "polynomial order (3 in experiments)"}
     ]},
    {"name": "Gated Tanh Unit (Eq. 14)",
     "latex": "\\Gamma *_\\tau Z^{(l)} = \\phi(E) \\odot \\sigma(F) \\in \\mathbb{R}^{N \\times (M - (S-1)) \\times 2C^{(l)}}",
     "explanation": "GTU is a gated temporal convolution: one kernel $\\Gamma$ of size $1 \\times S$ produces $2C$ channels split into two halves, $E$ and $F$; $\\phi$ is a nonlinearity on one half and $\\sigma$ a gate on the other, and their elementwise product forms the output. M-GTU stacks three GTUs with kernel sizes $S \\in \\{3, 5, 7\\}$, max-pools each, concatenates, adds the block input $Z$, and applies ReLU, giving multi-scale temporal features plus a residual.",
     "intuition": "Three gated convolutions with different window sizes, pooled and merged - short and long temporal patterns in one layer.",
     "symbols": [
        {"symbol": "$\\Gamma$", "meaning": "GTU kernel, $1 \\times S$ over time"},
        {"symbol": "$Z^{(l)}$", "meaning": "input features of the temporal module in block $l$"},
        {"symbol": "\\phi(E), \\sigma(F)", "meaning": "nonlinear branch and gating branch"},
        {"symbol": "$S$", "meaning": "kernel size (3, 5, or 7 in M-GTU)"},
        {"symbol": "$M, C^{(l)}$", "meaning": "timesteps and channels of the input"}
     ]}
]

P["method"] = """DSTAGNN (Dynamic Spatial-Temporal Aware Graph Neural Network) attacks one weakness of traffic forecasters: they all inherit the road map as their graph and never question it. The model has three ingredients - a preprocessing stage that turns historical flow into two learned graphs, an ST block that consumes those graphs in both attention and convolution, and a prediction block on top. This section walks through each.

**Task setup.** Sensors observe speeds over time; the goal (Eq. 2) is to predict the next $T$ timesteps from the last $M$. The paper's models take a graph as an extra input, so the question "which graph?" is the design space DSTAGNN explores.

**Step 1: daily profiles.** Traffic has strong weekly and daily rhythm. The authors split the training history by day and, for each sensor $n$ and day $d$, extract the flow vector $w_{nd}$ over 15-minute intervals, resampled to a common length $I$ (Eq. 3 context). Each day becomes a normalized "share" profile $m_{nd}$: the day's $\\ell_2$ norm divided by the total norm across all $D$ days. A profile is a distribution over time-of-day describing WHEN the day's traffic activity happens, discarding how big it was.

**Step 2: Spatial-Temporal Adaptability Distance (STAD).** Comparing two sensors now means comparing their profile distributions. A plain cosine of profile vectors ignores that traffic peaks shift slightly day to day, so the paper uses optimal transport: $d_{STAD}$ (Eq. 5) is the infimum over couplings $\\gamma$ of the average $1 - \\cos$ cost between flow vectors matched by $\\gamma$, with the two profiles as marginals - a Wasserstein distance whose ground metric is cosine dissimilarity. Small $d_{STAD}$ means the two sensors' daily rhythms can be matched cheaply: they are spatial-temporally adaptable to each other. Exponentiating gives the dense matrix $A_{STAD} = 1 - d_{STAD}$ in $[0,1]$, which contains no road-structure information at all - purely behavioral.

**Step 3: two graphs from $A_{STAD}$.** Dense is too noisy and too expensive, so the paper derives two sparser objects. The Spatial-Temporal Relevance Graph $A_{STRG}$ keeps, for each sensor, only the top $N_r = N \\times P_{sp}$ entries per row (with $P_{sp} = 0.01$ in experiments), preserving the STAD score values - it is a soft, weighted graph. The Spatial-Temporal Aware Graph $A_{STAG}$ binarizes $A_{STAD}$ into hard edges. $A_{STRG}$ is consumed by spatial attention; $A_{STAG}$ replaces the pre-defined adjacency inside the graph convolution. Both are computed once from training-set history.

**Step 4: the ST block.** $L$ blocks are stacked, each with a Spatial-Temporal Attention (STA) module and a spatial-temporal convolution module. In STA, the temporal attention (TA) sublayer computes multi-head scaled dot-product attention over timesteps but, instead of the usual output residual, ADDS scores to the previous block's attention matrix (Eq. 7): $A^{(l)} = Q^{(l)}K^{(l)\\top}/\\sqrt{d_h} + A^{(l-1)}$, then softmaxes and multiplies by $V$. The spatial attention (SA) sublayer is where the learned graph pays off (Eq. 11): attention scores from queries/keys of the block embedding are combined with a learnable per-head mask $W_m^{(h)}$ applied elementwise to $A_{STRG}$. The graph thus contributes a prior over sensor pairs, and the mask lets the network decide how strongly to honor it - attention amends the learned graph rather than ignoring it.

**Step 5: convolution module.** Spatially, the block runs Chebyshev spectral graph convolution (Eq. 13) with the scaled Laplacian built from $A^* = A_{STAG}$ instead of the road adjacency, and each polynomial term $T_k(\\tilde{L})$ is modulated elementwise by the $k$-th head's attention matrix $P^{(k)}$, so propagation follows learned neighborhoods weighted by attention. Temporally, instead of dilated convolutions the block uses M-GTU: three Gated Tanh Units with kernel sizes $S \\in \\{3,5,7\\}$ each compute $\\phi(E) \\odot \\sigma(F)$ over time (Eq. 14), the three outputs are max-pooled, concatenated, added to the block input (residual), and ReLU'd. Short, medium, and long temporal patterns are captured in parallel.

**Step 6: prediction.** After $L = 4$ blocks, a prediction block maps the final representation to the $T = 12$ output steps. Training uses Huber loss (threshold 1) with Adam (learning rate 0.0001), batch size 32, 100 epochs, head dimension $d_h = 32$ with 3 temporal heads, and 32 GTU kernels.

The design logic is consistent: history defines behavior, behavior defines the graph, and the graph is injected at every point where spatial information flows - attention and convolution alike."""

P["walkthrough"] = [
    {"step": 1, "title": "Preprocess sensor history",
     "what": "Split PEMS training history into days; resample each sensor-day to $I$ intervals of 15-minute aggregates.",
     "why": "Daily rhythm is the signal the learned graph will be built from."},
    {"step": 2, "title": "Normalize daily profiles (Eq. 3)",
     "what": "Divide each day's flow-vector norm by the total over all $D$ days to get share profiles $m_{nd}$.",
     "why": "Turns days into comparable distributions over time-of-day."},
    {"step": 3, "title": "Compute STAD (Eq. 5)",
     "what": "Wasserstein distance between sensor profile pairs with $1-\\cos$ ground cost; $A_{STAD} = 1 - d_{STAD}$.",
     "why": "Measures behavioral similarity between sensors, ignoring roads."},
    {"step": 4, "title": "Build the two graphs",
     "what": "Top-$N_r$ per row of $A_{STAD}$ keeps scores -> $A_{STRG}$; binarize -> $A_{STAG}$.",
     "why": "Soft graph for attention prior, hard graph for convolution."},
    {"step": 5, "title": "Temporal attention (Eq. 7)",
     "what": "Multi-head attention over timesteps; scores accumulate: add $A^{(l-1)}$ before softmax.",
     "why": "Each block refines the previous block's temporal map."},
    {"step": 6, "title": "Spatial attention (Eq. 11)",
     "what": "Query/key scores plus learnable mask $W_m^{(h)} \\odot A_{STRG}$, then softmax.",
     "why": "Injects the learned relevance graph into attention."},
    {"step": 7, "title": "Chebyshev convolution (Eq. 13)",
     "what": "Spectral graph conv on $A_{STAG}$'s Laplacian, each term modulated by head attention $P^{(k)}$.",
     "why": "Aggregate features over learned neighborhoods, not road neighbors."},
    {"step": 8, "title": "M-GTU temporal layer",
     "what": "Three GTUs (kernels 3, 5, 7), max-pooled, concatenated, residual add, ReLU.",
     "why": "Captures short and long temporal patterns in one layer."},
    {"step": 9, "title": "Stack and predict",
     "what": "Repeat the ST block 4 times, then a prediction block outputs 12 future steps.",
     "why": "Depth builds hierarchical spatial-temporal representations."}
]

P["pseudocode"] = """# Preprocessing (once, from training history)
for each sensor n, day d: w[n,d] <- flow vector over I intervals
m[n,d] <- ||w[n,d]||_2 / sum_d' ||w[n,d']||_2          # Eq. 3 profiles
for each sensor pair (n1, n2):
    d_STAD <- inf over couplings gamma of
              integral gamma(x,y) (1 - cos(w[n1,i], w[n2,j])) dx dy   # Eq. 5
    A_STAD[n1,n2] <- 1 - d_STAD
A_STRG <- keep top-N_r scores per row of A_STAD (soft)
A_STAG <- binarize(A_STAD) (hard)

# Training one batch
for l = 1..L:                                          # L = 4 ST blocks
    # STA module
    A[l] <- Q[l] K[l]^T / sqrt(d_h) + A[l-1]           # Eq. 7 residual attention
    TA_out <- softmax(A[l]) V[l]
    for each head h:
        P[h] <- softmax( (Y_E W_k^h')^T (Y_E W_q^h') / sqrt(d_h)
                         + W_m[h] (x) A_STRG )         # Eq. 11
    # Convolution module
    L_tilde <- (2/lambda_max) (D - A_STAG) - I_N
    for k = 0..K-1:                                    # K = 3
        conv_k <- theta_k * (T_k(L_tilde) (.) P[k]) x  # Eq. 13
    for S in {3,5,7}: Gamma_S <- phi(E) (.) sigma(F)   # Eq. 14
    Z <- ReLU(Concat(pool(Gamma_3), pool(Gamma_5), pool(Gamma_7)) + Z)
X_hat <- prediction_block(X[L])                        # T = 12 steps
loss <- Huber(X_hat, X_target); update theta by Adam"""

FIG = "assets/figs/hml3189/"
P["paper_figures"] = [
    {"file": FIG + "fig2_framework.png", "label": "fig2",
     "section": "3.2 Methodology",
     "what_to_see": "Panel (a): history flows feed both the STAG construction and the stack of ST blocks, then the prediction block. Panel (b): inside one ST block, the STA module (temporal attention TA + spatial attention SA reading $A_{STRG}$) feeds the convolution module (Chebyshev GCN on $A_{STAG}$ + M-GTU).",
     "caption": "Detailed framework of DSTAGNN. (a) is overall structure of DSTAGNN, consisting of several Spatial-Temporal (ST) blocks and a prediction block. (b) shows the detail of the ST block, which is combined with a Spatial-Temporal Attention (STA) block and a spatial-temporal convolution block. The STA block includes temporal attention module (TA) and spatial attention module (SA). The spatial-temporal convolution block includes a graph convolutional layer and a multi-scale GTU convolutional layer. The Spatial-Temporal Relevance Graph ($A_{STRG}$) with correlation information between nodes is used in SA to further adjust spatial-temporal attention, and the pre-defined static adjacency graph used in conventional graph convolution is replaced by the Spatial-Temporal Aware Graph ($A_{STAG}$) with dynamic spatial dependency information. $A_{STRG}$ and $A_{STAG}$ are derived from $A_{TAD}$ (see Eq. 5 for details) based on historical traffic data."},
    {"file": FIG + "fig3_prediction.png", "label": "fig3",
     "section": "4.4.2 Main results",
     "what_to_see": "Two panels of true vs predicted speed curves for single sensors: DSTAGNN (red/orange) tracks the true curve (blue) more closely than STGODE, especially at peaks; subcaptions name the sensors (Node #148 and Node #22 in PEMS04).",
     "caption": "Comparison of prediction curves between STGODE and our DSTAGNN on a snapshot of the test data of PEMS04. Please zoom in the plots for a better view."},
    {"file": FIG + "fig4_ablation.png", "label": "fig4",
     "section": "4.4.3 Ablation study",
     "what_to_see": "Two line charts (MAE and MAPE) over prediction steps 1-12 on PEMS04. RemSTA (no STA module) sits highest on both charts; full DSTAGNN stays lowest at every step; removing multi-head attention or M-GTU lands in between.",
     "caption": "Ablation experiment of module effectiveness."},
    {"file": FIG + "fig5_attention.png", "label": "fig5",
     "section": "4.4.4 Visualization",
     "what_to_see": "Left: LA road map with attention-weight dots and a blue box around one zone. Right: two zoom panels showing dependencies between the target node (red star) and surrounding nodes from the 2nd and 3rd attention heads, with color bars.",
     "caption": "Spatial-temporal dependency obtained by DSTAGNN on the PEMS-BAY dataset. (a) is the global self-attention from the 1st attention head. (b) are the dependencies between the target node (red star) and its surrounding nodes obtained by the 2nd and 3rd attention heads. The zone of (b) corresponds to the blue box area in (a)."}
]

TOPLINE = "FC-LSTM, TCN, DCRNN, STGCN, ASTGCN(r), STSGCN, AGCRN, STFGNN, STGODE, Z-GCNETs"
P["results_tables"] = [
    {"title": "Dataset statistics (Table 1)",
     "columns": ["Dataset", "# Nodes", "# Edges", "# Timesteps", "Missing rate"],
     "rows": [
        ["PEMS03", "358", "547", "26208", "0.672%"],
        ["PEMS04", "307", "340", "16992", "3.182%"],
        ["PEMS07", "883", "866", "28224", "0.452%"],
        ["PEMS08", "170", "295", "17856", "0.696%"]
     ]},
    {"title": "Main results: MAE / MAPE(%) / RMSE, 1-hour forecasting (Table 2)",
     "columns": ["Model"] + ["PEMS03", "PEMS04", "PEMS07", "PEMS08"],
     "rows": [
        ["FC-LSTM*", "21.33 / 22.33 / 35.11", "26.24 / 19.30 / 40.49", "29.96 / 14.34 / 43.94", "22.20 / 15.02 / 33.06"],
        ["TCN", "19.31 / 19.86 / 33.24", "23.11 / 15.48 / 37.25", "32.68 / 14.22 / 42.23", "22.69 / 14.04 / 35.79"],
        ["DCRNN", "18.18 / 18.91 / 30.31", "24.70 / 17.12 / 38.12", "25.30 / 11.66 / 38.58", "17.86 / 11.45 / 27.83"],
        ["STGCN", "17.49 / 17.15 / 30.12", "22.70 / 14.59 / 35.55", "25.38 / 11.08 / 38.78", "18.02 / 11.40 / 27.83"],
        ["ASTGCN(r)", "17.69 / 19.40 / 29.66", "22.93 / 16.56 / 35.22", "28.05 / 13.92 / 42.57", "18.61 / 13.08 / 28.16"],
        ["STSGCN", "17.48 / 16.78 / 29.21", "21.19 / 13.90 / 33.65", "24.26 / 10.21 / 39.03", "17.13 / 10.96 / 26.80"],
        ["AGCRN*", "15.98 / 15.23 / 28.25", "19.83 / 12.97 / 32.26", "22.37 / 9.12 / 36.55", "15.95 / 10.09 / 25.22"],
        ["STFGNN", "16.77 / 16.30 / 28.34", "19.83 / 13.02 / 31.88", "22.07 / 9.21 / 35.80", "16.64 / 10.60 / 26.22"],
        ["STGODE", "16.50 / 16.69 / 27.84", "20.84 / 13.77 / 32.82", "22.59 / 10.14 / 37.54", "16.81 / 10.62 / 25.97"],
        ["Z-GCNETs*", "16.64 / 16.39 / 28.15", "19.50 / 12.78 / 31.61", "21.77 / 9.25 / 35.17", "15.76 / 10.01 / 25.11"],
        ["DSTAGNN-G", "15.61 / 14.79 / 27.23", "19.41 / 12.84 / 31.63", "21.67 / 9.06 / 35.04", "15.90 / 9.97 / 25.24"],
        ["DSTAGNN", "15.57 / 14.68 / 27.21", "19.30 / 12.70 / 31.46", "21.42 / 9.01 / 34.51", "15.67 / 9.94 / 24.77"]
     ]}
]

P["diagram"] = {"mermaid": """flowchart TD
    H[Training history flows] --> W[Daily profiles m_nd - Eq. 3]
    W --> S[STAD Wasserstein distance - Eq. 5]
    S --> R["A_STRG (top-N_r, soft)"]
    S --> A["A_STAG (binarized)"]
    X[Input: M timesteps x N sensors] --> B
    subgraph B [ST block x4]
        TA[Temporal attention - Eq. 7] --> SA["Spatial attention + W_m mask on A_STRG - Eq. 11"]
        SA --> GC["Chebyshev GCN on A_STAG - Eq. 13"]
        GC --> MG[M-GTU kernels 3,5,7 - Eq. 14]
    end
    R -.prior.-> SA
    A -.graph.-> GC
    B --> PRED[Prediction block: 12 steps]
    PRED --> OUT[Forecast X-hat]"""}

P["glossary"] = [
    {"term": "STAG (Spatial-Temporal Aware Graph)", "explanation": "graph over sensors whose edges encode behavioral similarity of daily flow patterns, binarized from $A_{STAD}$"},
    {"term": "$A_{STRG}$ (Spatial-Temporal Relevance Graph)", "explanation": "top-$N_r$ sparsification of $A_{STAD}$ keeping score values; used as the prior in spatial attention"},
    {"term": "STAD (Spatial-Temporal Adaptability Distance)", "explanation": "Wasserstein distance between sensor daily profiles with cosine-based ground cost"},
    {"term": "STA block", "explanation": "the attention half of an ST block: temporal attention (TA) + spatial attention (SA)"},
    {"term": "M-GTU", "explanation": "Multi-scale Gated Tanh Unit: three GTU kernels (3, 5, 7) pooled, concatenated, with a residual"},
    {"term": "GTU", "explanation": "Gated Tanh Unit: a temporal convolution split into a nonlinear branch and a gate, multiplied elementwise"},
    {"term": "Chebyshev graph convolution", "explanation": "spectral GCN using Chebyshev polynomials of the scaled Laplacian instead of eigendecomposition"},
    {"term": "PEMS", "explanation": "PeMS: California highway performance measurement system, source of the four sensor datasets"}
]

P["self_check"] = [
    {"q": "Why does DSTAGNN compute $A_{STAD}$ from daily profiles instead of raw flow curves?",
     "a": "Profiles normalize each day to a share distribution, so days with different traffic volumes compare by WHEN activity happens; the Wasserstein coupling then tolerates small shifts of peaks across days."},
    {"q": "Where exactly do the two learned graphs enter the network?",
     "a": "$A_{STRG}$ (soft, scored) is added through a learnable mask $W_m$ inside the spatial attention softmax (Eq. 11); $A_{STAG}$ (binary) replaces the pre-defined adjacency in the Chebyshev graph convolution (Eq. 13)."},
    {"q": "Which ablation component matters most, and how is that shown?",
     "a": "Removing the whole STA module (RemSTA) hurts the most: on PEMS04 it degrades MAE and MAPE at every prediction step relative to the variants that only remove multi-head attention, M-GTU, or the output residual (Figure 4)."}
]

P["discussion_questions"] = [
    "STAG is built once from training history. How would you update it online when a new road opens or a commute pattern changes?",
    "The mask $W_m$ decides how much the learned graph is trusted. What happens to accuracy if $W_m$ is initialized at zero vs at all-ones?",
    "STAD costs a transport problem per sensor pair. How would the construction scale to a 10,000-sensor network?",
    "DSTAGNN-G (with the graph variants) is close to full DSTAGNN on some datasets. Which component would you drop first for efficiency, and what would it cost?"
]

P["toy_example"] = "TOY values, not from the paper. Three sensors, each with a 4-slot daily profile: A = morning peak, B = morning peak (slightly later), C = evening peak. Cosine similarity of raw profiles: A-B = 0.6, A-C = 0.1. A Wasserstein coupling that shifts A's mass one slot right to match B pays a small cost, so $d_{STAD}(A,B)$ stays low even though the curves are not identical - they are adaptable. Between A and C no cheap coupling exists, so $d_{STAD}(A,C)$ is high. After $A_{STAD} = 1 - d_{STAD}$ and top-1-per-row sparsification, A connects to B and C connects to neither: the attention prior points the model at B as A's behavioral neighbor, although on the road map all three might be far apart."

P["tags"] = ["traffic flow forecasting", "graph neural network", "dynamic graph", "optimal transport", "attention", "spatio-temporal", "time series"]

OUT.write_text(json.dumps(P, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("wrote", OUT, OUT.stat().st_size, "bytes")