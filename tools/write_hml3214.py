import json, pathlib

ROOT = pathlib.Path("/data/tranquangchung/workspace/My_App/PaperAward")
OUT = ROOT / "data/papers/ml/cpo-icml2024.json"
FIG = "assets/figs/hml3214/"

P = {}

P["id"] = "cpo-icml2024"
P["title"] = ("Contrastive Preference Optimization: Pushing the Boundaries of "
              "LLM Performance in Machine Translation")
P["authors"] = ["Haoran Xu", "Amr Sharaf", "Yunmo Chen", "Weiting Tan",
                "Lingfeng Shen", "Benjamin Van Durme", "Kenton Murray",
                "Young Jin Kim"]
P["year"] = 2024
P["conference"] = "ICML"
P["venue"] = "ICML 2024"
P["domain"] = "ml"
P["arxiv_id"] = "2401.08417"
P["pdf_url"] = "https://arxiv.org/pdf/2401.08417"
P["code_url"] = "https://github.com/fe1ixxu/ALMA"
P["difficulty"] = 3
P["award"] = None
P["tags"] = ["machine translation", "preference optimization", "LLM", "DPO",
             "alignment", "FLORES-200"]

P["one_liner"] = ("A uniform-reference simplification of DPO plus an SFT term lets a 13B "
                  "translation LLM match or beat GPT-4 and WMT winners with 22K parallel sentences.")

P["tldr"] = ("Gold references are no longer reliable translation standards: strong LLMs sometimes score "
             "above them under reference-free metrics. CPO adapts DPO for machine translation with a "
             "uniform reference policy plus a language-modeling term, tuning 0.1% on AI-chosen "
             "preferred/dis-preferred triplets.")

P["idea_in_5"] = ("Reference-based translation evaluation is breaking: strong LLMs now score above the "
                  "gold references. So the paper trains on comparisons instead: quality models rank "
                  "reference, GPT-4, and ALMA translations, keeping best and worst. CPO adapts DPO with a "
                  "uniform reference policy, so reference terms cancel and no frozen model is loaded. An "
                  "added NLL term keeps outputs fluent and preferred-style. Fine-tuning 0.1% of parameters "
                  "on 22K pairs yields ALMA-13B-R, matching or beating GPT-4 and WMT winners.")

P["problem"] = ("Machine-translation evaluation and training have long treated human gold references as "
                "near-ground-truth. The paper documents that this is no longer safe: when the FLORES-200 "
                "gold references are scored by strong reference-free quality models (KIWI-XXL and XCOMET) "
                "on 2009 sentences across five languages, translations from ALMA-13B-LoRA and "
                "gpt-4-1106-preview win against the reference surprisingly often - e.g. GPT-4 wins 79.43% "
                "of xx-to-en comparisons under KIWI-XXL. Two consequences follow. First, training only "
                "toward references (supervised fine-tuning) caps a model at the reference's quality and "
                "gives it no signal to avoid near-perfect but flawed outputs such as omissions. Second, "
                "reference-based metrics like BLEU cannot measure these improvements. The authors want a "
                "training objective that learns from 'this translation is better than that one' judgments, "
                "using cheap preference data, without DPO's cost of holding a full frozen reference policy "
                "in memory.")

P["why_it_matters"] = ("CPO shows preference optimization transfers cleanly to machine translation with a "
                       "practical twist: setting the DPO reference policy to uniform makes the objective "
                       "simpler and cheaper than both DPO and PPO-style RLHF, while an added SFT term "
                       "prevents degradation. With ~0.1% of parameters tuned and ~22K sentence pairs, "
                       "ALMA-13B-R matches or beats GPT-4 and WMT winners on WMT'21/'22/'23 test sets, "
                       "and human evaluators rate it above its own teacher (average 5.16 vs 4.86 on a 0-6 "
                       "scale). It also supplies evidence that LLM-generated translations can exceed the "
                       "gold references they were benchmarked against, which reframes how translation "
                       "datasets should be evaluated.")

P["impact"] = ("The paper (566+ Semantic Scholar citations) is a widely cited bridge between RLHF-style "
               "preference optimization and machine translation, and its ALMA line of models became a "
               "standard open baseline for LLM-based translation. Its uniform-reference CPO loss has been "
               "adopted as a lightweight DPO alternative, and its 'gold references lose to LLMs' analysis "
               "is cited in work rethinking translation benchmarks. Human-labeled preference data was "
               "only needed for two directions and the authors' own appendix reports it had minimal "
               "effect - reinforcing that AI-selected preferences from existing strong models can suffice.")

