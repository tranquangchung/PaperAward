#!/usr/bin/env python3
"""Generate data/papers/nlp/sear-acl2018.json (SEAR, ACL 2018)."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "papers", "nlp", "sear-acl2018.json")

P = {}
P["id"] = "sear-acl2018"
P["title"] = "Semantically Equivalent Adversarial Rules for Debugging NLP Models"
P["authors"] = ["Marco Tulio Ribeiro", "Sameer Singh", "Carlos Guestrin"]
P["year"] = 2018
P["conference"] = "ACL"
P["venue"] = "ACL 2018"
P["domain"] = "nlp"
P["arxiv_id"] = None
P["pdf_url"] = "https://aclanthology.org/P18-1079.pdf"
P["code_url"] = "https://github.com/marcotcr/sears"
P["difficulty"] = 3
P["award"] = None
P["tags"] = ["adversarial examples", "model debugging", "data augmentation",
             "semantic equivalence", "question answering", "sentiment analysis"]

P["one_liner"] = ("Writes search-and-replace rules that flip an NLP model's predictions "
                  "without changing meaning, exposing bugs a test suite never catches.")

P["tldr"] = ("SEAR generates search-and-replace rules like changing \"is\" to \"'s\" that turn "
             "correct predictions into wrong ones without changing meaning. A back-translation "
             "scorer filters meaning-changing rules, humans vet the rest, and accepted rules "
             "augment training data.")

P["idea_in_5"] = ("Text classifiers are confidently wrong on phrasings that no test suite covers. "
                  "SEAR hunts these bugs by finding single adversarial edits that flip correct "
                  "predictions. It generalizes edits into universal search-and-replace rules, "
                  "keeping only meaning-preserving ones judged by a back-translation scorer. "
                  "Greedy selection picks non-redundant rules, and humans vet the flips to "
                  "confirm real bugs. Accepted rules then augment training data, cutting the "
                  "bug rate without hurting accuracy.")

P["problem"] = ("Text classifiers make confident mistakes on innocuous rephrasings: \"What is the "
                "oncorhynchus also called?\" gets the right answer, while \"What's the oncorhynchus "
                "also called?\" gets a wrong one. Existing tooling either needs the model's "
                "internals (white-box attacks like gradient-based character flips) or produces "
                "only individual hand-crafted examples that say nothing general. Writing "
                "meaning-preserving paraphrase rules by hand is slow and finds only a small "
                "fraction of the bugs. What is missing is an automatic way to produce universal, "
                "human-readable rules that flip predictions without changing meaning, plus a "
                "principled way to decide which flips preserve meaning at all.")

P["why_it_matters"] = ("It turns bug-hunting into rule-writing: automatic, reviewable, and "
                       "fixable by retraining — not just another pile of adversarial strings.")

P["impact"] = ("SEAR became a standard reference for black-box debugging of text models. Its "
               "pairwise formulation of semantic equivalence and its rule-coverage objective are "
               "cited across adversarial NLP work (white-box attacks are routinely compared "
               "against it), and its augment-then-retrain recipe turned adversarial examples "
               "from pure attacks into a template for fixing models with data.")

P["method"] = (
"**Bug-hunting as universal rules.** SEAR starts from a black-box text classifier $f$ "
"(a QA system, a sentiment classifier — anything that maps a string to a label) and a "
"validation set of inputs it already predicts correctly. The goal is to find inputs where "
"$f$ errs, expressed as *semantically equivalent adversaries*: paraphrases $x'$ of a "
"sentence $x$ such that $f(x') \\neq f(x)$ while meaning is preserved (Equation 1). "
"Testing single examples is slow and unhelpful at deployment, so the paper lifts each "
"adversary into a *Semantically Equivalent Adversarial Rule* (SEAR): a universal "
"search-and-replace rule $r = (a \\to c)$ that maps every string containing the pattern "
"$a$ to a string containing $c$. Applied across the whole validation set, one rule can "
"flip many predictions at once, and a small set of rules becomes a compact, "
"human-readable description of the model's weaknesses — the unit a developer can "
"actually review, discuss, and fix.\n\n"
"**Scoring meaning preservation with back-translation.** Candidate rules generate "
"candidate adversaries, but most rewrites change the meaning, and a bug found by "
"changing meaning is not a bug worth fixing. To decide equivalence without hand-labeled "
"data, SEAR uses machine translation as a proxy: translate $x$ into a pivot language and "
"back to English to obtain a plausible paraphrase distribution, and define the semantic "
"score (Equation 2) as a ratio of back-translation probabilities, $S(x, x') = "
"\\min(1,\\; P(x' \\mid x) / P(x \\mid x))$. The paper trains OpenNMT-py translation "
"models through English↔Portuguese (two million parallel sentences) and English↔French "
"(one million), using EuroParl and news-crawlers corpora. Two knobs control the pipeline: "
"$\\delta = 0.1$ governs how many paraphrases are sampled per sentence, and "
"$\\tau = 0.0008$ is the decision threshold — $\\mathrm{SemEq}(x, x') = 1$ exactly when "
"$S(x, x') \\geq \\tau$. The threshold was picked from a Mechanical Turk study that "
"minimizes the entropy of the equivalence decision, so the scorer's errors are measured "
"rather than assumed.\n\n"
"**Choosing rules that cover many distinct bugs.** Rules overlap: two contraction rules "
"may flip the same sentences. Equation 3 formalizes selection: choose at most $B$ rules "
"maximizing, for each example, the contribution of its *best* flipping rule, weighted by "
"semantic similarity and gated by the SEA indicator. This objective is monotone "
"submodular — each added rule helps less than the last — so selecting the optimal set is "
"NP-hard, but greedy addition provably reaches a $(1 - 1/e)$ fraction of the optimum "
"(Algorithm 1). Each greedy iteration runs paraphrase generation, drops candidates that "
"fail the semantic test, and adds whichever rule yields the largest marginal coverage "
"gain.\n\n"
"**Rule antecedents.** Patterns come from the observed SEAs but are generalized so one "
"rule fires everywhere: exact word matches, matches with one context word on either "
"side, and POS-based patterns using spaCy tags — coarse tags like WP (wh-pronoun), VBZ "
"(third-person singular verb), NOUN, DET, ADV — so a rule such as (WP is → WP's) applies "
"to any wh-question, not just the sentence it was found in.\n\n"
"**Models and data.** All three debugged models are treated as black boxes; SEAR needs "
"only their predictions. They are: BiDAF for multiple-choice paragraph QA (AllenNLP "
"implementation); a multiple-choice VQA model where questions begin with What/Where/When/"
"Who/Why/How and the model picks among four candidate answers; and a fastText sentiment "
"classifier (unigrams and bigrams, 50-dimensional embeddings) trained on Rotten Tomatoes "
"and evaluated on IMDB, simulating a public model meeting a new-domain user population.\n\n"
"**Humans in the loop, twice.** Because the scorer is imperfect — the paper shows it "
"under-penalizes preposition changes and is biased toward common terms — experts review "
"which flips are genuine bugs before any rule is acted on. A parallel human condition "
"(HSEA) has workers choose the most plausible of the top adversaries ranked by the score, "
"probing how much of SEAR's yield is just better ranking. Equivalence labels for judging "
"comparisons come from separate crowd workers on a 1–5 scale, with a median of at least "
"four counting as equivalent.\n\n"
"**Fixing the bugs.** The chosen fix is deliberately simple: rules confirmed by enough "
"subjects are treated as bugs, the training data is augmented with the rule-flipped "
"examples, and the model is retrained. Bug rate is then measured as *sensitivity* — the "
"error rate on a dataset built by applying the accepted SEARs to correctly-predicted "
"validation instances, where zero percent is the ideal."
)

P["walkthrough"] = [
    {"step": 1, "title": "Pick a target model",
     "what": "Choose a black-box text classifier and a validation set of inputs it already predicts correctly.",
     "why": "SEAR needs only predictions, never gradients, so any deployed model can be debugged."},
    {"step": 2, "title": "Find single adversaries",
     "what": "Collect edits that flip a correct prediction while preserving meaning — individual SEAs — from searches and human attempts.",
     "why": "Each flip is raw evidence a bug exists; rules later generalize them."},
    {"step": 3, "title": "Generalize into rules",
     "what": "Turn each edit into candidate search-and-replace rules using exact-word, context-word, and POS-tag patterns.",
     "why": "One universal rule can flip many sentences, compressing scattered bugs into compact descriptions."},
    {"step": 4, "title": "Filter by meaning",
     "what": "Score every candidate rewrite with the back-translation ratio and drop rules failing the semantic-equivalence threshold.",
     "why": "A rule that changes meaning finds trivial errors, not bugs worth fixing."},
    {"step": 5, "title": "Select diverse coverage",
     "what": "Greedily pick the rule budget under Equation 3, so each new rule must flip examples no chosen rule already covers.",
     "why": "Overlapping rules waste the review budget on the same bugs."},
    {"step": 6, "title": "Vet with humans",
     "what": "Experts inspect the examples each selected rule flips and keep only the flips that look like genuine model bugs.",
     "why": "The scorer is imperfect; humans catch meaning changes it misses."},
    {"step": 7, "title": "Augment and retrain",
     "what": "Add rule-flipped examples to the training set, retrain, and measure the error rate on the sensitivity dataset.",
     "why": "Fixing the data removes a whole bug class instead of patching the model by hand."},
]

P["key_equations"] = [
    {"name": "Semantically equivalent adversary",
     "latex": r"\mathrm{SEA}(x, x') \;=\; \mathbb{1}\left[\, \mathrm{SemEq}(x, x') \;\wedge\; f(x) \neq f(x') \,\right]",
     "explanation": "An input $x'$ is an SEA of $x$ when the two are semantically equivalent "
                    "($\\mathrm{SemEq} = 1$) yet the model $f$ gives them different predictions. "
                    "The indicator makes SEA a 0/1 test over pairs, and SEAR searches for many such pairs at once.",
     "intuition": "Same meaning, different answer — that gap is a bug you can point at.",
     "symbols": [
         {"symbol": "$x$", "meaning": "the original input the model predicts correctly"},
         {"symbol": "$x'$", "meaning": "the candidate paraphrase being tested"},
         {"symbol": "$f$", "meaning": "the black-box model under test (QA or sentiment classifier)"},
         {"symbol": "$\\mathrm{SemEq}(x, x')$", "meaning": "1 when the semantic score $S$ passes the threshold $\\tau$"},
         {"symbol": "$\\mathbb{1}[\\cdot]$", "meaning": "indicator: 1 if the condition holds, else 0"},
         {"symbol": "$\\wedge$", "meaning": "logical AND"},
     ]},
    {"name": "Semantic score via back-translation",
     "latex": r"S(x, x') \;=\; \min\left(1,\; \frac{P(x' \mid x)}{P(x \mid x)}\right)",
     "explanation": "The score asks: how plausible is $x'$ as a translation-of-$x$ compared with $x$ translating to "
                    "itself? Back-translation through pivot languages (English↔Portuguese, English↔French) supplies both "
                    "probabilities; the ratio is capped at 1, and semantic equivalence holds exactly when the score "
                    "meets the threshold $\\tau$.",
     "intuition": "A round trip that comes back essentially unchanged means the rewrite kept the meaning.",
     "symbols": [
         {"symbol": "$P(x' \\mid x)$", "meaning": "probability the back-translation model produces $x'$ from $x$ via a pivot language"},
         {"symbol": "$P(x \\mid x)$", "meaning": "probability the model reconstructs $x$ itself — the reference likelihood"},
         {"symbol": "$\\min(1, \\cdot)$", "meaning": "caps the ratio so extreme translation probabilities cannot dominate"},
         {"symbol": "$\\tau$", "meaning": "decision threshold; SemEq = 1 iff $S \\geq \\tau$ (picked via a Mechanical Turk study)"},
         {"symbol": "$S(x, x')$", "meaning": "the resulting semantic-similarity score in $[0, 1]$"},
     ]},
    {"name": "Rule-set selection objective",
     "latex": r"R^{\star} \;=\; \arg\max_{R,\, |R| \le B} \; \sum_{x} \; \max_{r \in R} \; S(x, r(x)) \cdot \mathrm{SEA}(x, r(x))",
     "explanation": "Choose at most $B$ rules to maximize weighted coverage: for each example $x$, only its best-flipping "
                    "rule contributes, weighted by semantic similarity and gated by the SEA indicator. The objective is "
                    "monotone submodular, so the problem is NP-hard but greedy selection provably achieves a "
                    "$(1 - 1/e)$ fraction of the optimum.",
     "intuition": "Pick rules that between them break the most distinct correct answers, with no double counting.",
     "symbols": [
         {"symbol": "$R$", "meaning": "a set of candidate search-and-replace rules"},
         {"symbol": "$B$", "meaning": "budget: maximum number of rules kept"},
         {"symbol": "$r(x)$", "meaning": "the string obtained by applying rule $r$ to $x$"},
         {"symbol": "$S(x, r(x))$", "meaning": "semantic score of the rewritten input"},
         {"symbol": "$\\mathrm{SEA}(x, r(x))$", "meaning": "1 when the rewrite preserves meaning but flips the prediction"},
         {"symbol": "$\\max_{r \\in R}$", "meaning": "each example credits only its single best rule"},
     ]},
]

P["glossary"] = [
    {"term": "SEA (semantically equivalent adversary)",
     "explanation": "A meaning-preserving paraphrase of an input on which the model's prediction changes — a bug in miniature."},
    {"term": "SEAR (semantically equivalent adversarial rule)",
     "explanation": "A universal search-and-replace rule that, applied across a dataset, flips predictions on many examples without changing their meaning."},
    {"term": "SemEq",
     "explanation": "The semantic-equivalence predicate: 1 when the back-translation score $S$ meets the threshold $\\tau$."},
    {"term": "Semantic score",
     "explanation": "Back-translation-based plausibility ratio in $[0, 1]$ used to judge paraphrase equivalence without labeled data."},
    {"term": "Sensitivity",
     "explanation": "The model's error rate on correctly-predicted validation inputs with accepted SEARs applied; 0% is ideal."},
    {"term": "HSEA",
     "explanation": "Human-selected semantically equivalent adversary: workers pick the most plausible of the top adversaries ranked by the score."},
    {"term": "Submodular coverage",
     "explanation": "Property of the selection objective: each new rule adds less coverage than the previous, which makes greedy picking near-optimal."},
    {"term": "Bug (in this paper's vocabulary)",
     "explanation": "A rule or SEA that enough human subjects accept as a genuine flaw of the model, not just a curiosity."},
]

P["keywords"] = [
    {"term": "adversarial examples", "meaning": "Inputs crafted to make a model err; here restricted to meaning-preserving paraphrases."},
    {"term": "model debugging", "meaning": "Finding and fixing systematic errors, treated as bug-hunting with human-readable rules."},
    {"term": "data augmentation", "meaning": "Expanding training data to change behavior; SEAR-flipped sentences are added before retraining."},
    {"term": "back-translation", "meaning": "Translating to another language and back to generate plausible paraphrases for equivalence scoring."},
    {"term": "paraphrase rules", "meaning": "Universal search-and-replace patterns — the paper's compact unit of a model bug."},
    {"term": "robustness", "meaning": "Stability of predictions under harmless rephrasing; the property SEAR measures and improves."},
]

P["prerequisites"] = ("You should be comfortable with supervised text classification — training a model on labeled "
                      "sentences and evaluating it on held-out data — and basic NLP notions like tokens and "
                      "part-of-speech tags. Familiarity with word embeddings helps for the fastText sentiment model, "
                      "but is not essential. No calculus or gradients are needed: SEAR treats models as black boxes "
                      "and works purely from their predictions. Knowing what neural machine translation and "
                      "back-translation are will make the semantic-scorer section click.")

P["prerequisites_v2"] = [
    {"concept": "Supervised classification",
     "one_line": "Training a model to map inputs to labels; here the debugged models are text classifiers.",
     "learn": None},
    {"concept": "Training vs. validation data",
     "one_line": "Held-out examples measure a model; they are also where SEAR finds its bugs.",
     "learn": None},
    {"concept": "Word embeddings",
     "one_line": "Dense vectors for words; the sentiment model debugged is a fastText classifier over them.",
     "learn": "embeddings"},
    {"concept": "Neural machine translation",
     "one_line": "Sequence-to-sequence translation models that SEAR runs in reverse to generate paraphrases.",
     "learn": "encoder-decoder"},
    {"concept": "Data augmentation",
     "one_line": "Expanding training data to change behavior — SEAR's chosen fix for confirmed bugs.",
     "learn": "data-augmentation"},
]

P["read_first"] = ["nl-adv-emnlp2018"]
P["read_next"] = ["hotflip-acl2018", "textattack-arxiv2020"]

P["reading_guide"] = ("Start with §1–2 for the SEA idea and the motivating question-answering example — Figure 1 is "
                      "the whole pitch in one picture. §3 is the machinery: Equations 1–3 define the adversary, the "
                      "semantic scorer, and the rule-selection objective, and Algorithm 1 shows the greedy loop. "
                      "§5.3 is the most interesting empirical section: SEARs beat human experts on both bug yield "
                      "and time, and Table 4 quantifies what humans find alone. §5.4 closes the loop by fixing bugs "
                      "with augmented training data. §7 lists the paper's own caveats about the scorer, which are "
                      "worth reading before you trust it.")

P["paper_figures"] = [
    {"file": "assets/figs/hnl3343/fig1_qa_example.png", "label": "Figure 1", "section": "idea",
     "what_to_see": ("The (a)–(d) ladder: a paragraph with the correct question and answer; a one-character attack "
                     "that breaks the grammar; and the SEA — a contraction — that keeps the meaning and flips the "
                     "answer."),
     "caption": ("Figure 1: Adversarial examples for question answering, where the model predicts the correct answer "
                 "for the question and input paragraph (1a and 1b). It is possible to fool the model by "
                 "adversarially changing a single character (1c), but at the cost of making the question "
                 "nonsensical. A **Semantically Equivalent Adversary** (1d) results in an incorrect answer while "
                 "preserving semantics.")},
    {"file": "assets/figs/hnl3343/fig2_rules.png", "label": "Figure 2", "section": "method",
     "what_to_see": ("(a) two example rules with the number of validation predictions each flips; (b)–(c) worked "
                     "examples where the rule's rewrite produces a wrong answer."),
     "caption": ("Figure 2: **Semantically Equivalent Adversarial Rules**: For the task of question answering, the "
                 "proposed approach identifies transformation rules for questions in (a) that result in paraphrases "
                 "of the queries, but lead to incorrect answers (#Flips is the number of times this happens in the "
                 "validation data). We show examples of rephrased questions that result in incorrect answers for "
                 "the two rules in (b) and (c).")},
    {"file": "assets/figs/hnl3343/fig3_vqa.png", "label": "Figure 3", "section": "method",
     "what_to_see": ("A VQA question about the tray's color with its original answer, plus paraphrased questions "
                     "sorted by decreasing semantic similarity — the meaning-preserving ones flip the answer."),
     "caption": ("Figure 3: **Visual QA Adversaries**: Paraphrasing questions to find adversaries for the original "
                 "question (top, in bold) asked of a given image. Adversaries are sorted by decreasing semantic "
                 "similarity.")},
    {"file": "assets/figs/hnl3343/fig4_process.png", "label": "Figure 4", "section": "method",
     "what_to_see": ("The four stages end to end: SEAs become candidate rules, the scorer filters out non-equivalent "
                     "rules, submodular coverage keeps the most complementary ones, and a human vets the survivors "
                     "into confirmed bugs."),
     "caption": ("Figure 4: **SEAR process.** (1) SEAs are generalized into candidate rules, (2) rules that are not "
                 "semantically equivalent are filtered out, e.g. r5 : (What→Which), (3) rules are selected according "
                 "to Eq (3), in order to maximize coverage and avoid redundancy (e.g. rejecting r2, valuing r1 more "
                 "highly than r4), and (4) a user vets selected rules and keeps the ones that they think are bugs.")},
    {"file": "assets/figs/hnl3343/fig5_experts.png", "label": "Figure 5", "section": "results",
     "what_to_see": ("Percent of correct predictions flipped per task: SEARs tower over expert-generated rules on "
                     "both VQA and sentiment, and the union of both sets adds only a little on top."),
     "caption": "Figure 5: Mistakes induced by expert-generated rules (green), SEARs (blue), and a combination of both (pink), with standard error bars."},
    {"file": "assets/figs/hnl3343/fig6_time.png", "label": "Figure 6", "section": "results",
     "what_to_see": ("Minutes subjects spend creating their own rules versus evaluating the SEARs — discovering "
                     "rules costs more time than vetting the automatically found ones."),
     "caption": "Figure 6: Time for users to create rules (green) and to evaluate SEARs (blue), with standard error bars."},
]

P["results_tables"] = [
    {"title": "Multiple-choice QA: rules SEAR found (paper Table 1)",
     "columns": ["Rule", "% of validation predictions flipped"],
     "rows": [["What is → What's", "2%"],
              ["What resource → Which resource", "1%"],
              ["What was → So what was", "2%"],
              ["What did → And what did", "2%"]]},
    {"title": "Visual QA: the four accepted rules (paper Table 2)",
     "columns": ["Rule", "% flipped"],
     "rows": [["WP VBZ → WP's", "3.3%"],
              ["What NOUN → Which NOUN", "3.9%"],
              ["What color → colour", "2.2%"],
              ["ADV is → Where's", "2.1%"]]},
    {"title": "Sentiment: example rules (paper Table 3)",
     "columns": ["Rule", "% flipped"],
     "rows": [["movie → film (Neg → Pos)", "2%"],
              ["film → movie (Pos → Neg)", "1%"],
              ["is → was", "4%"],
              ["this → that", "1%"],
              ["DET NOUN is → it is", "1%"]]},
    {"title": "What humans find alone (paper Table 4; 300 comparisons per task)",
     "columns": ["Setup", "Neither found", "Only human found", "Only SEAR found", "Both found"],
     "rows": [["VQA, humans vs SEAs", "145 (48%)", "47 (16%)", "54 (18%)", "54 (18%)"],
              ["VQA, humans vs HSEAs", "127 (42%)", "38 (13%)", "72 (24%)", "63 (21%)"],
              ["Sentiment, humans vs SEAs", "177 (59%)", "45 (15%)", "47 (16%)", "31 (10%)"],
              ["Sentiment, humans vs HSEAs", "161 (54%)", "40 (13%)", "63 (21%)", "36 (12%)"]]},
    {"title": "Bug-fixing by retraining (paper Table 6)",
     "columns": ["Model", "Validation accuracy", "Sensitivity (error rate)"],
     "rows": [["VQA original", "44.4%", "12.6%"],
              ["VQA SEAR-augmented", "45.7%", "1.4%"],
              ["Sentiment original", "22.1%", "12.6%"],
              ["Sentiment SEAR-augmented", "21.3%", "3.4%"]]},
]

P["results_takeaways"] = [
    {"claim": "SEARs uncover several times more mistakes than expert-written rules",
     "evidence": ("Filtered SEARs flip a far larger share of correct predictions than the rules the expert subjects "
                  "created on both tasks, and the union of the two sets adds little over SEARs alone."),
     "source": "Figure 5, §5.3"},
    {"claim": "Vetting machine-found rules costs less time than writing your own",
     "evidence": ("Subjects spent more minutes discovering their own rules than evaluating the SEARs the system "
                  "proposed — which yielded far more bugs per minute."),
     "source": "Figure 6, §5.3"},
    {"claim": "Retraining on SEAR-augmented data removes most bugs at no accuracy cost",
     "evidence": ("Sensitivity drops by roughly an order of magnitude on both tasks while the accuracy changes "
                  "stay statistically insignificant."),
     "source": "Table 6, §5.4"},
]

P["metrics"] = [
    {"name": "Sensitivity",
     "meaning": "Error rate on a dataset built by applying accepted SEARs to correctly-predicted validation instances.",
     "better": "lower",
     "context": "Zero percent is ideal; it counts the bugs that remain after fixing."},
    {"name": "% of correct predictions flipped",
     "meaning": "Share of validation predictions a rule or rule set changes; more flips means more bugs found.",
     "better": "higher (when hunting bugs)",
     "context": "Reported per rule in Figures 2–3 and per rule set in Figure 5."},
    {"name": "Time (minutes)",
     "meaning": "How long subjects spend creating rules themselves versus evaluating automatically found SEARs.",
     "better": "lower",
     "context": "Figure 6; SEARs trade a small review cost for a much higher bug yield."},
]

P["self_check"] = [
    {"q": "Why does SEAR use back-translation instead of a trained semantic-similarity classifier?",
     "a": ("Back-translation needs no hand-labeled equivalence data and captures whether a rewrite is a plausible "
           "paraphrase. The paper tunes its single decision threshold on Mechanical Turk judgments instead, so the "
           "scorer's errors are measured rather than assumed.")},
    {"q": "Why does rule selection give each example only its single best rule?",
     "a": ("So overlapping rules that flip the same examples are not double-counted, and the chosen set spreads its "
           "flips over as many distinct bugs as possible within the budget.")},
    {"q": "If the scorer filters out bad rules, why keep humans in the loop at all?",
     "a": ("The scorer under-penalizes some meaning changes — preposition swaps slip through — and is biased toward "
           "common terms, so experts still confirm which flips are real bugs before anything is fixed.")},
]

P["discussion_questions"] = [
    "Could a modern sentence-embedding model replace the back-translation scorer without losing precision?",
    "Do today's large language models still fail on SEAR-style rules like contractions after wh-words?",
    "What would an interactive bug-fixing workflow look like beyond simple data augmentation?",
    "How would SEAR's coverage objective change if rules could be weighted rather than treated equally?",
]

P["remember"] = [
    "SEARs are search-and-replace rules that flip predictions while preserving meaning.",
    "Back-translation ratios judge equivalence; one threshold separates bugs from meaning changes.",
    "Accepted rules become training data: retrain, and the bug class disappears.",
]

P["toy_example"] = ("Toy walkthrough (all values invented, for intuition only). Suppose a QA model answers "
                    "'What is the capital of Peru?' correctly. A search finds one edit — 'is' → \"'s\" — and now "
                    "'What's the capital of Peru?' is answered wrongly, with the meaning intact: that pair is an SEA. "
                    "Generalizing the edit gives the rule (is → 's) after wh-words; the back-translation scorer "
                    "confirms the paraphrases stay equivalent, and greedy coverage keeps it only if it flips "
                    "examples other chosen rules miss. A human eyeballs the flipped questions, agrees it is a real "
                    "bug, and the fixed training data then teaches the model the contraction. The paper's actual "
                    "contraction rule has exactly this shape — only the numbers come from the real experiments.")

P["limitations"] = ("The paper is candid about its weak spots. The back-translation scorer under-penalizes some "
                    "meaning changes — preposition swaps slip through — and its paraphrase models are biased toward "
                    "common terms and toward keeping the original sentence structure. Paraphrase models are "
                    "unreliable on long texts, so SEAs and SEARs are restricted to sentences. Because equivalence "
                    "judgment is itself noisy, humans remain in the loop to vet which flips count as bugs. Finally, "
                    "the chosen fix is deliberately simple — data augmentation plus retraining — and richer "
                    "interactive collaborations between humans and SEARs are left as future work.")

P["experiments"] = ("Three black-box models are debugged: a BiDAF multiple-choice reading model, a multiple-choice "
                    "VQA model (Zhu et al., 2016), and a fastText sentiment classifier trained on Rotten Tomatoes "
                    "and tested on IMDB. Two human studies back the comparisons. In the expert study, 26 subjects "
                    "(students, graduate students, and professors with at least one graduate ML/NLP course) create "
                    "up to ten rules per task in roughly fifteen minutes, then evaluate twenty SEARs one at a time, "
                    "rejecting non-equivalent ones; the first ten accepted count. In the comparison study, three "
                    "Mechanical Turk workers per task get ten attempts to find adversaries among 100 correctly-"
                    "predicted instances, yielding 300 human-versus-SEA and 300 human-versus-HSEA comparisons; "
                    "equivalence is judged by ten-plus crowd workers on a 1–5 scale, with a median of four counting "
                    "as equivalent. The fix experiment retrains on augmented data and reports validation accuracy "
                    "plus sensitivity. The paper reports 575 citations on Semantic Scholar.")

P["analogy"] = ("A spell-checker for bugs instead of typos: instead of fixing one wrong word at a time, you write a "
                "rule — replace \"is\" with \"'s\" here — that catches a whole family of mistakes. Then you patch the "
                "textbook the model studied, and the next edition stops erring.")

P["diagram"] = {"mermaid": ("flowchart LR\n"
                            "  A[Validation set of correct predictions] --> B[Find SEAs: meaning-preserving edits that flip]\n"
                            "  B --> C[Generalize edits into candidate search-replace rules]\n"
                            "  C --> D[Back-translation scorer drops meaning-changing rules]\n"
                            "  D --> E[Greedy submodular coverage picks the rule set]\n"
                            "  E --> F[Human experts vet flips and confirm bugs]\n"
                            "  F --> G[Augment training data with rule-flipped examples]\n"
                            "  G --> H[Retrain: sensitivity drops, accuracy holds]")}

P["time_to_read"] = {"quick": 15, "full": 60}

P["sources"] = [
    "https://aclanthology.org/P18-1079/",
    "https://aclanthology.org/P18-1079.pdf",
    "https://github.com/marcotcr/sears",
]

P["verified"] = True

json.dump(P, open(OUT, "w"), indent=2, ensure_ascii=False)
print("wrote", OUT)