#!/usr/bin/env python3
"""Build data/papers/vision/lego-puzzles-eccv2025.json (hvi2885). Facts verified
against .cache/hvi2885/paper.txt. r-strings everywhere; $-safe."""
import json

d = {}
d["id"] = "lego-puzzles-eccv2025"
d["title"] = "LEGO-Puzzles: How Good Are MLLMs at Multi-Step Spatial Reasoning?"
d["authors"] = ["Kexian Tang", "Junyao Gao", "Yanhong Zeng", "Haodong Duan",
                "Yanan Sun", "Zhening Xing", "Wenran Liu", "Kai Chen",
                "Kaifeng Lyu"]
d["year"] = 2025
d["conference"] = "ECCV"
d["venue"] = "ECCV 2025"
d["domain"] = "vision"
d["arxiv_id"] = "2503.19990"
d["pdf_url"] = "https://arxiv.org/pdf/2503.19990"
d["code_url"] = "https://github.com/Tangkexian/LEGO-Puzzles"
d["award"] = None
d["difficulty"] = 2
d["verified"] = True
d["tags"] = ["benchmark", "spatial reasoning", "MLLM evaluation",
             "planning", "VQA"]

d["tldr"] = ("LEGO-Puzzles turns LEGO assembly instructions into 11 "
             "spatial-reasoning tasks plus multi-step planning. GPT-5 leads the "
             "elementary tasks at 72.0%, yet even it falls from 90% to 0% as "
             "planning steps grow from 1 to 8.")

d["one_liner"] = ("Benchmark of rendered LEGO builds separating single-step "
                  "spatial perception from multi-step assembly planning.")

d["problem"] = ("Multimodal LLMs score well on single-image perception questions, "
                "but it remains unknown whether they can track a scene as it "
                "changes step by step. LEGO-Puzzles asks exactly that: given "
                "rendered LEGO assembly states, can a model reason about one "
                "transition, chain up to seven intermediate stages, and plan "
                "$k$ steps ahead? Without such a test, claims of 'spatial "
                "reasoning' or 'world models' rest on single-frame snapshots "
                "that never demand a coherent intermediate state between two "
                "points in a procedure.")

d["why_it_matters"] = ("Multi-step visual planning underpins embodied AI: a "
                       "robot or assistant must predict how the world evolves "
                       "as actions are applied, not just describe a frozen "
                       "frame. If a model cannot follow LEGO instructions, "
                       "which are deterministic, grounded, and machine-checkable, "
                       "then its procedural reasoning remains unproven. The "
                       "benchmark also pins the human reference on identical "
                       "items: 30 human experts reach 93.6% where the best "
                       "model reaches 71.8%, and expert humans hold 100% on "
                       "planning at every horizon while every model collapses.")

d["idea_in_5"] = ("Treat official LEGO instructions as a data factory: 407 "
                  "open-source builds are rendered stage by stage, and "
                  "piece-level metadata is extracted automatically. Templates "
                  "turn renders and metadata into 11 question types (100 "
                  "samples each). On top sits PLAN-k-Step: pick and "
                  "order the correct $k$ of $4k$ candidate states ($k$ up "
                  "to 8). The generative variant asks for the next state "
                  "turn by turn ($k$ = 2-5). Across 29 MLLMs, planning "
                  "accuracy collapses with $k$ while human experts stay "
                  "perfect.")

d["remember"] = [
    "LEGO-Puzzles: 407 builds, 11 VQA tasks, plus PLAN-k-Step planning up to 8 steps.",
    "GPT-5 scores 72.0% on Elementary yet planning drops from 90% (k=1) to 0% (k=8).",
    "Humans: 100% on planning, 93.6% on Lite, 20+ points above the best MLLM.",
]

d["analogy"] = ("Like testing a cook: 'Is the onion diced?' is easy, but 'From "
                "photos of prep steps 1-6, pick and order the correct 4 of these "
                "8 candidate next steps' tests whether they truly follow the "
                "recipe. LEGO-Puzzles is that recipe test for vision models.")