P["method"] = """The method has two halves: building preference data out of translations that reference-free
quality models can rank, and a contrastive training objective that is cheaper than DPO.

**Step 1 - critique of gold references.** The authors first show, on 2009 FLORES-200
sentences x 5 languages (de, cs, is, zh, ru), that state-of-the-art translations beat the
gold references under reference-free evaluators KIWI-XXL and XCOMET. Concretely, for
xx-to-en directions ALMA-13B-LoRA wins 73.24% of comparisons under KIWI-XXL (60.17% under
XCOMET) and gpt-4-1106-preview wins 79.43% (54.25%). This motivates learning from
*comparisons* rather than from references alone.

**Step 2 - triplet preference data.** For every source sentence they collect three
candidate translations: the gold reference $y_{ref}$, a GPT-4 translation
$y_{gpt4}$, and an ALMA-13B-LoRA translation $y_{alma}$, giving 2009 sentences per
direction pair. Both reference-free metrics (average of KIWI-XXL and XCOMET scores) rank
the three: the highest-scoring translation becomes the **preferred** output $y_w$, the
lowest becomes the **dis-preferred** output $y_l$, and the middle one is discarded. The
data thus contains the reference in the losing seat as often as in the winning seat, which
is exactly the signal SFT cannot express.

**Step 3 - from DPO to CPO.** DPO trains a policy $\\pi_\\theta$ against a frozen reference
policy $\\pi_{ref}$ with a Bradley-Terry-style loss: the log-sigmoid of a difference of
implicit rewards, one reward per candidate, each reward being $\\beta \\log$ of the policy-to-
reference probability ratio. Because the reference terms appear inside the ratio, DPO must
keep a full copy of $\\pi_{ref}$ in memory during training. The paper's key move is to set
$\\pi_{ref}$ to the **uniform distribution** $U$ over translations. Under a uniform reference,
$\\log \\pi_{ref}(y|x)$ is a constant for every candidate, so the ratio terms reduce to plain
log-probabilities of the policy and the constants cancel inside the loss difference. The
resulting objective, CPO with uniform reference, is just
$-\\log \\sigma(\\beta \\log \\pi_\\theta(y_w|x) - \\beta \\log \\pi_\\theta(y_l|x))$: no
reference model is loaded, which saves both memory and compute. The authors also prove
(Theorem 1, Appendix C) that this uniform-reference loss is an upper bound on the
original KL-regularized RLHF loss plus a constant when the uniform reference equals the
ideal policy $\\pi_w$, so the simplification does not change the optimization target in that
limit.

**Step 4 - the NLL term.** Pure contrastive training can drift from fluent language
modeling, so CPO adds a maximum-likelihood term on the preferred translation:
$-\\mathbb{E}[\\log \\pi_\\theta(y_w|x)]$, the negative log-likelihood (NLL) used in ordinary
SFT. Formally the paper frames this as a constrained problem: minimize the uniform-reference
DPO loss subject to a behavior-cloning constraint that the KL divergence to the ideal policy
$\\pi_w$ stays below $\\varepsilon$ (following Hejna et al., 2023), which yields the combined CPO loss
$L_{prefer} - \\mathbb{E}[\\log \\pi_\\theta(y_w|x)]$. The ablation (Figure 4) shows both
components matter: removing either the contrastive or the NLL part lowers the average
reference-free evaluation score.

**Step 5 - efficient fine-tuning setup.** Training uses LoRA rank 16 on ALMA-13B-Relaxed
(ALMA-13B-R), touching about 12M parameters (~0.1% of the model), batch size 128, 0.01
warmup ratio, a single epoch, max 512 tokens, DeepSpeed, and $\\beta = 0.1$ from Rafailov et
al. (2023). The training set is 2K sentence pairs per direction x 10 directions (cs, de,
is, zh, ru to and from en) = 20K, plus 1K human-labeled preference pairs that exist only
for en-to-zh and en-to-de; a footnote reports the human-labeled data had minimal effect
(Appendix D). Evaluation is on WMT'21 test sets (WMT'21 for is, WMT'22 for the others),
with an auxiliary WMT'23 test set for 6 directions. Baselines include the untuned
ALMA-13B-LoRA, TowerInstruct (excluded from WMT'22 due to suspected training-data
contamination), GPT-4 (gpt-4-1106-preview), the WMT winning systems, and ablations that
apply plain SFT or vanilla DPO to the same preferred translations - both of which the paper
reports slightly *hurt* relative to the untuned model, making the NLL-augmented
formulation essential to the gains."""

