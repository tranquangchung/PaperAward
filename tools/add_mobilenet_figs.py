import json, os, sys

PATH = "data/papers/vision/mobilenet-arxiv2017.json"
PF = [
    {
        "file": "assets/figs/mobilenet-arxiv2017/fig1.png",
        "label": "Figure 1",
        "section": "idea",
        "what_to_see": "Phone screens around a central MobileNet phone: object detection, face attributes, finegrain classification and landmark recognition all run on device from one compact model.",
        "caption": "Figure 1. MobileNet models can be applied to various recognition tasks for efficient on device intelligence.",
    },
    {
        "file": "assets/figs/mobilenet-arxiv2017/fig2.png",
        "label": "Figure 2",
        "section": "method",
        "what_to_see": "Stacks of boxes: (a) standard filters span M channels times DK x DK; (b) depthwise filters one channel each; (c) pointwise 1x1 filters combine N positions into M channels.",
        "caption": "Figure 2. The standard convolutional filters in (a) are replaced by two layers: depthwise convolution in (b) and pointwise convolution in (c) to build a depthwise separable filter.",
    },
    {
        "file": "assets/figs/mobilenet-arxiv2017/fig3.png",
        "label": "Figure 3",
        "section": "method",
        "what_to_see": "Two columns of blocks: left standard 3x3 Conv then BN then ReLU; right 3x3 Depthwise Conv, BN, ReLU, then 1x1 Conv, BN, ReLU forming the depthwise separable block.",
        "caption": "Figure 3. Left: Standard convolutional layer with batchnorm and ReLU. Right: Depthwise Separable convolutions with Depthwise and Pointwise layers followed by batchnorm and ReLU.",
    },
    {
        "file": "assets/figs/mobilenet-arxiv2017/fig4.png",
        "label": "Figure 4",
        "section": "results",
        "what_to_see": "Blue dots rise from about 43% to 70% ImageNet accuracy as Million Mult-Adds grows from 10 to about 500; the curve flattens at high compute, showing log linear trade off.",
        "caption": "Figure 4. This figure shows the trade off between computation (Mult-Adds) and accuracy on the ImageNet benchmark. Note the log linear dependence between accuracy and computation.",
    },
    {
        "file": "assets/figs/mobilenet-arxiv2017/fig5.png",
        "label": "Figure 5",
        "section": "results",
        "what_to_see": "Colored dots per resolution (224, 192, 160, 128) climb with Million Parameters up to about 2-4M; at equal parameters, higher resolution colors sit higher, i.e. accuracy gains from input size.",
        "caption": "Figure 5. This figure shows the trade off between the number of parameters and accuracy on the ImageNet benchmark. The colors encode input resolutions. The number of parameters do not vary based on the input resolution.",
    },
    {
        "file": "assets/figs/mobilenet-arxiv2017/fig6.png",
        "label": "Figure 6",
        "section": "results",
        "what_to_see": "Detection boxes over a street scene: bus 98%, car 88%, two persons 83%, showing MobileNet SSD detecting on device with drawn confidence labels.",
        "caption": "Figure 6. Example objection detection results using MobileNet SSD.",
    },
]

for f in PF:
    assert os.path.isfile(f["file"]), f["file"]
    assert f["section"] in ("idea", "method", "results"), f["section"]
    assert len(f["what_to_see"].split()) <= 35, (f["label"], len(f["what_to_see"].split()))

raw = open(PATH, encoding="utf-8").read()
data = json.loads(raw)
if "paper_figures" not in data:
    sys.exit("key missing - switch to insert pattern")
if data["paper_figures"] != []:
    sys.exit("value changed under us: " + repr(data["paper_figures"])[:80])

key = '"paper_figures"'
idx = raw.find(key)
assert idx != -1
start = idx + len(key)
while raw[start] != ":":
    start += 1
start += 1
while raw[start] in " \t\n\r":
    start += 1
val, val_end = json.JSONDecoder().raw_decode(raw, start)
if val != []:
    sys.exit("value changed under us")

block = json.dumps(PF, ensure_ascii=False, indent=2)
lines = block.split("\n")
block = lines[0] + "".join("\n  " + ln for ln in lines[1:])
out = raw[:start] + block + raw[val_end:]
json.loads(out)
open(PATH, "w", encoding="utf-8").write(out)
print("spliced", len(PF), "figures into", PATH)