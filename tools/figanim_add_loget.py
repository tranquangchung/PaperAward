import json

P = "data/papers/vision/loget-eccv2026.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/loget-eccv2026/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "One block of the hybrid memory module for long-video 3D reconstruction: a video is processed in consecutive chunks of frames, and each block keeps an explicit memory that combines sliding-window attention with test-time training."
        },
        {
            "caption": "The top panel handles the very first chunk of the video. A frozen DINO patchifier turns the frames into token features, and the memory for this first block is built by test-time training: a fast-weight matrix is updated from the chunk's own tokens, and the result is written into the shared memory block. The previous chunk's memory state is carried in from earlier blocks, so this initialization connects to the running state as processing continues.",
            "focus": [[0.33, 0.0, 1.0, 0.34]]
        },
        {
            "caption": "The bottom panel processes every following chunk. New frame tokens from the DINO patchifier join the memory via sliding-window attention, which only lets each chunk attend to a local neighborhood, keeping geometric consistency between adjacent chunks.",
            "focus": [[0.0, 0.36, 0.5, 0.9]]
        },
        {
            "caption": "For each following block, test-time training then applies the fast-weight matrix to the local window features and updates the matrix itself, producing both the enriched output features for the current chunk and an updated fast-weight matrix that is handed to the next chunk. This combination of sliding-window attention and test-time training is what lets the model stay globally consistent over sequences far longer than any attention window.",
            "focus": [[0.5, 0.36, 1.0, 0.9]]
        }
    ]
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")