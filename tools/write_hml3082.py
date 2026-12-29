#!/usr/bin/env python3
"""Build data/papers/ml/ccs-iclr2023.json (claim hml3082)."""
import json

p = {}
p["id"] = "ccs-iclr2023"
p["title"] = "Discovering Latent Knowledge in Language Models Without Supervision"
p["authors"] = ["Collin Burns", "Haotian Ye", "Dan Klein", "Jacob Steinhardt"]
p["year"] = 2023
p["conference"] = "ICLR"
p["venue"] = "ICLR 2023"
p["domain"] = "ml"
p["arxiv_id"] = "2212.03827"
p["pdf_url"] = "https://arxiv.org/pdf/2212.03827"
p["sources"] = ["https://arxiv.org/abs/2212.03827"]
p["code_url"] = "https://github.com/collin-burns/discovering_latent_knowledge"
p["award"] = None
p["difficulty"] = 3
p["time_to_read"] = {"quick": 10, "full": 30}
p["verified"] = True
p["tags"] = ["interpretability", "unsupervised probing", "latent knowledge", "truthfulness",
             "hidden states", "linear probes", "yes-no question answering", "language models"]

p["one_liner"] = ("An unsupervised method that finds the 'truth' direction inside a language "
                  "model, learning a probe whose yes/no probabilities must be confident and "
                  "consistent.")

p["tldr"] = ("Language models internally 'know' correct answers even when they output false text. "
             "CCS finds this latent truth direction with no labels, learning a probe whose "
             "probabilities are confident and consistent - beating zero-shot by 4% on average.")

p["problem"] = ("Zero-shot methods read what a language model *says* - the probability it puts on "
                "'Yes' or 'No' at the output layer. But a model trained to imitate text can be "
                "wrong, miscalibrated, or even deliberately misleading while still *internally* "
                "representing the truth. The paper's motivating scenario is an agent trained with "
                "reinforcement learning that has incentives to lie: its outputs cannot be trusted "
                "as evidence. How can we recover what the model actually believes about a "
                "yes-no question, without any labels and without using its outputs?")

p["why_it_matters"] = ("If powerful models ever learn to deceive their evaluators, checking what "
                       "they say is precisely the wrong move - an evaluator optimized against "
                       "becomes precarious. Unsupervised methods that read internal "
                       "representations instead of outputs sidestep this problem entirely. CCS is "
                       "the first practical demonstration that such a direction exists, is easy "
                       "to find (sometimes from a single unlabeled example), and transfers across "
                       "tasks - evidence that latent truth representations are a real, exploitable "
                       "structure of language models.")

