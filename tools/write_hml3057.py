#!/usr/bin/env python3
"""Build data/papers/ml/nag-sim-iclr2020.json (claim hml3057)."""
import json

p = {}
p["id"] = "nag-sim-iclr2020"
p["title"] = "Nesterov Accelerated Gradient and Scale Invariance for Adversarial Attacks"
p["authors"] = ["Jiadong Lin", "Chuanbiao Song", "Kun He", "Liwei Wang", "John E. Hopcroft"]
p["year"] = 2020
p["conference"] = "ICLR"
p["venue"] = "ICLR 2020"
p["domain"] = "ml"
p["arxiv_id"] = "1908.06281"
p["pdf_url"] = "https://arxiv.org/pdf/1908.06281"
p["sources"] = ["https://arxiv.org/abs/1908.06281"]
p["code_url"] = "https://github.com/JHL-HUST/SI-NI-FGSM"
p["award"] = None
p["difficulty"] = 3
p["time_to_read"] = {"quick": 10, "full": 30}
p["verified"] = True
p["tags"] = ["adversarial attacks", "transferability", "black-box", "Nesterov momentum",
             "scale invariance", "image classification", "security", "ImageNet"]

p["one_liner"] = ("Two plug-in tricks - a Nesterov look-ahead gradient and averaging loss over "
                  "downscaled copies - make adversarial examples transfer far better between "
                  "models.")

p["tldr"] = ("Iterative attacks overfit the surrogate model they are crafted on, so they fail on "
             "other models. NI-FGSM adds a Nesterov look-ahead step, SIM averages the loss over "
             "downscaled copies of the image; combined they reach 90%+ black-box success.")

p["problem"] = ("Deep image classifiers are fragile: adding a tiny, human-imperceptible "
                "perturbation to an image can flip the prediction. In the white-box setting the "
                "attacker has the model's gradients and can craft strong examples directly. In "
                "the black-box setting - the realistic one, since nobody ships their trained "
                "model - the attacker must craft the example on a surrogate model (or an "
                "ensemble) and hope it also fools the victim. That hope often fails: perturbations "
                "found by gradient methods tend to be finely tuned to the surrogate's own "
                "decision boundary, a kind of overfitting, and adversarially trained or "
                "defense-protected models are especially hard to fool. The paper's question: how "
                "can we make transferable adversarial examples without ever touching the victim "
                "model's weights?")

p["why_it_matters"] = ("Black-box attacks are the yardstick every defense is measured against. "
                       "If attacks transfer well, a defense that survives them is genuinely more "
                       "robust; if they do not, a defense may just be hiding. This paper's SI-NI "
                       "family became one of the standard black-box attack baselines: SI-NI-TI-DIM "
                       "hits 96% on an adversarially trained IncRes-v2 ensemble and averages 90.3% "
                       "across six advanced defenses, so papers proposing new defenses are now "
                       "expected to report numbers against it. It is also a clean example of two "
                       "orthogonal, cheap fixes - one from optimization theory, one from an "
                       "empirical property of convnets - stacking into a large gain.")

