import json

P = "data/papers/nlp/conceptual-captions-acl2018.json"
with open(P) as f:
    d = json.load(f)
assert d.get("figure_anim") is None

fig = d["paper_figures"][0]
source = fig["caption"]

fa = {
    "figure": fig["file"],
    "source": source,
    "steps": [
        {
            "caption": "Two worked examples of the cleaning process. Each row pairs a photo with two versions of its description: the raw alt-text as it appeared on the web, and the Conceptual Caption produced by the pipeline. In both rows the specific, web-style alt-text collapses into a short, generic, fluent caption.",
            "focus": None,
        },
        {
            "caption": "The first photo: a young man carrying a plank above a field of rubble. This is the image whose description the pipeline starts from - a photo of a worker helping to clear debris.",
            "focus": [[0.0, 0.0, 0.48, 0.49]],
        },
        {
            "caption": "The raw alt-text for that photo is packed with specifics: a Pakistani worker, the Taj Mahal Hotel, November 7 2005, Balakot, Pakistan. The Conceptual Caption below strips all of it away: 'a worker helps to clear the debris.' Names, dates, and places are exactly what the filters remove.",
            "focus": [[0.50, 0.0, 1.0, 0.50]],
        },
        {
            "caption": "The second photo: a musician in a hat and red scarf singing into a microphone on a brightly lit stage - a pop concert, whatever the specific identity of the performer.",
            "focus": [[0.0, 0.50, 0.48, 1.0]],
        },
        {
            "caption": "The alt-text names Justin Timberlake, the 2017 Pilgrimage Music & Cultural Festival, September 23 2017, Franklin, Tennessee. The Conceptual Caption replaces the name and the event with categories: 'pop artist performs at the festival in a city.' Proper nouns become hypernyms.",
            "focus": [[0.50, 0.50, 1.0, 1.0]],
        },
    ],
}

d["figure_anim"] = fa
with open(P, "w") as f:
    json.dump(d, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("written")