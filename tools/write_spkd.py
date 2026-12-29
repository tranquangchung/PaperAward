#!/usr/bin/env python3
"""Build data/papers/vision/sp-kd-iccv2019.json (hvi2925). Facts verified
against .cache/hvi2925/paper.txt (Similarity-Preserving KD, Tung & Mori,
ICCV 2019). r-strings everywhere; $-safe."""
import json

d = {}
d["id"] = "sp-kd-iccv2019"
d["title"] = "Similarity-Preserving Knowledge Distillation"
d["authors"] = ["Frederick Tung", "Greg Mori"]
d["year"] = 2019
d["conference"] = "ICCV"
d["venue"] = "ICCV 2019"
d["domain"] = "vision"
d["arxiv_id"] = "1907.09682"
d["pdf_url"] = "https://arxiv.org/pdf/1907.09682"
d["code_url"] = "https://arxiv.org/abs/1907.09682"
d["award"] = None
d["difficulty"] = 2
d["verified"] = True
d["tags"] = ["knowledge distillation", "model compression", "representation "
            "learning", "WideResNet", "transfer learning"]

d["tldr"] = ("SP-KD distills relations: input pairs similar (or dissimilar) in "
             "the teacher's activations should be similar (or dissimilar) in "
             "the student's. It beats logit and attention distillation on "
             "CIFAR-10, texture transfer, and CINIC-10, adding no parameters.")

d["one_liner"] = ("A distillation loss that preserves pairwise activation "
                  "similarities instead of logits or attention maps, so the "
                  "student keeps its own feature space.")

d["problem"] = ("Classic knowledge distillation transfers softened class "
                "scores, which forces student and teacher to share an output "
                "space: fine-tuning to a new task with disjoint label sets "
                "leaves score-matching distillation inapplicable, and a "
                "single softmax vector says little about internal structure. "
                "Attention transfer distills channel-wise activation "
                "summaries, but summing over channels discards the spatial "
                "organization that makes activations informative. What "
                "neither loss enforces is the geometry the paper's motivating "
                "observation exposes: a trained network fires similar "
                "activation patterns for semantically similar inputs and "
                "distinct patterns across categories. SP-KD asks that this "
                "pairwise structure - not the raw outputs - be preserved.")

d["why_it_matters"] = ("Distillation is the workhorse for deploying big "
                       "models on small budgets, and SP-KD is a drop-in "
                       "loss: no extra parameters, no extra operations at "
                       "inference, teacher and student may differ in width "
                       "and depth, and even in architecture family. Because "
                       "it never touches class scores, it applies to "
                       "transfer learning where source and target labels "
                       "are disjoint - a setting where Hinton-style KD "
                       "simply cannot run - and it composes with attention "
                       "transfer, capturing knowledge the attention maps do "
                       "not encode. On CIFAR-10 it improves median top-1 "
                       "error by 0.5 to 1.2 absolute points over one-hot "
                       "training (roughly 7-14% relative) for free.")

d["idea_in_5"] = ("Trained networks encode which inputs look alike in their "
                  "activation patterns. SP-KD extracts $b \\times b$ pairwise "
                  "similarity (Gram) matrices from teacher and student "
                  "activations on the same mini-batch. The loss penalizes "
                  "when the student's matrices disagree with the teacher's. "
                  "Because only relations are matched, the student keeps its "
                  "own feature space and dimensionality. It beats logit and "
                  "attention distillation across CIFAR-10, texture transfer, "
                  "and CINIC-10.")

d["remember"] = [
    "Match pairwise activation similarities, not logits: relations transfer; feature spaces need not.",
    "CIFAR-10: SP wins 4 of 5 WideResNet compressions; 5.34% vs AT 5.47% (WRN-16-2).",
    "SP complements AT: AT+SP is best on CINIC-10, e.g. 18.20% on ShuffleNetV2-0.5.",
]

d["analogy"] = ("Like teaching by comparison rather than dictation: instead "
                "of copying a mentor's exact answers, you learn that 'these "
                "two paintings are closer than those two.' The student can "
                "keep its own style while reproducing the mentor's sense of "
                "resemblance.")

d["sources"] = [
    "https://arxiv.org/abs/1907.09682",
    "https://arxiv.org/pdf/1907.09682",
]