p["method"] = (
    "Setting. The attacker has an image $x$ with true label $y_{true}$, a perturbation budget "
    "$\\epsilon$, and access only to surrogate models (e.g. Inc-v3, Inc-v4, IncRes-v2, Res-101). "
    "The goal is an $x^{adv}$ within $\\|x^{adv}-x\\|_\\infty \\le \\epsilon$ that misleads models "
    "the attacker never queried. The baseline family is the fast gradient sign method (FGSM): one "
    "step $x^{adv} = x + \\epsilon \\cdot \\mathrm{sign}(\\nabla_x J(x, y_{true}))$. Iterating "
    "small steps (I-FGSM) is stronger, and MI-FGSM stabilises the direction by accumulating a "
    "momentum term. The paper improves this family along two independent axes.\n\n"
    "Axis 1: NI-FGSM, a Nesterov look-ahead. Standard momentum asks for the gradient at the "
    "current point. Nesterov accelerated gradient instead asks for the gradient at a point "
    "slightly ahead along the current momentum direction, which corrects the step before it is "
    "taken. Transplanted into iterative attacks (Eqs. 6-8), each iteration first 'jumps' from the "
    "current adversarial image to a look-ahead image $x_t^{nes} = x_t^{adv} + \\alpha \\mu g_t$, "
    "computes the (L1-normalised) gradient of the surrogate loss at that look-ahead image, folds "
    "it into the momentum $g_{t+1} = \\mu g_t + \\nabla J(x_t^{nes}, y_{true}) / "
    "\\|\\nabla J(x_t^{nes}, y_{true})\\|_1$, and updates with the sign step clipped to the "
    "budget. The gradient is now evaluated where the iterate is heading rather than where it is, "
    "so the step is less reactive to the surrogate's idiosyncratic local geometry - and, "
    "empirically (Fig. 2), NI-FGSM reaches higher success at the same iteration count or the same "
    "success with fewer iterations than MI-FGSM.\n\n"
    "Axis 2: SIM, scale invariance. The authors first observe that downsampling an image by "
    "integer factors roughly preserves the cross-entropy loss: over 1000 ImageNet images and scale "
    "factors from 0.1 to 2.0 (Fig. 1), the average loss of Inc-v3, Inc-v4, IncRes-v2 and Res-101 "
    "is flat and stable on scales in $[0.1, 1.3]$ and only grows beyond that. They call a "
    "transformation loss-preserving when it barely changes $J(T(x), y_{true})$, and note the "
    "training-time analogue: augmenting with such transformations is model augmentation $f'(x) = "
    "f(T(x))$. SIM exploits this at attack time (Eq. 9): instead of optimising the loss on the "
    "single image, optimise the average loss over $m$ downscaled copies, "
    "$S_i(x) = x/2^i$ for $i = 0, \\dots, m-1$. A perturbation that fools the image at several "
    "resolutions is less likely to have overfit one model's response to one pixel layout, so it "
    "transfers better. The authors are explicit that they assume the scale-invariant property "
    "holds within $[0.1, 1.3]$; with $m = 5$ copies the smallest scale is $1/16$ of the original, "
    "kept in range by average-pooling downsampling.\n\n"
    "Stacking. Neither axis subsumes the other, and both compose with prior transfer tricks: "
    "DIM (diverse inputs, random scale copies each iteration, applied with probability 0.5) and "
    "TIM (translation-invariant, convolving the gradient with a 7x7 Gaussian kernel). The "
    "combination SI-NI-FGSM (Algorithm 1) sets step size $\\alpha = \\epsilon / T$, starts with "
    "$g_0 = 0$, and in each of $T$ iterations: jumps to the look-ahead image, sums the gradients "
    "over the $m$ scale copies, averages them, folds into momentum, and takes the clipped sign "
    "step. Extensions are named SI-NI-DIM, SI-NI-TIM and SI-NI-TI-DIM.\n\n"
    "Protocol. Evaluation uses 1000 randomly picked ILSVRC-2012 validation images (one per class, "
    "1000 categories), $\\epsilon = 16$ on the 0-255 pixel scale, $T = 16$ iterations, "
    "$\\alpha = 1.6$, momentum decay $\\mu = 1.0$ (MI-FGSM's default), $m = 5$ scale copies. "
    "Success is measured as the fraction of images misclassified by each target model.\n\n"
    "Design details. Two choices keep the stack robust at negligible cost. First, momentum decay "
    "stays at MI-FGSM's default $\\mu = 1.0$, so the look-ahead is compared under identical "
    "momentum conditions - the gain comes from where the gradient is taken, not from a tuned "
    "decay. Second, SIM sums the surrogate gradients over the $m$ scale copies and averages them, "
    "rather than selecting a 'best' copy, so each iteration costs $m$ gradient evaluations per "
    "image: for $m = 5$, $T = 16$ that is 80 evaluations per image, still a single forward-backward "
    "batch on modern hardware. Attacks are untargeted, maximizing the true-label loss throughout. "
    "The paper also reports a white-box sanity check (Table 4): 100% attack success against all "
    "seven models studied, confirming that the transferability gains do not sacrifice white-box "
    "attack power."
)
p["keywords"] = [
    {"term": "Transferability", "meaning": "Chance an adversarial example also fools models it was never crafted on.", "foundation": "Adversarial examples"},
    {"term": "Surrogate model", "meaning": "The model the attacker can query, used to craft the perturbation.", "foundation": None},
    {"term": "NI-FGSM", "meaning": "Iterative FGSM with Nesterov look-ahead: gradient at the next point.", "foundation": "Nesterov accelerated gradient"},
    {"term": "SIM", "meaning": "Scale-Invariant attack Method: average loss over downscaled copies.", "foundation": None},
    {"term": "Scale-invariant property", "meaning": "Downsampling an image roughly preserves the classifier's loss.", "foundation": None},
    {"term": "MI-FGSM", "meaning": "Momentum iterative FGSM; the baseline NI-FGSM is compared against.", "foundation": None},
    {"term": "SI-NI-TI-DIM", "meaning": "Full stack: SIM + Nesterov + translation-invariant + diverse inputs.", "foundation": None},
    {"term": "Loss-preserving transformation", "meaning": "A transform that barely changes the model's loss on the image.", "foundation": None},
]

