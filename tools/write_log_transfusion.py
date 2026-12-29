#!/usr/bin/env python3
"""Write review log for transfusion-iclr2025."""
import json

log = {
    "id": "transfusion-iclr2025",
    "reviewed": "2026-12-29",
    "model": "qwen",
    "fixes": [
        {
            "field": "method",
            "what": "Removed claim that the image stream uses 'with AdaLayerNorm'; the paper's implementation actually replaces AdaLayerNorm with regular layer norm.",
            "evidence": "Paper footnote 7 (.cache/2408.11039.txt L295): \"We replace the U-Net's AdaLayerNorm with regular layer norm in our implementation.\""
        },
        {
            "field": "method",
            "what": "Corrected diffusion-noise ablation description from 'limiting the sampled diffusion timesteps to the noisier first half' to 'limiting the sampled diffusion timesteps to a maximum of $t = 500$ of 1000' (direction was inverted).",
            "evidence": "Paper .cache/2408.11039.txt L544-546: \"limiting the diffusion noise to a maximum of t = 500 (half of the noise schedule)\"."
        },
        {
            "field": "results_tables[1].caption",
            "what": "Fixed delta attribution: deltas in the last row are from the Chameleon + stability row above it, not the Llama 2 row.",
            "evidence": "Table numbers: last-row deltas +0.8/+0.5/-3.0 match the Chameleon + stability row (11.8-11.0, 6.8-6.3, 48.9-51.9), not the Llama 2 row."
        },
        {
            "field": "results_tables[3].caption",
            "what": "Fixed 'Delta Params is the U-Net share of total parameters' to 'the extra encoder/decoder parameters as a percentage of the transformer-only parameters'.",
            "evidence": "Paper Table 7 caption (.txt ~L530): \"Model parameters refers to the transformer alone\"; column values 106.1%/71.3%/35.5%/19.3%/3.8% cannot be a share of total (106.1% > 100%)."
        },
        {
            "field": "experiments",
            "what": "Fixed Table 5 FID comparison for linear encoding layers from '(23.3 to 16.8 for U-Net)' to '(16.8 to 16.7 for U-Net)'; 23.3 is the U-Net Causal CDr score, not FID.",
            "evidence": "Paper Table 5 (.txt L478-479): \"U-Net Causal 10.3 5.9 52.0 23.3 16.8 25.3 Bidirectional 10.3 5.9 51.9 25.4 16.7 25.4\"; prose L489-490: \"significant improvement in FID when using linear encoding layers (61.3->20.3)... this gap is less pronounced when they are applied\"."
        }
    ],
    "unsure": [
        "unsure: Table 9 caption defines r/s footnote markers but no displayed row uses them (Parti row omitted, SD3 row lacks 's' marker) - possibly an extraction artifact of the subsetted table; no edit",
        "unsure: limitations says 'no official code or weights were released' but the paper text makes no code-release statement and code_url is null; external verification unavailable (tvly not installed on this host) - no edit"
    ],
    "verdict": "fixed"
}

out = "data/reviews_claude/transfusion-iclr2025.json"
with open(out, "w", encoding="utf-8") as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
print("wrote", out)