# PaperAward usability review — "Junior" persona

**Who I am:** first-year PhD in ML, non-native English speaker. Python/PyTorch, backprop, CNNs, basic Transformers at tutorial level, undergrad linear algebra/probability. I have read few papers end-to-end and I get lost in notation and experiments sections. I want to understand a paper well enough to present it at a lab reading group in 1–2 hours.

**How I tested:** screenshots (1280px wide, first screen + tall) and rendered-text dumps of https://paperaward.pages.dev — home, About, and the five assigned papers. Math judged from screenshots: the text dump duplicates every formula (KaTeX screen-reader copy), but on screen each formula renders once, cleanly. Ratings are 1–5, 5 = "I could explain this aloud without looking".

**Overall verdict up front:** the *content* is unusually honest and deep, and the page design is calm and readable. But almost every paper page is a very long wall of dense prose with **no diagram, no worked example, and no "what to remember" summary**. I understood ResNet and Attention well enough to present. DPO I half-understood. wav2vec 2.0 and VGGT I would *not* survive a reading group on — I would skim, nod, and bluff. The site tells me *what* the authors proved far better than it shows me *how it works*.

---

## Home page

First impression: clean, professional, no clutter. I immediately see the logo, a one-line promise ("Deep, readable explanations of award-winning and classic AI papers — Speech · NLP · Vision"), search, and filters. I would not give up here.

But I do **not** know where to start. The default sort is "Year (newest first)", so the first cards are 2025 papers whose TL;DRs are dense jargon walls — e.g. MegaSaM: *"by extending deep visual SLAM (DROID-SLAM) with three ingredients: monocular-depth initialization and regularization, a learned object-movement probability map that downweights dynamic pixels inside differentiable bundle adjustment, and an uncertainty-aware global BA that uses the diagonal of the BA Hessian as an observability measure…"* — I understood almost none of that, and I am the target audience. The classics I actually need first (ResNet 2016, Attention 2017, BERT, GPT-3) are buried dozens of cards down. There is no hero, no "start here / prerequisites path", no "if you are new, read these 5 in this order". The only guidance is a small "Award winners only" checkbox and an unexplained difficulty dot-row (●●○○○ 3/5) — 3/5 relative to what? Me? A PhD? I had to guess.

Filters work as expected (Domain / Conference / Year / Sort), and the cards truncate TL;DRs sensibly. But 51 cards of near-identical layout, all newest-first, feels like a database dump, not a curriculum. **Home rating: 3/5** — trustworthy and usable, but it does not teach me a path.

## About page

Short, plain, reassuring: what it is, that explanations are checked against the paper text, numbers quoted not invented, arXiv is ground truth. I liked the honesty. Two nits: it mentions `tools/validate.py` and "machine-checked schema" — developer language that does nothing for a PhD student deciding whether to trust the content; and "Start reading" just says "Browse the paper list" — again, no path. **About rating: 4/5.** I trust it more after reading this; I still don't know what to click first.

---

## 1. ResNet — Deep Residual Learning for Image Recognition (CVPR 2016) — difficulty 2/5

### 1. TL;DR + "Why this paper matters" only
In my own words: (1) Stacking more CNN layers stopped helping because the deeper net was harder to *optimize*, not because it overfit — a 34-layer plain net was worse than an 18-layer one. (2) The fix is to let each block learn only the *correction* to its input, `y = F(x) + x`, via a shortcut that adds the input back for free. (3) With that trick, 152 layers train fine and the model won everything at ILSVRC/COCO 2015.
**Understanding after TL;DR + Why: 4/5.** This is the best opening of the five papers. The degradation example (28.54% vs 27.94%) makes the problem concrete in one sentence.