p["remember"] = [
    "NI-FGSM: take the gradient at the look-ahead point, not the current one.",
    "SIM: optimise average loss over m=5 downscaled copies of the image.",
    "SI-NI-TI-DIM averages 90.3% against six advanced defenses (Table 3).",
]

p["idea_in_5"] = (
    "Adversarial examples crafted on one model usually fail on another: the perturbation overfits the surrogate. "
    "The paper fixes this with two independent ingredients. "
    "First, NI-FGSM evaluates the gradient slightly ahead along the momentum direction, so steps ignore the surrogate's quirks. "
    "Second, SIM averages the loss over downscaled copies, since classifiers barely change their loss at scales 0.1-1.3, so the perturbation cannot overfit one resolution. "
    "Stacked, the combination reaches 96% black-box success against an adversarially trained ensemble."
)

p["analogy"] = (
    "An archer tuning shots to one windy range hits the bullseye only there. "
    "NI-FGSM aims slightly ahead of where the arrow is, correcting before the shot - like a Nesterov step. "
    "SIM practises the same target at several distances, so the technique works in any conditions, not one."
)

p["prerequisites"] = ("Gradient descent and momentum; the FGSM / I-FGSM / MI-FGSM family of iterative "
                      "white-box attacks; cross-entropy loss on softmax outputs; basic image "
                      "downsampling (average pooling). No knowledge of defenses is required.")

p["prerequisites_v2"] = [
    {"concept": "Fast Gradient Sign Method", "one_line": "One-step white-box attack moving along the loss gradient's sign.", "learn": "https://paperaward.github.io/paper/fgsm-iclr2015/"},
    {"concept": "Iterative FGSM (I-FGSM)", "one_line": "Many small gradient steps instead of one big one.", "learn": "https://paperaward.github.io/paper/kurakin-adversarial-iclr2017/"},
    {"concept": "PGD", "one_line": "Projected gradient descent: the strong iterative attack used to train defenses.", "learn": "https://paperaward.github.io/paper/madry-adversarial-iclr2018/"},
]

p["read_first"] = ["fgsm-iclr2015", "kurakin-adversarial-iclr2017", "madry-adversarial-iclr2018"]
p["read_next"] = ["ensemble-adversarial-iclr2018", "countering-adversarial-input-transformations-arxiv2017", "ensemble-distillation-nips2020"]

p["reading_guide"] = ("Read Section 3 first: Eqs. 5-8 define NI-FGSM in six lines once you know "
                      "MI-FGSM. Section 4.2 plus Fig. 1 is the SIM discovery - look at the flat "
                      "loss curve before reading Eq. 9. Tables 1-3 are the payoff; Table 3 "
                      "(advanced defenses) is the most-cited result. Skim Section 4.6 for the "
                      "NI-vs-MI iteration analysis.")

