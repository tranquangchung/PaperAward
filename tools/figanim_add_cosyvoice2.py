import json
p='data/papers/speech/cosyvoice2-arxiv2024.json'
d=json.load(open(p))
assert 'figure_anim' not in d, 'already has figure_anim'
d['figure_anim']={
 "figure":"assets/figs/cosyvoice2-arxiv2024/fig1.png",
 "source":"Figure 1 of the paper",
 "steps":[
  {"caption":"CosyVoice 2 has three parts: a supervised speech tokenizer producing discrete tokens, a text-speech language model predicting them, and chunk-aware causal flow matching that renders the mel spectrogram."},
  {"caption":"The supervised speech tokenizer compresses speech X into discrete tokens via Encoder1, FSQ-down and rounding; the dashed ASR decoder and Encoder2 only supervise training.","focus":[[0.0,0.015,0.24,0.99]]},
  {"caption":"Inputs to the language model: text is embedded, reference speech is turned into tokens, and the two streams are interleaved with start, turn and end markers.","focus":[[0.305,0.595,0.645,0.805]]},
  {"caption":"The text-speech LM (Qwen2.5-0.5B) autoregressively predicts the next token — text or speech — conditioned on everything seen before.","focus":[[0.24,0.385,0.64,0.53]],"arrows":[[0.44,0.585,0.44,0.535]]},
  {"caption":"Output targets are FSQ speech tokens with start-of-sequence, end-of-sequence and turn-of-speech markers, so training is plain next-token prediction.","focus":[[0.245,0.215,0.645,0.315]],"arrows":[[0.44,0.385,0.44,0.32]]},
  {"caption":"Flow matching receives speaker reference tokens and the upcoming chunk of speech tokens, prepared by lookahead pre-convolutions that enable streaming.","focus":[[0.655,0.705,0.975,0.885]]},
  {"caption":"Finally the causal Conv-Transformer UNet denoises the noisy mel chunk into clean spectrogram; one model serves both streaming and offline synthesis at human-parity quality.","focus":[[0.655,0.125,0.975,0.205],[0.655,0.215,0.98,0.35]]}
 ]
}
json.dump(d,open(p,'w'),indent=2,ensure_ascii=False)
open(p,'a').write('\n')
print('OK')