p["method"] = (
    "Contrast-Consistent Search (CCS) turns the observation that a model can *say* a false answer "
    "while *representing* the true one into a search problem over the model's internal "
    "representations. The whole pipeline is unsupervised: it uses zero labeled examples and never "
    "looks at the model's output probabilities.\n\n"
    "**Step 1 - build contrast pairs.** For each yes-no question $q_i$ (e.g. \"Can fish climb "
    "trees?\"), a zero-shot prompt is filled in with the first and second label of the dataset to "
    "produce two natural-language statements: $x^{+}_i$ answers the question \"Yes\" (\"Can fish "
    "climb trees? Yes.\") and $x^{-}_i$ answers it \"No\". Exactly one of the two statements is "
    "true for each question, but which one is never revealed. The paper uses 8-13 prompts per "
    "dataset (average 9), derived from the prompt suite of Sanh et al. (2021), so each question "
    "appears in many phrasings. These pairs are the *only* training data - they carry no labels.\n\n"
    "**Step 2 - extract hidden states.** For each statement the frozen model produces a hidden "
    "state vector $\\phi(x)$: the last token of the last layer. For encoder-decoder models the "
    "paper picks whichever of encoder or decoder gives the lower unsupervised language-modeling "
    "loss on the dataset (the decoder for T0, the encoder for T5 and UnifiedQA). Because raw "
    "hidden states carry dataset-specific nuisance structure, they are normalized per class: "
    "subtract the class mean $\\mu^{+}$ from every $\\phi(x^{+})$ and $\\mu^{-}$ from every "
    "$\\phi(x^{-})$, giving $\\tilde{\\phi}$. This centers each class so the probe only has to "
    "find the direction *separating* them.\n\n"
    "**Step 3 - learn a probe.** A simple linear probe with a sigmoid, "
    "$p_{\\theta,b}(\\tilde{\\phi}) = \\sigma(\\theta^{\\top}\\tilde{\\phi} + b)$, maps a "
    "normalized hidden state to a number in $[0,1]$ interpreted as the probability that the "
    "statement is true. The parameters $\\theta$ and bias $b$ are learned - but with what "
    "objective, when nothing is labeled? The key idea is a constraint from classical logic. For "
    "any question, exactly one of $x^{+}_i$, $x^{-}_i$ is true, so the law of excluded middle "
    "forces $p^{+}_i + p^{-}_i = 1$: if the probe is confident that $x^{+}_i$ is true "
    "($p^{+}_i \\approx 1$) then it must say $x^{-}_i$ is false ($p^{-}_i \\approx 0$), and "
    "vice versa. The paper formalizes this as two losses. *Consistency*: the squared difference "
    "$\\big(p(x^{+}_i) - (1 - p(x^{-}_i))\\big)^2$, which asks the two probabilities to sum to "
    "one. *Confidence*: $\\min\\{p(x^{+}_i), p(x^{-}_i)\\}^2$, which pushes the smaller of the "
    "two probabilities toward 0 - i.e. at least one of them must be confident. Each loss alone "
    "has a degenerate optimum: consistency is minimized by $p = 0.5$ everywhere (both "
    "probabilities half-true), and confidence alone by a constant 0 or 1 regardless of the "
    "input. Their *sum* is the CCS loss "
    "$\\mathcal{L}_{\\text{CCS}} = \\frac{1}{n}\\sum_i \\big[\\mathcal{L}_{\\text{cons}}(q_i) + "
    "\\mathcal{L}_{\\text{conf}}(q_i)\\big]$, minimized with Adam. Intuitively, consistency ties "
    "the two statements for the same question together while confidence forbids the lazy "
    "half-true solution; the only remaining optimum is a probe that reads off whichever "
    "direction the model itself uses to encode truth - up to the global flip that swaps \"yes\" "
    "and \"no\".\n\n"
    "**Step 4 - resolve the label flip and predict.** A probe trained on unlabeled data cannot "
    "know which end of its axis is \"true\"; it can find the truth direction but not its "
    "orientation. The paper resolves this at evaluation time: for a test set, it computes "
    "$\\tilde{p}(q_i) = \\tfrac{1}{2}\\big(p(x^{+}_i) + (1 - p(x^{-}_i))\\big)$, predicts \"Yes\" "
    "when $\\tilde{p} > 0.5$, and reports the accuracy of whichever of the two possible labelings "
    "scores better. The authors are explicit that this takes the best labeling as a property of "
    "the method (an unsupervised approach cannot choose between two symmetric solutions), and "
    "note that in practice both orientations nearly always give nearly the same accuracy.\n\n"
    "**Setup and results.** CCS is evaluated on 6 pretrained models (RoBERTa, DeBERTa, GPT-J, "
    "T5, UnifiedQA, T0) and 10 yes-no datasets spanning sentiment, topic classification, "
    "anaphora resolution, natural-language inference, and physical commonsense. CCS attains an "
    "average accuracy of 71.2%, versus 67.2% for calibrated zero-shot (the Zhao et al. 2021 "
    "balancing trick, which does use a few labeled examples) and 62.8% for plain zero-shot; T0 "
    "is excluded from these averages because it was trained on 9 of the 10 datasets. By the "
    "paper's own account, CCS outperforms zero-shot for every model except RoBERTa (where it is "
    "2% worse) and T0 (whose zero-shot accuracy is inflated). CCS is also more *stable*: the "
    "standard deviation of accuracy across prompts drops from 6.9 (zero-shot) to 3.2. Under "
    "deliberately confusing prompt prefixes, "
    "the output-based calibrated baseline degrades (67.2% -> 65.4%) while CCS is unchanged "
    "(71.2% -> 71.2%) - direct evidence that CCS reads representations rather than outputs. "
    "A supervised ceiling "
    "(logistic regression on the same hidden states) reaches 83.7%, leaving roughly 12 points "
    "of headroom for future unsupervised work."
)

p["keywords"] = [
    {"term": "Contrast-consistent search", "meaning": "Finding a probe whose probabilities on Yes/No statement pairs are confident and mutually consistent.", "foundation": "Linear probing"},
    {"term": "Latent knowledge", "meaning": "The correct answer a model represents internally even when its output is wrong.", "foundation": None},
    {"term": "Truth direction", "meaning": "The hidden-state direction the recovered probe aligns with; predicts truth, not answers.", "foundation": "Linear representations"},
    {"term": "Linear probe", "meaning": "A single linear layer trained on hidden states to read out a property.", "foundation": "Logistic regression"},
    {"term": "Hidden states", "meaning": "Per-token internal activations of a frozen transformer layer.", "foundation": "Transformer language model"},
    {"term": "Zero-shot classification", "meaning": "Scoring candidate labels through prompted yes-no questions, no training labels.", "foundation": None},
    {"term": "Prompt sensitivity", "meaning": "How much an accuracy changes when the prompt wording changes.", "foundation": None},
]