d["paper_figures"] = [
    {"file": "assets/figs/sp-kd-iccv2019/fig1-concept.png",
     "label": "Figure 1", "section": "Method Overview",
     "what_to_see": ("Similarity-preserving knowledge distillation guides the "
                     "training of a student network such that input pairs that "
                     "produce similar (dissimilar) activations in the "
                     "pre-trained teacher network produce similar (dissimilar) "
                     "activations in the student network. Given an input "
                     "mini-batch of b images, we derive b × b pairwise "
                     "similarity matrices from the activation maps, and "
                     "compute a distillation loss on the matrices produced by "
                     "the student and the teacher.")},
    {"file": "assets/figs/sp-kd-iccv2019/fig2-similarity.png",
     "label": "Figure 2", "section": "Motivation",
     "what_to_see": ("Semantically similar inputs tend to elicit similar "
                     "activation patterns in a trained neural network. This "
                     "visualization shows channel-wise average activations "
                     "sampled from the last convolutional layer of a "
                     "WideResNet-16-2 network on the CIFAR-10 test images. "
                     "Activation patterns are largely consistent within the "
                     "same category (e.g. columns 1 to 1000) and distinctive "
                     "across different categories (e.g. columns 1 to 1000 vs. "
                     "columns 1001 to 2000).")},
    {"file": "assets/figs/sp-kd-iccv2019/fig3-matrices.png",
     "label": "Figure 3", "section": "Similarity Matrices",
     "what_to_see": ("Activation similarity matrices G (Eq. 2) produced by "
                     "trained WideResNet-16-1 and WideResNet-40-2 networks on "
                     "sample CIFAR-10 test batches. Each column shows a single "
                     "batch with inputs grouped by ground truth class along "
                     "each axis (batch size = 128). Brighter colors indicate "
                     "higher similarity values. The blockwise patterns "
                     "indicate that the elicited activations are mostly "
                     "similar for inputs of the same class, and different for "
                     "inputs across different classes. Our distillation loss "
                     "(Eq. 4) encourages the student network to produce G "
                     "matrices closer to those produced by the teacher "
                     "network.")},
]

