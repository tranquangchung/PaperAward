import json

P = "data/papers/nlp/gpt-ner-naacl2023.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/gpt-ner-naacl2023/fig1-prompt.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "GPT-NER's whole method is one prompt with three blocks: a task description, few-shot demonstrations retrieved from a datastore, and the input sentence to be annotated."},
        {"caption": "The red block states the NER task in natural language: here, label location entities in the given sentence. No special tag schema is needed, just an instruction a human would write.",
         "focus": [[0.0, 0.0, 1.0, 0.14]]},
        {"caption": "Demonstration 1 shows the annotation format by example: the input sentence and the same sentence with entities marked as @@France## and @@Britain##.",
         "focus": [[0.0, 0.15, 1.0, 0.31]]},
        {"caption": "More demonstrations follow the same input/output pattern. These demonstrations are not hand-picked: GPT-NER retrieves them with entity-level embeddings from a datastore, so examples containing similar entity types are shown.",
         "focus": [[0.0, 0.31, 1.0, 0.74]]},
        {"caption": "The blue block is the actual test sentence the model must annotate, appended after the demonstrations.",
         "focus": [[0.0, 0.77, 1.0, 0.99]]},
        {"caption": "GPT-3.5 produces the tagged sentence as output: the entities China and Taipei are marked with the @@...## format, which a simple parser turns into the final NER prediction.",
         "focus": [[0.05, 0.86, 0.50, 0.96]]},
    ],
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")