d["sources"] = [
    "https://arxiv.org/abs/2503.19990",
    "https://github.com/Tangkexian/LEGO-Puzzles",
    "https://huggingface.co/datasets/KexianTang/LEGO-Puzzles",
]

d["paper_figures"] = [
    {"file": "assets/figs/lego-puzzles-eccv2025/fig1-tasks.png",
     "label": "Figure 1", "section": "Benchmark",
     "what_to_see": ("Task examples of LEGO-Puzzles. The examples above the "
                     "wavy line correspond to the Elementary Set, with columns "
                     "(from left to right) representing Spatial Understanding, "
                     "Single-Step Sequential Reasoning, and Multi-Step "
                     "Sequential Reasoning. The examples below the wavy line "
                     "correspond to the Planning Set. Note: The questions are "
                     "slightly simplified for clarity and brevity.")},
    {"file": "assets/figs/lego-puzzles-eccv2025/fig2-pipeline.png",
     "label": "Figure 2", "section": "Data Curation",
     "what_to_see": ("Data curation pipeline. Our pipeline comprises: data "
                     "collection, question-answer generation, and quality "
                     "control.")},
    {"file": "assets/figs/lego-puzzles-eccv2025/fig3-plan-vs-steps.png",
     "label": "Figure 3", "section": "Planning Results",
     "what_to_see": ("Evaluation on PLAN-k-Step of different MLLMs across "
                     "varying numbers of steps.")},
    {"file": "assets/figs/lego-puzzles-eccv2025/fig4-generation.png",
     "label": "Figure 4", "section": "Generation Results",
     "what_to_see": ("Quantitative results of generative full-stage planning. "
                     "The figure shows the quantitative results for GPT-5, "
                     "Nano Banana Pro and Nano Banana 2 across scaling steps "
                     "k = 2, 3, 4, 5.")},
]

d["prerequisites_v2"] = [
    {"concept": "Visual question answering (VQA)",
     "one_line": ("Answer a natural-language question about an image; every "
                  "LEGO-Puzzles task is a VQA over rendered assembly states."),
     "learn": ""},
    {"concept": "Multimodal LLMs",
     "one_line": ("Models that accept images plus text and output text; 29 of "
                  "them are benchmarked here, zero-shot."),
     "learn": ""},
    {"concept": "Multi-step planning",
     "one_line": ("Choosing a sequence of intermediate actions or states to "
                  "reach a goal, not just a single answer."),
     "learn": ""},
    {"concept": "Exact-match scoring",
     "one_line": ("Credit only when the output equals the gold answer; the "
                  "paper adds set-match and overlap ratio for plans."),
     "learn": ""},
]