p["metrics"] = [
    {"name": "Black-box attack success rate (%)", "meaning": "Fraction of attacked images the victim model misclassifies.", "better": "higher", "context": "1000 ImageNet validation images, one per class; L-inf budget epsilon = 16 (0-255 scale); victim models never queried during crafting."},
    {"name": "Average cross-entropy loss vs. scale", "meaning": "Loss on 1000 images after downscaling the input by a factor.", "better": "stable", "context": "Scales 0.1-2.0 in steps of 0.1 (Fig. 1); the flat region [0.1, 1.3] motivates SIM."},
    {"name": "Iteration budget T", "meaning": "Number of gradient steps spent crafting one example.", "better": "lower at equal success", "context": "All main experiments use T = 16; Fig. 2 compares NI- vs MI-FGSM across 4-16 iterations."},
]

p["results_takeaways"] = [
    {"claim": "SIM extensions improve black-box success over their baselines by 10%-35% under the single-model setting.", "evidence": "Table 1: crafting on Inc-v3, SI-NI-TIM lifts IncRes-v2ens from 12.9% (TIM) to 33.5%.", "source": "paper Section 4.3, Table 1"},
    {"claim": "SI-NI-TI-DIM fools adversarially trained models at near white-box rates.", "evidence": "Table 2: 96.0%, 94.3%, 90.3% on Inc-v3ens3, Inc-v3ens4, IncRes-v2ens; average 93.5% over those three models.", "source": "paper Section 4.4, Table 2"},
    {"claim": "The stack averages 90.3% across six advanced defenses, far above baselines.", "evidence": "Table 3: vs MI-FGSM 38.9% and TI-DIM 75.6%; hardest defense is RS at 71.4%.", "source": "paper Section 4.5, Table 3"},
]

