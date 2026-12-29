#!/usr/bin/env python3
# Build data/papers/ml/mdd-icml2019.json (MDD, ICML 2019). Sources: .cache/hml3165/paper.txt, tables 1-4.
import json, pathlib

P = {}

P["id"] = "mdd-icml2019"
P["title"] = "Bridging Theory and Algorithm for Domain Adaptation"
P["authors"] = ["Yuchen Zhang", "Tianle Liu", "Mingsheng Long", "Michael I. Jordan"]
P["year"] = 2019
P["conference"] = "ICML"
P["venue"] = "ICML 2019"
P["domain"] = "ml"
P["difficulty"] = 4
P["arxiv_id"] = "1904.05801"
P["pdf_url"] = "https://arxiv.org/pdf/1904.05801"
P["code_url"] = "https://github.com/thuml/MDD"
P["award"] = None
P["verified"] = True
P["sources"] = [
    "https://proceedings.mlr.press/v97/zhang19b.html",
    "https://arxiv.org/abs/1904.05801",
]
P["tags"] = ["domain-adaptation", "transfer-learning", "adversarial-learning",
             "margin-theory", "discrepancy", "distribution-alignment"]
P["keywords"] = [
    {"term": "margin disparity discrepancy (MDD)",
     "meaning": "supremum gap in margin loss between target and source for an auxiliary classifier"},
    {"term": "domain adaptation",
     "meaning": "learn on a labeled source domain, generalize to a different unlabeled target domain"},
    {"term": "scoring function",
     "meaning": "vector of class scores $f: \\mathcal{X} \\to \\mathbb{R}^k$ underlying a classifier"},
    {"term": "margin loss",
     "meaning": "penalty that grows as predictions approach the decision boundary"},
    {"term": "discrepancy distance",
     "meaning": "how differently two labelings of the same data behave under two hypotheses"},
    {"term": "gradient reversal layer (GRL)",
     "meaning": "trick that makes a feature extractor minimize a divergence during training"},
]
P["tldr"] = ("Domain adaptation theory finally matches the algorithm: MDD swaps discrepancy "
             "distance for an asymmetric margin-based sup with provable bounds, and turns "
             "straight into an adversarial network that posts state-of-the-art accuracy on "
             "Office-31, Office-Home and VisDA-2017.")

P["one_liner"] = ("A classification-margin discrepancy closes the gap between domain "
                  "adaptation theory and practice, and trains as a two-player adversarial game.")

P["analogy"] = ("Your classifier is a house appraiser. MDD hires a rival appraiser who is "
                "allowed to disagree with you, and measures how much more often the rival's "
                "disagreements happen on the target market than on your home turf. If no "
                "rival can exploit the two markets differently, the markets look alike.")

P["idea_in_5"] = (
    "Classic domain adaptation theory bounds target error with source error and a discrepancy "
    "distance no practical algorithm can optimize. "
    "This paper redefines that distance using classification margins and a single auxiliary "
    "hypothesis instead of an unrestricted supremum. "
    "The new margin-based discrepancy keeps the generalization bound while matching the divergence "
    "used in training. "
    "Being a minimax objective, it converts directly into an adversarial network with gradient "
    "reversal. "
    "The algorithm beats DANN, MCD, JAN, CDAN averages on three benchmarks."
)

P["problem"] = (
    "Unsupervised domain adaptation must classify target-domain images using a model trained "
    "only on labeled source-domain images. The theory for this setting (Ben-David et al., 2010) "
    "bounds target error by source error plus a discrepancy distance between the domains. "
    "But that distance is a supremum over an unrestricted hypothesis space, so no practical "
    "algorithm optimizes it; training methods instead minimize ad-hoc divergences like MMD or "
    "adversarial misalignment (DANN) with no matching guarantee. Two gaps followed: DA theory "
    "had no bound for scoring functions and margin losses that real networks use, and its "
    "measure of distribution difference did not correspond to what algorithms minimize."
)

P["why_it_matters"] = (
    "It is the first account in which the object the theory bounds and the object the "
    "algorithm minimizes are the same. Practitioners get a divergence with a proof attached: "
    "minimizing MDD provably reduces the target-domain error bound, not just some similarity "
    "heuristic. It also explained why margin-weighting (the $\\gamma$ factor) helps adversarial "
    "adaptation and gave a principled value, and it became a standard baseline referenced by "
    "later DA methods."
)

P["impact"] = (
    "MDD set state of the art at publication: 88.9% average on Office-31, 68.1% on Office-Home "
    "and 74.6% on VisDA-2017, ahead of DANN (82.2%), MCD and CDAN. The margin-discrepancy idea "
    "fed directly into widely used follow-ups and the code (thuml/MDD) is a common comparison "
    "point. The paper reframed the theory-algorithm relationship: a generalization bound is now "
    "read as a training objective, a pattern reused in later adversarial DA work."
)