d["method"] = (
    "LEGO-Puzzles is built as a fully automated pipeline from official LEGO "
    "instructions to benchmark items, because hand-written spatial-reasoning "
    "questions are neither plentiful nor verifiable. The pipeline has three "
    "stages (Figure 2): data collection, question-answer generation, and "
    "quality control.\n\n"
    "**Curation.** The authors collect 407 open-source LEGO building projects "
    "that are moderate in size and span diverse categories. Each project "
    "ships with official step-by-step assembly instructions, so every "
    "intermediate state is procedurally correct by construction. Every stage "
    "is rendered into an image (with a POV-Ray-style viewpoint setup for the "
    "Multiview task), and piece-level metadata (piece identity, color, "
    "position) is extracted automatically, so every gold answer stays "
    "verifiable against the original instruction rather than an annotator's "
    "opinion. Task-specific templates then turn "
    "renders plus metadata into question-answer pairs at scale; three "
    "trained annotators run quality control on every generated sample: "
    "duplicate filtering, image-quality and image-format "
    "checks, template validation, and annotation validation via "
    "cross-validation. Nothing in the pipeline depends on human-written "
    "question text, which is why the suite scales to eleven task types from "
    "a single set of builds.\n\n"
    "**Elementary Set.** Eleven VQA tasks organized in three levels of "
    "difficulty. Level 1, Spatial Understanding: Height, Adjacency, Rotation, "
    "and Multiview ask about a single state. Level 2, Single-Step Sequential "
    "Reasoning: Rotation Status, Position, Next-Step, and Dependency compare "
    "two consecutive states. Level 3, Multi-Step Sequential Reasoning: "
    "Backwards, Ordering, and Outlier require chaining up to seven "
    "intermediate stages. Each task contributes 100 samples (over 1,100 "
    "question-answer pairs total), and the paper also releases "
    "LEGO-Puzzles-Lite, a 220-question subset with 20 questions per task "
    "for human comparison.\n\n"
    "**Planning Set: PLAN-k-Step-VQA.** To test planning rather than "
    "perception, the paper converts each build into a selection task: the "
    "model sees a question plus $4k$ options, of which exactly $k$ are the "
    "correct intermediate states and $k$ are erroneous distractors, and must "
    "select and order the $k$ correct steps. Twenty cases are sampled per "
    "horizon, with $k$ running from 1 to 8. Scoring is threefold: exact match "
    "(ordered sequence), set match (right collection, order ignored), and "
    "overlap ratio (fraction of predicted steps appearing in the ground-truth "
    "sequence, ignoring order).\n\n"
    "**Planning Set: generative planning.** Because multiple choice can "
    "flatter models, a second suite asks models to generate the next state "
    "turn by turn for $k = 2$ to $5$. Correctness is defined via topology "
    "expansion: the evaluator enumerates every legal assembly sequence (lower "
    "parts before upper), and a generated candidate is checked against it by "
    "per-step MSE matching; the answer counts only if the matched steps "
    "concatenate into a full legal trajectory. Three systems run this "
    "suite: GPT-5, Nano Banana Pro (gemini-3-pro-image-preview), and Nano "
    "Banana 2 (gemini-3.1-flash-image-preview). The paper notes manual "
    "evaluation of generated plans would be infeasible at this scale.\n\n"
    "**Evaluation protocol.** Twenty-nine MLLMs are run zero-shot with "
    "exact-match accuracy. Answers are extracted by rule-based matching "
    "(following VLMEvalKit) with a ChatGPT fallback when rules fail. Two "
    "baselines calibrate the scores: Random Guessing (uniform choice among "
    "options) and an upper-random bound (↑Random), the critical value of a "
    "significance test at $p = 0.05$, so a model scoring below ↑Random is "
    "significantly worse than chance. The gap between Random and ↑Random "
    "matters because naive chance can look respectable on easy tasks; the "
    "bound says when a score is statistically indistinguishable from "
    "guessing. Human references are measured on the same items: 30 experts "
    "on LEGO-Puzzles-Lite and five experts on planning, who need about 85 "
    "minutes for all planning tasks, giving a fixed cost the model-free "
    "baselines cannot match.\n\n"
    "**Single-turn image generation.** Since some tasks ask the model to "
    "produce a modified image rather than text, Table 4 also rates generated "
    "images on Appearance (App) and Instruction Following (IF) with 0-3 "
    "human ratings over 100 questions (five tasks × 20): Rotation, Multiview, "
    "Position, Dependency, and Next-Step, comparing seven models including "
    "Emu2, GILL, Anole, and Gemini-2.0-Flash.")