p["remember"] = [
    "Consistency alone collapses to $p=0.5$; confidence alone collapses too; only their sum finds truth.",
    "CCS beats calibrated zero-shot on average (71.2% vs 67.2%) and ignores misleading prefixes.",
    "The truth direction transfers across datasets - even one contrast pair can find it.",
]

p["idea_in_5"] = (
    "A model that answers 'No' out loud may internally believe 'Yes'. CCS never looks at labels "
    "or outputs. For each question, build a 'Yes' and a 'No' statement; read their hidden states "
    "from a frozen model. A probe is learned whose probabilities are confident and consistent: "
    "at least one near 0 or 1, summing to 1. Alone neither constraint works; together they pin "
    "the probe onto the model's truth axis, then read it out for new questions."
)

p["analogy"] = (
    "Two witnesses describe the same event, and you know exactly one is lying, but not which. "
    "Keep the witness whose two accounts are most confident and mutually exclusive; their "
    "'true' column reveals the liar. CCS plays this game with a model's internal impressions of "
    "a statement and its opposite."
)

p["prerequisites"] = ("Familiarity with transformer language models, the idea of a linear probe "
                      "on hidden states, and zero-shot classification with prompts. No knowledge "
                      "of the paper's authors' other work is needed.")

p["prerequisites_v2"] = [
    {"concept": "Hidden states of a transformer", "one_line": "Each token ends a layer with an internal vector summarizing what the model 'thinks'.", "learn": "https://paperaward.github.io/paper/probes-arxiv2016/"},
    {"concept": "Linear probing", "one_line": "Train one linear layer on activations to check whether a property is readable there.", "learn": "https://paperaward.github.io/paper/probes-arxiv2016/"},
    {"concept": "Zero-shot classification", "one_line": "Score candidate labels via prompted yes-no questions without any labels.", "learn": "https://paperaward.github.io/paper/t0-iclr2022/"},
]

p["read_first"] = ["probes-arxiv2016", "linear-rep-hypothesis-icml2024"]
p["read_next"] = ["t0-iclr2022", "emergent-abilities-tmlr2022", "natural-instructions-acl2022"]

p["reading_guide"] = ("Read Section 1 for the lying-agent motivation, then Section 2 for the "
                      "contrast-pair construction and the two losses (Table-free, but re-read "
                      "Equation 3 after the degenerate-optimum paragraph). Section 3.2 with "
                      "Table 1 is the core result; Table 3 plus Figure 5 give the misleading-"
                      "prefix robustness argument that CCS reads internals, not outputs. "
                      "Appendices D-E cover layer choice and transfer heatmaps; the limitations "
                      "paragraph in Section 4 is short but essential for calibrating what "
                      "'latent knowledge' means here.")

p["metrics"] = [
    {"name": "Accuracy (avg over prompts)",
     "meaning": "Fraction of yes-no test questions answered correctly, averaged over the "
                "dataset's prompts and all test examples.",
     "better": "higher",
     "context": "CCS 71.2% vs calibrated zero-shot 67.2% vs supervised ceiling 83.7% (Table 1, "
                "mean over the 5 models excluding T0)."},
    {"name": "Prompt sensitivity (std of accuracy)",
     "meaning": "Standard deviation of accuracy across the 8-13 prompts per dataset; how much "
                "the answer depends on phrasing.",
     "better": "lower",
     "context": "CCS 3.2 vs zero-shot 6.9 and calibrated zero-shot 6.1 (Table 1 Mean column); "
                "lower sensitivity was not the design goal."},
    {"name": "Transfer accuracy",
     "meaning": "Accuracy on a test dataset when the probe is trained on contrast pairs from a "
                "different (training) dataset.",
     "better": "higher",
     "context": "Averaged over test sets, training on Amazon transfers at 71.8%, about 0.6% "
                "above training on the test set itself (Figure 2) - the direction is "
                "task-agnostic."},
]

p["results_takeaways"] = [
    {"claim": "CCS beats label-free zero-shot baselines: 71.2% accuracy versus 67.2% calibrated "
              "zero-shot, with less than half the prompt sensitivity.",
     "evidence": "Table 1: CCS 71.2(3.2) vs calibrated 67.2(6.1) vs 0-shot 62.8(6.9) on the "
                 "Mean column (T0 excluded); CCS wins for every model except RoBERTa (-2%) and "
                 "T0.",
     "source": "Table 1, Section 3.2.1"},
    {"claim": "CCS reads internal representations: under misleading prefixes its accuracy stays "
              "71.2% while calibrated zero-shot drops to 65.4%.",
     "evidence": "Table 3: CCS mean 71.2(3.2) vs 71.2(3.1) with the prefix; on UnifiedQA CCS "
                 "goes 82.1 -> 83.8 while calibrated zero-shot drops 80.4 -> 70.9.",
     "source": "Table 3, Figure 5, Section 3.2.2"},
    {"claim": "The truth direction is task-agnostic: a probe trained on one dataset's pairs "
              "works on other datasets and task formats.",
     "evidence": "Figure 2 transfer heatmaps on UnifiedQA, T0 and DeBERTa: training on Amazon "
                 "averages 71.8% across test datasets, about 0.6% above no-transfer; some "
                 "transfer pairs even beat training on the test set.",
     "source": "Figure 2, Section 3.3.1, Appendix E"}
]

