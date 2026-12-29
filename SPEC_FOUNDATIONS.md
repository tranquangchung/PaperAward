# AI Foundations — concept pages every paper builds on

Owner's request: "some keywords are extremely important (e.g. CTC) — make a tab **AI Foundations**: the base of everything, every paper uses them."
Same style as the approved paper page (data/papers/speech/wav2vec2-neurips2020.json is the gold sample): SHORT, picture first,
code over text, tables over prose. All English, plain words, for a final-year undergraduate. Target visible text ≤ 500 words.

## Fixed list of foundations (ids are final — papers link to these ids)
| id | title | group |
|---|---|---|
| softmax | Softmax | Core math |
| cross-entropy | Cross-entropy loss | Core math |
| gradient-descent | Gradient descent, backprop & Adam | Core math |
| embeddings | Embeddings | Core math |
| tokenization | Tokenization (BPE / subwords) | NLP |
| language-modeling | Language modeling & perplexity | NLP |
| convolution | Convolution & CNNs | Architectures |
| rnn-lstm | RNNs & LSTMs | Architectures |
| attention | Attention | Architectures |
| transformer | Transformer | Architectures |
| residual-connection | Residual connections | Architectures |
| normalization | Batch norm & layer norm | Architectures |
| encoder-decoder | Encoder–decoder (seq2seq) | Architectures |
| self-supervised-learning | Self-supervised learning | Training |
| contrastive-learning | Contrastive learning (InfoNCE) | Training |
| masked-prediction | Masked prediction | Training |
| vector-quantization | Vector quantization & codebooks | Training |
| fine-tuning | Pre-training & fine-tuning | Training |
| rlhf | RLHF & preference learning | Training |
| autoencoder-vae | Autoencoders & VAEs | Generative |
| gan | GANs | Generative |
| diffusion | Diffusion models | Generative |
| decoding | Greedy, beam search & sampling | Generative |
| spectrogram | Spectrograms & mel features | Speech |
| ctc | CTC (Connectionist Temporal Classification) | Speech |
| wer | WER / CER | Metrics |
| bleu-rouge | BLEU & ROUGE | Metrics |
| iou-map | IoU & mAP | Metrics |
| classification-metrics | Accuracy, precision, recall, F1 | Metrics |
<!-- EXPANSION (owner: 'explain the concepts, lots to do'). Groups Vision/LLM/Efficiency added. -->
| activation-functions | Activation functions (ReLU, GELU, SwiGLU) | Core math |
| regularization-dropout | Regularization, weight decay & dropout | Core math |
| learning-rate-schedules | Learning-rate warmup & schedules | Core math |
| weight-initialization | Weight initialization (Xavier / He) | Core math |
| overfitting-generalization | Overfitting, bias–variance & generalization | Core math |
| kl-divergence | KL divergence & entropy | Core math |
| maximum-likelihood | Maximum likelihood & Bayes basics | Core math |
| cosine-similarity | Dot product & cosine similarity | Core math |
| svd-low-rank | Matrix factorization, SVD & low rank | Core math |
| mlp | MLP / fully connected layers | Architectures |
| multi-head-attention | Multi-head & self vs cross attention | Architectures |
| positional-encoding | Positional encoding (sinusoidal, RoPE, ALiBi) | Architectures |
| mixture-of-experts | Mixture of Experts | Architectures |
| state-space-models | State-space models (S4, Mamba) | Architectures |
| u-net | U-Net & skip connections | Architectures |
| graph-neural-networks | Graph neural networks | Architectures |
| pooling | Pooling & receptive field | Architectures |
| data-augmentation | Data augmentation | Training |
| knowledge-distillation | Knowledge distillation | Training |
| transfer-learning | Transfer learning & domain shift | Training |
| semi-supervised-learning | Semi-supervised & pseudo-labeling | Training |
| multitask-learning | Multi-task learning | Training |
| reinforcement-learning | Reinforcement learning basics (policy, reward, PPO) | Training |
| teacher-forcing | Teacher forcing & exposure bias | Training |
| jepa | JEPA (Joint-Embedding Predictive Architecture) | Training |
| mixed-precision | Mixed precision (fp16/bf16) training | Efficiency |
| distributed-training | Data / tensor / pipeline parallelism | Efficiency |
| quantization | Model quantization (int8, int4) | Efficiency |
| pruning-sparsity | Pruning & sparsity | Efficiency |
| kv-cache | KV cache | Efficiency |
| flash-attention-io | GPU memory hierarchy & IO-aware kernels | Efficiency |
| peft-lora | Parameter-efficient fine-tuning (adapters, LoRA) | Efficiency |
| scaling-laws | Scaling laws | LLM |
| in-context-learning | Prompting & in-context learning | LLM |
| chain-of-thought | Chain-of-thought reasoning | LLM |
| instruction-tuning | Instruction tuning (SFT) | LLM |
| reward-model | Reward models & Bradley–Terry | LLM |
| dpo | Direct preference optimization | LLM |
| rag-retrieval | Retrieval & RAG (dense retrieval) | LLM |
| tool-use-agents | Tool use & LLM agents | LLM |
| hallucination | Hallucination | LLM |
| llm-evaluation | LLM evaluation & benchmarks | LLM |
| speculative-decoding | Speculative decoding | LLM |
| mfcc-features | MFCC & filterbanks | Speech |
| hmm-gmm | HMM-GMM classic ASR | Speech |
| rnn-transducer | RNN-Transducer | Speech |
| attention-asr | Attention-based encoder–decoder ASR | Speech |
| vocoder | Vocoders (mel → waveform) | Speech |
| tts-pipeline | Text-to-speech pipeline | Speech |
| speaker-embeddings | Speaker embeddings & verification (EER) | Speech |
| audio-codec-tokens | Neural audio codecs & RVQ tokens | Speech |
| voice-activity-diarization | VAD & speaker diarization | Speech |
| streaming-asr | Streaming ASR & latency | Speech |
| image-patches | Images as patches (ViT tokens) | Vision |
| object-detection | Object detection: anchors, boxes, NMS | Vision |
| segmentation | Semantic / instance / panoptic segmentation | Vision |
| nerf-rendering | Volume rendering & NeRF basics | Vision |
| camera-geometry | Camera models, depth & multi-view geometry | Vision |
| optical-flow | Optical flow | Vision |
| image-generation-metrics | FID, IS & CLIP score | Metrics |
| mos | MOS & speech quality metrics (PESQ, STOI) | Metrics |
| perplexity | Perplexity | Metrics |
| flow-matching | Normalizing flows & flow matching | Generative |
| autoregressive-generation | Autoregressive generation | Generative |
| classifier-free-guidance | Classifier-free guidance | Generative |
| latent-space | Latent spaces & latent diffusion | Generative |
| vision-language | Vision–language models (CLIP, LLaVA) | Vision |