P["walkthrough"] = [
    {"step": 1, "title": "Show references can lose",
     "what": "Score FLORES-200 gold references and GPT-4 / ALMA translations with KIWI-XXL and XCOMET.",
     "why": "Establishes that references are flawed targets, motivating comparison-based training."},
    {"step": 2, "title": "Collect three translations per sentence",
     "what": "For each of 2009 sentences per direction, take the reference, a GPT-4 translation, and an ALMA-13B-LoRA translation.",
     "why": "Creates a candidate pool where any member can be best or worst."},
    {"step": 3, "title": "Rank with reference-free metrics",
     "what": "Average KIWI-XXL and XCOMET scores; top becomes preferred y_w, bottom becomes dis-preferred y_l, middle discarded.",
     "why": "Turns existing quality models into a free preference annotator at scale."},
    {"step": 4, "title": "Set the DPO reference to uniform",
     "what": "Replace pi_ref with U; log pi_ref becomes constant and cancels, leaving a plain log-prob contrast.",
     "why": "Removes the frozen reference model from memory - the main efficiency win of CPO."},
    {"step": 5, "title": "Add the NLL term",
     "what": "Add -log pi_theta(y_w|x) to the contrastive loss, framed as a KL behavior-cloning constraint.",
     "why": "Keeps outputs fluent and preferred-style; ablations show removing it hurts."},
    {"step": 6, "title": "LoRA fine-tune ALMA-13B",
     "what": "Train rank-16 LoRA (~0.1% of params), batch 128, one epoch, beta=0.1, on 20K pairs.",
     "why": "Cheap adaptation; the resulting model is named ALMA-13B-R (or ALMA-13B-Relaxed)."},
    {"step": 7, "title": "Evaluate reference-free and by humans",
     "what": "Compare against GPT-4, WMT winners, SFT and DPO ablations on WMT'21/'22/'23; run blinded human scoring.",
     "why": "Confirms gains hold across metrics, directions, and human judgment."},
]

