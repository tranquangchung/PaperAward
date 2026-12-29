import json, os, sys

PATH = "data/papers/vision/flamingo-neurips2022.json"

PF = [
    {
        "file": "assets/figs/flamingo-neurips2022/fig1.png",
        "label": "Figure 1",
        "section": "idea",
        "what_to_see": "Top: few-shot prompt rows (chinchilla, Mona Lisa, OCR, arithmetic, counting, video frames) each with one Flamingo completion; bottom: four multi-image visual-dialogue panels.",
        "caption": "Figure 1: Selected examples of inputs and outputs obtained from Flamingo-80B. Flamingo can rapidly adapt to various image/video understanding tasks with few-shot prompting (top). Out of the box, Flamingo is also capable of multi-image visual dialogue (bottom). More examples in Appendix C."
    },
    {
        "file": "assets/figs/flamingo-neurips2022/fig2.png",
        "label": "Figure 2",
        "section": "results",
        "what_to_see": "Left: bars per task (YouCook2 to NextQa) of Flamingo-80B 32-shot performance vs previous zero/few-shot SOTA line at 100%; right: aggregated accuracy rising with shots for 80B, 9B, 3B.",
        "caption": "Figure 2: Flamingo results overview. Left: Our largest model, dubbed Flamingo, outperforms state-of-the-art fine-tuned models on 6 of the 16 tasks we consider with no fine-tuning. For the 9 tasks with published few-shot results, Flamingo sets the new few-shot state of the art. Note: We omit RareAct, our 16th benchmark, as it is a zero-shot benchmark with no available fine-tuned results to compare to. Right: Flamingo performance improves with model size and number of shots."
    },
    {
        "file": "assets/figs/flamingo-neurips2022/fig3.png",
        "label": "Figure 3",
        "section": "method",
        "what_to_see": "Left: dog and cat photos through frozen Vision Encoders into trained Perceiver Resamplers; right: interleaved image-token text feeding GATED XATTN-DENSE layers between frozen LM blocks to output 'a very serious cat.'",
        "caption": "Figure 3: Flamingo architecture overview. Flamingo is a family of visual language models (VLMs) that take as input visual data interleaved with text and produce free-form text as output."
    },
    {
        "file": "assets/figs/flamingo-neurips2022/fig4.png",
        "label": "Figure 4",
        "section": "method",
        "what_to_see": "Left: frozen LM layer above a GATED XATTN-DENSE layer; middle: its cross-attention and FFW with tanh gates and K/V/Q query-key labels; right: the layer's pseudocode.",
        "caption": "Figure 4: GATED XATTN-DENSE layers. To condition the LM on visual inputs, we insert new cross-attention layers between existing pretrained and frozen LM layers. The keys and values in these layers are obtained from the vision features while the queries are derived from the language inputs. They are followed by dense feed-forward layers. These layers are gated so that the LM is kept intact at initialization for improved stability and performance."
    },
    {
        "file": "assets/figs/flamingo-neurips2022/fig5.png",
        "label": "Figure 5",
        "section": "method",
        "what_to_see": "Left: skateboarder frames at t=0,1,2 through frozen Vision Encoders, flattened with learned latent queries into the Perceiver Resampler; right: its pseudocode with shapes [T, S, d].",
        "caption": "Figure 5: The Perceiver Resampler module maps a variable size grid of spatio-temporal visual features output by the Vision Encoder to a fixed number of output tokens (five in the figure), independently from the input image resolution or the number of input video frames. This transformer has a set of learned latent vectors as queries, and the keys and values are a concatenation of the spatio-temporal visual features with the learned latent vectors."
    }
]

for e in PF:
    assert os.path.isfile(e["file"]), e["file"]
    assert e["section"] in ("idea", "method", "results"), e["section"]
    n = len(e["what_to_see"].split())
    assert n <= 35, (e["file"], n)

raw = open(PATH, encoding="utf-8").read()
data = json.loads(raw)
if "paper_figures" not in data:
    sys.exit("no paper_figures key: use insert pattern")
start = raw.find('"paper_figures"')
assert start >= 0
start += len('"paper_figures"')
assert raw[start] == ":", raw[start]
start += 1
while raw[start] in " \t\n\r":
    start += 1
val, val_end = json.JSONDecoder().raw_decode(raw, start)
if val != []:
    sys.exit("value changed under us: %r" % (val,))
block = json.dumps(PF, ensure_ascii=False, indent=2)
lines = block.split("\n")
block = lines[0] + "".join("\n  " + ln for ln in lines[1:])
out = raw[:start] + block + raw[val_end:]
json.loads(out)
open(PATH, "w", encoding="utf-8").write(out)
print("spliced", len(PF), "figures into", PATH)