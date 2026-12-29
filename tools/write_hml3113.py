#!/usr/bin/env python3
"""Build data/papers/ml/deer-iclr2026.json (claim hml3113)."""
import json

p = {}
p["id"] = "deer-iclr2026"
p["title"] = "Dynamic Early Exit in Reasoning Models"
p["authors"] = ["Chenxu Yang", "Qingyi Si", "Yongjie Duan", "Zheliang Zhu", "Chenyu Zhu",
                "Qiaowei Li", "Minghui Chen", "Zheng Lin", "Weiping Wang"]
p["year"] = 2026
p["conference"] = "ICLR"
p["venue"] = "ICLR 2026"
p["domain"] = "ml"
p["arxiv_id"] = "2504.15895"
p["pdf_url"] = "https://arxiv.org/pdf/2504.15895"
p["sources"] = ["https://arxiv.org/abs/2504.15895"]
p["code_url"] = "https://github.com/iie-ycx/DEER"
p["award"] = None
p["difficulty"] = 3
p["time_to_read"] = {"quick": 10, "full": 30}
p["verified"] = True
p["tags"] = ["efficiency", "test-time compute", "chain-of-thought", "early exit",
             "reasoning models", "overthinking", "confidence estimation", "inference acceleration"]

p["one_liner"] = ("DEER lets a reasoning model stop mid-thought the moment its trial answer is "
                  "confident, cutting chain-of-thought length by up to 80% while accuracy goes up.")

p["tldr"] = ("Long chains of thought overthink. DEER monitors reasoning for transition points, "
             "induces a trial answer, and exits when the model's token-level confidence exceeds "
             "a threshold - training-free, cutting tokens 19-80% with accuracy gains of 0.3-5 points.")

p["problem"] = ("Large reasoning language models (LRMs) solve hard problems by generating long "
                "chains of thought, but length comes at a price: overthinking slows inference and "
                "can even hurt accuracy, as extremely detailed or redundant steps drift and "
                "contradict earlier work. The paper's own statistics make the case: about 75% of "
                "samples contain a 'pearl reasoning' point - a juncture where the reasoning so far "
                "is precisely sufficient for a correct answer - and some samples are correct ONLY "
                "if the model exits early, because continuing leads it into error. Existing fixes "
                "are unsatisfying: static heuristics cut at a fixed fraction of steps, but the "
                "paper shows the optimal exit position varies per sample, so any fixed budget is "
                "suboptimal; budget-prompted methods still generate within a capped budget; and "
                "removing reasoning entirely destroys accuracy on hard problems. What is missing "
                "is a dynamic, per-sample signal for 'the answer is already determined'.")

p["why_it_matters"] = ("Test-time scaling makes inference cost the bottleneck for deploying "
                        "reasoning models, and DEER attacks it without any training: no new model, "
                        "no fine-tuning, no extra data. On 10 benchmarks and 11 open reasoning "
                        "models it cuts chain-of-thought tokens by 19.1% to 80.1% while accuracy "
                        "IMPROVES by 0.3% to 5.0% - a rare win-win - and latency drops by 27.9% to "
                        "40.1% (58.6% with branch-parallel decoding). Because the exit signal is "
                        "the model's own confidence, the idea should transfer to any model that "
                        "exposes token probabilities.")

p["keywords"] = [
    {"term": "Pearl reasoning", "meaning": "The juncture where reasoning so far is precisely sufficient for a correct answer.", "foundation": None},
    {"term": "Early exit", "meaning": "Stopping generation mid-chain and delivering the answer formed so far.", "foundation": "chain-of-thought"},
    {"term": "Overthinking", "meaning": "Excessively long chains whose extra steps slow down and can degrade accuracy.", "foundation": None},
    {"term": "Action transition point", "meaning": "Marker like 'Wait' or 'Alternatively' where the model re-evaluates its path - a candidate exit.", "foundation": None},
    {"term": "Answer inducer", "meaning": "A prompt that makes the model commit to a trial answer from reasoning so far.", "foundation": None},
    {"term": "Confidence evaluator", "meaning": "Geometric mean of per-token max probabilities; compared against a threshold to decide the exit.", "foundation": "softmax"},
    {"term": "Token Budget Rate", "meaning": "Tokens used divided by vanilla tokens; lower is cheaper at equal accuracy.", "foundation": None},
    {"term": "Branch-parallel decoding", "meaning": "Running trial-answer evaluation concurrently with reasoning via a special attention mask.", "foundation": "kv-cache"},
]