P["limitations"] = (
    "The paper's own caveats: the theory assumes the best achievable joint error "
    "$\\lambda$ (adaptability) is small, which cannot be checked without target labels. The "
    "supremum is approximated by a single auxiliary classifier $f'$, so bounds hold only "
    "relative to that hypothesis space. Large $\\gamma$ sharpens the margin weighting but can "
    "trigger gradient issues, so $\\gamma \\in \\{2,3,4\\}$ was used rather than pushed further. "
    "Evaluation is closed-set classification on three standard benchmarks; the margin loss "
    "itself is never optimized directly, only approximated by combined cross-entropy losses."
)

P["prerequisites"] = (
    "Comfort with cross-entropy and softmax, the idea of adversarial training, and basic "
    "domain adaptation (DANN). No optimal transport or measure theory required."
)
P["prerequisites_v2"] = [
    {"concept": "Transfer learning",
     "one_line": "reuse a model trained on one data distribution on a different one",
     "learn": "transfer-learning"},
    {"concept": "Cross-entropy",
     "one_line": "loss penalizing low probability assigned to the true class",
     "learn": "cross-entropy"},
    {"concept": "Softmax",
     "one_line": "turns score vectors into a probability distribution over classes",
     "learn": "softmax"},
    {"concept": "GANs / adversarial training",
     "one_line": "two networks compete via minimax, trained by opposing gradients",
     "learn": "gan"},
]
P["read_first"] = ["dann-icml2014"]
P["read_next"] = ["adda-cvpr2017"]
P["time_to_read"] = {"quick": 12, "full": 35}

P["reading_guide"] = (
    "Read the abstract and Figure 1 first for the network. Sections 2-3 give the theory: skip "
    "the proofs, keep Definitions 3.1-3.2 and Proposition 3.3. Section 4 is the algorithm: "
    "Equations 25-26 and the combined cross-entropy losses are the core. Tables 1-3 are the "
    "results; Table 4 and Figures 2-3 show what the margin weighting $\\gamma$ does during "
    "training."
)

P["experiments"] = (
    "Three standard unsupervised DA benchmarks, all closed-set classification. Office-31: "
    "4,652 images over 31 classes across Amazon (A), Webcam (W) and DSLR (D); six transfer "
    "tasks. Office-Home: 15,500 images over 65 classes in Art, Clipart, Product and Real "
    "domains; all 12 tasks. VisDA-2017: 280K images, 12 classes, synthetic renderings to real "
    "photos. Backbone: ResNet-50 pretrained on ImageNet as feature extractor $\\psi$ plus a "
    "2-layer width-1024 classifier; SGD with Nesterov momentum 0.9, classifier learning rate "
    "10x the extractor's; $\\eta = 0.1$ fixed, $\\gamma \\in \\{2,3,4\\}$; results averaged "
    "over 5 runs. Comparisons: DANN, DAN, ADDA, MCD, JAN, CDAN, GTA."
)

P["metrics"] = [
    {"name": "Top-1 classification accuracy (%)",
     "meaning": "fraction of target-domain test images labeled correctly by $h_f$",
     "better": "higher",
     "context": "Tables 1-3, averaged over 5 runs"},
    {"name": "MDD value",
     "meaning": "empirical margin disparity discrepancy $D_\\gamma$ tracked during training",
     "better": "lower",
     "context": "Figure 3, D -> A transfer task"},
    {"name": "Margin value $\\sigma_{h_f} \\circ f'$",
     "meaning": "auxiliary classifier's target confidence, should settle at $\\gamma/(1+\\gamma)$",
     "better": "matches $\\gamma/(1+\\gamma)$",
     "context": "Figure 2, D -> A transfer task"},
]

P["results_takeaways"] = [
    {"claim": "MDD sets the best average accuracy on all three benchmarks.",
     "evidence": "Table 1: 88.9% average on Office-31 vs 87.7 CDAN, 82.2 DANN; Table 2: 68.1% on "
                 "Office-Home vs 65.8 CDAN, 57.6 DANN; Table 3: 74.6% on VisDA-2017 vs 70.0 CDAN, 69.5 GTA.",
     "source": "Tables 1-3, Section 5.1"},
    {"claim": "MDD wins 5 of 6 Office-31 transfer tasks, with W -> A the weakest.",
     "evidence": "Table 1 per-task scores: A->W 94.5, D->W 98.4, W->D 100.0, A->D 93.5, D->A 74.6, "
                 "W->A 72.2; only on W->A does it not lead the compared methods.",
     "source": "Table 1"},
    {"claim": "The margin weighting gamma materially helps: larger gamma lowers MDD and raises accuracy.",
     "evidence": "Table 4 (Office-31 average): gamma 1 -> 87.6, 2 -> 88.1, 3 -> 88.5, 4 -> 88.9, "
                 "5 -> 88.7, 6 -> 88.6; Figure 2 shows the equilibrium tracking gamma/(1+gamma).",
     "source": "Table 4 and Figure 2"},
]