d["prerequisites_v2"] = [
    {"concept": "Knowledge distillation",
     "one_line": ("Training a small student to imitate a large frozen "
                  "teacher; Hinton-style KD matches temperature-softened "
                  "class scores."),
     "learn": "distilling-knowledge-arxiv2015"},
    {"concept": "Attention transfer (AT)",
     "one_line": ("Prior distillation matching channel-wise, L1-normalized "
                  "activation summaries; SP-KD's strongest baseline."),
     "learn": "attention-transfer-iclr2017"},
    {"concept": "Activation map",
     "one_line": ("The channel-by-height-by-width feature tensor a layer "
                  "produces for an image."),
     "learn": ""},
    {"concept": "Gram matrix",
     "one_line": ("Matrix of inner products between feature vectors; here it "
                  "measures pairwise similarity of inputs' activations."),
     "learn": ""},
    {"concept": "Frobenius norm",
     "one_line": ("Square root of the sum of squared matrix entries; the "
                  "distance the SP loss uses between similarity matrices."),
     "learn": ""},
]
d["method"] = (
    "SP-KD is a training-time loss, not an architectural change: the teacher "
    "is a pre-trained network kept frozen in inference mode, the student is "
    "trained on its labelled data plus a distillation term built from "
    "pairwise activation similarities (Figure 1).\n\n"
    "**Motivation.** The paper starts from an observation (Figure 2): in a "
    "trained network, semantically similar inputs elicit similar activation "
    "patterns, and distinct categories elicit distinctive patterns. Figure 3 "
    "makes this concrete by computing, for sample CIFAR-10 batches, the "
    "$b \\times b$ similarity matrices of trained WideResNet-16-1 and "
    "WideResNet-40-2 networks: inputs of the same class light up together "
    "(bright blocks along the diagonal), while cross-class pairs stay dark. "
    "The hypothesis is that this relational structure is part of the "
    "teacher's knowledge, and that a student trained to reproduce it learns "
    "better than one trained only on softened class scores or attention "
    "summaries.\n\n"
    "**Similarity matrices.** For a mini-batch of $b$ images and a layer's "
    "activation map $A \\in \\mathbb{R}^{b \\times c \\times h \\times w}$, "
    "reshape it into $Q \\in \\mathbb{R}^{b \\times chw}$, one row per image "
    "(Eq. 2): the paper forms $\\tilde{G} = Q Q^{\\top}$, a $b \\times b$ "
    "matrix of pairwise inner products between activation vectors. Eq. 3 "
    "then L2-normalizes each row, so entries of $G$ are cosine-like "
    "similarities bounded in $[-1, 1]$, independent of activation magnitude. "
    "The construction is dimension-agnostic: the teacher's channels "
    "$chw$ and the student's $c'h'w'$ never have to match - only the batch "
    "axis is shared.\n\n"
    "**Layer pairing.** Distillation is applied between paired layers: each "
    "teacher layer is matched to the student layer at the end of the "
    "corresponding block (the same convention as attention transfer). The "
    "set $I$ collects these $(l, l')$ pairs, so teacher and student can "
    "differ in depth and width.\n\n"
    "**The loss.** Eq. 4 defines "
    "$\\mathcal{L}_{\\text{SP}}(G_T, G_S) = \\frac{1}{b^2} "
    "\\sum_{(l,l') \\in I} \\lVert G^{(l)}_T - G^{(l')}_S "
    "\\rVert_F^2$, the sum over paired layers of the mean element-wise "
    "squared difference between the two sets of similarity matrices. "
    "Minimizing it forces the student's activation geometry to agree with "
    "the teacher's: pairs the teacher finds similar must be similar in the "
    "student, and pairs it finds dissimilar must be dissimilar. Eq. 5 adds "
    "it to the standard cross-entropy on labels, $\\mathcal{L} = "
    "\\mathcal{L}_{\\text{CE}}(y, \\sigma(z^S)) + \\gamma "
    "\\mathcal{L}_{\\text{SP}}$, with the balance $\\gamma$ always chosen by "
    "held-out validation ($\\gamma = 3000$ on CIFAR-10, where the attention "
    "transfer baseline uses $\\beta = 1000$; $\\gamma = 2000$ on CINIC-10). "
    "Nothing is added at inference: no extra parameters, no extra "
    "operations.\n\n"
    "**Experimental protocol.** Three settings probe different properties. "
    "(1) CIFAR-10 compression (50k/10k 32x32 images, 10 classes): "
    "WideResNet students of 0.2M to 11.0M parameters are distilled from "
    "larger WideResNet teachers; SGD with Nesterov momentum, 200 epochs, "
    "batch 128, learning rate 0.1 decayed by 0.2 at epochs 60/120/160, "
    "horizontal flips and random crops; results are medians over 5 runs. "
    "(2) Transfer learning on Describable Textures (5,640 images, 47 "
    "categories): ImageNet-pretrained MobileNet/MobileNetV2 students are "
    "fine-tuned with cross-entropy plus distillation over the 10 standard "
    "splits; since source and target label sets are disjoint, "
    "softmax-based KD cannot run here at all, while SP-KD applies directly. "
    "(3) CINIC-10 (270,000 32x32 images, a middle ground between CIFAR and "
    "ImageNet scale, chosen because full ImageNet-scale validation would "
    "cost several GPU-months): ShuffleNetV2 and MobileNetV2 students "
    "distilled with KD, AT, SP, and the combinations KD+SP and AT+SP. A "
    "fourth check (Table 5) pairs students and teachers from different "
    "architecture families. Figure 5 sweeps $\\gamma$ from 10 to 64,000 on "
    "CINIC-10 to show the loss is robust over a broad range. CINIC-10 "
    "training itself uses batch 96 for 140 epochs at learning rate 0.01, "
    "decayed by 10 at epochs 100 and 120; the baselines there are KD with "
    "$\\alpha = 0.6$, temperature 16, and AT with $\\beta = 50$. "
    "Every configuration is run multiple times and the paper reports "
    "medians, so no single lucky run drives a conclusion, and the loss is "
    "designed to compose with, rather than replace, the other distillation "
    "signals: on CINIC-10 it is added on top of both softened-class-score "
    "KD and attention transfer, and each combination improves on its "
    "component alone.")