p["remember"] = [
    "75% of samples contain a 'pearl' - reasoning already sufficient for a correct answer.",
    "Exit when trial-answer confidence exceeds lambda; no training, no architecture change.",
    "Cut tokens 19-80% across 11 models while accuracy rises 0.3-5 points.",
]

p["idea_in_5"] = (
    "Reasoning models know answers before they finish. DEER watches the chain for transition "
    "markers like 'Wait' - natural checkpoints where the model re-evaluates. At each checkpoint "
    "it prompts a boxed trial answer and scores the model's own token-level confidence via a "
    "geometric mean. If confidence beats a fixed threshold, generation stops and that answer is "
    "delivered; otherwise reasoning continues. Training-free, it cuts tokens 19-80% while raising "
    "accuracy.")

p["analogy"] = ("It is a student in an exam who glances at their scratch work every few minutes. "
                "If they are sure the answer is already determined, they circle it and move on; "
                "otherwise they keep writing. DEER gives the model that same self-check reflex.")

p["prerequisites"] = ("Familiarity with chain-of-thought prompting and reasoning models (DeepSeek-R1 "
                      "style long CoT), and the notion of per-token probabilities from a language "
                      "model's softmax head. No training or probing knowledge needed.")

p["prerequisites_v2"] = [
    {"concept": "Chain-of-thought prompting",
     "one_line": "Prompting a model to reason step by step before answering.",
     "learn": "https://paperaward.github.io/paper/t0-iclr2022/"},
    {"concept": "Token-level probabilities",
     "one_line": "The softmax distribution the model outputs at every generation step.",
     "learn": "https://paperaward.github.io/paper/probes-arxiv2016/"},
]

p["read_first"] = []
p["read_next"] = []
p["reading_guide"] = ("Read Section 2 first: Figure 1's correctness statistics motivate the whole "
                      "paper. Section 3 is the method - understand the three modules (transition "
                      "monitor, answer inducer, confidence evaluator) before reading the equations. "
                      "Table 1 is the main result across five benchmarks; Table 3 covers code "
                      "generation. Section 4.3's ablations tell you which exit detector and "
                      "threshold to pick in practice.")

p["metrics"] = [
    {"name": "Accuracy (Acc)", "meaning": "Fraction of test problems answered correctly.", "better": "higher",
     "context": "DEER improves over vanilla on 10 benchmarks: e.g. Qwen3-14B overall 82.8 -> 83.7, DeepSeek-R1-Distill-Qwen-7B 64.2 -> 69.2 (Table 1)."},
    {"name": "Tokens (Tok)", "meaning": "Average chain-of-thought tokens generated per problem.", "better": "lower",
     "context": "DEER reduces tokens 19.1-80.1% vs vanilla across 11 models; e.g. 7B model on GSM8K 1,484 -> 917 (Table 1)."},
    {"name": "Compression Ratio (CR)", "meaning": "Tokens used divided by vanilla tokens, as a percentage.", "better": "lower",
     "context": "DEER's overall CR is 61.5% on the 7B model and 57.1% on Qwen3-14B, versus 83-93% for the strongest baselines (Table 1)."},
]