P["remember"] = [
    "MDD = margin-loss gap of an auxiliary classifier between target and source.",
    "Provable bound: target error <= source margin error + MDD + adaptability term.",
    "Minimax MDD trains as adversarial network with GRL; gamma weights the margin.",
]

P["key_equations"] = [
    {
        "name": "Margin of a hypothesis (Eq. 3)",
        "latex": r"\rho_f(x,y) \triangleq \tfrac{1}{2}\left(f(x,y) - \max_{y' \neq y} f(x,y')\right)",
        "explanation": "The margin of $f$ on a labeled example $(x,y)$ is half the gap between "
                       "the score of the true class $y$ and the best competing score. Large "
                       "positive margin means a confident correct prediction; near-zero margin "
                       "means the model is on the fence.",
        "intuition": "How far the true class sits above the runner-up score, halved. Bigger is "
                     "safer: noise would have to be larger to flip the prediction.",
        "symbols": [
            {"symbol": "$f(x,y)$", "meaning": "score $f$ assigns to class $y$ for input $x$"},
            {"symbol": "$\\max_{y' \\neq y} f(x,y')$", "meaning": "best score among the wrong classes"},
            {"symbol": "$\\rho_f(x,y)$", "meaning": "margin of hypothesis $f$ on example $(x,y)$"},
        ],
    },
    {
        "name": "Discrepancy distance (Def. 3.1)",
        "latex": r"d_{h,\mathcal{H}}(P,Q) \triangleq \sup_{h' \in \mathcal{H}} \left( "
                 r"\mathbb{E}_Q \mathbb{1}[h' \neq h] - \mathbb{E}_P \mathbb{1}[h' \neq h] \right)",
        "explanation": "The old theory's measure: pick any alternative hypothesis $h'$ in "
                       "$\\mathcal{H}$ and compare how often it disagrees with the fixed "
                       "$h$ on target $Q$ versus source $P$. The supremum over all of "
                       "$\\mathcal{H}$ is what makes this impossible to optimize in practice.",
        "intuition": "Two domains look alike if no plausible alternative labeling separates "
                     "them. But searching all of $\\mathcal{H}$ is intractable.",
        "symbols": [
            {"symbol": "$h, h'$", "meaning": "fixed reference hypothesis and any alternative in $\\mathcal{H}$"},
            {"symbol": "$P, Q$", "meaning": "source and target distributions"},
            {"symbol": "$\\mathbb{1}[h' \\neq h]$", "meaning": "0-1 loss of $h'$ against reference $h$"},
            {"symbol": "$\\mathcal{H}$", "meaning": "hypothesis space the supremum ranges over"},
        ],
    },
    {
        "name": "Margin Disparity Discrepancy (Def. 3.2)",
        "latex": r"d^{(\rho)}_{f,\mathcal{F}}(P,Q) \triangleq \sup_{f' \in \mathcal{F}} "
                 r"\left( \mathrm{disp}^{(\rho)}_Q(f',f) - \mathrm{disp}^{(\rho)}_P(f',f) \right)",
        "explanation": "MDD anchors the search to the trained scoring function $f$: an "
                       "auxiliary $f'$ tries to classify using $f$'s predictions "
                       "$h_f(x)$ as pseudo-labels, and MDD is how much worse $f'$ does on "
                       "target than on source, measured with the margin loss $\\Phi_\\rho$ "
                       "instead of 0-1 loss. The supremum is over a practical space $\\mathcal{F}$ "
                       "of scoring functions, and the measure is asymmetric in $P$ and $Q$.",
        "intuition": "Hire an auxiliary classifier trained on your predictions; if it can do "
                     "worse on the new domain, the domains genuinely differ for your model.",
        "symbols": [
            {"symbol": "$f$", "meaning": "the scoring function being adapted (min-player)"},
            {"symbol": "$f'$", "meaning": "auxiliary scoring function in $\\mathcal{F}$ (max-player)"},
            {"symbol": "$\\mathrm{disp}^{(\\rho)}_Q(f',f)$", "meaning": "expected margin loss of $f'$ against $h_f$ under target $Q$"},
            {"symbol": "$\\Phi_\\rho$", "meaning": "margin loss applied to margins computed against $h_f$"},
            {"symbol": "$\\mathcal{F}$", "meaning": "hypothesis space for scoring functions"},
        ],
    },
    {
        "name": "Generalization bound (Prop. 3.3)",
        "latex": r"\mathrm{err}_Q(h_f) \leq \mathrm{err}^{(\rho)}_P(f) + "
                 r"d^{(\rho)}_{f,\mathcal{F}}(P,Q) + \lambda",
        "explanation": "Target error decomposes into three pieces: the empirical "
                       "margin loss on the source, the MDD between domains, and "
                       "$\\lambda = \\min_{f^* \\in \\mathcal{H}} \\{\\mathrm{err}^{(\\rho)}_P(f^*) "
                       "+ \\mathrm{err}^{(\\rho)}_Q(f^*)\\}$, the best error achievable "
                       "simultaneously on both domains (adaptability). This is the theorem that "
                       "makes minimizing MDD principled rather than heuristic.",
        "intuition": "Target error is bounded by what you learned on source plus how much the "
                     "domains diverge for your classifier plus an untestable best-case term.",
        "symbols": [
            {"symbol": "$\\mathrm{err}_Q(h_f)$", "meaning": "0-1 error of the labeling $h_f$ on target"},
            {"symbol": "$\\mathrm{err}^{(\\rho)}_P(f)$", "meaning": "empirical margin loss of $f$ on source"},
            {"symbol": "$\\lambda$", "meaning": "adaptability: minimal sum of margin losses of one $f^*$ on both domains"},
            {"symbol": "$\\mathcal{H}$", "meaning": "hypothesis space the minimum over $f^*$ ranges"},
        ],
    },
    {
        "name": "Adversarial objective (Eq. 25)",
        "latex": r"\min_{f,\psi}\; \mathcal{E}(\hat{P}) + \eta\, D_\gamma(\hat{P},\hat{Q}), "
                 r"\qquad \max_{f'}\; D_\gamma(\hat{P},\hat{Q})",
        "explanation": "The practical form of the bound. $\\mathcal{E}(\\hat{P})$ is the "
                       "standard cross-entropy risk of classifier $f$ on labeled source data "
                       "$\\hat{P}$; $D_\\gamma$ is the margin-weighted MDD between source "
                       "$\\hat{P}$ and unlabeled target $\\hat{Q}$; $\\eta$ trades them off "
                       "(fixed at 0.1). Classifier $f$ and extractor $\\psi$ minimize while "
                       "auxiliary $f'$ maximizes.",
        "intuition": "Train a classifier that is accurate on source yet invisible to the "
                     "harshest auxiliary classifier that trusts its predictions.",
        "symbols": [
            {"symbol": "$\\mathcal{E}(\\hat{P})$", "meaning": "empirical cross-entropy risk on labeled source"},
            {"symbol": "$D_\\gamma(\\hat{P},\\hat{Q})$", "meaning": "margin-weighted MDD, the game's payoff"},
            {"symbol": "$\\eta$", "meaning": "trade-off coefficient between source risk and MDD (0.1)"},
            {"symbol": "$\\psi$", "meaning": "shared feature extractor, strengthened the min-player"},
            {"symbol": "$f'$", "meaning": "auxiliary classifier maximizing the discrepancy"},
        ],
    },
    {
        "name": "Margin-weighted discrepancy $D_\\gamma$ (Eq. 26)",
        "latex": r"D_\gamma(\hat{P},\hat{Q}) = \mathbb{E}_{x_t \sim \hat{Q}} "
                 r"L'\big(f'(\psi(x_t)), f(\psi(x_t))\big) - \gamma\, \mathbb{E}_{x_s \sim \hat{P}} "
                 r"L\big(f'(\psi(x_s)), f(\psi(x_s))\big)",
        "explanation": "The payoff expands into target loss $L'$ (a modified cross-entropy "
                       "from Goodfellow et al., 2014) minus a $\\gamma$-weighted source loss "
                       "$L$. The weight $\\gamma = \\exp(\\rho) > 1$ downweights source examples "
                       "that $f'$ already predicts well, so the game concentrates on hard, "
                       "boundary cases - exactly the margin structure the theory wants. "
                       "Proposition 4.1: at the global minimum with $\\gamma > 1$, the two "
                       "distributions align and $\\sigma_{h_f} \\circ f'$ settles at "
                       "$\\gamma/(1+\\gamma)$.",
        "intuition": "Target examples count fully; source examples count $\\gamma$ times but "
                     "only where $f$'s pseudo-labels are uncertain, sharpening the margin.",
        "symbols": [
            {"symbol": "$L, L'$", "meaning": "source and target combined cross-entropy losses"},
            {"symbol": "$\\gamma = \\exp(\\rho)$", "meaning": "margin-weight factor, set to 2, 3 or 4 in experiments"},
            {"symbol": "$\\sigma$", "meaning": "softmax function turning scores into probabilities"},
            {"symbol": "$x_t, x_s$", "meaning": "target and source minibatch examples"},
        ],
    },
]