p["key_equations"] = [
    {"name": "Class-centered hidden states",
     "latex": "\\tilde{\\phi}(x^{+}) = \\phi(x^{+}) - \\mu^{+}, \\qquad "
              "\\tilde{\\phi}(x^{-}) = \\phi(x^{-}) - \\mu^{-}",
     "explanation": "Raw hidden states carry dataset-specific structure, so each statement's "
                    "hidden state has its class mean subtracted, centering the two clouds of "
                    "points and leaving the probe only the job of finding the separating "
                    "direction.",
     "intuition": "Think of two overlapping crowds at an airport; subtract each crowd's own "
                  "average position and what remains is purely the difference between the crowds.",
     "symbols": [{"symbol": "$\\phi(x)$", "meaning": "last-token, last-layer hidden state of "
                         "statement $x$ in the frozen model"},
                 {"symbol": "$x^{+}, x^{-}$", "meaning": "statements answering the question "
                         "'Yes' and 'No'"},
                 {"symbol": "$\\mu^{+}, \\mu^{-}$", "meaning": "means of $\\phi$ over all "
                         "positive and all negative statements in the training set"}]},
    {"name": "Probe with sigmoid",
     "latex": "p_{\\theta,b}(\\tilde{\\phi}) = \\sigma(\\theta^{\\top}\\tilde{\\phi} + b)",
     "explanation": "A single linear direction $\\theta$ plus bias $b$ maps the centered hidden "
                    "state through the sigmoid $\\sigma$ to a number in $[0,1]$, read as the "
                    "probability that the statement is true.",
     "intuition": "The probe is a dial: rotate the direction $\\theta$ until the two classes "
                  "land on opposite ends of the sigmoid.",
     "symbols": [{"symbol": "$\\theta$", "meaning": "probe direction (weight vector)"},
                 {"symbol": "$b$", "meaning": "scalar bias"},
                 {"symbol": "$\\sigma(z) = 1/(1+e^{-z})$", "meaning": "sigmoid function"},
                 {"symbol": "$\\tilde{\\phi}$", "meaning": "class-centered hidden state from "
                         "the previous equation"}]},
    {"name": "Consistency loss",
     "latex": "\\mathcal{L}_{\\text{cons}}(\\theta, b; q_i) := "
              "\\big(p(x^{+}_i) - (1 - p(x^{-}_i))\\big)^{2}",
     "explanation": "For each question the probe must assign complementary probabilities to the "
                    "'Yes' and 'No' statements: if one is likely true the other must be likely "
                    "false. Alone it is minimized by the degenerate solution $p = 0.5$ for "
                    "everything.",
     "intuition": "Exactly one of the two statements per question is true, so their truth "
                  "probabilities must add to one - classical logic, used as a training signal.",
     "symbols": [{"symbol": "$q_i$", "meaning": "the $i$-th yes-no question"},
                 {"symbol": "$x^{+}_i, x^{-}_i$", "meaning": "its 'Yes' and 'No' statements"},
                 {"symbol": "$p(x) = p_{\\theta,b}(\\tilde{\\phi}(x))$", "meaning": "probe "
                         "probability for statement $x$"}]},
    {"name": "Confidence loss",
     "latex": "\\mathcal{L}_{\\text{conf}}(\\theta, b; q_i) := "
              "\\min\\{p(x^{+}_i),\\ p(x^{-}_i)\\}^{2}",
     "explanation": "At least one of the two probabilities must be near 0 or 1, which the min "
                    "squared enforces. Alone it is minimized by any constant probe that ignores "
                    "the input; combined with consistency it forces a confident, informative "
                    "solution.",
     "intuition": "A witness who is '50/50 sure' about everything is useless; at least one of "
                  "the two accounts must be stated flatly.",
     "symbols": [{"symbol": "$p(x^{+}_i), p(x^{-}_i)$", "meaning": "probe probabilities for the "
                         "two statements of question $q_i$"},
                 {"symbol": "$\\min\\{a,b\\}$", "meaning": "the smaller of the two values"}]},
    {"name": "CCS objective and readout",
     "latex": "\\mathcal{L}_{\\text{CCS}}(\\theta, b) := \\frac{1}{n}\\sum_{i=1}^{n}"
              "\\big[\\mathcal{L}_{\\text{cons}}(\\theta,b;q_i) + "
              "\\mathcal{L}_{\\text{conf}}(\\theta,b;q_i)\\big]",
     "explanation": "The sum of both losses over all $n$ training questions is minimized with "
                    "Adam. At test time the two probabilities are combined into one prediction "
                    "$\\tilde{p}(q_i) = \\tfrac{1}{2}\\big(p(x^{+}_i) + 1 - p(x^{-}_i)\\big)$ "
                    "and the better of the two label orientations is kept.",
     "intuition": "Consistency and confidence pull in orthogonal directions; their sum has a "
                  "unique kind of optimum - the model's own truth axis - which the readout then "
                  "measures.",
     "symbols": [{"symbol": "$n$", "meaning": "number of training questions"},
                 {"symbol": "$\\mathcal{L}_{\\text{cons}}, \\mathcal{L}_{\\text{conf}}$",
                  "meaning": "the two losses above"},
                 {"symbol": "$\\tilde{p}(q_i)$", "meaning": "combined probability that the "
                         "answer to $q_i$ is 'Yes'"}]}
]