P["key_equations"] = [
    {"name": "Negative log-likelihood of translations",
     "latex": r"\mathcal{L}_{NLL} = -\mathbb{E}_{(x,y)\sim D}\left[\log \pi_\theta(y \mid x)\right]",
     "explanation": "The standard language-modeling (SFT) loss over translation pairs: maximize the "
                    "log-probability the model assigns to target translations. In this paper it also "
                    "appears as the term added to the contrastive loss, and as the metric-bias check.",
     "intuition": "Just train on good translations the usual way; CPO keeps this term so outputs stay fluent.",
     "symbols": [{"symbol": r"x", "meaning": "source sentence"},
                 {"symbol": r"y", "meaning": "target translation"},
                 {"symbol": r"D", "meaning": "training data of source-target pairs"},
                 {"symbol": r"\pi_\theta", "meaning": "translation model with parameters theta"},
                 {"symbol": r"\mathcal{L}_{NLL}", "meaning": "negative log-likelihood loss"}]},
    {"name": "DPO loss",
     "latex": r"\mathcal{L}(\pi_\theta; \pi_{ref}) = -\mathbb{E}_{(x,y_w,y_l)\sim D}\left[\log \sigma\left(\beta \log \frac{\pi_\theta(y_w \mid x)}{\pi_{ref}(y_w \mid x)} - \beta \log \frac{\pi_\theta(y_l \mid x)}{\pi_{ref}(y_l \mid x)}\right)\right]",
     "explanation": "Direct Preference Optimization: the log-sigmoid of the difference between implicit "
                    "rewards of preferred and dis-preferred translations, each an implicit reward being "
                    "beta times the log ratio of policy to reference probability. Requires a frozen "
                    "reference policy in memory.",
     "intuition": "Raise probability of the better translation and lower the worse one, measured relative to a fixed starting model.",
     "symbols": [{"symbol": r"x", "meaning": "source sentence"},
                 {"symbol": r"y_w", "meaning": "preferred translation"},
                 {"symbol": r"y_l", "meaning": "dis-preferred translation"},
                 {"symbol": r"\pi_\theta", "meaning": "policy being trained"},
                 {"symbol": r"\pi_{ref}", "meaning": "frozen reference policy"},
                 {"symbol": r"\sigma", "meaning": "sigmoid function"},
                 {"symbol": r"\beta", "meaning": "temperature hyperparameter (0.1 here)"}]},
    {"name": "CPO loss with uniform reference",
     "latex": r"\mathcal{L}(\pi_\theta; U) = -\mathbb{E}_{(x,y_w,y_l)\sim D}\left[\log \sigma\left(\beta \log \pi_\theta(y_w \mid x) - \beta \log \pi_\theta(y_l \mid x)\right)\right]",
     "explanation": "Setting the DPO reference policy to the uniform distribution U makes the "
                    "log pi_ref terms constant, and they cancel inside the difference. No reference model "
                    "is loaded during training; only the policy's own log-probabilities appear.",
     "intuition": "Same contrast as DPO but the 'relative to where you started' anchor is free, so memory and speed improve.",
     "symbols": [{"symbol": r"x", "meaning": "source sentence"},
                 {"symbol": r"y_w", "meaning": "preferred translation"},
                 {"symbol": r"y_l", "meaning": "dis-preferred translation"},
                 {"symbol": r"\pi_\theta", "meaning": "policy being trained"},
                 {"symbol": r"U", "meaning": "uniform reference distribution over translations"},
                 {"symbol": r"\beta", "meaning": "temperature hyperparameter (0.1 here)"}]},
    {"name": "Behavior-cloning-constrained objective",
     "latex": r"\min_{\pi_\theta} \mathcal{L}(\pi_\theta, U) \quad \text{s.t.} \quad \mathbb{E}_{(x,y_w)\sim D}\left[\mathrm{KL}\left(\pi_w(y_w \mid x) \,\|\, \pi_\theta(y_w \mid x)\right)\right] < \varepsilon",
     "explanation": "The paper frames adding the NLL term as constrained optimization: minimize the "
                    "uniform-reference contrastive loss while keeping the policy within KL distance "
                    "epsilon of the ideal policy pi_w (following Hejna et al., 2023).",
     "intuition": "Stay close to high-quality translations while you push bad ones down, instead of drifting freely.",
     "symbols": [{"symbol": r"\mathcal{L}(\pi_\theta, U)", "meaning": "uniform-reference CPO loss"},
                 {"symbol": r"\pi_w", "meaning": "ideal (ground-truth) translation policy"},
                 {"symbol": r"\pi_\theta", "meaning": "policy being trained"},
                 {"symbol": r"\mathrm{KL}", "meaning": "Kullback-Leibler divergence"},
                 {"symbol": r"\varepsilon", "meaning": "allowed divergence budget"},
                 {"symbol": r"D", "meaning": "preference dataset"}]},
    {"name": "Full CPO objective",
     "latex": r"\mathcal{L}_{CPO} = \mathcal{L}_{prefer} - \mathbb{E}_{(x,y_w)\sim D}\left[\log \pi_\theta(y_w \mid x)\right]",
     "explanation": "The deployed loss: the contrastive preference term L_prefer (the uniform-reference "
                    "loss above) minus the log-likelihood of the preferred translation - i.e., CPO = DPO-style "
                    "contrast + an SFT/NLL term on preferred outputs. beta = 0.1 by default.",
     "intuition": "One loss doing two jobs: push bad translations down, and keep pulling toward the best one.",
     "symbols": [{"symbol": r"\mathcal{L}_{prefer}", "meaning": "contrastive preference loss term"},
                 {"symbol": r"\mathcal{L}_{CPO}", "meaning": "combined CPO objective"},
                 {"symbol": r"x", "meaning": "source sentence"},
                 {"symbol": r"y_w", "meaning": "preferred translation"},
                 {"symbol": r"\pi_\theta", "meaning": "policy being trained"}]},
]