## File: data/foundations/<id>.json
```jsonc
{
  "id": "ctc", "title": "CTC (Connectionist Temporal Classification)", "group": "Speech",
  "one_liner": "≤ 25 words",
  "keywords": [{"term": "...", "meaning": "≤ 15 words"}],          // 3-6
  "diagram": {"mermaid": "flowchart TD ...", "caption": "..."},     // simple, ≤ 8 nodes, TD
  "animation": {"src": "assets/anim/f-<id>.js", "caption": "..."},  // optional, made by the ANIM worker
  "key_idea": "≤ 80 words",
  "toy_example": "≤ 150 words, markdown, numbers worked out; toy values labeled (toy numbers)",
  "pseudocode": {"lang": "python", "code": "8-20 lines, '# ' comments", "caption": "≤ 20 words"},
  "key_equations": [{"latex": "...", "intuition": "≤ 30 words", "symbols": [{"symbol": "...", "meaning": "..."}]}],  // NO LIMIT (owner: "don't restrict formulas"). RULE (owner): if the concept is a FAMILY (activation functions, normalization variants, attention variants, metrics...), EVERY variant named in the title/keywords gets its own equation.
  "remember": ["...", "...", "..."],                                 // exactly 3, ≤ 15 words each
  "pitfalls": ["≤ 20 words", "..."],                                 // 0-3 common confusions
  "origin": {"paper": "Graves et al., 2006, ICML", "url": "https://..."},   // where it was introduced (real URL)
  "learn_more": [{"title": "...", "url": "https://...", "type": "article|video|course"}]  // 1-3 REAL, famous explainers
}
```
- `learn_more`: only well-known explainers whose URL you verified with `curl -sI` (e.g. distill.pub, Jay Alammar, Lilian Weng, Karpathy, official course notes). Never invent URLs.
- "Used in papers" is NOT stored: the site computes it from papers whose `keywords[].foundation` or `prerequisites_v2[].learn` equals the id.

## Papers link to foundations
- In paper JSON, each `keywords[]` item may carry `"foundation": "<id>"` when the term is (or directly uses) a foundation above.
- `prerequisites_v2[].learn` should be a foundation id when one fits (else a site paper id, else null).

## Site (SITE worker)
- New nav tab **AI Foundations** → foundations.html: groups (Core math, NLP, Architectures, Training, Generative, Speech, Metrics), each a grid of small cards (title, one_liner, "used in N papers").
- foundation.html?id=<id>: same visual language as paper pages: one_liner + keyword chips, diagram/animation, key idea, toy example, code, ≤ 2 equations with symbol tables, remember box, pitfalls, "Used in these papers" list (computed), origin paper + learn_more links.
- Paper pages: keyword chips with `foundation` become links (small "Foundation" marker); prerequisites link to foundations.
- tools/build_index.py also writes data/foundations_index.json (id, title, group, one_liner, used_in[] paper ids). tools/validate.py validates foundation files (caps above) and that every `foundation` link in papers exists.