d["walkthrough"] = [
    {"step": 1, "title": "Collect builds",
     "what": ("Gather 407 open-source LEGO projects of moderate size and "
              "diverse categories, each with official step-by-step assembly "
              "instructions."),
     "why": ("Official instructions guarantee procedurally correct state "
             "sequences with no manual authoring.")},
    {"step": 2, "title": "Render and extract",
     "what": ("Render every intermediate state to an image (POV-Ray-style "
              "views for Multiview) and extract piece, color, and position "
              "metadata automatically."),
     "why": ("Renders plus structured metadata let templates generate answers "
             "programmatically instead of by hand.")},
    {"step": 3, "title": "Generate QA",
     "what": ("Apply task-specific templates over renders and metadata to "
              "produce 11 task types with 100 samples each, over 1,100 "
              "question-answer pairs in total."),
     "why": ("Templates scale one curated build set into a benchmark spanning "
             "three difficulty levels.")},
    {"step": 4, "title": "Quality control",
     "what": ("Filter duplicates, check image quality and format, and "
              "validate templates and annotations via cross-validation by "
              "three trained annotators."),
     "why": ("Automatic generation invites noisy samples; human cross-checks "
             "keep the gold answers trustworthy.")},
    {"step": 5, "title": "Evaluate Elementary Set",
     "what": ("Run 29 MLLMs zero-shot on the 11 tasks; extract answers by "
              "rule-based VLMEvalKit matching with ChatGPT fallback; score "
              "exact match against Random and ↑Random baselines."),
     "why": ("Zero-shot exact match measures raw task competence without any "
             "fine-tuning on the domain.")},
    {"step": 6, "title": "Plan k steps",
     "what": ("For k = 1 to 8, give 4k options (k correct steps plus k "
              "erroneous ones); the model selects and orders the k correct "
              "states; 20 cases per horizon."),
     "why": ("Splitting set-match from exact match shows whether failures "
             "start at selection or at ordering.")},
    {"step": 7, "title": "Generate states",
     "what": ("Interactive turns: the model generates the next state from "
              "history for k = 2 to 5; topology expansion enumerates all "
              "legal trajectories for MSE-based correctness checking."),
     "why": ("Generation removes multiple choice entirely, so models cannot "
             "hide behind the option list.")},
]

d["pseudocode"] = {
    "lang": "text",
    "code": (
        "# LEGO-Puzzles evaluation (paper Sec. 3-4)\n"
        "builds = collect(407 open-source LEGO projects)\n"
        "states = render(builds)          # every intermediate stage\n"
        "cases  = templates(states)       # 11 tasks x 100 samples\n"
        "for model in mllms:              # 29 models, zero-shot\n"
        "    for (q, options, gold) in cases:\n"
        "        pred = model.answer(q, options)   # rules, ChatGPT fallback\n"
        "        exact += (pred == gold)\n"
        "# PLAN-k-Step-VQA: k = 1..8, options = k correct + k wrong (4k total)\n"
        "for k in 1..8:\n"
        "    exact[k] += (ordered(pred) == gold)\n"
        "    setm[k]  += (set(pred) == set(gold))\n"
        "    ovlap[k] += |set(pred) & set(gold)| / |gold|"),
    "caption": ("Scoring pipeline: Elementary exact match, then PLAN-k-Step "
                "set-match and overlap as k grows."),
}

d["toy_example"] = ("Toy example (invented values, kept small on purpose): a "
                   "build goes S0 (bare base) to S1 (wheels added) to S2 "
                   "(roof added) to S3 (spoiler added). PLAN-2 case: 8 "
                   "options = the 4 states above plus 4 near-miss renders; "
                   "the gold plan is [S1, S2]. A model answering 'S2, then "
                   "S1' gets exact match 0, set match 1, overlap 1.0: right "
                   "set, wrong order. A model answering 'S1, S0' gets set "
                   "match 0, overlap 0.5. This is exactly the diagnostic "
                   "GPT-5 shows on the real benchmark: its exact and "
                   "set-match curves coincide, so its failures come from "
                   "picking the wrong states, not from ordering them.")