p["results_takeaways"] = [
    {"claim": "DEER cuts chain-of-thought length while improving accuracy on all 10 benchmarks.",
     "evidence": "Across 11 reasoning models, tokens drop 19.1%-80.1% and accuracy rises 0.3%-5.0% versus vanilla generation (Abstract; Section 4.2).",
     "source": "Abstract, Section 4.2"},
    {"claim": "On DeepSeek-R1-Distill-Qwen-7B, DEER-PRo reaches 69.7% accuracy using 65.8% of vanilla tokens.",
     "evidence": "Table 1 Overall column: DEER-PRo 69.7 / 65.8% CR vs Vanilla 64.2 / 100%; every baseline trades accuracy for tokens or vice versa.",
     "source": "Table 1"},
    {"claim": "Early-exited answers are more accurate than vanilla answers on hard problems.",
     "evidence": "Early-exited samples are 88%-98% accurate (Figure 8); on MATH-500 a concurrent probe method reaches only ~80% versus DEER's 95%.",
     "source": "Section 4.4, Figure 8"}
]

p["method"] = """DEER (Dynamic Early Exit in Reasoning) is a training-free wrapper around any large reasoning
language model (LRM) that decides, per sample and per moment, whether the reasoning chain should
stop. It builds on two observations from the paper's pilot study. First, most samples contain a
"pearl reasoning" point - a juncture where the reasoning generated so far is precisely sufficient
for a correct answer (about 75% of samples in Figure 1). Second, the best exit position is
sample-specific: on MATH-500, 60.8% of originally-correct samples stay correct if the model exits
after just 20% of the reasoning steps, but the position of maximum correction on GPQA peaks at 50%
of steps (Figure 2), so any static exit budget is wrong for at least some samples.

**Format.** LRMs generate thoughts inside ``<think>`` ... ``</think>`` delimiters and answers
afterwards. DEER treats the boundary between deliberation (System 2, slow effortful reasoning) and
delivery (System 1, immediate response) as something to be discovered dynamically rather than
fixed in advance.

**Component 1: reasoning transition monitor.** Not every token is a sensible checkpoint - exiting
mid-equation is meaningless. The monitor identifies *action transition points* (ATPs): moments
where the model re-evaluates its current path. Two detectors are proposed. The default is
linguistic-marker-based: reasoning chains naturally contain self-reflection markers such as "Wait"
and "Alternatively", and these markers empirically coincide with points where the model is
about to change strategy - exactly where the information content of the chain changes. The
alternative is entropy-based: the paper computes the entropy of the distribution over the first
token of the next step, $H(p(\\cdot \\mid x_{<t}))$, arguing that high entropy signals the model
is deliberating (weighing alternatives) and thus a candidate exit. Steps are split on the
"\\n\\n" delimiter. The ablations (Tables 5 and 6) find the two detectors comparable in quality,
with the entropy variant producing the most exit opportunities and the "Alternatively" marker the
fewest; the paper recommends markers for deployment because they are simpler and cheaper (Occam's
razor).

**Component 2: answer inducer.** When the chain pauses at an ATP, DEER does not wait for the
answer delimiter; it prompts the model to commit *now* to a trial answer based on the reasoning
produced so far: $A = \\mathrm{LRM}(P, T, I)$, where $P$ is the problem, $T$ the thoughts so far,
and $I$ an instruction that includes the ``\\boxed{}`` delimiter so the answer can be located
precisely. This is the key trick: the model is made to externalize the answer it already "knows"
internally, which can then be scored.

**Component 3: confidence evaluator.** The trial answer's confidence is computed from the model's
own token probabilities - no external verifier, no trained critic. For a trial answer
$a_1, \\ldots, a_n$, each token's probability is the softmax over the vocabulary at the final
layer, and the overall confidence is the geometric mean of the per-token maximum probabilities
(Equation 4). The geometric mean is chosen deliberately: it matches the multiplicative nature of
joint token probabilities and is more sensitive to any single low-probability token than an
arithmetic mean, so one unsure token drags the whole score down. If $C > \\lambda$ (a fixed
threshold, 0.95 throughout the paper), DEER declares the pearl reasoning point reached, closes the
``</think>`` delimiter, and delivers the answer; otherwise it resumes generation from the last
transition point.

**DEER-PRo: parallel robustness.** A single inducing prompt can be noisy - one phrasing may
inflate confidence. DEER-PRo repeats the inducement $N = 4$ times with varied prompts and combines
the confidences with a conservative correction (Equation 5): subtract $\\alpha$ times the mean
absolute deviation (MAD) from the mean confidence, with $\\alpha = 1$. The MAD term acts as a
fluctuation penalty that blocks exits driven by prompt noise. Appendix B shows this removes
sensitivity to the inducing prompt, which helps most for smaller models (Table 2). DEER-PRo costs
only a 2.8%-6.2% marginal token increase over DEER while adding accuracy.

**Branch-parallel decoding.** The inducer and evaluator add latency (trial answers can be long in
code tasks), which erodes the savings from shorter chains. Section 3.3 addresses this with two
mechanisms (Figure 9): multiple candidate branches are linearized into a single sequence with a
specialized causal attention mask so trial-answer evaluation and continued reasoning run in
parallel, and the KV cache is pruned dynamically based on confidence. This yields latency savings
beyond the token savings (superlinear, per the Appendix H analysis).

The full procedure is Algorithm 1: generate thoughts until an ATP is met; induce a boxed trial
answer; compute confidence via Equation 4; exit if above threshold, else continue until the
maximum length is reached."""