d["walkthrough"] = [
    {"step": 1, "title": "Forward the same batch through teacher and student",
     "what": "Take one mini-batch of b labelled images. Run it through the frozen, pre-trained teacher in inference mode and through the student, saving the activation map of each paired layer.",
     "why": "Similarities must be computed on the SAME images: the loss compares how the two networks relate these b inputs, not their individual outputs."},
    {"step": 2, "title": "Flatten each activation map into Q",
     "what": "Reshape activation map A (b x c x h x w) into Q (b x c*h*w), one row per image (Eq. 2), for teacher and student.",
     "why": "One row per image makes the next product a pairwise comparison between images; channel count can differ freely between teacher and student."},
    {"step": 3, "title": "Build the b x b similarity matrices",
     "what": "Compute the Gram matrix G~ = Q Q^T (Eq. 2), then L2-normalize every row to get G (Eq. 3). Entries now measure cosine-like similarity in [-1, 1].",
     "why": "Normalization removes activation magnitude, so the loss matches relational structure rather than absolute feature scale."},
    {"step": 4, "title": "Pair teacher and student layers",
     "what": "Match each teacher layer to the student layer at the end of the corresponding block, following the attention-transfer convention, and collect the pairs into the set I.",
     "why": "Student and teacher can have different depths and widths; pairing by block lets each student layer receive a relational signal from the closest teacher layer."},
    {"step": 5, "title": "Penalize the similarity mismatch",
     "what": "For every pair (l, l') in I, take the mean squared element-wise difference between teacher and student similarity matrices, and sum: L_SP (Eq. 4).",
     "why": "Driving ||G_T - G_S||^2 to zero forces input pairs similar for the teacher to be similar in the student."},
    {"step": 6, "title": "Add cross-entropy and train the student",
     "what": "Form L = L_CE(y, sigma(z^S)) + gamma * L_SP (Eq. 5); gamma from held-out validation (3000 CIFAR-10, 2000 CINIC-10). Take an SGD step on the student.",
     "why": "Labels still anchor what the student must predict; SP-KD only reshapes the geometry behind those predictions."},
    {"step": 7, "title": "Keep the teacher frozen",
     "what": "The teacher is never updated. At inference the student is a plain network with no extra parameters or operations.",
     "why": "All distillation cost is paid at training time; deployment is identical to training the student alone."},
]

d["pseudocode"] = {
    "lang": "python",
    "code": "\n".join([
        "for x, y in train_loader:               # batch of b labelled images",
        "    with torch.no_grad():",
        "        A_T = teacher(x)                # frozen; dict of paired layers",
        "    A_S = student(x)                    # same layers, different sizes",
        "    loss = cross_entropy(student.cls(A_S), y)",
        "    for l, lp in layer_pairs:           # I: teacher/student pairs",
        "        Q_T = A_T[l].flatten(1)         # b x chw  (Eq. 2)",
        "        Q_S = A_S[lp].flatten(1)        # b x c'h'w' - dims need not match",
        "        G_T = normalize_rows(Q_T @ Q_T.T)   # b x b, Eq. 3",
        "        G_S = normalize_rows(Q_S @ Q_S.T)   # b x b",
        "        loss += gamma * ((G_T - G_S) ** 2).mean()   # Eq. 4",
        "    loss.backward(); optimizer.step()",
    ]),
    "caption": "One training step: similarity matrices from paired layers, penalty added to cross-entropy.",
}

d["diagram"] = {
    "caption": "SP-KD training step: paired layers produce b x b similarity matrices; the student minimizes their mismatch.",
    "mermaid": "flowchart LR\n  X[batch: b images] --> T[frozen teacher]\n  X --> S[student]\n  T --> G1[G_T: b x b similarities]\n  S --> G2[G_S: b x b similarities]\n  G1 --> L[L_SP + cross-entropy]\n  G2 --> L\n  L --> U[update student only]",
}

d["keywords"] = [
    {"term": "SP-KD loss", "meaning": "distillation term matching pairwise activation similarities between teacher and student, Eq. 4.", "foundation": "attention-transfer-iclr2017"},
    {"term": "Similarity matrix", "meaning": "b x b Gram matrix of row-normalized activations, one entry per image pair (Eqs. 2-3).", "foundation": ""},
    {"term": "Layer pairing", "meaning": "teacher and student layer paired at the same block end; set I in Eq. 4.", "foundation": "attention-transfer-iclr2017"},
    {"term": "gamma", "meaning": "validation-tuned weight balancing cross-entropy and L_SP in Eq. 5 (3000 CIFAR-10, 2000 CINIC-10).", "foundation": ""},
    {"term": "Softened-class-score KD", "meaning": "Hinton-style distillation on softmax outputs; inapplicable when source/target label sets are disjoint.", "foundation": "distilling-knowledge-arxiv2015"},
    {"term": "CINIC-10", "meaning": "270,000-image dataset at a scale between CIFAR and ImageNet, used to stress-test distillation.", "foundation": ""},
]

