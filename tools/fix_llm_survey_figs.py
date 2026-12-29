import json, sys

P = "data/papers/nlp/llm-survey-fcs2026.json"
s = open(P, encoding="utf-8").read()

REPL = [
    # method text
    ("an output (Figure 4); the survey describes two construction methods: formatting existing NLP datasets into instruction instances, and formatting human needs with the help of LLM APIs plus human-written task descriptions and desired outputs.",
     "an output (Figure 11); the survey describes three construction methods: formatting task datasets by turning existing NLP datasets into instruction instances, formatting daily chat data with the help of LLM APIs plus human-written task descriptions and desired outputs, and formatting synthetic data by generating instances with the LLM itself from seed instances, then filtering them.", 1),
    ("its workflow has three stages (Figure 5):",
     "its workflow has three stages (Figure 12):", 1),
    ("the survey's treatment of hallucination (Figure 7):",
     "the survey's treatment of hallucination (Figure 17):", 1),
    # pseudocode + walkthrough step 3
    ("Trace Figure 1 from GPT-3",
     "Trace Figure 3 from GPT-3", 2),
    # pseudocode + walkthrough step 4
    ("instruction instance formatting (Figure 4), then the RLHF workflow",
     "instruction instance formatting (Figure 11), then the RLHF workflow", 1),
    ("(Figure 5): demonstrations, reward model from rankings, PPO stage.",
     "(Figure 12): demonstrations, reward model from rankings, PPO stage.", 1),
    ("instruction instance formatting (Figure 4), then RLHF:",
     "instruction instance formatting (Figure 11), then RLHF:", 1),
    ("PPO fine-tuning (Figure 5).",
     "PPO fine-tuning (Figure 12).", 1),
    # walkthrough step 5
    ("per Figure 7.",
     "per Figure 17.", 1),
    # paper_figures entry 1
    ('"label": "Figure 1",',
     '"label": "Figure 3",', 1),
    ('"caption": "Fig. 1: A timeline of existing large language models (having a size larger than 10B) in recent years. We mark the LLMs with publicly available model checkpoints in yellow color. Due to the space limit of the figure, we only include the LLMs with publicly reported evaluation results."',
     '"caption": "Fig. 3: A timeline of representative LLMs released in recent years. Models with publicly available checkpoints are highlighted in yellow."', 1),
    # paper_figures entry 2
    ('"label": "Figure 4",',
     '"label": "Figure 11",', 1),
    ('"what_to_see": "(a) an instruction instance: task description, optional demonstrations, input, output; (b) building instances by formatting existing NLP datasets; (c) building them from human needs via an API and human-written task descriptions.",',
     '"what_to_see": "(a) formatting task datasets: turn NLP datasets into instruction instances with a task description and demonstrations; (b) formatting daily chat data: an LLM API answers a real user query, and a human writes the desired output; (c) formatting synthetic data: the LLM generates task descriptions and input-output pairs from seed instances, which are filtered back into the pool.",', 1),
    ('"caption": "Fig. 4: An illustration of instance formatting and two different methods for constructing the instruction-formatted instances."',
     '"caption": "Fig. 11: An illustration of instance formatting and three different methods for constructing the instruction-formatted instances."', 1),
    # paper_figures entry 3
    ('"label": "Figure 5",',
     '"label": "Figure 12",', 1),
    ('"caption": "Fig. 5: The workflow of the RLHF algorithm."',
     '"caption": "Fig. 12: The workflow of the RLHF algorithm."', 1),
    # paper_figures entry 4
    ('"label": "Figure 7",',
     '"label": "Figure 17",', 1),
    ('"caption": "Fig. 7: Examples',
     '"caption": "Fig. 17: Examples', 1),
    # figure_anim source
    ('"source": "Figure 1 of the paper"',
     '"source": "Figure 3 of the paper"', 1),
]

ok = True
for old, new, n in REPL:
    c = s.count(old)
    if c != n:
        print(f"COUNT MISMATCH ({c} != {n}): {old[:70]}...")
        ok = False
        continue
    s = s.replace(old, new)

if not ok:
    sys.exit(1)

json.loads(s)  # validity check
open(P, "w", encoding="utf-8").write(s)
print("ALL OK")