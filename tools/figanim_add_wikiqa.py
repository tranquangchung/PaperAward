import json
P = "data/papers/nlp/wikiqa-emnlp2015.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/wikiqa-emnlp2015/fig1-example.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "The simple question-answering task this dataset is built from: a question in natural language at the top, a summary paragraph of a Wikipedia page in the middle, and the answer hidden somewhere inside that paragraph."},
    {"caption": "The question. “Who wrote second Corinthians?” — a short, natural question that any person could answer, exactly the kind of question users type into search engines. This dataset contains millions of such questions scraped from real search logs.", "focus": [[0.03, 0.02, 0.63, 0.13]]},
    {"caption": "The evidence. Instead of a full article or a knowledge base, the system gets one short summary paragraph from the relevant Wikipedia page — here, the lead paragraph on the Second Epistle to the Corinthians, naming the book, its place in the New Testament, and its addressees.", "focus": [[0.05, 0.17, 0.95, 0.58]]},
    {"caption": "The answer. The final sentence of the paragraph holds the answer to the question: Paul the Apostle and Timothy our brother wrote this epistle. The task is to read the paragraph and pick out exactly the span of text that answers the question.", "focus": [[0.07, 0.38, 0.93, 0.56]]},
    {"caption": "Questions, paragraphs and answers are harvested automatically from Wikipedia and search logs, giving a dataset three orders of magnitude larger than anything before it — and a benchmark for reading comprehension over retrieved text."}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")