P["glossary"] = [
    {"term": "CPO (Contrastive Preference Optimization)",
     "explanation": "This paper's objective: DPO-style contrast with a uniform reference policy plus an NLL term on preferred translations."},
    {"term": "DPO (Direct Preference Optimization)",
     "explanation": "RLHF alternative that trains on preference pairs against a frozen reference policy, no reward model or RL loop."},
    {"term": "Reference-free MT evaluation",
     "explanation": "Quality models (KIWI, XCOMET) that score translations without a gold reference; the metrics used for selection and evaluation here."},
    {"term": "Preferred / dis-preferred translation",
     "explanation": "Highest- and lowest-scoring candidate in a triplet, chosen by averaged KIWI-XXL and XCOMET scores; middle candidate discarded."},
    {"term": "ALMA-13B-R",
     "explanation": "The paper's final model: ALMA-13B-Relaxed after CPO fine-tuning; also written ALMA-13B-LoRA-CPO in some tables."},
    {"term": "LoRA",
     "explanation": "Low-Rank Adaptation: train small rank-decomposition matrices instead of all weights; rank 16 here (~0.1% of parameters)."},
    {"term": "Uniform reference policy",
     "explanation": "Replacing DPO's pi_ref with a uniform distribution so reference log-probs are constant and cancel; the core CPO simplification."},
    {"term": "FLORES-200",
     "explanation": "Multilingual translation benchmark whose dev/test sentences and gold references supply the source sentences and one triplet candidate."},
    {"term": "WMT",
     "explanation": "Workshop on Machine Translation; its annual shared-task test sets (2021-2023) and winning systems are the evaluation targets here."},
    {"term": "NLL term",
     "explanation": "Negative log-likelihood (SFT loss) on preferred translations added to the contrastive loss; ablations show removing it hurts."},
]

P["keywords"] = [
    {"term": "preference optimization", "meaning": "Training on 'which output is better' pairs instead of gold targets."},
    {"term": "machine translation", "meaning": "Translating text between languages; the paper's testbed domain."},
    {"term": "reference-free evaluation", "meaning": "Scoring translations with learned quality models, no gold needed."},
    {"term": "uniform reference", "meaning": "CPO's trick: uniform pi_ref makes DPO ratios collapse to log-probs."},
    {"term": "LoRA", "meaning": "Parameter-efficient fine-tuning; only ~0.1% of weights trained here."},
    {"term": "ALMA", "meaning": "The base LLM translation family this work fine-tunes into ALMA-13B-R."},
]

P["prerequisites"] = ("You should be comfortable with language-model training and with the idea of a "
                      "negative log-likelihood loss, and with supervised fine-tuning of LLMs on parallel "
                      "data. Prior exposure to RLHF or DPO helps but is not required - the paper re-derives "
                      "everything from the DPO objective in a self-contained way.")

P["prerequisites_v2"] = [
    {"concept": "Language-model likelihoods",
     "one_line": "A model assigns a probability to each token sequence; losses like NLL just push the preferred sequence's probability up.",
     "learn": None},
    {"concept": "Supervised fine-tuning (SFT)",
     "one_line": "Training an LLM directly on input-output pairs by maximum likelihood, the base for both translation and CPO.",
     "learn": None},
    {"concept": "RLHF / DPO preference training",
     "one_line": "Training from preferred-vs-dis-preferred pairs instead of rewards; DPO removes the reward model and RL loop.",
     "learn": "https://arxiv.org/abs/2305.18290"},
]

P["read_first"] = ["dpo-neurips2023"]

P["read_next"] = ["rlhf-preferences-neurips2017"]

P["reading_guide"] = ("Read Section 2 first (the gold-reference critique with Figure 1) to see why references "
                      "are flawed targets, then Section 3.1 for the triplet construction and Figure 3, then "
                      "Section 3.2 for the derivation from DPO to CPO (Equations 2-5). Tables 3-5 give the main "
                      "results per direction family; Section 5 answers the obvious objections: metric bias "
                      "(Table 6), human evaluation (Table 7), ablations (Figure 4), and dis-preferred data "
                      "quality (Table 8). Appendix C has the Theorem 1 bound; Appendix D shows human-labeled "
                      "data had minimal effect.")

P["pseudocode"] = """# Offline CPO training (one pass over preference triplets)
for (x, y_w, y_l) in D:                      # triplet: preferred, dis-preferred
    logp_w = log pi_theta(y_w | x)           # policy log-prob of preferred
    logp_l = log pi_theta(y_l | x)           # policy log-prob of dis-preferred
    L_prefer = -log sigmoid(beta * (logp_w - logp_l))     # uniform-reference contrast
    L_nll    = -logp_w                                   # SFT term on preferred
    loss     = L_prefer + L_nll
    loss.backward()                           # LoRA rank 16 only (~0.1% params)

# Preference data construction (offline, before training)
for x in FLORES_sentences:
    cands = [gold_reference(x), gpt4_translate(x), alma_lora_translate(x)]
    scores = mean_cometkiwi_xcomet(x, cands)   # KIWI-XXL and XCOMET, averaged
    y_w, y_mid, y_l = sort_by_score(cands, scores)
    dataset.add(x, preferred=y_w, dispreferred=y_l)   # middle candidate dropped"""