p["key_equations"] = [
    {
        "name": "Nesterov accelerated gradient (Eq. 5)",
        "latex": "v_{t+1} = \\mu v_t + \\nabla_{\\theta_t} J(\\theta_t - \\alpha \\mu v_t), \\quad \\theta_{t+1} = \\theta_t - \\alpha v_{t+1}",
        "explanation": "Momentum accumulates $v_{t+1}$, but the gradient is evaluated at the look-ahead point $\\theta_t - \\alpha \\mu v_t$ - a short jump along the current momentum - so the update corrects for where the iterate is heading instead of where it has been.",
        "intuition": "A skier leaning into the coming turn, not the one just made: steer by where you are going, not where you are.",
        "symbols": [
            {"symbol": "$\\theta_t$", "meaning": "parameters (here: the perturbed image) at iteration $t$"},
            {"symbol": "$J$", "meaning": "the model's loss for the true label"},
            {"symbol": "$v_t$", "meaning": "momentum accumulator at iteration $t$"},
            {"symbol": "$\\mu$", "meaning": "momentum decay (1.0 in the experiments)"},
            {"symbol": "$\\alpha$", "meaning": "step size ($\\epsilon/T = 1.6$ in the experiments)"},
            {"symbol": "$\\nabla_{\\theta_t} J$", "meaning": "gradient taken at the look-ahead point, not at $\\theta_t$"},
        ],
    },
    {
        "name": "NI-FGSM update rules (Eqs. 6-8)",
        "latex": "x_t^{nes} = x_t^{adv} + \\alpha \\mu g_t, \\quad g_{t+1} = \\mu g_t + \\frac{\\nabla_x J(x_t^{nes}, y_{true})}{\\|\\nabla_x J(x_t^{nes}, y_{true})\\|_1}, \\quad x_{t+1}^{adv} = \\mathrm{Clip}_x^{\\epsilon}\\{x_t^{adv} + \\alpha \\, \\mathrm{sign}(g_{t+1})\\}",
        "explanation": "Eq. 6 jumps from the current adversarial image to the look-ahead image; the L1-normalised gradient at that jumped image is folded into the momentum $g$; Eq. 8 then moves the actual adversarial image by the sign of the momentum, clipped to stay inside the $\\ell_\\infty$ budget $\\epsilon$. Starts from $g_0 = 0$.",
        "intuition": "MI-FGSM's momentum, but each gradient is read off the image one momentum-step ahead, so the accumulated direction is less myopic.",
        "symbols": [
            {"symbol": "$x_t^{adv}$", "meaning": "adversarial image after $t$ iterations"},
            {"symbol": "$x_t^{nes}$", "meaning": "look-ahead image: current point jumped $\\alpha\\mu g_t$ along momentum"},
            {"symbol": "$g_t$", "meaning": "accumulated (momentum) gradient direction, $g_0 = 0$"},
            {"symbol": "$\\|\\cdot\\|_1$", "meaning": "L1 norm used to normalise each gradient before accumulating"},
            {"symbol": "$\\mathrm{Clip}_x^{\\epsilon}$", "meaning": "keeps pixels within $\\epsilon$ of the original image"},
            {"symbol": "$\\alpha$", "meaning": "step size, $\\epsilon/T$"},
            {"symbol": "$\\mu$", "meaning": "momentum decay"},
        ],
    },
    {
        "name": "SIM objective (Eq. 9)",
        "latex": "\\max_{x^{adv}} \\frac{1}{m} \\sum_{i=0}^{m-1} J(S_i(x^{adv}), y_{true}) \\quad \\text{s.t.} \\quad \\|x^{adv} - x\\|_\\infty \\le \\epsilon, \\quad S_i(x) = x / 2^i",
        "explanation": "Instead of maximising the surrogate loss on the single adversarial image, SIM maximises the average loss over $m$ downscaled copies ($m = 5$ in experiments, i.e. scales $1, 1/2, 1/4, 1/8, 1/16$). A perturbation that works at several resolutions carries image-independent structure and transfers better.",
        "intuition": "If the perturbation only works at one pixel scale, it has overfit the surrogate; demanding it work at five scales forces transferable structure.",
        "symbols": [
            {"symbol": "$S_i(x) = x/2^i$", "meaning": "downscale the image by factor $2^i$ (average pooling)"},
            {"symbol": "$m$", "meaning": "number of scale copies ($5$ in experiments)"},
            {"symbol": "$J$", "meaning": "surrogate model's cross-entropy loss"},
            {"symbol": "$y_{true}$", "meaning": "the true class label"},
            {"symbol": "$\\epsilon$", "meaning": "L-inf perturbation budget (16 on 0-255 scale)"},
        ],
    },
    {
        "name": "FGSM, the base attack (Eq. 1)",
        "latex": "x^{adv} = x + \\epsilon \\cdot \\mathrm{sign}(\\nabla_x J(x, y_{true}))",
        "explanation": "The one-step ancestor of everything above: move every pixel by $\\pm\\epsilon$ in the direction that most increases the loss. Iterative methods (I-FGSM, MI-FGSM, NI-FGSM) repeat small such steps.",
        "intuition": "One big honest step uphill on the loss surface - crude, but the gradient direction it uses is exactly what momentum and look-ahead later refine.",
        "symbols": [
            {"symbol": "$x$", "meaning": "the benign image"},
            {"symbol": "$\\nabla_x J(x, y_{true})$", "meaning": "gradient of the loss w.r.t. the image"},
            {"symbol": "$\\mathrm{sign}(\\cdot)$", "meaning": "per-pixel sign, giving the L-inf-maximal step"},
            {"symbol": "$\\epsilon$", "meaning": "perturbation budget"},
        ],
    },
]