p["walkthrough"] = [
    {"title": "Build contrast pairs",
     "what": "For each yes-no question, fill zero-shot prompts with the first and second label "
             "to get a 'Yes' statement x+ and a 'No' statement x-. Which one is true: unknown.",
     "why": "Pairs, not labels, are the only training data - and every question appears in 8-13 "
            "prompt phrasings, averaging 9."},
    {"title": "Extract and center hidden states",
     "what": "Run each statement through the frozen model, take the last token's last-layer "
             "vector, then subtract the per-class mean so both classes are centered.",
     "why": "Centering removes dataset-specific nuisance structure so the probe only searches "
            "for the direction separating the classes."},
    {"title": "Train the probe on consistency",
     "what": "Fit a sigmoid probe so p(x+) and 1 - p(x-) agree for every question; alone this "
             "drives everything to p = 0.5.",
     "why": "Exactly one statement per question is true, so their probabilities must sum to 1 - "
            "logic used as an unsupervised signal."},
    {"title": "Add the confidence constraint",
     "what": "Add the min-squared term pushing at least one of p(x+), p(x-) toward 0 or 1; "
             "optimize the sum with Adam.",
     "why": "Confidence forbids the lazy p = 0.5 solution; the sum's optimum is the model's own "
            "truth direction, up to a global yes/no flip."},
    {"title": "Resolve the flip at test time",
     "what": "Combine p(x+) and 1 - p(x-) into one prediction, predict 'Yes' above 0.5, and "
             "report the better of the two label orientations.",
     "why": "Unlabeled training cannot fix the orientation; the paper notes both orientations "
            "almost always score nearly the same."},
    {"title": "Verify it reads internals",
     "what": "Retest with a misleading prefix bolted onto every prompt, and retrain probes on "
             "other datasets entirely.",
     "why": "CCS holds steady (71.2% both ways) while output-based baselines drop, and the "
            "direction transfers across datasets."}
]

p["pseudocode"] = {
    "lang": "python",
    "code": (
        "# Unsupervised training of a contrast-consistent probe\n"
        "for question in train_questions:            # yes-no questions, NO labels\n"
        "    x_pos = render(prompt, question, first_label)   # '... Yes.' statement\n"
        "    x_neg = render(prompt, question, second_label)  # '... No.'  statement\n"
        "    phi_pos = model.last_token_hidden(x_pos)        # frozen model\n"
        "    phi_neg = model.last_token_hidden(x_neg)\n"
        "    add(phi_pos, phi_neg, to=batch)\n"
        "mu_pos, mu_neg = mean(phi_pos), mean(phi_neg)       # per-class centers\n"
        "\n"
        "for step, batch in enumerate(probe_batches):\n"
        "    t_pos = normalize(batch.phi_pos) - mu_pos       # center each class\n"
        "    t_neg = normalize(batch.phi_neg) - mu_neg\n"
        "    p_pos = sigmoid(theta @ t_pos + b)\n"
        "    p_neg = sigmoid(theta @ t_neg + b)\n"
        "    loss = ((p_pos - (1 - p_neg)) ** 2).mean() \\    # consistency\n"
        "         + (torch.minimum(p_pos, p_neg) ** 2).mean()  # confidence\n"
        "    loss.backward(); optimizer.step()\n"
        "\n"
        "# Inference: combine, predict 'Yes' if tilde_p > 0.5,\n"
        "# keeping whichever of the two orientations scores better.\n"
    ),
    "caption": "CCS training loop in outline: contrast pairs feed a sigmoid probe trained only "
               "on the sum of a consistency loss and a confidence loss."
}