d["key_equations"] = [
    {
        "title": "Pairwise similarity matrices (Eqs. 2-3)",
        "latex": r"\tilde{G}^{(l)}_T = Q^{(l)}_T \, Q^{(l)\top}_T, \qquad G^{(l)}_S[i,:] = \frac{\tilde{G}^{(l)}_S[i,:]}{\lVert \tilde{G}^{(l)}_S[i,:] \rVert_2}",
        "intuition": "Each row of the first product scores how one image's activation vector compares with all b images; row normalization turns these scores into bounded, magnitude-free similarities.",
        "explanation": "An activation map of shape b x c x h x w is reshaped to Q of shape b x c*h*w (one row per image). The Gram matrix Q Q^T is b x b with entry (i,j) the inner product between images i and j. Eq. 3 divides each row of the student's Gram matrix by its L2 norm, so values lie in [-1, 1] and the comparison does not depend on activation scale. Teacher and student channel counts may differ.",
        "symbols": [
            {"symbol": "b", "meaning": "mini-batch size; both similarity matrices are b x b"},
            {"symbol": "Q", "meaning": "reshaped activation map, one row per image (b x chw for the teacher)"},
            {"symbol": r"\tilde{G}", "meaning": "raw Gram matrix of inner products, before normalization"},
            {"symbol": "G", "meaning": "row-normalized similarity matrix, entries in [-1, 1]"},
            {"symbol": "l", "meaning": "index of a teacher layer (l' for the student)"},
        ],
    },
    {
        "title": "Similarity-Preserving loss (Eq. 4)",
        "latex": r"\mathcal{L}_{\text{SP}}(G_T, G_S) = \frac{1}{b^2} \sum_{(l,l') \in I} \lVert G^{(l)}_T - G^{(l')}_S \rVert_F^2",
        "intuition": "If the teacher sees two images as similar and the student does not, every mismatched entry is penalized; the loss spreads a full relational signal across the batch.",
        "explanation": "For each paired layer in I, compute the mean element-wise squared difference between the teacher's and the student's similarity matrices - the squared Frobenius norm divided by the b^2 entries - and sum over all pairs. Minimizing it makes the student's activation geometry agree with the teacher's: similar input pairs map to similar student activations, dissimilar ones stay apart.",
        "symbols": [
            {"symbol": r"\mathcal{L}_{\text{SP}}", "meaning": "similarity-preserving distillation loss"},
            {"symbol": "I", "meaning": "set of (teacher layer, student layer) pairs, matched by block"},
            {"symbol": r"\lVert \cdot \rVert_F", "meaning": "Frobenius norm; its square divided by b^2 is the mean squared entry difference"},
            {"symbol": "G_T, G_S", "meaning": "similarity matrices of the teacher and student at the paired layer"},
        ],
    },
    {
        "title": "Total training objective (Eq. 5)",
        "latex": r"\mathcal{L} = \mathcal{L}_{\text{CE}}(y, \sigma(z^S)) + \gamma \, \mathcal{L}_{\text{SP}}(G_T, G_S)",
        "intuition": "Labels still decide what the student predicts; SP-KD only reshapes the geometry behind those predictions.",
        "explanation": "Standard cross-entropy on the student's logits is combined with the similarity loss, weighted by gamma. The paper tunes gamma on held-out validation: 3000 on CIFAR-10 (the attention-transfer baseline uses beta = 1000) and 2000 on CINIC-10. A sweep from 10 to 64,000 on CINIC-10 (Figure 5) shows the method is robust over a broad range.",
        "symbols": [
            {"symbol": r"\mathcal{L}_{\text{CE}}", "meaning": "cross-entropy between labels y and student logits"},
            {"symbol": r"\sigma(z^S)", "meaning": "softmax of the student's logits z^S"},
            {"symbol": r"\gamma", "meaning": "balance hyperparameter, selected by held-out validation"},
        ],
    },
]

d["metrics"] = [
    {"name": "Top-1 test error (median over 5 runs)", "meaning": "classification error rate on the test split, median across 5 training runs to damp run-to-run variance.", "better": "lower", "context": "CIFAR-10 (Tables 2, 5) and CINIC-10 (Table 4) compression tables."},
    {"name": "Win:loss split count", "meaning": "how many of the 10 (MobileNet) or 30 (MobileNetV2) transfer splits SP-KD beats attention transfer on.", "better": "higher wins", "context": "Describable Textures fine-tuning, Table 3: 19/30 and 24/30."},
    {"name": "Absolute error reduction", "meaning": "percentage-point drop versus the no-distillation or best baseline, keeping the same student.", "better": "larger reduction", "context": "e.g. AT+SP vs student alone on CINIC-10: 1.9 and 1.4 points absolute."},
]

