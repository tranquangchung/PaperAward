import json

PATH = "data/papers/nlp/grag-findings-naacl2025.json"
raw = open(PATH).read()

fixes = [
    # 1. backbone is Llama-2-7b(-hf), not the chat model
    ("LoRA-adapted Llama2-7b-chat",
     "LoRA-adapted Llama2-7b"),
    # 2. same error in limitations
    ("All results use Llama2-7b-chat with LoRA",
     "All results use Llama2-7b with LoRA"),
    # 3. source: Eg = edges NOT INCLUDED IN the tree Tg (not "unclaimed by ego-graphs")
    ("edges not claimed by any\\nego-graph are added back",
     "edges not included in the BFS tree are added back"),
    # 4. source: BFS FINDS the tree; PRE-ORDER traversal of the tree serializes
    ("A breadth-first traversal rooted at the ego node then serializes the subgraph",
     "A pre-order traversal of the resulting tree serializes the subgraph"),
    # 5. glossary: BFS finds the tree; pre-order does the serialization
    ("the order used to serialize the text view",
     "the traversal used to find the subgraph tree"),
]

for old, new in fixes:
    n = raw.count(old)
    assert n == 1, (n, old[:60])
    raw = raw.replace(old, new)

json.loads(raw)  # sanity
open(PATH, "w").write(raw)
print("OK", len(fixes), "fixes")