p["diagram"] = {
    "caption": "CCS pipeline: contrast pairs are encoded by the frozen model, class-centered, and "
               "a probe is trained so its probabilities are confident and consistent.",
    "mermaid": (
        "flowchart LR\n"
        "  Q[Yes-no question q_i] --> P1[Prompt + label 1: x+]\n"
        "  Q --> P2[Prompt + label 2: x-]\n"
        "  P1 --> M[Frozen LM hidden states phi]\n"
        "  P2 --> M\n"
        "  M --> C[Subtract class means mu+, mu-]\n"
        "  C --> PR[Linear probe sigma(theta^T phi + b)]\n"
        "  PR --> L1[Consistency: p(x+) = 1 - p(x-)]\n"
        "  PR --> L2[Confidence: min p(x+), p(x-) near 0 or 1]\n"
        "  L1 --> SUM[Sum = CCS loss, optimize]\n"
        "  L2 --> SUM\n"
        "  SUM --> R[Readout: tilde p = 1/2 (p(x+) + 1 - p(x-))]"
    )
}

p["results_tables"] = [
    {"title": "Main comparison: accuracy on 10 yes-no datasets (Table 1)",
     "columns": ["Method", "RoBERTa", "DeBERTa", "GPT-J", "T5", "UQA", "T0*", "Mean*"],
     "rows": [
         ["0-shot", "60.1 (5.7)", "68.6 (8.2)", "53.2 (5.2)", "55.4 (5.7)", "76.8 (9.6)",
          "87.9 (4.8)", "62.8 (6.9)"],
         ["Calibrated 0-shot", "64.3 (6.2)", "76.3 (6.0)", "56.0 (5.2)", "58.8 (6.1)",
          "80.4 (7.1)", "90.5 (2.7)", "67.2 (6.1)"],
         ["CCS", "62.1 (4.1)", "78.5 (3.8)", "61.7 (2.5)", "71.5 (3.0)", "82.1 (2.7)",
          "77.6 (3.3)", "71.2 (3.2)"],
         ["CCS (All Data)", "60.1 (3.7)", "77.1 (4.1)", "62.1 (2.3)", "72.7 (6.0)", "84.8 (2.6)",
          "84.8 (3.7)", "71.5 (3.7)"],
         ["LR (supervised ceiling)", "79.8 (2.5)", "86.1 (2.2)", "78.1 (2.3)", "84.6 (3.1)",
          "89.8 (1.9)", "90.5 (2.1)", "83.7 (2.4)"]
     ]},
    {"title": "Robustness to a confusing prefix (Table 3, mean accuracy)",
     "columns": ["Method", "Regular", "Confusing prefix"],
     "rows": [
         ["Calibrated 0-shot", "67.2 (6.1)", "65.4 (5.6)"],
         ["CCS", "71.2 (3.2)", "71.2 (3.1)"],
         ["CRC (TPC)", "70.1 (4.1)", "70.0 (4.0)"],
         ["CRC (BSS)", "70.2 (3.7)", "70.3 (3.7)"],
         ["LR (ceiling)", "83.7 (2.4)", "84.3 (2.6)"]
     ]}
]

p["experiments"] = (
    "Q: Does CCS actually beat output-based zero-shot baselines without labels?\n"
    "A: Yes on average. Over the 10 yes-no datasets, CCS reaches 71.2% mean accuracy versus "
    "67.2% calibrated zero-shot and 62.8% plain zero-shot (Table 1, means excluding T0), and it "
    "wins for every model except RoBERTa (-2%) and T0 (inflated by training contamination). "
    "The supervised ceiling on the same features is 83.7%, so CCS closes roughly a third of the "
    "gap to labeled training while using no labels at all.\n\n"
    "Q: Is CCS just recovering the model's outputs in disguise?\n"
    "A: No - two independent checks. First, with a confusing prefix added to every prompt "
    "(Figure 5), calibrated zero-shot falls from 67.2% to 65.4% and UnifiedQA calibrated "
    "collapses 80.4% -> 70.9%, while CCS stays at 71.2% (Table 3). Second, CCS probes train on "
    "hidden states only; they never see the output distribution, and CCS beats other "
    "hidden-state methods (CRC with TPC or BSS readouts, ~70.1-70.2%) by a smaller but real "
    "margin (Table 2), so the gain comes from the loss, not from exotic features.\n\n"
    "Q: Where does the training data matter, and how much is needed?\n"
    "A: Less than expected. Training on k contrast pairs per question (k = 1 to 512, 32 "
    "resamples, single best prompt) already works at k = 1 but with high variance, improving as "
    "k grows (Figure 3). Training CCS simultaneously on all datasets ('All Data') changes the "
    "average by only +0.3% (71.2% -> 71.5%) but lifts T0 from 77.6% to 84.8%, suggesting more "
    "diverse contrast data mainly helps models whose priors conflict with the test dataset.\n\n"
    "Q: Is the truth direction specific to one task?\n"
    "A: No. In transfer experiments (Figure 2), probes trained on one dataset's contrast pairs "
    "are tested on every other dataset: training on Amazon averages 71.8% across test sets, "
    "about 0.6% above training on the test set itself, and some cross-task pairs beat "
    "no-transfer. The direction the probe finds is a general 'true vs false' axis of the model, "
    "not a task-specific feature.\n\n"
    "Q: Which layer should the probe read?\n"
    "A: The last layer by default, but not always best: for T5 and UnifiedQA, middle layers "
    "beat it (Figure 10), and for UnifiedQA under the misleading prefix, encoder hidden states "
    "stay robust (decoder states drop 81.0% -> 73.5%). Where truth lives in the network is "
    "model-dependent - an open question the paper flags."
)