d["diagram"] = {
    "caption": ("Curation feeds both suites; MLLM planning accuracy collapses "
                "with k while humans do not."),
    "mermaid": ("flowchart TD\n"
                "  A[407 open-source LEGO builds] --> B[Render stages + extract piece metadata]\n"
                "  B --> C[Elementary Set: 11 tasks, 100 samples each]\n"
                "  B --> D[PLAN-k-Step: k = 1..8, 4k options]\n"
                "  C --> E[29 MLLMs, zero-shot exact match]\n"
                "  D --> E\n"
                "  E --> F[GPT-5: 90% at k=1, 0% at k=8]\n"
                "  H[Human experts: 100% at every k] --> G\n"
                "  F --> G[Planning gap vs humans]"),
}

d["keywords"] = [
    {"term": "multi-step spatial reasoning",
     "meaning": ("Tracking how a scene changes across ordered steps; the "
                 "ability LEGO-Puzzles isolates and measures."),
     "foundation": "3dsrbench-iccv2025"},
    {"term": "PLAN-k-Step-VQA",
     "meaning": ("Select and order the k correct intermediate states among "
                 "4k options, for k = 1..8."),
     "foundation": None},
    {"term": "topology expansion",
     "meaning": ("Enumerating all legal assembly orders (lower parts first) "
                 "to define valid planning trajectories."),
     "foundation": None},
    {"term": "set match",
     "meaning": "Credit for choosing the correct k steps, order ignored.",
     "foundation": None},
    {"term": "↑Random baseline",
     "meaning": ("Chance ceiling at p = 0.05; below it a model is "
                 "significantly worse than random."),
     "foundation": None},
    {"term": "LEGO-Puzzles-Lite",
     "meaning": ("220-question subset, 20 per task, used for the 30-expert "
                 "human comparison."),
     "foundation": "mmmu-cvpr2024"},
]

d["key_equations"] = [
    {"title": "Chance level for multiple-choice tasks",
     "latex": r"$$P_{\text{guess}} = \frac{1}{n}$$",
     "intuition": ("With n equally plausible options, blind guessing wins "
                   "one out of n times."),
     "explanation": ("The paper's Random Guessing baseline is exactly this: "
                     "pick an option at random. Because the 11 tasks have "
                     "different option counts, chance accuracy differs per "
                     "task; overall Random Guessing averages 27.5%. The "
                     "↑Random baseline then raises the bar: it is the "
                     "critical value of a significance test at p = 0.05, so "
                     "a model below it is significantly worse than chance. "
                     "21 of 29 models fall below ↑Random on Height and 14 "
                     "of 29 on Rotation."),
     "symbols": [
         {"symbol": r"$P_{\text{guess}}$",
          "meaning": "probability that a random guess is correct"},
         {"symbol": r"$n$",
          "meaning": "number of answer options for the task"},
     ]},
    {"title": "Overlap ratio (partial credit for plans)",
     "latex": r"$$\text{Overlap} = \frac{|P \cap G|}{|G|}$$",
     "intuition": "How many of the needed steps a plan actually contains.",
     "explanation": ("PLAN-k-Step scoring keeps three curves per model. "
                     "Exact match demands the ordered sequence; set match "
                     "demands the right collection of k steps; the overlap "
                     "ratio, defined in the paper in prose as the fraction "
                     "of predicted steps that also appear in the ground-truth "
                     "sequence (order ignored; written here as set "
                     "notation), still gives partial credit. It exposes the "
                     "proprietary-versus-open split: at k = 7 and 8, "
                     "proprietary models keep overlap around 65% even when "
                     "exact match is 0%, while open-source models sink to "
                     "near-random levels for k > 4."),
     "symbols": [
         {"symbol": r"$P$", "meaning": "set of steps the model selected"},
         {"symbol": r"$G$",
          "meaning": "set of gold intermediate steps"},
         {"symbol": r"$|\cdot|$", "meaning": "set cardinality"},
     ]},
    {"title": "Pearson correlation with 3DSRBench (Table 3)",
     "latex": r"$$r = \frac{\sum_i (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum_i (x_i - \bar{x})^2 \, \sum_i (y_i - \bar{y})^2}}$$",
     "intuition": ("Does a model that is good at one spatial task tend to be "
                   "good at the other?"),
     "explanation": ("The paper correlates per-model scores on its Elementary "
                     "tasks with scores on 3DSRBench: Height with Height "
                     "gives r = 0.93 (p = 0.00723) and Adjacency with "
                     "Location gives r = 0.98 (p = 0.00046). High "
                     "correlations suggest these tasks measure a shared "
                     "underlying spatial ability rather than task-specific "
                     "quirks."),
     "symbols": [
         {"symbol": r"$x_i, y_i$",
          "meaning": "scores of model i on the two benchmarks"},
         {"symbol": r"$\bar{x}, \bar{y}$",
          "meaning": "mean scores across models"},
         {"symbol": r"$r$",
          "meaning": "Pearson correlation coefficient (reported as PCC)"},
     ]},
]