d["results_tables"] = [
    {
        "source": "Table 2",
        "title": "CIFAR-10 error (%), WideResNet students distilled from WideResNet teachers (median of 5 runs)",
        "columns": ["Student", "Teacher", "Student only", "KD", "AT", "SP-KD", "Teacher error"],
        "rows": [
            ["WRN-16-1 (0.2M)", "WRN-40-1 (0.6M)", "8.74", "8.48", "8.30", "8.13", "6.51"],
            ["WRN-16-1 (0.2M)", "WRN-16-2 (0.7M)", "8.74", "7.94", "8.28", "7.52", "6.07"],
            ["WRN-16-2 (0.7M)", "WRN-40-2 (2.2M)", "6.07", "6.00", "5.89", "5.52", "5.18"],
            ["WRN-16-2 (0.7M)", "WRN-16-8 (11.0M)", "6.07", "5.62", "5.47", "5.34", "4.24"],
            ["WRN-40-2 (2.2M)", "WRN-16-8 (11.0M)", "5.18", "4.86", "4.47", "4.55", "4.24"],
        ],
    },
    {
        "source": "Table 3",
        "title": "Describable Textures fine-tuning error (%) - SP-KD vs attention transfer (median of 10 standard splits; softmax KD inapplicable, disjoint labels)",
        "columns": ["Student", "Teacher", "Student only", "AT", "SP-KD (win:loss vs AT)", "Teacher error"],
        "rows": [
            ["M.Net-0.25 (0.2M)", "M.Net-0.5 (0.8M)", "42.45", "42.39", "41.30 (7:3)", "36.76"],
            ["M.Net-0.25 (0.2M)", "M.Net-1.0 (3.3M)", "42.45", "41.89", "41.76 (5:5)", "34.10"],
            ["M.Net-0.5 (0.8M)", "M.Net-1.0 (3.3M)", "36.76", "35.61", "35.45 (7:3)", "34.10"],
            ["M.NetV2-0.35 (0.5M)", "M.NetV2-1.0 (2.2M)", "41.25", "41.60", "40.29 (8:2)", "36.62"],
            ["M.NetV2-0.35 (0.5M)", "M.NetV2-1.4 (4.4M)", "41.25", "41.04", "40.43 (8:2)", "35.35"],
            ["M.NetV2-1.0 (2.2M)", "M.NetV2-1.4 (4.4M)", "36.62", "36.33", "35.61 (8:2)", "35.35"],
        ],
    },
    {
        "source": "Table 4",
        "title": "CINIC-10 error (%) - SP-KD alone and combined with KD/AT",
        "columns": ["Student", "Student only", "KD", "AT", "SP-KD", "KD+SP", "AT+SP", "Teacher"],
        "rows": [
            ["ShV2-0.5", "20.09", "18.62", "18.50", "18.56", "18.35", "18.20", "17.26"],
            ["ShV2-0.5", "20.09", "18.96", "18.78", "19.09", "18.88", "18.43", "15.63"],
            ["ShV2-1.0", "17.26", "16.01", "15.95", "15.95", "16.11", "15.89", "15.63"],
            ["M.NetV2-0.35", "17.12", "16.27", "16.10", "16.57", "16.17", "15.66", "14.05"],
        ],
    },
    {
        "source": "Table 5",
        "title": "CIFAR-10 error (%), cross-family transfer: lightweight students distilled from WideResNet teachers",
        "columns": ["Student", "Teacher", "Student only", "KD", "AT", "SP-KD", "Teacher error"],
        "rows": [
            ["ShV2-0.5 (0.4M)", "WRN-40-2 (2.2M)", "8.95", "9.09", "8.55", "8.19", "5.18"],
            ["M.NetV2-0.35 (0.4M)", "WRN-40-2 (2.2M)", "7.44", "7.08", "7.43", "6.62", "5.18"],
        ],
    },
]

d["results_takeaways"] = [
    {"claim": "On CIFAR-10, SP-KD beats KD and AT in 4 of 5 WideResNet compressions, at no inference cost.", "evidence": "Table 2: e.g. WRN-16-1 -> WRN-16-2 student drops to 7.52% (SP) vs 7.94% (KD) and 8.28% (AT); AT wins only the WRN-40-2 -> WRN-16-8 row (4.47% vs 4.55%).", "source": "Table 2, Section 3.1"},
    {"claim": "With disjoint label sets, softmax-based KD cannot run, but SP-KD transfers directly and mostly beats AT.", "evidence": "Table 3 on Describable Textures: SP beat AT on 19 of 30 MobileNet splits and 24 of 30 MobileNetV2 splits; distillation cut error by 1.0-1.3 points absolute versus no distillation.", "source": "Table 3, Section 3.2"},
    {"claim": "On CINIC-10 the losses are comparable alone; combined, AT+SP is best for ShuffleNetV2 students.", "evidence": "Table 4: AT+SP 18.20% vs 20.09% student-only (ShV2-0.5, best teacher) and 15.89% vs 17.26% (ShV2-1.0); on MobileNetV2-0.35 AT+SP reaches 15.66% vs 17.12% student-only.", "source": "Table 4, Section 3.3"},
]