P["method"] = (
    "MDD starts from the observation that classical domain adaptation theory bounds the target "
    "error of a classifier $h_f$ (the argmax of a scoring function $f$) by three terms: the "
    "empirical margin loss on the source domain, a discrepancy distance between source and "
    "target, and an adaptability term $\\lambda$ measuring the best error achievable by a single "
    "hypothesis on both domains. The problem is that the classical discrepancy distance is a "
    "supremum over an entire hypothesis space with 0-1 losses, and real classifiers are scoring "
    "functions trained with margin-type losses. Nothing in the theory matched what algorithms "
    "actually optimize.\n\n"
    "The first fix (Definition 3.1) relaxes the discrepancy distance: instead of a supremum over "
    "all of $\\mathcal{H}$, the search is anchored at the trained hypothesis $h$ - a single "
    "alternative hypothesis $h'$ is compared against $h$ on both domains. This is already easier "
    "to handle but still uses 0-1 losses. The paper's actual contribution (Definition 3.2) is "
    "the Margin Disparity Discrepancy: the comparison is made with the margin loss $\\Phi_\\rho$, "
    "and the auxiliary hypothesis becomes a scoring function $f'$ evaluated against the "
    "predictions $h_f$ of the classifier being adapted. MDD is the supremum over a hypothesis "
    "space $\\mathcal{F}$ of scoring functions of the difference between the margin disparity on "
    "the target and on the source. Because the reference is $f$ itself, the measure is "
    "asymmetric - it asks how much harder the target domain is for models that trust $f$ - and "
    "because margins replace 0-1 losses, the bound of Proposition 3.3 now covers exactly the "
    "scoring functions and margin losses used in deep learning. The bound reads: target 0-1 "
    "error $\\leq$ empirical source margin loss $+$ MDD $+$ adaptability $\\lambda$.\n\n"
    "The second issue is optimization. MDD is a supremum, so minimizing it is a minimax game, "
    "and a supremum over an unrestricted $\\mathcal{F}$ would make the max-player too strong. "
    "The paper introduces a shared feature extractor $\\psi$ (a ResNet-50 pretrained on ImageNet) "
    "so the min-player gets representation learning on its side (Equation 24), then settles the "
    "game into the practical objective of Equation 25: minimize source cross-entropy risk plus "
    "$\\eta D_\\gamma$, while an auxiliary classifier $f'$ sharing the hypothesis space with $f$ "
    "maximizes $D_\\gamma$. The gradient reversal layer (GRL) of DANN lets one backprop pass "
    "train $\\psi$ to minimize $D_\\gamma$ while $f$ and $f'$ play against it.\n\n"
    "The margin loss itself is never optimized - hinge-type and multiclass margin losses vanish "
    "under SGD, especially through representation learning. Instead the paper substitutes a "
    "combination of two cross-entropy losses (Equations 28-29) that preserve the key margin "
    "property: on the source, $f$ is trained with standard cross-entropy $L$ and $f'$ with "
    "$-\\log \\sigma_{h_f}$ (the pseudo-label given by $f$); on the target, $f'$ uses a modified "
    "cross-entropy $L' = \\log[1 - \\sigma_{h_f}(f'(\\psi(x_t)))]$ introduced by Goodfellow et al. "
    "(2014) to keep adversarial gradients stable. The full payoff $D_\\gamma$ (Equation 26) "
    "multiplies the source term by $\\gamma = \\exp(\\rho) > 1$, which downweights source examples "
    "where $f'$ already agrees with $f$ and concentrates the game on boundary cases - the "
    "operational meaning of the margin. Proposition 4.1 shows why this matters: with $\\gamma > "
    "1$, the global minimum forces the distributions together, and at equilibrium the composed "
    "confidence $\\sigma_{h_f} \\circ f'$ sits at $\\gamma/(1+\\gamma)$, so $\\gamma$ directly "
    "controls the margin the auxiliary classifier must attain.\n\n"
    "Implementation: ResNet-50 extractor, 2-layer width-1024 classifiers, SGD with Nesterov "
    "momentum 0.9, classifier learning rate 10 times the extractor's, $\\eta = 0.1$ throughout, "
    "$\\gamma \\in \\{2,3,4\\}$, and every number averaged over 5 runs. The authors describe the "
    "whole pipeline as seamlessly transforming theory into algorithm: the same quantity appears "
    "in the bound (Proposition 3.3) and in the loss (Equation 25).\n\n"
    "The evaluation protocol makes that claim testable: each benchmark reports per-task accuracies "
    "for six transfer directions (Office-31) or twelve (Office-Home), plus the synthetic-to-real "
    "VisDA-2017, and a sensitivity study sweeps $\\gamma$ from 1 to 6 on Office-31 (Table 4), so "
    "the margin weighting can be checked as the causal factor behind the accuracy gains rather "
    "than a tuning artifact. At inference time both the auxiliary classifier $f'$ and the "
    "gradient reversal machinery are discarded - only $h_f$ over the shared extractor ships, "
    "which keeps the deployed model identical in cost to a plain fine-tuned network."
)