p["key_equations"] = [
    {
        "name": "Confidence of a trial answer",
        "latex": "$$C = \\left( \\prod_{i=1}^{n} \\max_{a_t \\in V} p(a_t) \\right)^{1/n}$$",
        "explanation": "The confidence evaluator scores the induced trial answer $A = [a_0, a_1, \\ldots, a_n]$ by taking, for every token, the largest probability the model assigns to any vocabulary item at that position, then multiplying those maxima and taking the $n$-th root - the geometric mean. DEER exits the reasoning chain when $C$ exceeds the threshold $\\lambda$, which the paper sets to 0.95 uniformly across all 11 models and 10 datasets.",
        "intuition": "One unsure token ruins the geometric mean, so a shaky answer scores low even if most tokens look certain - a deliberate safety bias against premature exits.",
        "symbols": [
            {"symbol": "$C$", "meaning": "Overall confidence of the trial answer, compared against $\\lambda$ to decide the exit."},
            {"symbol": "$n$", "meaning": "Number of tokens in the induced trial answer."},
            {"symbol": "$p(a_t)$", "meaning": "Softmax distribution $\\mathrm{softmax}(M(P, T, I, a_{<t}))$ produced by the model head $M$ at the final layer, given problem $P$, thoughts $T$, inducing prompt $I$, and answer prefix $a_{<t}$."},
            {"symbol": "$V$", "meaning": "The model's vocabulary; the max picks the most likely token at each answer position."},
            {"symbol": "$\\lambda$", "meaning": "Fixed exit threshold on confidence; 0.95 in all experiments, robust across 0.9-0.97."},
        ],
    },
    {
        "name": "Calibrated confidence (DEER-PRo)",
        "latex": "$$C_{cali} = C_{avg} - \\alpha \\cdot C_{MAD}, \\qquad C_{avg} = \\frac{1}{N}\\sum_{i=1}^{N} C_i, \\qquad C_{MAD} = \\frac{1}{N}\\sum_{i=1}^{N} |C_i - C_{avg}|$$",
        "explanation": "DEER-PRo induces the answer $N = 4$ times with varied prompts, obtaining confidences $C_i$, then subtracts a penalty proportional to their dispersion (mean absolute deviation) from their average. With $\\alpha = 1$, a prompt whose confidences swing wildly is pushed below the exit threshold, blocking exits caused by lucky phrasings; Appendix B shows this eliminates the model's sensitivity to the inducing prompt.",
        "intuition": "Average four exam-glances and subtract how much they disagree: if the model is only sure under one phrasing, it is not really sure.",
        "symbols": [
            {"symbol": "$C_{cali}$", "meaning": "Calibrated confidence used for the exit decision in DEER-PRo."},
            {"symbol": "$C_i$", "meaning": "Confidence from inducing prompt $I_i$, computed with Equation 4."},
            {"symbol": "$N$", "meaning": "Number of parallel inducing attempts; 4 in the paper."},
            {"symbol": "$\\alpha$", "meaning": "Fluctuation penalty strength; set to 1, so full MAD weight is subtracted."},
            {"symbol": "$C_{MAD}$", "meaning": "Mean absolute deviation of the $N$ confidences - the dispersion penalty."},
        ],
    },
    {
        "name": "Step entropy for the entropy-based monitor",
        "latex": "$$H(p(\\cdot \\mid x_{<t})) = -\\sum_{v \\in V} p(v \\mid x_{<t}) \\log p(v \\mid x_{<t})$$",
        "explanation": "The paper writes this monitor's signal as $H(p(\\cdot \\mid x_{<t}))$ - the standard Shannon entropy, spelled out here. The monitor splits the chain into steps on the \"\\n\\n\" delimiter and computes the entropy of the distribution over the first token of each next step. High entropy means the model is torn between many possible continuations - deliberating - which marks it as a candidate exit point; a threshold of 0.672 is used in the experiments. The marker-based and entropy-based detectors perform comparably (Tables 5-6).",
        "intuition": "When the model hesitates over what to say next, it is weighing paths - the moment a self-check should happen.",
        "symbols": [
            {"symbol": "$H$", "meaning": "Entropy of the next-step distribution; high values flag deliberation points."},
            {"symbol": "$x_{<t}$", "meaning": "The reasoning text generated before the current step boundary."},
            {"symbol": "$p(v \\mid x_{<t})$", "meaning": "Probability the model assigns to first token $v$ of the next step."},
            {"symbol": "$V$", "meaning": "Vocabulary over which the distribution is normalized."},
        ],
    },
]