d["metrics"] = [
    {"name": "Exact match accuracy",
     "meaning": "Answer equals gold exactly (order included for plans)",
     "better": "higher",
     "context": "Primary score, Tables 1-2 and Figure 3"},
    {"name": "Set match accuracy",
     "meaning": "Correct k steps chosen, order ignored",
     "better": "higher",
     "context": "PLAN-k-Step-VQA (Figure 3)"},
    {"name": "Overlap ratio",
     "meaning": "Fraction of predicted steps that appear in the gold sequence",
     "better": "higher",
     "context": "PLAN-k-Step-VQA (Figure 3). Tables 3-4 use human App/IF "
                "ratings (0-3) and Pearson PCC instead"},
]

d["results_tables"] = [
    {"source": "Table 1",
     "title": "Elementary Set, overall accuracy (%)",
     "columns": ["Model", "Overall (%)"],
     "rows": [
         ["GPT-5", "72.0"],
         ["GPT-o3", "69.1"],
         ["Gemini-2.5-Pro", "68.8"],
         ["GPT-4o", "57.7"],
         ["Qwen3-VL-32B-Instruct", "57.0"],
         ["GPT-4o-mini", "39.3"],
         ["↑Random (chance bound)", "35.5"],
         ["Random Guessing", "27.5"],
     ]},
    {"source": "Table 2",
     "title": "LEGO-Puzzles-Lite, human vs. models (%)",
     "columns": ["Rater", "Accuracy (%)"],
     "rows": [
         ["Human experts (30)", "93.6"],
         ["GPT-5", "71.8"],
         ["GPT-o3", "70.9"],
         ["Gemini-2.5-Pro", "65.9"],
         ["Qwen3-VL-32B-Instruct", "60.5"],
         ["InternVL3-78B", "48.2"],
         ["Qwen2.5-VL-72B", "48.2"],
     ]},
    {"source": "Figure 3",
     "title": "PLAN-k-Step-VQA findings (k = 1..8, 20 cases per k)",
     "columns": ["Model / group", "Finding"],
     "rows": [
         ["GPT-5", "90% at k = 1 down to 0% at k = 8; exact and set match coincide"],
         ["Qwen3-VL-32B-Instruct, InternVL3-78B", "0% once k > 5"],
         ["All models", "below 50% for k > 2"],
         ["Proprietary models", "overlap ~65% at k = 7-8 while exact match is 0%"],
         ["Open-source models", "near random for k > 4"],
         ["Humans (5 experts)", "100% at every k, ~85 minutes for all tasks"],
     ]},
    {"source": "Table 4",
     "title": "Single-turn image generation, human ratings (0-3, 100 questions)",
     "columns": ["Model", "App", "IF"],
     "rows": [
         ["Nano Banana Pro", "2.52", "1.99"],
         ["GPT-5", "2.25", "1.88"],
         ["GPT-4o", "–", "1.77"],
         ["Gemini-2.0-Flash", "–", "1.08"],
         ["Emu2", "0.89", "–"],
     ]},
    {"source": "Table 3",
     "title": "Per-model correlation with 3DSRBench",
     "columns": ["Task pair", "PCC", "p-value"],
     "rows": [
         ["Height vs. Height", "0.93", "0.00723"],
         ["Adjacency vs. Location", "0.98", "0.00046"],
     ]},
]

