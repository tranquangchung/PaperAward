import json

path = "data/papers/vision/kandinsky-arxiv2023.json"

anim = {
    "figure": "assets/figs/kandinsky-arxiv2023/fig1-prior-scheme.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "Kandinsky's image prior scheme: one prior trained in CLIP embedding space powers five inference regimes - text to image, variation, fusion, fusion with text, and inpainting.", "focus": []},
        {"caption": "Image prior training: the prior maps a text embedding to the CLIP image embedding of the paired image, trained with MSE loss.", "focus": [[0.04, 0.20, 0.225, 0.98]]},
        {"caption": "Text to image: XLMR-CLIP and CLIP-text embeddings condition the image prior; its output feeds the latent diffusion U-Net, and the MOVQ decoder draws the sad clown face.", "focus": [[0.235, 0.14, 0.365, 0.98]]},
        {"caption": "Variation and image fusion: one or two images pass the Clip-image encoder; their embeddings steer the same U-Net, which varies or blends the input pictures.", "focus": [[0.375, 0.14, 0.60, 0.98]]},
        {"caption": "Fusion with text and inpainting: text and image embeddings steer the prior and the same U-Net; inpainting maps the masked picture into that space first.", "focus": [[0.60, 0.03, 0.96, 0.98]]},
        {"caption": "The shared core: every regime reduces to CLIP image embeddings conditioning one latent diffusion U-Net and MOVQ decoder pair.", "focus": [[0.24, 0.54, 0.955, 0.73]]}
    ]
}

s = open(path).read()
assert '"figure_anim"' not in s, "figure_anim already present"
assert s.rstrip().endswith("}")
body = json.dumps(anim, indent=1)
body = "\n".join(" " + ln for ln in body.split("\n"))
head = s.rstrip()[: s.rstrip().rfind("}")]
out = head + ',\n "figure_anim": ' + body + "\n}\n"
json.loads(out)
open(path, "w").write(out)
print("inserted, steps:", len(anim["steps"]))