P["paper_figures"] = [
    {"file": FIG + "fig1.png",
     "label": "Figure 1 (hero)",
     "section": "1 (Introduction)",
     "what_to_see": "Scatter plot of average reference-free scores vs model size for 13B-class and other "
                    "translation systems. ALMA-13B-R (CPO) sits at or above GPT-4 and the WMT winners, and "
                    "above the dashed 'Gold Reference' line (~84.2) that FLORES-200 references themselves receive.",
     "caption": "Figure 1. A performance comparison featuring our proposed model ALMA-13B-R against other "
                "recently released 13B LLM-based models, as well as top-performing translation systems like "
                "GPT-4 and WMT winners. This evaluation covers the WMT'22 test data across 8 directions, "
                "involving translations to and from English for German, Czech, Chinese, and Russian. Scores "
                "are averaged by three different reference-free models: wmt23-cometkiwi-da-xxl, XCOMET-XXL, "
                "and wmt22-cometkiwi-da, and are also averaged across all directions. The gold reference is "
                "also evaluated due to the reference-free approach. Our model, ALMA-13B-R, developed by "
                "further training ALMA-13B-LoRA using our proposed CPO method, either matches or surpasses "
                "the most advanced translation models. We show the detailed numerical data for all systems "
                "presented in the figure in Appendix A."},
    {"file": FIG + "fig3.png",
     "label": "Figure 3",
     "section": "3.1 (Triplet preference data)",
     "what_to_see": "A concrete triplet for one source sentence: the GPT-4 translation scores 86.05 "
                    "(dis-preferred), ALMA-13B-LoRA scores 88.32, and the reference scores 90.32 "
                    "(preferred) - illustrating how KIWI/XCOMET scores pick y_w and y_l and the middle "
                    "candidate is discarded.",
     "caption": "Figure 3. A triplet of translations, either model-generated or derived from a reference, "
                "accompanied by their respective scores as assessed by reference-free models. For a given "
                "source sentence, the translation with the highest score is designated as the preferred "
                "translation, while the one with the lowest score is considered dis-preferred, and the "
                "translation with a middle score is disregarded."},
]

P["results_tables"] = [
    {"title": "Table 3: en-to-xx directions, average reference-free scores (KIWI-22 / KIWI-XXL / XCOMET)",
     "columns": ["System", "KIWI-22", "KIWI-XXL", "XCOMET"],
     "rows": [
         ["ALMA-13B-LoRA (untuned)", "82.48", "82.66", "92.76"],
         ["CPO (ALMA-13B-R)", "83.34", "85.74", "94.05"],
         ["GPT-4 (gpt-4-1106-preview)", "82.94", "83.83", "93.23"],
         ["WMT winners", "83.41", "84.81", "93.78"],
     ]},
    {"title": "Table 4: xx-to-en directions, average reference-free scores (KIWI-22 / KIWI-XXL / XCOMET)",
     "columns": ["System", "KIWI-22", "KIWI-XXL", "XCOMET"],
     "rows": [
         ["ALMA-13B-LoRA (untuned)", "80.53", "81.50", "86.74"],
         ["CPO (ALMA-13B-R)", "81.33", "82.43", "89.11"],
         ["GPT-4 (gpt-4-1106-preview)", "81.28", "82.60", "89.41"],
         ["WMT winners", "80.92", "81.19", "87.13"],
     ]},
    {"title": "Table 5: WMT'23 test, 6 directions, average scores (KIWI-22 / KIWI-XXL / XCOMET)",
     "columns": ["System", "KIWI-22", "KIWI-XXL", "XCOMET"],
     "rows": [
         ["Gold reference", "78.74", "75.56", "86.30"],
         ["WMT winners", "80.57", "77.72", "88.24"],
         ["TowerInstruct", "80.31", "77.18", "88.11"],
         ["ALMA-13B-LoRA (untuned)", "79.48", "76.00", "87.16"],
         ["CPO (ALMA-13B-R)", "80.55", "78.97", "89.74"],
     ]},
    {"title": "Table 7: human evaluation, zh-to-en, 400 samples, 0-6 scale (Kocmi et al., 2022)",
     "columns": ["System", "Avg score", "Avg rank", "Win %", "Tie %"],
     "rows": [
         ["ALMA-13B-LoRA", "4.86", "1.60", "62.50", "40.30"],
         ["ALMA-13B-R (CPO)", "5.16", "1.40", "77.80", "40.30"],
     ]},
]

