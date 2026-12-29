import json
P = "data/papers/ml/dcnn-neurips2016.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/dcnn-neurips2016/fig1-model.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "One template, three tasks. Each panel shows how the dual convolutional neural network turns matrices built from a graph or network into predictions. The recipe is always the same: matrices enter at the bottom, a context convolution lifts them to a learned representation, a discriminator maps that to an output, and the task-specific answer appears at the top. Only the choice of input matrices changes between node, graph, and edge classification."},
    {"caption": "Node classification. The features of all nodes form one matrix and the graph structure forms another, both indexed by node. A wide context convolution mixes each node with its neighbors using both matrices, producing a learned matrix with one row per node; a discriminator then reads those rows to predict the label of each node.", "focus": [[0.06, 0.0, 0.36, 0.95]]},
    {"caption": "Graph classification. The whole graph is represented as one feature matrix and one structure matrix, and the same two convolutions are applied. The discriminator now outputs a single label for the entire graph rather than per-node labels.", "focus": [[0.37, 0.0, 0.64, 0.95]]},
    {"caption": "Edge classification. A third matrix holding attributes of the links is added, and the context convolutions have an extra set of filters, one per endpoint, so each node's copy of the matrix can treat its two neighbors asymmetrically. The discriminator then scores every edge in the graph.", "focus": [[0.64, 0.0, 0.97, 0.95]]},
    {"caption": "Across all three tasks the depth stays fixed and narrow: the receptive field grows exponentially with layers through the Kronecker structure of the convolutions, which is what lets the network see the whole graph while remaining cheap to evaluate."}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")