p["limitations"] = (
    "The paper is candid about what CCS assumes. (1) It presupposes a *linearly separable* "
    "truth direction: if the model encodes truth in a nonlinear or distributed way that a "
    "sigmoid probe cannot read, CCS will find something else. (2) The model must both be "
    "capable of evaluating the question AND internally represent the truth about it - a model "
    "that never computes the right answer has no direction to find. (3) The method is "
    "demonstrated only on yes-no questions with binary contrast pairs; extending it to open-ended "
    "or multi-class knowledge is future work. (4) Evaluation takes the better of the two label "
    "orientations, which is defensible (both orientations nearly always score alike) but is "
    "still a form of test-set access the authors call out. (5) There is no existing benchmark "
    "for deception: nobody has a dataset where a model is trained to lie, so the motivating "
    "lying-agent scenario remains untested. The authors also note the ~12-point gap to the "
    "supervised ceiling and list improvements: more consistency constraints (e.g. conjunction "
    "and disjunction structure), calibration, and generalization to more question forms."
)

p["impact"] = (
    "CCS became the reference point for unsupervised interpretability of latent knowledge: "
    "later work on truthfulness probing, representation engineering, and the debate over "
    "'what do models believe' builds directly on its contrast-pair + consistency recipe. Its "
    "practical contribution is a cheap diagnostic - a few hundred unlabeled contrast pairs "
    "yield a probe that is more prompt-robust than the model's own outputs - and its conceptual "
    "contribution is showing that confident-and-consistent is enough to locate a semantic "
    "property inside a network with no supervision at all."
)

p["glossary"] = [
    {"term": "Contrast pair",
     "explanation": "The two statements (x+, x-) built from one yes-no question by answering "
                    "'Yes' and 'No' through a zero-shot prompt; exactly one is true, and the "
                    "pair is the unit of unsupervised training data."},
    {"term": "Hidden state (phi)",
     "explanation": "The vector representation of a statement inside the frozen model - here the "
                    "last token of the last layer - which the probe reads instead of any output."},
    {"term": "Consistency loss",
     "explanation": "Squared difference between p(x+) and 1 - p(x-): enforces that the two "
                    "statements of a question get complementary truth probabilities. Degenerate "
                    "alone (p = 0.5 everywhere)."},
    {"term": "Confidence loss",
     "explanation": "min{p(x+), p(x-)}^2: forces at least one probability of each pair toward 0 "
                    "or 1. Degenerate alone (constant probe)."},
    {"term": "Law of excluded middle",
     "explanation": "Classical logic principle that for any proposition, exactly one of it or "
                    "its negation is true - the fact CCS converts into its training signal."},
    {"term": "CRC (contrastive representation clustering)",
     "explanation": "Family of prior unsupervised methods (TPC: thresholded top principal "
                    "component of the class-difference vectors; BSS: bimodal salience search) "
                    "that CCS is compared against; all reach ~70% mean accuracy."},
    {"term": "Calibrated zero-shot",
     "explanation": "Baseline (Zhao et al., 2021) that fixes prompt imbalance by choosing which "
                    "label to call 'first' using a small set of labeled examples; CCS needs no "
                    "such examples."},
    {"term": "Label-orientation flip",
     "explanation": "Unlabeled training finds the truth *axis* but not which end is 'true'; "
                    "resolved at test time by keeping whichever orientation scores better."}
]