P["results_takeaways"] = [
    {"claim": "CPO closes the gap to GPT-4 and WMT winners with ~0.1% tuned parameters.",
     "evidence": "On en-to-xx averages CPO (ALMA-13B-R) reaches 85.74 KIWI-XXL vs 83.83 for GPT-4 and 84.81 "
                 "for WMT winners (Table 3); on xx-to-en it is 82.43 vs 82.60 for GPT-4 (Table 4), roughly "
                 "matching it, and on WMT'23 it posts the best XCOMET (89.74, Table 5).",
     "source": "Tables 3, 4, 5"},
    {"claim": "The gains are not just metric-gaming: humans agree, and plain SFT or DPO on the same data hurt.",
     "evidence": "Bilingual annotators rate ALMA-13B-R above the untuned model (5.16 vs 4.86 avg, 77.80% win "
                 "rate, Table 7); ablations with SFT or vanilla DPO on the same preferred translations "
                 "slightly lower reference-free scores (Table 3, Section 5.1).",
     "source": "Table 7, Section 5.1"},
    {"claim": "Both loss components and natural dis-preferred data are needed.",
     "evidence": "Removing either the contrastive or the NLL term lowers average scores (Figure 4); replacing "
                 "naturally-selected dis-preferred translations with artificially noised ones drops xx-to-en "
                 "XCOMET from 89.11 to 88.23 and en-to-xx KIWI-XXL from 85.74 to 83.13 (Table 8).",
     "source": "Figure 4, Table 8, Sections 5.3-5.4"},
]

P["metrics"] = [
    {"name": "KIWI-XXL (wmt23-cometkiwi-da-xxl)",
     "meaning": "Reference-free translation quality score from the WMT'23 shared task, computed without any gold reference.",
     "better": "higher",
     "context": "Primary headline metric; averaged with XCOMET for triplet selection and reported in Tables 3-5."},
    {"name": "XCOMET (XCOMET-XXL)",
     "meaning": "Reference-free quality estimator from the COMET family that rates translation adequacy and fluency.",
     "better": "higher",
     "context": "Second headline metric; its average with KIWI-XXL decides which candidate translation is preferred."},
    {"name": "Human 0-6 quality score",
     "meaning": "Bilingual annotators rate each output 0-6 on a blinded, randomized comparison (Table 7 setup).",
     "better": "higher",
     "context": "Table 7 human evaluation, zh-to-en direction, 400 samples; the better system also gets higher win rates."},
]

P["self_check"] = [
    {"q": "Why does setting DPO's reference policy to the uniform distribution simplify training?",
     "a": "Because log pi_ref(y|x) becomes the same constant for every candidate translation, it cancels "
          "inside the difference of log-ratios in the DPO loss, leaving only the policy's own log-probabilities. "
          "No frozen reference model needs to be loaded, saving memory and compute."},
    {"q": "How are preferred and dis-preferred translations chosen without human labelers?",
     "a": "Three candidates per sentence (gold reference, GPT-4, ALMA-13B-LoRA) are scored by averaging "
          "KIWI-XXL and XCOMET reference-free scores; the highest becomes preferred, the lowest dis-preferred, "
          "and the middle one is discarded. Only 1K human-labeled pairs exist, for two directions, with minimal "
          "reported effect."},
    {"q": "Why add the NLL term to the contrastive loss?",
     "a": "Pure contrastive training can drift away from fluent modeling; the NLL term keeps the policy close "
          "to preferred translations (framed as a KL behavior-cloning constraint). The Figure 4 ablation shows "
          "removing it - or the contrastive term - lowers average reference-free scores, and plain SFT or DPO "
          "on the same data actually hurt."},
]

P["discussion_questions"] = [
    "Preference data here is selected by KIWI-XXL and XCOMET themselves - to what extent could CPO inherit "
    "these evaluators' biases for qualities they measure poorly, like discourse coherence?",
    "If gold references lose to LLM translations, which benchmark datasets should measure progress, and does "
    "'beating the reference' remain a meaningful target?",
    "CPO's uniform reference removes DPO's anchor entirely; in domains where drift is dangerous (medical, "
    "legal translation), is that anchor worth its memory cost?",
    "The triplet pool holds only three systems' outputs - would a wider candidate pool change which "
    "translations become dis-preferred, and how much would that matter?",
]

P["remember"] = [
    "CPO = DPO with uniform reference (terms cancel) plus an NLL term on preferred translations.",
    "Preference triplets come from reference, GPT-4, ALMA scores ranked by KIWI-XXL + XCOMET.",
    "0.1% of parameters, 22K pairs: ALMA-13B-R matches or beats GPT-4 and WMT winners.",
]