p["walkthrough"] = [
    {"title": "Generate thoughts until a transition point",
     "what": "The LRM reasons inside think-delimiters; the monitor watches for markers like 'Wait' or 'Alternatively' that delimit thoughts.",
     "why": "Exiting mid-equation is meaningless; ATPs are the natural checkpoints where the chain's information content changes."},
    {"title": "Induce a boxed trial answer",
     "what": "At the ATP, DEER prompts the model with an inducer instruction containing the boxed-delimiter to commit to an answer from reasoning so far.",
     "why": "The model often 'knows' the answer internally; forcing externalization makes it scoreable before the chain ends."},
    {"title": "Score confidence with the geometric mean",
     "what": "For each trial-answer token take the max softmax probability, multiply, and take the n-th root (Equation 4).",
     "why": "Geometric mean punishes any single low-probability token, biasing against premature exits."},
    {"title": "Compare against threshold lambda",
     "what": "If C > 0.95, close the think-delimiter and deliver the answer; otherwise resume generation from the last transition point.",
     "why": "A fixed empirical threshold works uniformly across all 11 models and 10 datasets thanks to confidence polarization."},
    {"title": "(Optional) Repeat with DEER-PRo",
     "what": "Induce the answer N=4 times with varied prompts; exit only if the mean confidence minus its MAD stays above threshold.",
     "why": "The MAD penalty blocks exits caused by lucky prompt phrasing, removing prompt sensitivity (Appendix B)."},
]

p["pseudocode"] = {
    "lang": "python",
    "code": "# Algorithm 1: DEER dynamic early exit (simplified)\nwhile length(x) < max_len:\n    y = LRM(x)                          # generate next thought\n    if y in P:                           # P = action transition point markers\n        A = LRM(x + I)                   # induce boxed trial answer\n        C = confidence(A)                # Eq. 4: geometric mean of max token probs\n        if C > lambda:                   # lambda = 0.95\n            x = x + '</think>'           # exit: deliver the answer\n            break\n        # else: keep reasoning from the last transition point\n    x = x + y\nreturn final_answer(x)",
}