### 2. Section by section
- **Prerequisites — 4/5.** Short bullet list (CNNs, SGD/momentum, BN, vanishing gradients, ImageNet). I skimmed happily; nothing I needed was missing. Only complaint: "batch normalization (which stabilizes and accelerates training)" is asserted, not explained — but I already know BN from tutorials, so fine.
- **Problem — 5/5.** Kept reading the whole section. The training-error argument ("not because of overfitting … but because optimization breaks down") is exactly the distinction I usually get wrong, and here it is spelled out with numbers.
- **Method — 4/5.** Kept reading, but the architecture subsections (conv1 7×7 stride 2, four stages, block counts ×{2,3,6,3}, bottleneck 256→64→64→256, 3.8 GFLOPs vs VGG-16 15.3) are a spec-sheet dump. I read them once, retained almost nothing, and I suspect I would skip them on a second pass. The *idea* sections (residual reformulation, A/B/C shortcuts, "drive F toward zero") are excellent; the *architecture* sections need a diagram.
- **Key equations — 4/5.** Only 4 equations, each with a plain-English explanation. Eqn. 1 (`F(x) := H(x) − x`) and Eqn. 2 are crystal clear. Lost briefly at "the paper is careful to say Eqn. 1 is not only about an 'infinitesimal residual function'" — what *is* an infinitesimal residual? Never explained, and I don't care enough to chase it.
- **Experiments — 3/5.** I read the first table (plain-18/34 vs ResNet-18/34) and skimmed the rest. There are **10+ tables** (ImageNet single/ensemble, CIFAR-10, VOC, COCO ×3). Each table is reported faithfully, but there is no "so what" line under most of them, and no chart — I cannot *see* the degradation curve (the paper's Fig. 4) or the residual-magnitude plot (Fig. 7). The text says "The single most important figure is Fig. 3 … and Fig. 4" (in Reading guide) but **no figure is shown anywhere on the page**. That hurt.
- **Limitations — 4/5.** Honest and useful: "No theory for why it works", "Depth still overfits", BN dependence. Kept reading.
- **Impact — 4/5.** Good: residual idea → Transformer add-and-norm. This is what I would quote in a reading group.
- **Reading guide — 3/5.** Sensible order, but it tells me to look at figures that aren't on the page. Also, it comes *after* 200+ lines of content — I need it *before* I start.
- **Glossary — 3/5.** Covers degradation problem, residual learning, shortcuts, 10-crop testing. But entries run together visually in the text dump and the glossary only helps if I scroll to the very bottom; there are no inline links from the terms in the Method section.
- **Discussion questions — 5/5.** Genuinely good reading-group material ("What experiment would distinguish these?").

### 3. Can I explain / sketch it?
Explain the core idea to a friend: **yes** — "add the input back, learn only the correction". Sketch it: **yes, easily** — two convs plus a skip arrow. That is because I already knew ResNets; the page reinforced rather than taught me. **Missing:** a block diagram (plain vs residual, and the 1×1 projection variant), the Fig. 4 training curves as a chart, one worked numeric example ("suppose H(x) should be x; then F just goes to 0"), a "what to remember" box, and a 2-minute quiz.

### 4. My 3 remaining questions
1. *Why* does driving F→0 actually make optimization easier, mechanically? Is it gradient flow, or just a better starting point? The page says "empirical analysis only" — I want at least a gradient-through-the-shortcut sketch.
2. When dimensions change, why does zero-padding (option A) work almost as well as a learned projection? That feels like a clue I am missing.
3. Why does ResNet-110 need a learning-rate warm-up but ResNet-152 apparently doesn't? What actually breaks at extreme depth?

---

## 2. Attention Is All You Need (NeurIPS 2017) — difficulty 3/5

### 1. TL;DR + "Why this paper matters" only
In my own words: (1) Recurrent models process words one at a time, so they cannot parallelise and long-range links are hard. (2) The Transformer drops recurrence entirely and lets every position look at every other position directly through attention. (3) It was faster to train and beat the previous translation state of the art (28.4 BLEU).
**Understanding: 4/5.** Good opening. I knew this story from tutorials, so the page confirmed rather than taught me — but a true beginner would also get the gist.

### 2. Section by section
- **Prerequisites — 4/5.** The best prerequisites list of the five: seq2seq, RNN/LSTM, "attention as weighted lookup", softmax, residual connections, dropout/label smoothing, BLEU, beam search. I kept reading; each entry is one honest sentence. Complaint: "If you know GNMT or Bahdanau attention, you are ready" — I know neither, and the list does not tell me whether that matters.
- **Problem — 4/5.** Kept reading. "The bottleneck of 2017 sequence modeling was sequentiality" is a clean framing, and the O(n) path-length argument for RNNs is explained in words, not just symbols.
- **Method — 3/5.** This is where I started skimming. Subsection 1 (encoder/decoder stacks, N=6, d_model=512, masking) I followed. Subsection 2 (scaled dot-product attention) I followed *until* the variance argument: "if the components of q and k behave like independent random variables with mean 0 and variance 1, the dot product q·k = Σᵢ qᵢkᵢ has variance dₖ" — true, but I had to re-read it three times, and there is no numeric example ("dₖ=64 → typical dot product ≈ ±8, softmax saturates"). Subsection 3 (multi-head) I followed. Subsection 4 lost me: "the two embedding layers and the pre-softmax linear transformation share the same weight matrix (multiplied by √d_model in the embeddings)" — *why*? No reason given, I skimmed it. Positional encodings: I got "attention is permutation-invariant, so order must be injected", but the sinusoid formula and "PE_{pos+k} is a linear function of PE_{pos}" went over my head; I skimmed and moved on. Training recipe (subsection 6) I skimmed entirely — 8 P100s, 0.4 s/step, Adam β₁=0.9, β₂=0.98 — I have no way to use these numbers.
- **Key equations — 3/5.** Five equations, each explained. Eq. 1 (attention) and Eq. 2 (multi-head) I understand. Eq. 4 (positional encoding) I memorised the shape but do not understand *why* sin/cos with geometric wavelengths. Eq. 5 (learning-rate schedule, `lrate = d_model^(−0.5) · min(step^(−0.5), step · warmup^(−1.5))`) — I have no idea what this means geometrically; the explanation restates the formula in words but never shows a curve or a number.
- **Experiments — 3/5.** The headline table (GNMT 24.6 → Transformer big 28.4, FLOPs) I understood and liked. The ablation table I skimmed but could extract the takeaways ("single head −0.9 BLEU"). The parsing section (WSJ F1 91.3/92.7, beam size 21) I skipped — parsing is not my area and there is no signpost saying "skip this if you care about MT". The page *does* note the paper's internal inconsistency (41.8 vs 41.0 BLEU for EN–FR) — I appreciated that honesty, but it made me unsure which number to quote.
- **Limitations — 5/5.** Kept reading all of it. Quadratic cost, still-sequential decoding, BLEU-only, qualitative interpretability — exactly the caveats I need for a reading group.
- **Impact — 4/5.** Good lineage (BERT, GPT, ViT, Whisper). Slightly breathless ("arguably the most influential"), but accurate.
- **Reading guide — 4/5.** The best of the five: "Figure 1 first… keep it next to you", dimension-checking exercise (Q,K ∈ Rⁿˣᵈₖ → QKᵀ ∈ Rⁿˣⁿ), pitfalls list. **But Figure 1 is not on the page.** I was told to start from a diagram that does not exist here.
- **Glossary — 4/5.** Query/key/value, self-attention, positional encoding, BLEU, beam search — all present and clear. Again: only at the very bottom.
- **Discussion questions — 5/5.** "Why does dividing by √dₖ matter? What exactly goes wrong in the softmax?" is precisely the question I would ask. Excellent.

### 3. Can I explain / sketch it?
Explain the core idea: **yes** — "softmax(QKᵀ/√dₖ)V, every position attends to every position, in parallel". Sketch the Transformer block: **yes, from tutorials** — but *only* because I had seen the diagram before. From this page alone I could not draw the encoder–decoder with cross-attention, masking, and positional encoding, because the page never shows it. **Missing:** the architecture diagram (the single most important figure in the paper), a tiny worked attention example (3 tokens, show the 3×3 score matrix and the softmax by hand), a learning-rate-schedule curve, and a "what to remember" box. This paper *lives* in its Figure 1; the page's biggest failure is its absence.

### 4. My 3 remaining questions
1. Why share the input/output embedding matrix, and why multiply by √d_model? What breaks without it?
2. Sinusoidal vs learned positional encodings scored the same (25.7 vs 25.8) — so why did the paper bother with sin/cos at all? Is the extrapolation claim just a hope?
3. The paper says attention heads learn "syntax, coreference" — but the page itself warns the visualisations are qualitative. So what *do* the heads actually do, and how would I test it?
