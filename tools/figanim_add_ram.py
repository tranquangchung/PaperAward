import json
P = "data/papers/nlp/ram-emnlp2017.json"
d = json.load(open(P))
d["figure_anim"] = {
    "figure": "assets/figs/ram-emnlp2017/fig1.png",
    "source": "Figure 1 of the paper",
    "steps": [
        {"caption": "The full architecture: word embeddings feed a bidirectional LSTM memory, whose states are pooled by location weighted memory on the left, while on the right a recurrent attention loop over that memory builds episode by episode until the aspect sentiment is classified."},
        {"caption": "The bottom layer turns each word of the review into a dense embedding vector; the target phrase sits among the tokens and is marked underneath, so the network knows which aspect the sentence is about.", "focus": [[0.0, 0.62, 0.51, 0.98]]},
        {"caption": "The embedded words pass through a bidirectional LSTM: the light blue half reads the sentence forward and the dark blue half reads it backward, so every position keeps a memory state summarizing the whole context.", "focus": [[0.03, 0.31, 0.5, 0.62]]},
        {"caption": "Location weighted memory collects the LSTM states into a single review vector; the orange bars weight each position's contribution so the representation can emphasize the parts of the sentence closest to the target.", "focus": [[0.02, 0.02, 0.51, 0.31]]},
        {"caption": "On the right, recurrent attention on memory works in episodes: each purple attention block reads the review memory and the current episode summary, the yellow episode bar carries the combined representation forward, and this repeats until the final episode feeds a softmax that outputs the aspect sentiment.", "focus": [[0.51, 0.33, 1.0, 0.98]]},
        {"caption": "The last episode is scored by a softmax classifier over the dashed output box, producing the positive or negative sentiment for the target aspect.", "focus": [[0.51, 0.0, 1.0, 0.16]]},
    ],
}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")