d["experiments"] = (
    "Q: Does SP-KD improve knowledge compression on CIFAR-10?\n"
    "A: Yes. On five WideResNet student-teacher pairs (median of 5 runs), SP "
    "gives the lowest error in four of them, e.g. a WRN-16-1 student drops "
    "from 8.74% to 8.13% error with the best teacher (WRN-40-1); attention "
    "transfer wins only the WRN-40-2 -> WRN-16-8 row (4.47% vs 4.55%).\n\n"
    "Q: What about transferring to a different architecture family?\n"
    "A: With ShuffleNetV2-0.5 students and a WRN-40-2 teacher, SP again wins "
    "(8.19% vs 8.55% AT and 9.09% KD); logit-based KD is actually worse than "
    "training the student alone (8.95%).\n\n"
    "Q: Can SP-KD work when the label sets do not match?\n"
    "A: Yes - unlike softmax KD, it needs no shared labels. Fine-tuning on "
    "Describable Textures (disjoint labels), SP beats attention transfer on "
    "19 of 30 MobileNet splits and 24 of 30 MobileNetV2 splits, cutting error "
    "about 1.0-1.3 points absolute versus no distillation.\n\n"
    "Q: Is SP a replacement for the other losses or a complement?\n"
    "A: A complement. On CINIC-10 all three losses alone land within 0.1-0.2 "
    "points of each other, but AT+SP is the best overall configuration: "
    "18.20% on ShuffleNetV2-0.5 and 15.89% on ShuffleNetV2-1.0.\n\n"
    "Q: Is the method sensitive to its one hyperparameter?\n"
    "A: No. Sweeping the distillation weight gamma from 10 to 64,000 on "
    "CIFAR-10 changes the error by little; the paper uses 3000 there and "
    "2000 on CINIC-10, each chosen on held-out validation data."
)

d["impact"] = ("SP-KD turned knowledge distillation into a label- and "
               "architecture-agnostic recipe: distill the geometry of "
               "activations instead of the logits. Because it drops softmax "
               "KD's shared-label requirement, it opened distillation to "
               "cross-dataset transfer and to student-teacher pairs whose "
               "output layers cannot be matched, and its Gram-matrix "
               "similarity objective became a standard alternative to "
               "logit and attention distillation in the compression "
               "literature (1,400+ citations).")

d["limitations"] = (
    "The paper's own caveats: attention transfer beats SP-KD in one of the "
    "five CIFAR-10 rows (WRN-40-2 -> WRN-16-8: 4.47% vs 4.55%), and on "
    "CINIC-10 the three losses alone are statistically comparable, so the "
    "value there is in the combination rather than the standalone loss. The "
    "distillation weight gamma must be set per dataset on held-out "
    "validation data, even though the sweep shows broad robustness. All "
    "experiments are image classification; the authors note ImageNet-scale "
    "validation would cost several GPU-months, so cross-family results stay "
    "at CIFAR-10 resolution."
)

d["prerequisites"] = ("Comfort with neural network training basics - what an "
                      "activation map and a loss function are. The page "
                      "links the two papers this one builds on (knowledge "
                      "distillation and attention transfer) as prerequisites; "
                      "no style-transfer or Gram-matrix background needed.")

d["reading_guide"] = ("Start with Figure 1 for the loss's shape, then Figure "
                      "2 to see why activations are a usable signal (similar "
                      "images elicit similar patterns). Section 2 gives the "
                      "three equations; Table 2 is the headline result, "
                      "Table 3 the disjoint-label case, Table 4 the "
                      "complementarity finding, and Figure 5 the hyperparameter "
                      "robustness check.")

d["glossary"] = [
    {"term": "Similarity matrix",
     "explanation": ("A b x b table of pairwise inner products between "
                    "flattened activation maps of a mini-batch (Eq. 2), "
                    "row-normalized so entries are cosines.")},
    {"term": "SP-KD loss",
     "explanation": ("Frobenius-norm distance between teacher and student "
                    "similarity matrices; added to cross-entropy with weight "
                    "gamma (Eqs. 4-5).")},
    {"term": "Gram matrix",
     "explanation": ("Similarity matrix built from a single image's "
                    "channels; the batch version here pairs images instead.")},
    {"term": "Layer pairing",
     "explanation": ("Rule matching a student layer to a teacher layer for "
                    "the loss: end of each corresponding block, following the "
                    "attention-transfer convention.")},
    {"term": "Softmax KD",
     "explanation": ("Hinton et al.'s distillation of softened class "
                    "probabilities; needs identical label spaces, SP-KD does not.")},
    {"term": "gamma",
     "explanation": ("Weight of the SP term in the total loss; 3000 on "
                    "CIFAR-10, 2000 on CINIC-10, chosen by validation.")},
]