P["pseudocode"] = (
    "Input: labeled source batch (x_s, y_s) ~ P_hat; unlabeled target batch x_t ~ Q_hat;\n"
    "       feature extractor psi (ResNet-50); classifiers f, f'; trade-off eta = 0.1;\n"
    "       margin weight gamma in {2, 3, 4}; softmax sigma.\n\n"
    "repeat until convergence:\n"
    "    z_s <- f(psi(x_s));  z_t <- f(psi(x_t));  z'_t <- f'(psi(x_t));  z'_s <- f'(psi(x_s))\n"
    "    L_src <- -log sigma_{y_s}(z_s)                          # source cross-entropy for f\n"
    "    L_t   <- log[1 - sigma_{h_f}(z'_t)]                     # modified CE for f' on target\n"
    "    L_s   <- -log sigma_{h_f}(z'_s)                         # CE of f' on source pseudo-labels\n"
    "    D_g   <- mean(L_t) - gamma * mean(L_s)                  # margin-weighted discrepancy\n\n"
    "    # max-player step (ascent on f' alone):\n"
    "    update f' to increase mean(L_t) - gamma * mean(L_s)\n"
    "    # min-player step (descent on f, psi through GRL):\n"
    "    update f to decrease mean(L_src) + eta * D_g\n"
    "    psi receives gradient of mean(L_src) + eta * D_g, REVERSED by GRL\n"
    "    # f' maximizes D_g: its own gradients on L_t, L_s are NOT reversed.\n\n"
    "return classifier h_f = argmax f(psi(.)) for target prediction"
)

