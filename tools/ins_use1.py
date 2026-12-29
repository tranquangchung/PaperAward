import json
p = 'data/papers/nlp/universal-sentence-encoder-emnlp2018.json'
s = open(p).read()
assert 'figure_anim' not in s, 'already present'
fa = {
 "figure": "assets/figs/universal-sentence-encoder-emnlp2018/fig1.png",
 "source": "Figure 1 of the paper",
 "steps": [
  {"caption": "One chart, three costs: CPU time, GPU time, and memory - all plotted against sentence length for the transformer (USE-T) and DAN (USE-D) encoders at five batch sizes.",
   "focus": []},
  {"caption": "Panel (a): CPU time. Small-batch curves hug the bottom, but the longest sentences with large batches (b=64, 256) push USE-T far above everything else.",
   "focus": [[0.0, 0.0, 0.333, 1.0]]},
  {"caption": "Panel (b): GPU time follows the same order. The transformer's attention is quadratic, $O(n^2)$, so its cost climbs steeply as sentences get longer.",
   "focus": [[0.333, 0.0, 0.666, 1.0]]},
  {"caption": "The legend applies to all three panels: triangles and circles are USE-T, squares and diamonds USE-D; the color and marker count the batch size, 1 to 256.",
   "focus": [[0.15, 0.13, 0.31, 0.82], [0.83, 0.13, 0.99, 0.82]]},
  {"caption": "The DAN stays nearly flat everywhere: after embedding lookup it is one pass over averaged vectors, so cost grows only linearly, $O(n)$. The two encoders bracket the accuracy-latency frontier.",
   "focus": [[0.055, 0.28, 0.31, 0.93], [0.39, 0.28, 0.635, 0.93]]},
  {"caption": "Panel (c): memory. USE-T at b=256 and long sentences needs close to 2 GB, while the DAN curves stay near 1 GB regardless of batch size.",
   "focus": [[0.666, 0.0, 1.0, 1.0]]}
 ]
}
out = s.rstrip()
head = out[:out.rfind('}')]
if head.rstrip().endswith(','):
    head = head.rstrip()[:-1]
out = head + ',\n  "figure_anim": ' + json.dumps(fa, indent=2).replace('\n', '\n  ') + '\n}\n'
assert out.count('"figure_anim"') == 1
json.loads(out)
open(p, 'w').write(out)
json.load(open(p))
print('inserted')