p["diagram"] = {
    "caption": "DEER loop: thoughts accumulate until a transition marker fires; a trial answer is induced and scored; confidence above lambda exits the chain early, otherwise reasoning resumes.",
    "mermaid": "flowchart LR\n  P[Problem prompt P] --> G[Generate thoughts T]\n  G --> M{ATP marker?\\nWait / Alternatively}\n  M -- no --> G\n  M -- yes --> A[Induce boxed trial answer A]\n  A --> C[Confidence C = Eq. 4]\n  C -- C > lambda --> X[Exit: deliver answer]\n  C -- C <= lambda --> G",
}

p["results_tables"] = [
    {
        "title": "Main results, math and science (Table 1, DeepSeek-R1-Distill-Qwen-7B)",
        "columns": ["Method", "GSM8K", "MATH-500", "AMC23", "AIME24", "GPQA-D", "Overall Acc", "Overall CR"],
        "rows": [
            ["Vanilla", "89.6", "87.4", "78.8", "41.7", "23.7", "64.2", "100%"],
            ["TCC", "88.0", "89.2", "82.5", "48.4", "27.3", "67.1", "83.0%"],
            ["CoD", "84.7", "83.2", "77.5", "40.0", "37.9", "64.7", "55.3%"],
            ["NoThinking", "87.1", "80.6", "65.0", "26.7", "29.8", "57.8", "21.6%"],
            ["Dynasor-CoT", "89.6", "89.0", "85.0", "46.7", "30.5", "68.2", "83.7%"],
            ["DEER", "90.6", "89.8", "85.0", "49.2", "31.3", "69.2", "61.5%"],
            ["DEER-PRo", "91.0", "90.2", "87.5", "49.2", "30.6", "69.7", "65.8%"],
        ],
    },
    {
        "title": "Programming benchmarks (Table 3, Overall Acc / CR)",
        "columns": ["Model", "Vanilla Acc", "Vanilla CR", "DEER Acc", "DEER CR"],
        "rows": [
            ["DeepSeek-R1-Distill-32B", "64.0", "100%", "65.5", "36.1%"],
            ["DeepSeek-R1-Distill-14B", "60.9", "100%", "61.2", "33.6%"],
            ["DeepSeek-R1-Distill-7B", "47.7", "100%", "48.0", "19.9%"],
            ["Qwen3-14B", "70.4", "100%", "70.8", "38.7%"],
            ["Qwen3-8B", "62.7", "100%", "64.7", "25.7%"],
        ],
    },
]

