import json

P = "data/papers/nlp/posclusters-naacl2013.json"
d = json.load(open(P))

d["figure_anim"] = {
    "figure": "assets/figs/posclusters-naacl2013/fig2.png",
    "source": "Figure 2 of the paper",
    "steps": [
        {
            "caption": "Hidden Markov model classes learned from unlabeled tweets, each labeled with the binary state path it corresponds to and its most probable words listed in descending frequency order — laughter variants, slang, brand names, and emoticons all fall out as separate clusters automatically."
        },
        {
            "caption": "The top five clusters (rows A1 through A5) are all spelling variants of laughter — from long-form laugh sounds to yes-words and hashtag slang — each identified by a distinct binary state path over the hidden Markov model's states.",
            "focus": [[0.0, 0.07, 1.0, 0.33]]
        },
        {
            "caption": "Middle rows group other everyday patterns: a cluster of spellings of the second-person pronoun, one of shortened function words like the word for \"for\", and one packed with brand and service names such as social networks and photo-sharing sites.",
            "focus": [[0.0, 0.33, 1.0, 0.56]]
        },
        {
            "caption": "Two more clusters capture reduced grammatical forms — variants of \"going to\" — and a single cluster of the heavily stretched vowel in an elongated \"so\", showing the model separating even subtle lengthening patterns.",
            "focus": [[0.0, 0.56, 1.0, 0.75]]
        },
        {
            "caption": "The bottom four clusters are pure punctuation art: different families of text emoticons and smiley faces, ending with a cluster of hearts and affectionate shorthand. The clusters are then used as features to normalize nonstandard tweet text.",
            "focus": [[0.0, 0.75, 1.0, 0.97]]
        }
    ]
}

with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")