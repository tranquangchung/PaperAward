import json

P = "data/papers/vision/physdiff-iccv2023.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/physdiff-iccv2023/fig3.png",
    "source": "Figure 3 of the paper",
    "steps": [
        {
            "caption": "PhysDiff in one view: a text-conditioned motion diffusion that, inside every denoising step, checks with a scheduler whether to run H policy steps of physics-based projection — a learned imitation policy plus an off-the-shelf physics simulator — so the walk stays physically plausible."
        },
        {
            "caption": "It starts from pure noise x_T (left) and enters the physics-guided motion diffusion loop, exactly like a standard motion diffusion model.",
            "focus": [[0.0, 0.0, 0.24, 1.0]]
        },
        {
            "caption": "Inside the loop, a denoiser D estimates the motion $x_t^{1:H}$ for the current noise level, conditioned on the text prompt — here, \"A person slowly walks forward.\"",
            "focus": [[0.24, 0.0, 0.36, 1.0]]
        },
        {
            "caption": "A scheduler then decides: apply physics at this step? Not every step needs correction — the schedule controls when the expensive projection runs.",
            "focus": [[0.33, 0.1, 0.44, 0.85]]
        },
        {
            "caption": "When applied, the motion is projected by the physics-based operator P_pi: H policy steps where an imitation policy proposes actions and a physics simulator rolls them out, pulling the motion toward physical plausibility while keeping it close to the diffusion prediction.",
            "focus": [[0.40, 0.05, 0.60, 0.95]]
        },
        {
            "caption": "The projected motion $x_s^{1:H}$ leaves the projection block and is fed back through a second diffusion refinement, so diffusion quality and physics stay compatible.",
            "focus": [[0.60, 0.0, 0.79, 1.0]]
        },
        {
            "caption": "Result: the generated motion $x_0^{1:H}$ — a walk with correct contacts and momentum, no foot skating or floating, which plain diffusion often produces.",
            "focus": [[0.78, 0.0, 1.0, 1.0]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")