p["walkthrough"] = [
    {"title": "Start from a benign image and budget", "what": "Pick an ImageNet image and its true label; fix the L-inf budget epsilon = 16 (0-255 scale) and T = 16 iterations.", "why": "The threat model is fixed before any gradient is computed: the attacker never queries the victim model."},
    {"title": "Jump ahead along momentum", "what": "From the current adversarial image $x^{adv}$, form the look-ahead image $x_t^{nes} = x_t^{adv} + \\alpha \\mu g_t$ (Eq. 6).", "why": "Reading the gradient at the look-ahead point makes steps less reactive to the surrogate's local geometry."},
    {"title": "Average gradients over scale copies", "what": "Downscale the look-ahead image by factors 1, 2, 4, 8, 16 (m = 5), compute the surrogate gradient on each copy, average them.", "why": "A perturbation that raises the loss at several resolutions is less overfit to one pixel layout (SIM)."},
    {"title": "Normalise and fold into momentum", "what": "L1-normalise the averaged gradient, add $\\mu$ times the previous momentum $g_t$ to get $g_{t+1}$, with $g_0 = 0$.", "why": "L1 normalisation equalises per-iteration gradient magnitude; momentum stabilises the direction across iterations."},
    {"title": "Take the clipped sign step", "what": "Update $x^{adv}$ by $\\alpha\\,\\mathrm{sign}(g_{t+1})$ and clip pixels back inside the $\\epsilon$ ball (Eq. 8); repeat for $T$ steps.", "why": "The sign step spends the L-inf budget optimally; clipping keeps the example admissible."},
    {"title": "Transfer and measure", "what": "Feed the final $x^{adv}$ to every model never used in crafting and record misclassification rates.", "why": "Transfer rates, not white-box success, are what the paper optimises and reports (Tables 1-3)."},
]

p["pseudocode"] = {
    "lang": "python",
    "code": "# Algorithm 1: SI-NI-FGSM (SIM + NI-FGSM), one attacked image\nalpha, mu, T, m = 1.6, 1.0, 16, 5      # eps=16, so alpha = eps/T\ng = zeros_like(x)                        # g_0 = 0\nfor t in range(T):\n    x_nes = x_adv + alpha * mu * g       # Eq. 6: look-ahead jump\n    grad = 0\n    for i in range(m):                   # m scale copies\n        s = downscale(x_nes, 2 ** i)     # average pooling, S_i(x) = x / 2^i\n        grad += grad_loss(f_model(s), y_true) / m\n    g = mu * g + grad / abs(grad).sum()  # L1-normalised momentum update\n    x_adv = clip(x_adv + alpha * sign(g), x, eps)  # Eq. 8, eps-ball",
    "caption": "SI-NI-FGSM, exactly as Algorithm 1 of the paper: Nesterov jump, averaged gradient over m downscaled copies, momentum, clipped sign step.",
}

p["diagram"] = {
    "caption": "One NI-FGSM iteration with SIM: jump along momentum, average gradients over m downscaled copies, update.",
    "mermaid": "flowchart LR\n  A[x_adv current] --> B[Eq 6: jump to x_nes]\n  B --> C[downscale x m ways]\n  C --> D[gradient on each copy]\n  D --> E[average, L1-normalise]\n  E --> F[fold into momentum g]\n  F --> G[Eq 8: clipped sign step]\n  G --> A",
}

