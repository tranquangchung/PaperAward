import json

P = "data/papers/vision/pointllm-eccv2023.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/pointllm-eccv2023/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "PointLLM turns a colored 3D point cloud into tokens a large language model can read: the point cloud is encoded and projected into the LLM's token space, spliced into a normal text prompt, and the LLM answers in plain language."
        },
        {
            "caption": "The input is assembled as one sequence at the bottom: a special start token, the point cloud, a matching end token, then the user question and the assistant prefix — exactly the format the LLM was trained to continue.",
            "focus": [[0.17, 0.76, 1.0, 0.93]]
        },
        {
            "caption": "The point encoder converts the raw colored point cloud into 3D point features (the same frozen encoder used to align points with language during training).",
            "focus": [[0.25, 0.68, 0.41, 0.95]]
        },
        {
            "caption": "The projector maps those 3D point features into the LLM's embedding space, producing the blue point tokens; meanwhile the tokenizer converts the text portion of the prompt into green text tokens.",
            "focus": [[0.24, 0.50, 0.49, 0.76]]
        },
        {
            "caption": "The full token sequence — gray ignored tokens, blue point tokens, green text tokens — is fed through the Large Language Model, which attends to points and words jointly at every layer.",
            "focus": [[0.15, 0.33, 1.0, 0.63]]
        },
        {
            "caption": "The LLM then generates the answer token by token at the top right: in this example it correctly reports the interior color of the shoe, showing that 3D geometry and color have become part of the model's vocabulary.",
            "focus": [[0.83, 0.10, 1.0, 0.36]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")