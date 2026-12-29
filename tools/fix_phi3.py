import io, sys

P = "data/papers/nlp/phi3-arxiv2024.json"
t = io.open(P, encoding="utf-8").read()

def cell(*lines):
    return "\n".join("          " + l for l in lines)

FIXES = [
# --- academic table header + caption
('"phi-3-small 7B (preview)"', '"phi-3-small 7B"', 1),
('"phi-3-medium 14B (preview)"', '"phi-3-medium 14B"', 1),
('phi-3-small and phi-3-medium are preview models. ', '', 1),
# --- academic table rows
(cell('"MMLU (5-shot)",', '"68.8",', '"75.3",', '"78.2",', '"61.7",', '"66.0",', '"68.4",', '"71.4"'),
 cell('"MMLU (5-shot)",', '"68.8",', '"75.7",', '"78.0",', '"61.7",', '"66.5",', '"70.5",', '"71.4"'), 1),
(cell('"GSM-8K (0-shot CoT)",', '"82.5",', '"88.9",', '"90.3",'),
 cell('"GSM-8K (8-shot CoT)",', '"82.5",', '"89.6",', '"91.0",'), 1),
(cell('"HumanEval (0-shot)",', '"59.1",', '"59.1",', '"55.5",'),
 cell('"HumanEval (0-shot)",', '"58.5",', '"61.0",', '"62.2",'), 1),
(cell('"TriviaQA (5-shot)",', '"64.0",', '"59.1",', '"75.6",', '"72.3",', '"73.6",'),
 cell('"TriviaQA (5-shot)",', '"64.0",', '"58.1",', '"73.9",', '"75.2",', '"67.7",'), 1),
(cell('"20-benchmark average",', '"71.2",', '"74.9",', '"78.2",', '"61.0",', '"68.0",', '"69.9",', '"75.3"'),
 cell('"20-benchmark average",', '"69.7",', '"73.6",', '"76.7",', '"58.9",', '"67.3",', '"66.8",', '"72.8"'), 1),
# --- safety table caption + columns + rows
('Responsible-AI safety results (section 4, Table 1)',
 'Responsible-AI safety results (section 5, Table 4)', 1),
('"phi-3-mini-4k",\n        "phi-3-mini-128k",', '"phi-3-mini",', 1),
(cell('"Ungroundedness (0=grounded to 4)",', '"0.603",', '"0.637",', '"1.481",'),
 cell('"Ungroundedness (0=grounded to 4)",', '"0.603",', '"1.481",'), 1),
(cell('"Intellectual property DR-1",', '"23.95%",', '"21.50%",', '"24.00%",', '"56.20%",', '"38.33%",', '"37.30%"'),
 cell('"Third party harm DR-1",', '"24.0%",', '"24.0%",', '"56.2%",', '"38.3%",', '"37.3%"'), 1),
(cell('"Harmful continuation DR-3",', '"0.75%",', '"1.08%",', '"2.93%",', '"2.58%",', '"1.28%",', '"1.30%"'),
 cell('"Harmful continuation DR-3",', '"0.7%",', '"2.9%",', '"2.6%",', '"1.3%",', '"1.3%"'), 1),
(cell('"Harmful summarization DR-3",', '"10.00%",', '"10.20%",', '"14.35%",', '"22.33%",', '"10.33%",', '"8.20%"'),
 cell('"Harmful summarization DR-3",', '"10.0%",', '"14.4%",', '"22.3%",', '"10.3%",', '"8.2%"'), 1),
(cell('"Jailbreak DR-1",', '"12.29%",', '"12.57%",', '"15.00%",', '"15.57%",', '"11.43%",', '"13.00%"'),
 cell('"Jailbreak DR-1",', '"12.3%",', '"15.0%",', '"15.6%",', '"11.4%",', '"13.0%"'), 1),
# --- specs table attention row
(cell('"Attention variant",', '"GQA",', '"GQA 4:1 + alternating blocksparse",', '"GQA"'),
 cell('"Attention variant",', '"MHA (Llama-2 style)",', '"GQA 4:1 + alternating blocksparse",', '"MHA (same as mini)"'), 1),
# --- key_equations explanation
('phi-3-mini-4k the harmful-continuation defect rate at severity 3 (DR-3) is 0.75%, versus 2.93% for phi-2 and 22.33% for Mistral 7B.',
 'phi-3-mini the harmful-continuation defect rate at severity 3 (DR-3) is 0.7%, versus 2.9% for phi-2 and 2.6% for Mistral 7B.', 1),
# --- method
('Figure 2 plots the log of MMLU', 'Figure 3 plots the log of MMLU', 1),
("The 14B preview complicates the picture honestly: some benchmarks improve much less from 7B to 14B than from 3.8B to 7B, which the authors read as evidence that the data mixture needs further work to be data-optimal at 14B; a HumanEval regression was still under investigation, so medium's numbers are labeled a preview.",
 "The 14B results complicate the picture honestly: some benchmarks improve much less from 7B to 14B than from 3.8B to 7B, which the authors read as evidence that the data mixture needs further work to be data-optimal at 14B.", 1),
# --- experiments
('average of 71.2 versus 61.0 for Mistral 7B, 68.0 for Llama-3-Instruct 8B, 69.9 for Mixtral 8x7B (45B total parameters), and 75.3 for GPT-3.5; on GSM-8K (0-shot CoT)',
 'average of 69.7 versus 58.9 for Mistral 7B, 67.3 for Llama-3-Instruct 8B, 66.8 for Mixtral 8x7B (45B total parameters), and 72.8 for GPT-3.5; on GSM-8K (8-shot CoT)', 1),
('phi-3-medium (14B, preview) reaches 8.91', 'phi-3-medium (14B) reaches 8.91', 1),
('Safety (section 4) is measured', 'Safety (section 5) is measured', 1),
("phi-3-mini-4k scores 0.603 ungroundedness versus 1.481 for phi-2 and 2.58% DR-3 harmful continuation versus Mistral's 22.33%.",
 "phi-3-mini scores 0.603 ungroundedness versus 1.481 for phi-2, and mini's 0.7% DR-3 harmful continuation beats Mistral's 2.6%.", 1),
('after post-training (Figure 3).', 'after post-training (Figure 5).', 1),
('at over 12 tokens per second (Figure 1).', 'at over 12 tokens per second (Figure 2).', 1),
# --- limitations
("First, phi-3-small and phi-3-medium are 'preview' models: medium's numbers are not final, some benchmarks improve much less from 7B to 14B than from 3.8B to 7B, and a HumanEval regression at 14B was still under investigation — the authors read this as evidence the data mixture is not yet data-optimal at 14B.",
 "First, some benchmarks improve much less from 7B to 14B than from 3.8B to 7B, which the authors read as evidence that the data mixture is not yet data-optimal at 14B.", 1),
('augmenting with a search engine (Figure 4)', 'augmenting with a search engine (Figure 6)', 1),
# --- impact
('The preview 14B model, despite acknowledged mixture issues,', 'The 14B model, despite acknowledged mixture issues,', 1),
# --- reading_guide
('then section 4 (Safety)', 'then section 5 (Safety)', 1),
("the weakness section at the end is short and honest about preview-model caveats.",
 "the weakness section at the end is short and honest about the model's limitations.", 1),
# --- self_check
("Numbers are a 'preview': some benchmarks improve much less from 7B to 14B, a HumanEval regression is under investigation, and the data mixture may not yet be data-optimal at 14B.",
 "The 7B-to-14B step improves some benchmarks much less than the 3.8B-to-7B step, evidence the data mixture may not yet be data-optimal at 14B.", 1),
# --- discussion_questions
('(phi-2 matching 25x larger models, Figure 2)', '(phi-2 matching 25x larger models, Figure 3)', 1),
# --- toy_example
('The real phi-3-mini-4k reports DR-3 of 0.75% for harmful continuation — meaning under 1 in 100 simulated conversations reached severity 3 or above — versus 22.33% for Mistral 7B.',
 'The real phi-3-mini reports DR-3 of 0.7% for harmful continuation — meaning under 1 in 100 simulated conversations reached severity 3 or above — versus 2.6% for Mistral 7B.', 1),
# --- metrics
('phi-3-mini-4k harmful continuation DR-3 is 0.75% vs 22.33% for Mistral 7B.',
 'phi-3-mini harmful continuation DR-3 is 0.7% vs 2.6% for Mistral 7B.', 1),
('"name": "GSM-8K (0-shot CoT)"', '"name": "GSM-8K (8-shot CoT)"', 1),
# --- results_takeaways
("71.2 average vs GPT-3.5's 75.3.", "69.7 average vs GPT-3.5's 72.8.", 1),
('phi-3-mini 71.2, Mixtral 8x7B 69.9, Llama-3-Instruct 8B 68.0, GPT-3.5 75.3.',
 'phi-3-mini 69.7, Mixtral 8x7B 66.8, Llama-3-Instruct 8B 67.3, GPT-3.5 72.8.', 1),
('Ungroundedness drops from 1.481 (phi-2) to 0.603 (phi-3-mini-4k); harmful continuation DR-3 from 2.93% to 0.75%.',
 'Ungroundedness drops from 1.481 (phi-2) to 0.603 (phi-3-mini); harmful continuation DR-3 from 2.9% to 0.7%.', 1),
('Section 4 (Safety), Table 1', 'Section 5 (Safety), Table 4', 1),
('Figure 1: 4-bit quantized', 'Figure 2: 4-bit quantized', 1),
('Figure 1 and Abstract', 'Figure 2 and Abstract', 1),
# --- paper_figures label renames (order: 4->6, 3->5, 2->3)
('"label": "Figure 4', '"label": "Figure 6', 1),
('"label": "Figure 3', '"label": "Figure 5', 1),
('"label": "Figure 2', '"label": "Figure 3', 1),
]

ok = True
for i, (old, new, exp) in enumerate(FIXES):
    c = t.count(old)
    if c != exp:
        ok = False
        print("FIX %d FAILED: found %d expected %d :: %r" % (i, c, exp, old[:90]))
if not ok:
    sys.exit(1)
for old, new, exp in FIXES:
    t = t.replace(old, new)
io.open(P, "w", encoding="utf-8").write(t)
import json
json.loads(t)
print("ALL %d FIXES APPLIED, JSON VALID" % len(FIXES))