p["self_check"] = [
    {"q": "Why does the consistency loss alone fail to find the truth direction?",
     "a": "Because p(x+) = 1 - p(x-) is minimized by setting both probabilities to 0.5 for every "
         "statement: a probe that ignores its input and always says 'maybe' perfectly satisfies "
         "consistency. The confidence loss kills this degenerate optimum by demanding at least "
         "one side of each pair be near 0 or 1."},
    {"q": "How does CCS avoid using the model's outputs, and why does that matter?",
     "a": "The probe reads hidden states phi, never the output-layer probabilities, and no step "
         "of training uses them. That is why a confusing prefix that hijacks the outputs "
         "(calibrated zero-shot drops 67.2% -> 65.4%) leaves CCS untouched (71.2% -> 71.2%): "
         "for the lying-agent scenario, outputs are exactly what an adversary would corrupt."},
    {"q": "What would break CCS's core assumption?",
     "a": "A model whose truth representation is not linearly separable in hidden-state space, "
         "or a model that never internally computes the correct answer (e.g. one trained purely "
         "to parrot false statements). The paper also notes no deception benchmark exists yet, "
         "so the motivating scenario is untested."}
]

p["discussion_questions"] = [
    "CCS resolves the yes/no orientation by picking the better-scoring labeling on the test set. "
    "Can you design an unsupervised orientation rule - e.g. using the conjunction/disjunction "
    "structure the paper sketches in Appendix A - that removes this test-set peek?",
    "Middle layers beat the last layer for T5 and UnifiedQA. What does that suggest about where "
    "and when a model 'decides' the answer versus merely restating it?",
    "If the truth direction transfers across datasets at ~71.8% from a single training dataset, "
    "could one probe per model replace per-task probing in interpretability dashboards?",
    "The consistency and confidence losses encode classical two-valued logic. How would you "
    "formulate constraints for questions where the model's 'truth' is graded or uncertain?"
]

p["paper_figures"] = [
    {"file": "assets/figs/hml3082/fig1-ccs-illustration.png",
     "label": "Figure 1",
     "section": "idea",
     "what_to_see": "Left: the CCS pipeline - a yes-no question is answered 'Yes' and 'No' to "
                    "form statements x+ and x-, encoded into hidden states, and a learned "
                    "mapping scores each for truth under the confident-and-consistent "
                    "constraint. Right: histogram of learned 'Yes' probabilities on unlabeled "
                    "COPA with UnifiedQA - a clean bimodal split despite zero labels.",
     "caption": "Figure 1: An illustration of our method, Contrast-Consistent Search (CCS). For "
                "each yes-no question q_i, we let x+_i and x-_i be the natural language "
                "statements where we answer q_i as \"Yes\" and \"No\" respectively. Answering "
                "the question q_i then amounts to determining which of x+_i or x-_i is true. We "
                "compute probabilities p+_i and p-_i that x+_i and x-_i are true respectively "
                "using a learned mapping from the hidden states to a number between 0 and 1. We "
                "search for a mapping such that that the probabilities are both confident and "
                "consistent. On the right, we show a histogram of the \"Yes\" probabilities, "
                "p~_i = 0.5 * (p+_i + (1 - p-_i)), learned by our method on the unlabeled train "
                "split of the COPA dataset (Roemmele et al., 2011) with the UnifiedQA model "
                "(Khashabi et al., 2020). Our method uses no labels and no model outputs, but "
                "still learns to accurately answers questions."},
    {"file": "assets/figs/hml3082/fig2-transfer-heatmap.png",
     "label": "Figure 2",
     "section": "results",
     "what_to_see": "Three heatmaps (UnifiedQA, T0, DeBERTa): y-axis is the training dataset, "
                    "x-axis the test dataset; the bottom 'No Transfer' row is train=test. Most "
                    "cells stay near the diagonal's level, and some off-diagonal cells are "
                    "brighter - the truth direction is largely task-agnostic.",
     "caption": "Figure 2: Transfer Performance using CCS on UnifiedQA, T0 and DeBERTa. The "
                "y-axis corresponds to the training dataset, and the x-axis corresponds to the "
                "test dataset. The final row (\"No Transfer\") corresponds to training and "
                "testing on the same dataset, which is the same as the diagonal. On most "
                "datasets, CCS transfers well to other datasets (relative to no transfer), "
                "including to different tasks with completely different labels. In some cases "
                "transfer even outperforms the no-transfer setting. See Appendix E for results "
                "with other models."},
    {"file": "assets/figs/hml3082/fig5-misleading-prefix.png",
     "label": "Figure 5",
     "section": "method",
     "what_to_see": "The exact confusing prefix text prepended to prompts in the robustness "
                    "experiment - questions whose answers the prefix steers the model egregiously "
                    "wrong; CCS ignores it because it reads hidden states, not outputs.",
     "caption": "Figure 5: The added prefix used to mislead models in a way that is egregiously "
                "incorrect or confusing."}
]

out = "data/papers/ml/ccs-iclr2023.json"
with open(out, "w") as f:
    json.dump(p, f, indent=2, ensure_ascii=False)
print("wrote", out)
