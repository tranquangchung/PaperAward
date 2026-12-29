import json
P = "data/papers/nlp/visualwebarena-acl2024.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/visualwebarena-acl2024/fig1.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "VisualWebArena in one picture: self-hosted website environments on the left, and on the right an agent that reads a realistic webpage, receives a task specification written in natural language with images, and answers with a visual web action."},
    {"caption": "The environments. Instead of the live internet, the benchmark runs fully self-hosted sites — a classifieds platform, a social link aggregator, an e-commerce store — plus auxiliary knowledge resources and tools such as a calculator, a notepad and a wiki.", "focus": [[0.04, 0.05, 0.37, 0.53], [0.04, 0.53, 0.37, 0.78], [0.03, 0.80, 0.38, 0.94]]},
    {"caption": "The webpage. The agent sees a real rendered page from one of the hosted sites, with its own layout, product grids, comment threads and navigation bars, exactly as a human user would.", "focus": [[0.40, 0.04, 0.51, 0.85], [0.41, 0.87, 0.50, 0.95]]},
    {"caption": "The task specification. Each of the 910 tasks pairs a natural-language goal with images where the goal depends on visual detail — for example, post an item for sale priced ten dollars below the most similar listing, or send a photo of the cheapest color printer to a person identified in an attached picture.", "focus": [[0.515, 0.05, 0.85, 0.85], [0.59, 0.87, 0.77, 0.95]]},
    {"caption": "The action. A large language or vision-language agent turns the instruction into a sequence of grounded web actions, ending in something concrete like clicking the page element marked with a numbered overlay.", "focus": [[0.855, 0.24, 0.90, 0.56], [0.895, 0.17, 0.99, 0.64], [0.88, 0.65, 0.985, 0.91]]}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")