P["toy_example"] = ("TOY EXAMPLE (invented numbers, for intuition only). Suppose for source x the three "
                   "candidates score: reference 90, GPT-4 86, ALMA 88. Then y_w = reference, y_l = GPT-4's "
                   "translation, and ALMA's is discarded. With beta = 0.1 and toy log-probs log p(y_w|x) = "
                   "-2.0, log p(y_l|x) = -3.5, the contrastive term is -log sigmoid(0.1 * (-2.0 + 3.5)) = "
                   "-log sigmoid(0.15), which pushes the preferred translation's probability up and the "
                   "dis-preferred one's down; the NLL term additionally raises p(y_w|x) directly. Every "
                   "gradient step does both jobs at once - no reward model, no reference model in memory.")

P["limitations"] = ("The authors are candid about several caveats. First, headline results are reference-free "
                    "metric scores; the paper does not lead with reference-based metrics like BLEU, and its own "
                    "human evaluation covers a single direction (zh-to-en) with 400 samples. Second, preference "
                    "labels are chosen by KIWI-XXL and XCOMET, so gains could partly reflect those evaluators' "
                    "biases; the paper's Section 5.1 rebuttal uses alternative selectors and a non-COMET metric "
                    "(BLEURT), but metric-bias risk is not fully eliminated. Third, training data comes from "
                    "FLORES-200 sentences and three systems' translations (reference, GPT-4, ALMA), so the "
                    "preference distribution is narrow compared with open-ended RLHF data. Fourth, human-labeled "
                    "preference pairs exist only for en-to-zh and en-to-de, and the authors' Appendix D reports "
                    "they had minimal effect, leaving the general value of human preferences less tested. "
                    "Finally, results cover one 13B model on ten cs/de/is/zh/ru-to-and-from-en directions; "
                    "transfer to other language families or tasks is not established.")

P["experiments"] = ("Evaluation spans ten translation directions on FLORES-200 dev/test plus WMT'23 test sets, "
                    "using KIWI-XXL and XCOMET averaged together. Table 3 (en-to-xx) reports CPO at 83.34/85.74/"
                    "94.05 average scores versus ALMA 82.48/82.66/92.76, GPT-4 82.94/83.83/93.23, and the WMT "
                    "winning systems 83.41/84.81/93.78. Table 4 (xx-to-en) shows CPO at 81.33/82.43/89.11 versus "
                    "ALMA 80.53/81.50/86.74 and GPT-4 81.28/82.60/89.41. Table 5 on WMT'23 places CPO at "
                    "80.55/78.97/89.74 against winners at 80.57/77.72/88.24 and TowerInstruct at 80.31/77.18/"
                    "88.11. A 400-sample blind human evaluation of zh-to-en (Table 7) ranks ALMA-13B-R first "
                    "with a 5.16 average score and 77.8% win rate versus ALMA's 4.86 and 62.5%. Ablations (Table "
                    "8 and Section 5) remove the NLL term, swap the selection metric, vary the reference "
                    "distribution, and compare SFT/DPO/CPO on the same triplets; plain SFT or DPO on the AI-"
                    "chosen data actually lowered scores, while the full CPO objective was best.")

P["analogy"] = ("Grading translations without an answer key: a teacher reads three drafts per prompt, keeps "
               "the best as an example and the worst as a counter-example, and the class practices 'know the "
               "good, avoid the bad' - while still copying the best draft to keep handwriting neat (the NLL term).")

P["diagram"] = {"mermaid": "flowchart LR\n  A[FLORES-200 sentence x] --> B[3 candidates:\nreference, GPT-4, ALMA]\n  B --> C[KIWI-XXL + XCOMET\nscores averaged]\n  C --> D[preferred y_w top\ndis-preferred y_l bottom\nmiddle discarded]\n  D --> E[CPO loss:\nuniform-ref contrast\n+ NLL on y_w]\n  E --> F[LoRA rank-16\nfine-tune ALMA-13B\n0.1% params]\n  F --> G[ALMA-13B-R\nmatches or beats GPT-4\nand WMT winners]"}

P["time_to_read"] = {"quick": 20, "full": 60}

P["sources"] = [
    "https://arxiv.org/abs/2401.08417",
    "https://github.com/fe1ixxu/ALMA",
]

P["verified"] = True

OUT.write_text(json.dumps(P, ensure_ascii=False, indent=2) + "\n")
print("wrote", OUT, len(json.dumps(P)))