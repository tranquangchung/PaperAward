import json

log = {
    "id": "gkp-acl2022",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [
        "key_equations latex: max over m in {1..M} -> max_{0<=m<=M} with q_0 = q (paper eq 1 and 'q0 = q, q1 = [k1||q],...,qM = [kM||q]')",
        "method $$ eq: same range fix max_{m in {1..M}} -> max_{0<=m<=M} (paper eq 1; MoE/PoE already use m=0..M)",
        "results row 'NumerSense dev (zero-shot)' model GPT-3 -> 'NumerSense testall (zero-shot)' model T5-11b (Table 3 vanilla row: T5-11b zero-shot, testall 64.05; GPT-3 few-shot row has no NumerSense)",
        "results row 'CSQA dev (zero-shot)' model GPT-3 -> T5-11b (caption: 'T5-11b is the zero-shot inference model'; GPT-3 row is few-shot with no CSQA dev)",
        "method: 'GKP outperformed retrieval on QASC (84.02% vs 70.41% Wikipedia retrieval)' -> 'On QASC, generated knowledge (84.02%) falls significantly short of gold-fact retrieval (90.06%)...' (paper: QASC retrieval is gold facts 90.06; 'falls significantly short of the retrieved knowledge'; 70.41 is the CSQA retrieval number)"
    ],
    "notes": "unsure: Table 3 column pairings garbled in text extraction but prose pins NumerSense (64.05->72.47) and CSQA2 (70.2->73.03); '+7%' cells left unedited (paper only says collective '7% to 10% gains'); softmax seq-log-prob equations are own formalization; 200 GPU hours / Quadro RTX 8000 / $500 unverified in extracted text; human-eval 83/72/13/93/21/39 and T5-small 32% are figure-internal; q_0 nuance in walkthrough step ~220 left as-is (not wrong); 'T5-11b 1.1+digits' footnote is the paper's own text.",
    "verdict": "fixed"
}

with open('data/reviews_claude/gkp-acl2022.json', 'w') as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
print('OK log written')