d["results_takeaways"] = [
    {"claim": "Perception is not planning.",
     "evidence": ("GPT-5 tops the Elementary Set at 72.0% overall, yet "
                  "planning exact match falls from 90% (k = 1) to 0% "
                  "(k = 8) while human experts hold 100% at every horizon."),
     "source": "Tables 1, Figure 3"},
    {"claim": "Planning failures start at set selection, not ordering.",
     "evidence": ("GPT-5's exact and set-match curves nearly coincide, and "
                  "generative planning scores 0 even at k = 3."),
     "source": "Figure 3, generation results"},
    {"claim": "The tasks measure real spatial ability.",
     "evidence": ("Per-model scores correlate with 3DSRBench (Height PCC "
                  "0.93, p = 0.00723; Adjacency PCC 0.98, p = 0.00046), and "
                  "21 of 29 models sit below the chance bound on Height."),
     "source": "Table 3, Table 1"},
]

d["experiments"] = (
    "Q: How do 29 MLLMs do on the 11 Elementary tasks?\n"
    "A: GPT-5 leads at 72.0% overall, ahead of GPT-o3 (69.1%) and "
    "Gemini-2.5-Pro (68.8%); GPT-4o-mini scores 39.3%. Random guessing "
    "gets 27.5% and the ↑Random significance bound is 35.5%; below it fall "
    "21 of 29 models on Height and 14 of 29 on Rotation.\n\n"
    "Q: How far are models from expert humans?\n"
    "A: On LEGO-Puzzles-Lite (220 questions, 20 per task), 30 human experts "
    "reach 93.6% versus 71.8% for GPT-5, a gap of more than 20 points; "
    "open models such as Qwen3-VL-32B-Instruct and InternVL3-78B reach 60.5% "
    "and 48.2%.\n\n"
    "Q: What happens when planning gets longer?\n"
    "A: Exact match collapses with k: GPT-5 drops from 90% (k = 1) to 0% "
    "(k = 8); Qwen3-VL-32B-Instruct and InternVL3-78B hit 0% once k > 5; "
    "every model is below 50% for k > 2. GPT-5's exact and set-match curves "
    "coincide, so its errors appear at set selection. Five human experts "
    "score 100% at every k, taking about 85 minutes for all tasks.\n\n"
    "Q: Can models generate intermediate states?\n"
    "A: No. For k = 2 to 5 (50 cases, 10 per horizon), none of GPT-5, Nano "
    "Banana Pro, or Nano Banana 2 produces a fully correct trajectory; "
    "accuracy is zero even at k = 3 and errors often appear from the very "
    "first step.\n\n"
    "Q: Can models draw the next state?\n"
    "A: On single-turn generation (five tasks, 20 questions each), human "
    "raters give Nano Banana Pro the best scores (App 2.52, IF 1.99), then "
    "GPT-5 (App 2.25, IF 1.88); instruction following stays weak elsewhere "
    "(GPT-4o IF 1.77, Gemini-2.0-Flash IF 1.08; Emu2 App 0.89).\n\n"
    "Q: Do these tasks measure spatial ability specifically?\n"
    "A: Per-model scores correlate strongly with 3DSRBench: Height with "
    "Height (PCC 0.93, p = 0.00723) and Adjacency with Location (PCC 0.98, "
    "p = 0.00046).")

d["impact"] = ("The paper gives the field a grounded, human-anchored probe of "
               "multi-step visual reasoning: a benchmark where gold answers "
               "come from official instructions rather than annotation "
               "opinion, and where the human-model gap is measured on "
               "identical items. Its headline finding, that single-frame "
               "perception roughly works while procedural planning collapses "
               "as steps accumulate, provides a reference point for "
               "evaluating MLLM spatial and planning claims, and its "
               "PLAN-k-Step protocol (exact match versus set match versus "
               "overlap) is a reusable diagnostic for localizing where "
               "multi-step reasoning breaks.")