p["results_tables"] = [
    {
        "title": "Single-model black-box setting, crafted on Inc-v3 (Table 1a, success %; * = white-box)",
        "columns": ["Attack", "Inc-v3", "Inc-v4", "IncRes-v2", "Res-101", "Inc-v3ens3", "Inc-v3ens4", "IncRes-v2ens"],
        "rows": [
            ["TIM", "100.0*", "47.8", "42.8", "39.5", "24.0", "21.4", "12.9"],
            ["SI-NI-TIM (ours)", "100.0*", "77.2", "75.8", "66.5", "51.8", "45.9", "33.5"],
        ],
    },
    {
        "title": "Multi-model ensemble setting, success % on the three adversarially trained models (Table 2)",
        "columns": ["Attack", "Inc-v3ens3", "Inc-v3ens4", "IncRes-v2ens"],
        "rows": [
            ["TIM", "71.6", "67.0", "53.2"],
            ["SI-NI-TIM", "93.2", "90.1", "84.5"],
            ["DIM", "66.4", "60.9", "41.6"],
            ["SI-NI-DIM", "88.2", "85.1", "69.7"],
            ["TI-DIM", "85.2", "80.2", "73.3"],
            ["SI-NI-TI-DIM", "96.0", "94.3", "90.3"],
        ],
    },
    {
        "title": "Advanced defense methods, success % (Table 3; crafted on the four normally trained models)",
        "columns": ["Attack", "HGD", "R&P", "NIPS-r3", "FD", "ComDefend", "RS", "Average"],
        "rows": [
            ["MI-FGSM", "36.9", "29.3", "40.8", "51.6", "47.5", "27.1", "38.9"],
            ["TI-DIM", "84.8", "75.3", "80.7", "83.5", "79.1", "50.3", "75.6"],
            ["SI-NI-TI-DIM", "96.1", "91.3", "94.4", "95.4", "93.3", "71.4", "90.3"],
        ],
    },
]

p["experiments"] = (
    "Q: Does the Nesterov look-ahead alone help?\n"
    "A: Yes - Fig. 2 crafts on Inc-v3 and compares NI-FGSM with MI-FGSM over 4-16 iterations against Inc-v3 (a), Inc-v4 (b) and IncRes-v2 (c): NI-FGSM is higher at every iteration count, e.g. on IncRes-v2 about 50% vs 39% success at 16 iterations. NI-FGSM needs fewer iterations to reach a given success rate.\n\n"
    "Q: Does SIM alone transfer better?\n"
    "A: The paper reports the extensions consistently beating their baselines by 10%-35% in Tables 1-2; the scale-invariance evidence itself is Fig. 1 (flat average loss on scales 0.1-1.3 for all four normally trained models).\n\n"
    "Q: How strong is the full stack against defenses?\n"
    "A: SI-NI-TI-DIM averages 90.3% across HGD, R&P, NIPS-r3, FD, ComDefend and RS (Table 3), versus 38.9% for MI-FGSM and 75.6% for TI-DIM - the paper describes the margin over the previous state of the art as large (14.7% over TI-DIM).\n\n"
    "Q: What about white-box strength?\n"
    "A: Table 4 reports 100% attack success under the white-box setting against the seven models, matching C&W and well above FGSM, I-FGSM and PGD, so the transferability gains do not cost white-box power."
)

p["limitations"] = ("SIM's benefit rests on an assumption the authors state openly: the scale-invariant "
                    "property of deep models holds only within scale range [0.1, 1.3]; beyond it the "
                    "loss rises sharply (Fig. 1), so m cannot be increased arbitrarily. All headline "
                    "numbers use fixed defaults (mu = 1.0, m = 5, T = 16, epsilon = 16) chosen without "
                    "per-dataset tuning. The hardest defense in Table 3, RS, still holds out at 71.4% "
                    "- not broken. Evaluation is on ImageNet-style classification only; the authors "
                    "note other momentum schemes (e.g. Adam) could also help, but only test momentum "
                    "in the Nesterov form.")

p["impact"] = ("SI-NI-FGSM became a default black-box baseline: defense papers routinely report "
               "numbers against SI-NI-TI-DIM (and its successors like ViT-based variants), and the "
               "two ideas - Nesterov look-ahead and multi-scale loss averaging - are reused as "
               "generic tricks in transfer attacks on detection, face recognition and vision "
               "transformers. The scale-invariance observation also fed the input-transformation "
               "defense literature, since any loss-preserving transform is a candidate for both "
               "attack (DIM) and defense (adversarial training with such augmentations).")