P["walkthrough"] = [
    {"step": 1, "title": "Pretrain and split the model",
     "what": "Start from an ImageNet-pretrained ResNet-50 as shared extractor psi, plus two classifier heads f and f' over its features.",
     "why": "Both players of the minimax game see the same features, so the theory's shared hypothesis space F holds in practice."},
    {"step": 2, "title": "Train f on labeled source data",
     "what": "Apply standard cross-entropy $L = -\\log \\sigma_{y_s}(f(\\psi(x_s)))$ to labeled source batches.",
     "why": "This is the empirical source margin loss term of the bound; without it the min-player has nothing to minimize."},
    {"step": 3, "title": "Derive pseudo-labels h_f",
     "what": "For any example, h_f is the argmax class of f's scores - the hypothesis the bound is stated about.",
     "why": "MDD and all losses are defined relative to h_f, not to f' directly; f' plays against f's predictions."},
    {"step": 4, "title": "Compute the three cross-entropy losses",
     "what": "Source CE for f; $-\\log \\sigma_{h_f}(f'(\\psi(x_s)))$ for f' on source; modified CE $\\log[1 - \\sigma_{h_f}(f'(\\psi(x_t)))]$ for f' on target.",
     "why": "Margin losses vanish under SGD, so these CEs are surrogates that preserve the margin property the theory needs."},
    {"step": 5, "title": "Assemble D_gamma from source and target terms",
     "what": "D_gamma = mean target loss' minus gamma times mean source loss, with gamma in {2,3,4} and gamma = exp(rho).",
     "why": "The gamma weight downweights source points f' already gets right, pushing the game toward boundary cases."},
    {"step": 6, "title": "Maximize D_gamma through f'",
     "what": "f' updates its own gradients to increase D_gamma while f and psi do not play the max role.",
     "why": "MDD is a supremum over auxiliary scoring functions; f' is the learned approximator of that max-player."},
    {"step": 7, "title": "Minimize the total objective with GRL",
     "what": "f and psi minimize source CE + eta * D_gamma (eta = 0.1); the gradient reversal layer flips psi's gradient sign.",
     "why": "One backprop pass trains all parts: psi is pulled toward representations that defeat f', exactly the adversarial trick from DANN."},
    {"step": 8, "title": "Check the equilibrium, then deploy",
     "what": "Watch $\\sigma_{h_f} \\circ f'$ on target rise toward $\\gamma/(1+\\gamma)$ (dashed lines in Figure 2) while test accuracy climbs.",
     "why": "Proposition 4.1 predicts this fixed point; hitting it means P and Q are aligned and h_f transfers. Ship h_f alone."},
]