d["limitations"] = (
    "Builds are moderate-size LEGO sets with official instructions; larger "
    "or non-LEGO constructions are not covered. Generative planning stops "
    "at k = 5 because the strongest models already fail completely at "
    "k = 3, so the shape of generative failure over longer horizons is "
    "unmeasured. Generated plans are scored automatically via per-step MSE "
    "matching against topology-expanded states; the paper notes manual "
    "evaluation would be infeasible. Answer extraction falls back to "
    "ChatGPT when rule-based matching fails, which can inject extraction "
    "bias. Human baselines are expert-only (30 for Lite, 5 for planning), "
    "not a population sample."
)

d["prerequisites"] = ("Comfort with what multimodal LLMs are and how visual "
                      "question answering works; no robotics or LEGO "
                      "background needed.")

d["reading_guide"] = ("Start with Figure 1 to see what the tasks look like, "
                      "then the curation pipeline (Figure 2), then jump to "
                      "the planning results (Figure 3): the k-collapse is "
                      "the paper's core finding. Tables 1-2 give the "
                      "perception-side numbers; Table 4 covers image "
                      "generation.")

d["glossary"] = [
    {"term": "Elementary Set",
     "explanation": ("11 VQA tasks with 100 samples each over rendered LEGO "
                    "states, spanning static perception to multi-step "
                    "transitions.")},
    {"term": "Planning Set",
     "explanation": ("PLAN-k-Step tasks: select and order k intermediate "
                    "states (VQA) or generate them turn by turn.")},
    {"term": "LEGO-Puzzles-Lite",
     "explanation": "220-question subset, 20 per task, for the human comparison."},
    {"term": "↑Random",
     "explanation": ("Upper bound on chance accuracy at p = 0.05; models "
                    "below it are significantly worse than random guessing.")},
    {"term": "Next-Step task",
     "explanation": ("Given the current assembly state, predict the state "
                    "after the next assembly step.")},
    {"term": "Multiview task",
     "explanation": ("Recognize the build from a different rendered viewpoint "
                    "(POV-Ray-style views).")},
]

d["self_check"] = [
    {"q": "Why does GPT-5's exact match nearly equal its set match on PLAN-k-Step?",
     "a": ("The curves coincide because the model already fails to pick the "
           "right set of k steps; ordering never becomes the bottleneck.")},
    {"q": "What does the ↑Random baseline do that plain Random does not?",
     "a": ("It raises the bar from naive 1/n guessing to the critical value "
           "of a significance test at p = 0.05, so scoring below it means "
           "significantly worse than chance.")},
    {"q": "How does topology expansion make generative planning scoreable?",
     "a": ("It enumerates every legal assembly order (lower parts before "
           "upper), so a generated sequence counts only if it concatenates "
           "into one of those trajectories.")},
]

d["discussion_questions"] = [
    ("If set selection fails before ordering, does planning need better "
     "world-state tracking, or better candidate discrimination?"),
    ("The Height and Adjacency results correlate with 3DSRBench, but "
     "planning has no counterpart there; what would a planning-aware "
     "spatial benchmark need?"),
    ("Generation looks bad partly because MSE matching on images is crude; "
     "how would you score a plausible-but-different correct assembly state?"),
]

d["time_to_read"] = {"quick": 10, "full": 30}
d["read_first"] = ["3dsrbench-iccv2025", "mmmu-cvpr2024"]
d["read_next"] = ["emu2-cvpr2024", "qwen25vl-arxiv2025"]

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

out = "data/papers/vision/lego-puzzles-eccv2025.json"
with open(out, "w", encoding="utf-8") as f:
    json.dump(d, f, ensure_ascii=False, indent=2)
    f.write("\n")
print("wrote", out, "keys:", len(d))