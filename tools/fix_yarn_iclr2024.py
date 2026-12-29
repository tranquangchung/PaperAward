#!/usr/bin/env python3
"""Atomic fixes for data/papers/nlp/yarn-iclr2024.json (review 2026-12-26)."""
import json, os, tempfile, sys

p = 'data/papers/nlp/yarn-iclr2024.json'
s = open(p, encoding='utf-8').read()

fixes = [
# F1 tldr: "soften" -> neutral
(r"""and soften attention with one temperature""",
 r"""and recalibrate attention with one fitted temperature"""),
# F2 method: remove over-sharpening claim, ground in App A.3
(r"""When positions are stretched, query-key dot products at long range become systematically too large - the attention distribution gets over-sharpened and the model becomes overconfident about attending to a few distant tokens. YaRN simply divides the softmax logits by $t$: attention becomes""",
 r"""YaRN divides the softmax logits by a temperature $t$, which the paper shows has a uniform impact on perplexity regardless of data sample or token position over the extended window (Appendix A.3): attention becomes"""),
# F3a method: 400 steps reach 64k, not 32k
(r"""reach 32k context in 400 training steps""",
 r"""reach 64k context in 400 training steps"""),
# F3b method: checkpoint attribution
(r"""and reaching 128k adds only 200 more steps from the 32k checkpoint""",
 r"""and reaching 128k adds only 200 more steps from the finished 64k (s=16) checkpoint"""),
# F4 key_equations[6] explanation: t>1 wrong; factual rewrite
(r"""YaRN's second ingredient: an attention temperature $t > 1$ that softens the softmax. Stretching positions inflates long-range query-key dot products, making attention over-sharpen onto a few distant tokens and hurting perplexity; dividing the logits by $t$ restores calibration.""",
 r"""YaRN's second ingredient: an attention temperature $t$ that rescales the softmax logits (Eq. 14 divides the logits by $t$). The paper finds the temperature has a uniform impact on perplexity regardless of data sample or token position over the extended window (Appendix A.3), so its value comes from a fitted law (Eq. 15) rather than per-model tuning."""),
# F5 key_equations[6] intuition
(r"""Stretched positions make attention overconfident; the temperature cools it back down, like lowering the voltage before the signal gets loud.""",
 r"""A single fitted temperature puts the logits back where perplexity is minimized for that extension factor, like one preset that tunes the whole system."""),
# F6 symbol t: t~1.47 wrong (t~0.69 at s=8; 1.46 = 1/t)
(r"""attention temperature (≈ 1.47 at s = 8)""",
 r"""attention temperature; $t \\approx 0.69$ at $s = 8$, so logits are scaled up by $1/t \\approx 1.46$"""),
# F7 key_equations[7] intuition: "cooling" -> neutral
(r"""One logarithmic formula predicts the right attention cooling for any extension factor, fitted once and reused everywhere.""",
 r"""One logarithmic formula predicts the right temperature for any extension factor, fitted once and reused everywhere."""),
# F8 experiments (a): 64k / finished checkpoint
(r"""Extension to 32k costs 400 steps; to 128k, 200 additional steps starting from the 32k checkpoint.""",
 r"""Extension to 64k (s=16) costs 400 steps; to 128k, 200 additional steps starting from the finished 64k checkpoint."""),
# F8 experiments (b): LLaMA 7B native is 2k, 2k x 16
(r"""On LLaMA 7B extended 4k to 32k with 400 steps,""",
 r"""On LLaMA 7B extended 2k to 32k (2k x 16) with 400 steps,"""),
# F8 experiments (c): "smallest degradation" false (NTK-by-parts avg drop 1.9 < YaRN 2.1)
(r""" - the smallest degradation among interpolating methods and the best TruthfulQA of any extension.""",
 r""" - and YaRN is the only extension that keeps TruthfulQA above the unextended model (35.1 vs 34.3)."""),
# F8 experiments (d): 0.49 is the s=16->s=32 drop; TruthfulQA drops, HellaSwag improves
(r""" - an average drop of only 0.49% going from s=16 to s=32; 13B drops from 59.4/82.1/55.8/37.4 to 58.0/82.2/51.9/37.3 at 4k x 32. HellaSwag and TruthfulQA even improve slightly at 7B.""",
 r""" - a drop of only ~0.48 average points at s=16; 13B drops from 59.4/82.1/55.8/37.4 to 58.0/82.2/51.9/37.3 at 4k x 32. Going further from s=16 to s=32 costs just ~0.49 average points, and HellaSwag even improves at 7B (77.8 -> 78.8)."""),
# F8 experiments (e): "half the budget" -> 2.5x (paper B.2)
(r"""and 400 YaRN steps beat 1000 PI steps (3.51/3.35 vs 3.51/3.34 at 6144/8192 - effectively equal at half the budget).""",
 r"""and 400 YaRN steps match 1000 PI steps (3.51/3.35 vs 3.51/3.34 at 6144/8192 - effectively equal with 2.5x less training steps and data)."""),
# F8 experiments (f): Table 8 attributions + Figure 8 facts
(r"""On a fixed 32k window with GovReport (50 documents), YaRN 7B (s=16) gets 3.59 vs Code Llama 32k-PI 3.67; 13B YaRN 3.35 vs Code Llama 100k 4.44. Without any fine-tuning, Dynamic YaRN on Llama 2 tracks RoPE within its native window and degrades far more gracefully than PI on a 10k+ token GovReport sample.""",
 r"""On a fixed 32k window with GovReport (50 documents), without Dynamic Scaling, YaRN 7B (s=16) gets 3.59 vs 3.67 for the Together.ai 32k PI model and 4.44 for Code Llama 7B 100k (NTK-aware); 13B YaRN 3.35 vs 4.22 for Code Llama 13B 100k. Without any fine-tuning (Figure 8), Dynamic YaRN on original Llama 2 (native 4096-token context) tracks RoPE within its training window and degrades more gracefully than Dynamic-PI on a long GovReport sample."""),
# F8 experiments (g): Table 5 is method x scale, not component ablation
(r"""## Ablations (Table 5, Figure 7)\nAblating each component on LLaMA 7B (2k pretraining) shows both the ramp and the temperature contribute; on 1.28M-token Proof-pile documents truncated to the model's window, YaRN-trained models keep the lowest sliding-window perplexity.""",
 r"""## Method x scale comparison (Table 5, Figure 7)\nTable 5 compares all methods at 2k x 2/4/8 extension on LLaMA 7B (2k pretraining): YaRN attains the lowest perplexity at every scale, fine-tuned or not. On 1.28M-token Proof-pile documents truncated to each model's window (Figure 7, Table 7), YaRN-trained models hold lower sliding-window perplexity where the Together-32k PI model blows up past 32k."""),
# F15 limitations: neutral + 2k->32k
(r"""the temperature only partially compensates the over-sharpening caused by stretching, so perplexity still degrades somewhat with s at fixed budget""",
 r"""the temperature is a single global constant per scale, so perplexity still degrades somewhat with s at fixed budget"""),
(r"""(MMLU drops a few points on LLaMA 7B at 4k->32k)""",
 r"""(MMLU drops a few points on LLaMA 7B at 2k->32k)"""),
# F17 reading_guide: section/eq/table corrections
(r"""Equations 11-15 are the whole method. Section 3.1 (temperature fitting) is worth a slow pass: Figures 4-6 show how the optimum was located and why it transfers. Skip the NTK theory background in 2.4 on first read - the empirical recipe matters more than the random-feature derivation.""",
 r"""Equations 10-15 are the whole method. Section 3.3 (YaRN, temperature fitting) is worth a slow pass: Figures 4-6 show how the optimum was located and why it transfers. Skip the NTK theory background in Section 3.1 on first read - the empirical recipe matters more than the Fourier-feature derivation."""),
(r"""Tables 2 and 6 are the ablation evidence.""",
 r"""Tables 2, 5, and 6 are the method-comparison and training-budget evidence."""),
# F19 glossary meaning
(r"""Divide softmax logits by t to cool over-sharp attention""",
 r"""Divide softmax logits by a fitted temperature t"""),
# F33 glossary explanation (t>1 wrong)
(r"""A scalar t dividing softmax logits; t>1 softens (cools) attention. Implemented here via rotary scaling by 1/sqrt(t).""",
 r"""A scalar t dividing softmax logits (Eq. 14); its value comes from the fitted law in Eq. 15. Implemented here via rotary scaling by 1/sqrt(t)."""),
# F20 diagram node: 400 steps -> 64k
(r"""fine-tune 400 steps<br/>→ 32k, +200 → 128k""",
 r"""fine-tune 400 steps<br/>→ 64k, +200 → 128k"""),
# F21 animation caption
(r"""apply the ramp, cool attention, and see the cost collapse""",
 r"""apply the ramp, fit the temperature, and see the cost collapse"""),
# F22 idea_in_5
(r"""A fitted attention temperature then prevents over-sharp long-range attention, folded into the rotary code.""",
 r"""A fitted attention temperature then recalibrates long-range attention, folded into the rotary code."""),
# F23 analogy
(r"""- then dims the glare so distant landmarks do not dominate your view.""",
 r"""- then sets the temperature so distant landmarks stay proportionate in your view."""),
# F24 toy_example tail
(r"""scaled by 1/sqrt(t) = 0.1*ln(8) + 1 about 1.21 to cool attention.""",
 r"""scaled by 1/sqrt(t) = 0.1*ln(8) + 1 about 1.21, the fitted temperature for s = 8."""),
# F25 walkthrough step 4
(r"""to get the attention cooling factor for the chosen s.""",
 r"""to get the attention temperature for the chosen s."""),
(r"""Stretched positions inflate long-range dot products; the temperature restores calibrated attention sharpness.""",
 r"""Temperature shifts move perplexity uniformly across samples and positions (Appendix A.3), so the fitted law locates the perplexity minimum for that s."""),
# F26 pseudocode caption: no fixed count
(r"""YaRN in 15 lines: triage, ramp, temperature, fold into RoPE, short fine-tune.""",
 r"""YaRN step by step: triage, ramp, temperature, fold into RoPE, short fine-tune."""),
# F27 Table 2 caption: 2k native, drop "least damage"
(r"""for LLaMA 7B extended 4k to 32k with 400 training steps. YaRN causes the least damage among interpolation methods and keeps TruthfulQA above the unextended model.""",
 r"""for LLaMA 7B extended 2k to 32k (2k x 16) with 400 training steps. YaRN keeps TruthfulQA above the unextended model (35.1 vs 34.3), which no other extension achieves."""),
# F28 Table 2 row: LLaMA 7B native 2k
(r"""None (native 4k)""",
 r"""None (native 2k)"""),
# F29 Table 6 caption
(r"""at different context positions. 400 YaRN steps match 1000 PI steps at half the budget""",
 r"""at different context lengths. 400 YaRN steps match 1000 PI steps with 2.5x less training steps and data"""),
# F30 Table 8 caption
(r"""Table 8: GovReport perplexity (50 documents) at a fixed 32k window.""",
 r"""Table 8: GovReport perplexity (50 documents) at a fixed 32k window, without Dynamic Scaling."""),
# F31 Table 8 row: paper says Code Llama 7B, not 34B
(r"""Code Llama 34B""",
 r"""Code Llama 7B"""),
# F32 remember[1]
(r"""One fitted attention temperature 0.1 ln(s) + 1 fixes over-sharp long-range attention.""",
 r"""One fitted temperature law 1/sqrt(t) = 0.1 ln(s) + 1 transfers across models."""),
# F33b fig7 what_to_see
(r"""Ablation on 1.28M-token Proof-pile documents truncated to each model's window: YaRN components both help.""",
 r"""Sliding-window perplexity on 1.28M-token Proof-pile documents truncated to each model's window: YaRN-trained models hold up at 64k/128k where the Together-32k PI model blows up."""),
# F34 fig8 what_to_see
(r"""native RoPE blows up past ~4.3k tokens while Dynamic-YaRN degrades gracefully.""",
 r"""native RoPE blows up beyond Llama 2's 4096-token training length while Dynamic-YaRN degrades gracefully."""),
]

for i, (old, new) in enumerate(fixes):
    c = s.count(old)
    if c != 1:
        print('FAIL fix#%d count=%d old=%r' % (i, c, old[:90]))
        sys.exit(1)
    s = s.replace(old, new)

json.loads(s)  # sanity
fd, tmp = tempfile.mkstemp(dir=os.path.dirname(p))
with os.fdopen(fd, 'w', encoding='utf-8') as f:
    f.write(s)
os.replace(tmp, p)
print('OK: %d fixes applied' % len(fixes))