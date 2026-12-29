import json

P = "data/papers/nlp/ragend2end-tacl2022.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/ragend2end-tacl2022/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {
            "caption": "System overview of RAG-end2end: an external knowledge base is kept fresh by asynchronous re-encoding and re-indexing processes, while the main training process jointly optimizes question answering and paraphrasing against it."
        },
        {
            "caption": "The external knowledge base is split into shards spread across GPUs. The asynchronous re-encoding pipeline runs a DPR passage encoder over these shards to produce an encoded knowledge base of dense passage vectors.",
            "focus": [[0.01, 0.02, 0.64, 0.33]]
        },
        {
            "caption": "Asynchronous re-indexing takes the encoded vectors and feeds a FAISS indexer, producing an indexed knowledge base whose similarity-search structure is refreshed continuously without interrupting training.",
            "focus": [[0.64, 0.02, 0.99, 0.33]]
        },
        {
            "caption": "In the main training process, statements and questions are encoded by a DPR input encoder; a FAISS similarity retriever queries the live index and returns retrieved passages as context for the generator.",
            "focus": [[0.13, 0.40, 0.62, 0.92]]
        },
        {
            "caption": "A BART generator produces both an answer and a paraphrase from the retrieved passages; both outputs feed a joint loss that trains the retriever end-to-end together with the generator.",
            "focus": [[0.62, 0.40, 0.99, 0.92]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")