p["glossary"] = [
    {"term": "Look-ahead point", "explanation": "The image $x_t^{adv} + \\alpha\\mu g_t$ where NI-FGSM evaluates the gradient - a jump along the current momentum direction."},
    {"term": "Scale copy", "explanation": "A downscaled version of the image by factor 2^i via average pooling; SIM optimises the average loss over m of them."},
    {"term": "Loss-preserving transformation", "explanation": "A transform T with J(T(x), y_true) ~ J(x, y_true); downsampling is the paper's example."},
    {"term": "Model augmentation", "explanation": "Training a model f'(x) = f(T(x)) on transformed inputs; the training-time analogue of applying T at attack time."},
    {"term": "TIM", "explanation": "Translation-Invariant Method: convolves gradients with a Gaussian kernel (7x7 here) to reduce overfitting to image position."},
    {"term": "DIM", "explanation": "Diverse Inputs Method: replaces each iteration's input with a randomly transformed copy (here random scaling, applied with probability 0.5)."},
]

p["self_check"] = [
    {"q": "In NI-FGSM, where is the gradient evaluated, and why does that differ from MI-FGSM?", "a": "At the look-ahead image $x_t^{adv} + \\alpha\\mu g_t$, one momentum-step ahead of the current adversarial image. MI-FGSM evaluates at the current point, so its direction can be misled by the surrogate's local geometry; looking ahead corrects before committing the step."},
    {"q": "What empirical fact motivates SIM, and over which range does it hold?", "a": "That downscaling an image roughly preserves the classifier's loss: over 1000 ImageNet images the average loss of the four normally trained models is flat for scale sizes in [0.1, 1.3] (Fig. 1). SIM optimises the average loss over m = 5 downscaled copies so the perturbation cannot overfit one resolution."},
    {"q": "Why do the SIM and NI-FGSM gains stack instead of overlapping?", "a": "They attack different kinds of overfitting: NI-FGSM fixes the optimisation path (where gradients are read), SIM fixes the input the gradients are read on (which resolutions must all be fooled). Tables 1-2 show each extension beating its own baseline, and the full SI-NI-TI-DIM stack beating both."},
]

p["discussion_questions"] = [
    "Fig. 1 shows loss is flat only up to scale 1.3 - what would break SIM if a model's loss rose sharply below 1/16 scale?",
    "DIM already randomises scale per iteration; how much redundancy is left between DIM and SIM when both are used?",
    "The authors suggest other momentum schemes (e.g. Adam) might substitute for Nesterov - what would that test look like?",
    "RS is the strongest defense in Table 3 at 71.4% against the stack - which property of RS resists multi-scale transfer?",
]

p["paper_figures"] = [
    {"file": "assets/figs/hml3057/fig1-scaleloss.png", "label": "Figure 1", "section": "idea",
     "what_to_see": "The flat middle of each curve (scales 0.1-1.3): downscaling barely changes the loss - the property SIM exploits. Only past scale ~1.3 does loss climb.",
     "caption": "The average losses for Inc-v3, Inc-v4, IncRes-v2 and Res-101 at each scale size. The results are averaged over 1000 images."},
    {"file": "assets/figs/hml3057/fig2-ni-vs-mi.png", "label": "Figure 2", "section": "results",
     "what_to_see": "Orange (NI-FGSM) above blue (MI-FGSM) in all three panels: higher success at the same iteration budget, against Inc-v3, Inc-v4 and IncRes-v2.",
     "caption": "Attack success rates (%) of NI-FGSM and MI-FGSM on various number of iterations. The adversarial examples are crafted on Inc-v3 model against (a) Inc-v3 model, (b) Inc-v4 model and (c) IncRes-v2 model."},
    {"file": "assets/figs/hml3057/fig3-adv-examples.png", "label": "Figure 3", "section": "story",
     "what_to_see": "Perturbations invisible to the eye (rows differ only subtly) yet crafted on ensembles - the top pairs are benign/adversarial rows for six images, bottom pair likewise.",
     "caption": "Visualization of randomly picked benign images and their corresponding adversarial images, crafted on the ensemble models using SI-NI-TI-DIM."},
]

out = "data/papers/ml/nag-sim-iclr2020.json"
with open(out, "w") as f:
    json.dump(p, f, ensure_ascii=False, indent=1)
    f.write("\n")
print("wrote", out, len(json.dumps(p)))
