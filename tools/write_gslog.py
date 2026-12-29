import json

log = {
    "id": "gs-lrm-eccv2024",
    "reviewed": "2026-12-28",
    "model": "qwen",
    "fixes": [
        "fig1 caption: \"from Sora with the prompt\" -> \"from Sora [43] with the prompt\" (paper: \"from Sora [43] with\")",
        "fig3 caption: \"Triplane-LRM. The 4-view\" -> \"Triplane-LRM [32]. The 4-view\" (paper Fig.3 caption)",
        "fig5 caption: \"baseline pixelSplat. We can observe\" -> \"baseline pixelSplat [8]. We can observe\" (paper: \"baseline pixel-Splat [8]. We can observe\")",
        "fig8 caption: \"Sora text-to-video model (Prompt:\" -> \"Sora text-to-video model [43] (Prompt:\" (paper caption text)",
        "fig1 what_to_see: dangling \"(bottom right,\" closed to \"(bottom right).\" (caption line keeps paper verbatim)",
    ],
    "notes": "unsure: (1) space before close-paren-quote = line-wrap artifact; (2) perceptual loss 'more stable than LPIPS'; (3) Zero123++ 6-view detail; (4) Instant3D/COLMAP chaining; (5) mermaid 'Pluecker' spelling unverified.",
    "verdict": "fixed",
}
with open("data/reviews_claude/gs-lrm-eccv2024.json", "w") as f:
    json.dump(log, f, indent=2)
print("log written")