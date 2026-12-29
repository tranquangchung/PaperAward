import json

log = {
    'id': 'hvi-cvpr2025',
    'reviewed': '2026-12-28',
    'model': 'qwen',
    'fixes': [
        {
            'field': 'key_equations[0].latex',
            'what': 'Eq.4 intensity-collapse was written as k/sqrt(sin(...)); paper defines it as the k-th root of (sin(...)+eps).',
            'evidence': '3_HVI.tex:67 "C_k(x)=\\sqrt[k]{\\sin (\\frac{ \\pi I_{max}(x) }{2} )+\\mathcal{\\varepsilon} }"'
        },
        {
            'field': 'pseudocode (Eq.4 line)',
            'what': 'Pseudocode computed Ck = k/np.sqrt(sin(...)); replaced with (np.sin(np.pi*Imax/2)+eps)**(1.0/k).',
            'evidence': 'Same 3_HVI.tex:67 equation as above; pseudocode must match.'
        },
        {
            'field': 'results_tables[3].caption',
            'what': 'Caption claimed color space alone adds "1.3 dB" and implied self-attention/dual-branch add "the rest" wrongly attributed; corrected deltas to the ablation rows and noted color-space rows use a fair single-branch UNet with self-attention.',
            'evidence': '5_experiment.tex tab:ablation: sRGB 20.062, HSV 21.349, HVI-pol 21.558 (color-space axis); Full 24.111; ablation base row is UNet 19.306 with SelfAttn 22.313.'
        },
        {
            'field': 'method (line 78, Eq.4 prose)',
            'what': 'Prose formula repeated the wrong k/sqrt form; replaced with k-th-root form.',
            'evidence': '3_HVI.tex:67 "C_k(x)=\\sqrt[k]{\\sin (\\frac{ \\pi I_{max}(x) }{2} )+\\mathcal{\\varepsilon} }"'
        },
        {
            'field': 'why_it_matters (line 79)',
            'what': 'Claimed "the same UNet gains 4 dB on LOLv2-Real just by moving from sRGB to HVI"; actual color-space delta is ~1.5 dB (20.062→21.558), rest comes from structure/loss.',
            'evidence': '5_experiment.tex tab:ablation: sRGB 20.062 vs HVI 21.558 (same-structure rows); Full 24.111.'
        },
    ],
    'unsure': [
        "pseudocode line 'H_hat, V_hat = Ck * s * _' for V-hat: paper Eq.(3_HVI eq:7) composes V-hat = C_k . S . V; JSON shorthand ambiguous but paper notation itself is overloaded — no hard proof of error.",
        'walkthrough step 4 phrase "across scales": loose wording, paper does not contradict explicitly.',
        "impact '300+ citations': not verifiable under skip-citations rule — left as is.",
    ],
    'verdict': 'fixed',
}

with open('data/reviews_claude/hvi-cvpr2025.json', 'w') as f:
    json.dump(log, f, indent=2, ensure_ascii=False)
print('written')