p["experiments"] = """Setup (Section 4.1). Ten benchmarks: six math (GSM8K, MATH-500, AMC 2023, AIME 2024, AIME 2025,
OlympiadBench), one science (GPQA Diamond), three code (HumanEval, BigCodeBench, LiveCodeBench).
Eleven open reasoning models: DeepSeek-R1-Distill-Qwen at 1.5B/7B/14B/32B, Qwen3 at
1.7B/4B/8B/14B/32B, QwQ-32B, and DeepSeek-R1 (671B). Generation runs on vLLM; AMC23/AIME24/AIME25
are averaged over 4 sampling rounds. The entropy threshold is 0.672; lambda = 0.95 everywhere.
Baselines: Vanilla CoT, TCC (token-budget control), CoD (chain of density), NoThinking,
Dynasor-CoT, and SEAL.

Main results (Section 4.2, Tables 1 and 3). Versus vanilla generation DEER improves accuracy by
0.9 to 4.8 points while reducing sequence length by 19.1% to 42.9% on the reported settings; the
abstract's broader range across all 11 models is 19.1%-80.1% length reduction with 0.3%-5.0%
accuracy gains. DEER-PRo adds accuracy at only a 2.8%-6.2% marginal length increase over DEER.
Baselines mostly fail at one end: TCC ignores its budget on hard problems (on AIME24 it generates
longer than vanilla), NoThinking collapses on hard tasks, and CoD compresses less. Code generation
compresses less than math - overall token-budget rate 19.9% on programming versus 61.5% on
math/science (Table 3 vs Table 1, R1-Distill-7B) - because code steps contain verbose redundant
code that the confidence check keeps. On QwQ-32B nearly all baselines fail because the sporadic invalidation of
the </think> delimiter breaks their logic (Appendix, Figure 18); DEER still cuts 19.1% of tokens
there (84.0% accuracy vs 82.6% vanilla).

Ablations (Section 4.3). Token budget: accuracy-vs-budget trends (Figure 5, R1-Distill-14B on 4
datasets) show DEER dominating static budgets. Monitor choice (Tables 5-6): the "Wait" marker
(DEER(W)), the "Alternatively" marker (DEER(A), fewest exits), and the entropy detector
(DEER(Ent), most exit opportunities) perform comparably; all significantly beat the baseline, and
the paper recommends markers for deployment (simpler, cheaper). Threshold: lambda is robust in
0.9-0.97 on MATH-500 and 0.8-0.97 for Qwen3 (Table 4, Figure 6); the paper attributes this to
confidence polarization (Appendix J) - correct answers get very high confidence, wrong ones very
low.

Analysis (Section 4.4). Latency (Figure 7): DEER reduces latency 27.9%-40.1%; the branch-parallel
variant reduces it 36.3%-58.6% on MATH-500 and AMC 2023, a superlinear gain over token savings
that Appendix H proves theoretically. Exit behavior (Figure 8): early-exit rate decreases as tasks
get harder, early-exited answers are 88%-98% accurate, and a concurrent probe-based exit method
reaches only ~80% on MATH-500 versus DEER's 95%; larger models exit more often and more
accurately. Figure 11 shows DEER corrects more answers than it breaks; the case study (Figure 13)
shows vanilla CoT stuck in an endless verification cycle where DEER exits at high confidence;
Figure 17 argues LRMs implicitly know when to leave early - DEER just reads that signal."""

p["limitations"] = """The paper's own caveats and clear boundaries: (1) The confidence evaluator needs access to token
probabilities, so it does not apply to API-only models that withhold logits. (2) The exit decision
depends on the model emitting recognizable transition markers; for non-English reasoning the paper
falls back to the entropy-based monitor. (3) On QwQ-32B the sporadic invalidation of the
</think> delimiter breaks most baselines, and the paper's own comparisons there are limited.
(4) DEER-PRo costs extra computation: 4 parallel inducement attempts (mitigated but not eliminated
by branch-parallel decoding). (5) Confidence is not calibrated correctness - the paper shows
polarization makes the fixed threshold robust, but correctness of early exits is still 88%-98%,
not 100%. (6) The compression on code generation is modest (average CR 19.9% for the 7B model)
because verbose code steps keep confidence high; DEER's biggest savings are on math and science.
(7) Evaluation is on open-weight reasoning models only; the 671B DeepSeek-R1 setting is the only
very-large-model data point."""

p["impact"] = ("DEER shows that test-time compute can be cut without paying in accuracy - the "
"opposite of the usual efficiency tradeoff - using only the model's own confidence. The 'pearl "
"reasoning' framing gave the overthinking literature a concrete, measurable target, and the "
"training-free design means the exit logic can wrap any reasoning model that exposes logits. "
"Published at ICLR 2026, it sits alongside budget-aware reasoning methods (TCC, Dynasor-CoT, "
"SEAL) as a reference point for dynamic-length reasoning.")

p["glossary"] = [
    {"term": "LRM", "explanation": "Large reasoning language model: an LLM trained to produce long explicit chains of thought before answering, e.g. DeepSeek-R1 or QwQ."},
    {"term": "CoT (chain of thought)", "explanation": "The intermediate reasoning text a model generates before its final answer; here the object being shortened."},
    {"term": "ATP (action transition point)", "explanation": "A boundary in the chain marked by self-reflection markers ('Wait', 'Alternatively') where the model re-evaluates its approach; DEER's candidate exit checkpoints."},
    {"term": "Pearl reasoning", "explanation": "The point in a chain where reasoning so far is precisely sufficient for a correct answer; ~75% of samples contain one."},
    {"term": "Overthinking", "explanation": "Excessively long chains whose redundant or contradictory steps slow inference and can lower accuracy."},
    {"term": "MAD (mean absolute deviation)", "explanation": "Average distance of the per-prompt confidences from their mean; DEER-PRo subtracts alpha * MAD as a noise penalty."},
    {"term": "KV cache", "explanation": "The stored key/value tensors of past tokens that make autoregressive decoding cheap; branch-parallel decoding prunes it dynamically."},
    {"term": "Token Budget Rate (CR)", "explanation": "Tokens used divided by vanilla tokens, as a percentage; DEER's overall values run 53%-67% on math/science settings."},
]