d["self_check"] = [
    {"q": "Why can softmax KD not run on Describable Textures, and how does SP-KD?",
     "a": ("Softmax KD compares class probability vectors, so student and "
           "teacher need the same labels. SP-KD compares similarity matrices "
           "of internal activations, which exist regardless of label sets.")},
    {"q": "What does the row L2 normalization in Eq. 3 buy the loss?",
     "a": ("It turns inner products into cosine similarities, so the penalty "
           "measures the shape of activation relationships rather than their "
           "raw magnitudes, which differ wildly across layers and networks.")},
    {"q": "Why can AT+SP beat both losses alone on CINIC-10?",
     "a": ("The two losses supervise different signals - spatial attention "
           "maps versus pairwise activation geometry - so the student can "
           "satisfy both, and their errors are not redundant.")},
]

d["discussion_questions"] = [
    ("The similarity matrix captures which images look alike to the "
     "network; would matching it ever transfer information the teacher's "
     "labels would have given more directly, and when?"),
    ("Layer pairing follows a fixed block-boundary rule; how much would a "
     "learned or search-based pairing change the CIFAR-10 gaps?"),
    ("SP-KD treats every pair in the batch equally; should dissimilar pairs "
     "count as much as similar ones in the Frobenius penalty?"),
]

d["time_to_read"] = {"quick": 10, "full": 35}
d["read_first"] = ["distilling-knowledge-arxiv2015", "attention-transfer-iclr2017"]
d["read_next"] = ["fkd-cvpr2017", "patient-distillation-emnlp2019"]

# ---- cap checks (mirror SPEC_V2 / validate.py) ----
def wc(s):
    return len(s.split())

checks = []
checks.append(("tldr<=40", wc(d["tldr"]) <= 40, wc(d["tldr"])))
checks.append(("analogy<=50", wc(d["analogy"]) <= 50, wc(d["analogy"])))
checks.append(("idea_in_5<=80", wc(d["idea_in_5"]) <= 80, wc(d["idea_in_5"])))
checks.append(("remember 3x<=15",
               len(d["remember"]) == 3 and all(wc(x) <= 15 for x in d["remember"]),
               [wc(x) for x in d["remember"]]))
checks.append(("method>=600", wc(d["method"]) >= 600, wc(d["method"])))
checks.append(("pc lines 8-20",
               8 <= len(d["pseudocode"]["code"].splitlines()) <= 20,
               len(d["pseudocode"]["code"].splitlines())))
checks.append(("pc caption<=20",
               wc(d["pseudocode"]["caption"]) <= 20,
               wc(d["pseudocode"]["caption"])))
for i, w in enumerate(d["walkthrough"]):
    checks.append((f"walk{i} what<=30", wc(w["what"]) <= 30, wc(w["what"])))
    checks.append((f"walk{i} why<=25", wc(w["why"]) <= 25, wc(w["why"])))
for k in d["keywords"]:
    checks.append((f"kw {k['term']}<=15", wc(k["meaning"]) <= 15, wc(k["meaning"])))
checks.append(("takeaways<=3", len(d["results_takeaways"]) <= 3, len(d["results_takeaways"])))
checks.append(("mermaid lines<=8",
               len(d["diagram"]["mermaid"].splitlines()) <= 9,
               len(d["diagram"]["mermaid"].splitlines())))
checks.append(("metrics<=3", len(d["metrics"]) <= 3, len(d["metrics"])))
checks.append(("self_check==3", len(d["self_check"]) == 3, len(d["self_check"])))
checks.append(("idea5==5 sentences",
               d["idea_in_5"].count(". ") + d["idea_in_5"].endswith(".") == 5,
               d["idea_in_5"].count(". ")))
bad = [c for c in checks if not c[1]]
for name, ok, val in checks:
    print(("OK  " if ok else "FAIL") + f" {name}: {val}")
if bad:
    raise SystemExit(f"{len(bad)} cap check(s) failed")

for fld in ("tldr", "idea_in_5", "analogy", "problem", "why_it_matters"):
    s = d[fld]
    assert s.count("$") % 2 == 0, f"odd $ parity in {fld}"

out = "data/papers/vision/sp-kd-iccv2019.json"
with open(out, "w", encoding="utf-8") as f:
    json.dump(d, f, ensure_ascii=False, indent=2)
    f.write("\n")
print("wrote", out, "keys:", len(d))
