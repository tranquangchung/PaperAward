import json, io

path = "/data/tranquangchung/workspace/My_App/PaperAward/data/papers/vision/decaf-icml2014.json"
with io.open(path, "r", encoding="utf-8") as f:
    text = f.read()

block = '''  ],
  "figure_anim": {
    "figure": "assets/figs/decaf-icml2014/fig6.png",
    "source": "Figure 6 of the paper",
    "steps": [
      {
        "caption": "The DeCAF part-based descriptor (DPD) pipeline on a hummingbird: detect the parts, crop them out, then pool them into a pose-normalized representation.",
        "focus": [],
        "arrows": [],
        "labels": []
      },
      {
        "caption": "DPM scans the photo: a red box locates the bird, and blue boxes localize its discriminative parts across the body.",
        "focus": [[0.085, 0.10, 0.44, 0.82]],
        "arrows": [],
        "labels": [{"text": "1. DPM detections", "x": 0.26, "y": 0.045}]
      },
      {
        "caption": "Each part box is cropped into a small patch; the eight patches cover the bird's head, wing, and tail regions.",
        "focus": [[0.55, 0.10, 0.71, 0.82]],
        "arrows": [],
        "labels": [{"text": "2. crop the parts", "x": 0.63, "y": 0.045}]
      },
      {
        "caption": "Learned pooling weights align and combine the patches into one compact, pose-normalized DPD vector \\u2014 the image's final feature.",
        "focus": [[0.855, 0.15, 0.965, 0.855]],
        "arrows": [],
        "labels": [{"text": "3. pool the parts", "x": 0.86, "y": 0.045}]
      },
      {
        "caption": "Fixed-size part features from a frozen CNN: a simple linear classifier on DPD beats every hand-crafted feature on fine-grained recognition.",
        "focus": [],
        "arrows": [],
        "labels": []
      }
    ]
  }
}
'''

old_tail = "  ]\n}\n"
assert text.endswith(old_tail), "unexpected file tail"
assert "figure_anim" not in text, "already inserted"
new_text = text[: -len(old_tail)] + block

# validate JSON before writing
json.loads(new_text)

with io.open(path, "w", encoding="utf-8") as f:
    f.write(new_text)
print("inserted, JSON valid")