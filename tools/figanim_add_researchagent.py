import json

P = "data/papers/nlp/researchagent-naacl2025.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/researchagent-naacl2025/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "ResearchAgent turns three scientific knowledge sources into research ideas: a top panel shows the knowledge sources, and the bottom panel shows the systematic idea-generation pipeline with reviewing agents."},
        {"caption": "Top half: the scientific knowledge available to the agent is a paper (here an early language-model paper about few-shot learning), an academic graph linking related papers such as GPT-3, LLaMA, and chain-of-thought work, and an entity-centric knowledge store.", "focus": [[0.0, 0.04, 0.52, 0.56]]},
        {"caption": "The knowledge store is built by entity extraction over many papers: entities like physics or chain-of-thought are counted with their occurrence frequencies, and entity retrieval pulls the relevant entries on demand.", "focus": [[0.02, 0.27, 0.50, 0.56]]},
        {"caption": "Bottom half: given the paper, academic graph, and knowledge store, the agent generates research ideas in three stages - problem identification, method development, and experiment design.", "focus": [[0.20, 0.60, 1.0, 0.84]]},
        {"caption": "A loop of reviewing agents gives reviews and feedback back to each stage, and human judgements distilled into human-induced criteria steer the reviewers, so idea quality keeps improving.", "focus": [[0.20, 0.80, 1.0, 1.0]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")