P["paper_figures"] = [
    {"file": "assets/figs/hml3165/fig1-adversarial-network.png",
     "label": "MDD adversarial network", "section": "method",
     "what_to_see": "Shared extractor psi feeding two classifiers: f minimized against source risk, f' maximized MDD, with the gradient reversal layer in between.",
     "caption": "Figure 1. The adversarial network for algorithm implementation."},
    {"file": "assets/figs/hml3165/fig2-training-curves.png",
     "label": "Accuracy and equilibrium for gamma", "section": "experiments",
     "what_to_see": "Test accuracy and empirical sigma-hf-of-f' on source and target during training for gamma in {1,2,4}; dashed lines mark gamma/(1+gamma).",
     "caption": "Figure 2. Test accuracy and empirical values of $\\sigma_{h_f} \\circ f'$ on transfer task D->A, where dashed lines indicate $\\gamma/(1+\\gamma)$."},
    {"file": "assets/figs/hml3165/fig3-mdd-curves.png",
     "label": "Discrepancy during training", "section": "experiments",
     "what_to_see": "MDD without minimization, plain discrepancy distance, and log-scaled 2-MDD and 4-MDD, showing how each quantity behaves as training proceeds.",
     "caption": "Figure 3. Empirical values of the margin disparity discrepancy (MDD) computed by auxiliary classifier f'."},
]

P["results_tables"] = [
    {"title": "Office-31: average accuracy over 6 transfer tasks (%)",
     "columns": ["Method", "A->W", "D->W", "W->D", "A->D", "D->A", "W->A", "Avg"],
     "rows": [
         ["MDD", "94.5", "98.4", "100.0", "93.5", "74.6", "72.2", "88.9"],
         ["CDAN", "-", "-", "-", "-", "-", "-", "87.7"],
         ["JAN", "-", "-", "-", "-", "-", "-", "84.3"],
         ["DANN", "-", "-", "-", "-", "-", "-", "82.2"],
         ["No adaptation", "-", "-", "-", "-", "-", "-", "76.1"],
     ],
     "source": "Table 1 and Section 5.1 (Office-31); MDD row is the paper's reported per-task scores."},
    {"title": "Office-Home: average accuracy over 12 transfer tasks (%)",
     "columns": ["Method", "Avg"],
     "rows": [
         ["MDD", "68.1"],
         ["CDAN", "65.8"],
         ["JAN", "58.3"],
         ["DANN", "57.6"],
         ["No adaptation", "46.1"],
     ],
     "source": "Table 2 and Section 5.1 (Office-Home)."},
    {"title": "VisDA-2017: synthetic-to-real accuracy (%)",
     "columns": ["Method", "Accuracy"],
     "rows": [
         ["MDD", "74.6"],
         ["CDAN", "70.0"],
         ["GTA", "69.5"],
         ["MCD", "69.2"],
         ["JAN", "61.6"],
     ],
     "source": "Table 3 and Section 5.1 (VisDA-2017)."},
    {"title": "Sensitivity to gamma on Office-31 (average over tasks, %)",
     "columns": ["gamma", "1", "2", "3", "4", "5", "6"],
     "rows": [
         ["Accuracy", "87.6", "88.1", "88.5", "88.9", "88.7", "88.6"],
     ],
     "source": "Table 4; gamma = 4 (88.9) is the best and is used for the headline Office-31 results."},
]

P["diagram"] = {"mermaid": """flowchart LR
    XS[Labeled source batch] --> PSI[Shared extractor psi]
    XT[Unlabeled target batch] --> PSI
    PSI --> GRL[Gradient reversal layer]
    GRL --> F[Classifier f]
    GRL --> FP[Classifier f']
    F -->|minimize| E[Source risk E of P-hat]
    F -->|pseudo-labels h_f| FP
    FP -->|maximize| D[Margin-weighted discrepancy D_gamma]
    D -->|eta = 0.1 added to objective| F
    F --> OUT[Deploy h_f = argmax f on target]"""}