p["self_check"] = [
    {"q": "Why does DEER use the geometric mean instead of the arithmetic mean of token confidences?",
     "a": "Joint probability of a token sequence is multiplicative, so the geometric mean matches its nature; more importantly it is far more sensitive to low values - one unsure token drags the whole score down, which biases the exit decision against premature exits."},
    {"q": "Why check confidence at transition markers rather than at every token?",
     "a": "Exiting mid-equation is meaningless, and inducing a trial answer at every step would be expensive. Markers like 'Wait' empirically coincide with points where the model re-evaluates its path, so they are exactly where the chain's information content changes - and the entropy-based detector lands on comparable points."},
    {"q": "What does DEER-PRo's MAD penalty protect against?",
     "a": "Prompt noise: a single inducing phrasing can inflate confidence and trigger a wrong exit. Subtracting alpha times the mean absolute deviation across N=4 prompts pushes unstable answers below the threshold; Appendix B shows this removes sensitivity to the inducing prompt."},
]

p["discussion_questions"] = [
    "Confidence polarization makes one lambda work for all 11 models - would this hold for models fine-tuned to be less decisive?",
    "DEER reads a signal the model already computes implicitly (Figure 17). What other implicit self-knowledge could test-time controllers exploit?",
    "Code steps keep confidence high, so compression there is modest. Would a task-aware threshold or a code-specific monitor change that?",
    "Branch-parallel decoding overlaps verification with generation. Could confidence-gated KV pruning generalize to speculative decoding?",
]

p["paper_figures"] = [
    {"file": "assets/figs/hml3113/fig3-deer-overview.png",
     "label": "Figure 3",
     "section": "method",
     "what_to_see": "Left: a vanilla CoT bloating past 5,000 tokens. Right: DEER's thoughts, each "
                    "checked at a 'Wait' marker by the confidence evaluator; the first high-"
                    "confidence boxed answer exits at 1,037 tokens with the same answer p - q.",
     "caption": "Figure 3: An overview of the Dynamic Early Exit in Reasoning (DEER) method."},
    {"file": "assets/figs/hml3113/fig1-pearl-early-exit.png",
     "label": "Figure 1",
     "section": "idea",
     "what_to_see": "Per-question correctness of early exits across reasoning steps on AIME24: "
                    "green spans mark positions where exiting yields a correct answer. Starred "
                    "questions are correct only via early exit; a 'Pearl Reasoning' point is "
                    "flagged where reasoning is already sufficient.",
     "caption": "Figure 1: Correctness statistics for early exits at various reasoning steps."},
    {"file": "assets/figs/hml3113/fig2-pilot-stats.png",
     "label": "Figure 2",
     "section": "idea",
     "what_to_see": "(a) Accuracy of originally-correct samples kept as exit position moves: 60.8% "
                    "survive exiting at 20% of steps on MATH-500, 35.1% on GPQA. (b) Bars of "
                    "corrected answers peak mid-chain (40% steps on MATH-500, 50% on GPQA) - no "
                    "single static budget is optimal.",
     "caption": "Figure 2: Quantitative pilot experiment results. Please refer to Appendix A for setups."},
]

out = "data/papers/ml/deer-iclr2026.json"
with open(out, "w") as f:
    json.dump(p, f, indent=2, ensure_ascii=False)
print("wrote", out)