P["glossary"] = [
    {"term": "Scoring function f", "explanation": "A multi-class score vector f(x); its argmax h_f is the classifier the theory bounds and the model finally deployed."},
    {"term": "Margin (Eq 3)", "explanation": "rho_f(x,y) = half the gap between the true-class score and the best wrong-class score; positive when f is correct with room to spare."},
    {"term": "Margin loss", "explanation": "Phi-rho applied to the margin: small when the margin is large, i.e. a loss that rewards confident correct predictions."},
    {"term": "Disparity", "explanation": "Average margin loss of one hypothesis on one domain - the building block both discrepancy measures compare across domains."},
    {"term": "Discrepancy distance (Def 3.1)", "explanation": "How much harder the target is than the source for the best alternative hypothesis h', using 0-1 losses; the classical DA measure."},
    {"term": "MDD (Def 3.2)", "explanation": "Margin disparity discrepancy: the same sup-over-alternatives comparison but with margin losses and scoring functions, matching what deep nets optimize."},
    {"term": "Adaptability lambda", "explanation": "min over f* of source margin error plus target margin error - an irreducible term any single hypothesis must pay."},
    {"term": "Auxiliary classifier f'", "explanation": "A second head trained to maximize MDD; it plays the sup-player of Definition 3.2 and only exists during training."},
    {"term": "Gradient reversal layer (GRL)", "explanation": "Identity in the forward pass, negates gradients in the backward pass (Ganin & Lempitsky 2015), letting one pass train both players."},
    {"term": "gamma weighting", "explanation": "Multiplier gamma = exp(rho) > 1 on the source term of D_gamma, downweighting examples f' already classifies correctly."},
    {"term": "Equilibrium value gamma/(1+gamma)", "explanation": "The confidence sigma-hf-of-f' converges to at the global minimum of D_gamma (Prop 4.1), e.g. 4/5 for gamma = 4."},
    {"term": "Modified cross-entropy L'", "explanation": "log[1 - sigma-hf(f'(x_t))] from Goodfellow et al. 2014; a stable adversarial loss for f' on target data."},
]

P["self_check"] = [
    {"q": "Why is MDD asymmetric while the classical discrepancy distance is symmetric?",
     "a": "MDD anchors the comparison at the trained hypothesis f and its predictions h_f: it asks how much harder the target is for models that trust f. Swapping the domains gives a different supremum, so the measure is one-directional."},
    {"q": "What breaks if you use gamma = 1 in D_gamma?",
     "a": "You lose the margin weighting: source examples f' already classifies correctly still count fully, diluting the game's focus on boundary cases, and Proposition 4.1's equilibrium at gamma/(1+gamma) degrades toward the trivial 1/2 alignment. The ablation shows the cost: gamma = 1 averages 87.6 vs 88.9 for gamma = 4 on Office-31."},
    {"q": "Why is the margin loss never actually optimized, and what replaces it?",
     "a": "Hinge-type and multiclass margin losses vanish under SGD, especially through representation learning. Two cross-entropy losses (Eq 28-29), one modified per Goodfellow et al., act as surrogates that preserve the margin property MDD's bound relies on."},
]

P["discussion_questions"] = [
    "The bound's adaptability term lambda is never computed or minimized. What would a practical estimate of lambda tell you about when MDD can and cannot close a gap?",
    "MDD assumes shared label space and a shared feature extractor. Which realistic adaptations (e.g. partial DA with outlier classes, or open-set recognition) break the shared-hypothesis-space assumption, and how?",
    "f' maximizes D_gamma only through its own gradients while psi is pulled the other way. Would alternating optimization or a shared-parameter f = f' game be more stable, and what would the theory lose?",
    "gamma controls the equilibrium confidence gamma/(1+gamma). Is there a data-driven way to set gamma - say from the observed source margin distribution - instead of the paper's grid over {2,3,4}?",
]

P["toy_example"] = (
    "TOY SETUP (all numbers invented): 3 classes, source point x_s and target point x_t. "
    "Scoring function f scores x_s as (2.0, 0.5, 0.1), so h_f(x_s) = class 1 and margin "
    "rho = (2.0-0.5)/2 = 0.75. Auxiliary f' scores x_t as (0.4, 0.35, 0.3): near-tie scores "
    "mean the target margin disparity is large - the target is harder for f'-like models. "
    "Disparity on the source is small (f' can follow h_f there), so MDD is positive: domain "
    "gap. With gamma = 2 (toy value), the source term is doubled in D_gamma, pushing training "
    "to fix source-side weaknesses f' exploits. At equilibrium the paper predicts "
    "sigma-hf-of-f' = gamma/(1+gamma) = 2/3 (toy prediction, Prop 4.1). As MDD shrinks during "
    "training, f' can no longer find a hypothesis doing better on target than source - the gap "
    "the bound charges has shrunk."
)

OUT = pathlib.Path("data/papers/ml/mdd-icml2019.json")
OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(P, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("wrote", OUT, len(json.dumps(P)), "bytes")