import json

OUT = "data/papers/nlp/bert-dark-secrets-emnlp2019.json"

P = {}
P["id"] = "bert-dark-secrets-emnlp2019"
P["title"] = "Revealing the Dark Secrets of BERT"
P["authors"] = ["Olga Kovaleva", "Alexey Romanov", "Anna Rogers", "Anna Rumshisky"]
P["year"] = 2019
P["conference"] = "EMNLP"
P["venue"] = "EMNLP 2019"
P["domain"] = "nlp"
P["arxiv_id"] = "1908.08593"
P["pdf_url"] = "https://arxiv.org/pdf/1908.08593"
P["code_url"] = None
P["difficulty"] = 2
P["award"] = None
P["tags"] = ["interpretability", "bert", "attention-analysis", "ablation", "glue"]

P["one_liner"] = (
    "Maps every one of BERT's 144 attention heads to see what pre-training installs, "
    "what fine-tuning changes, and which heads can simply be switched off."
)
P["tldr"] = (
    "The authors classify BERT's 144 attention heads by pattern, probe two semantic heads "
    "that turn out not to matter, show fine-tuning mostly rewrites the last two layers, and find "
    "that disabling heads often improves accuracy — base BERT is overparameterized."
)
P["idea_in_5"] = (
    "Instead of trusting BERT's attention maps at face value, the authors measure them systematically. "
    "They sort every head's attention matrix into five recurring visual patterns and label them by hand, "
    "then train a classifier to do it at scale. "
    "Targeted probes find almost no task-relevant structure beyond what pre-training installed. "
    "Fine-tuning's biggest changes land in the last two layers. "
    "Finally, ablating single heads frequently raises scores, showing base BERT carries heads that hurt."
)
P["problem"] = (
    "BERT works spectacularly, but nobody knew what its 144 attention heads actually do. "
    "Attention heatmaps get published as visual evidence all the time, yet it was unclear whether "
    "the stripes and blocks in them mean grammar, are leftovers of language-model pre-training, "
    "or reflect task-specific computation. It was also unknown whether every head is even needed "
    "at inference time."
)
P["why_it_matters"] = (
    "If individual heads can be mapped — and some switched off without any accuracy loss — then "
    "transformer pre-training is less of a black box, and models can potentially be pruned, "
    "diagnosed, and trusted component by component rather than only as end-to-end predictors."
)
P["impact"] = (
    "One of the most cited BERT interpretability studies. Its core results — attention patterns are "
    "largely pre-training artifacts, fine-tuning changes mostly the last two layers, and many heads "
    "are redundant or actively harmful — became standard reference points and motivated later work "
    "on head pruning and systematic transformer probing."
)

P["method"] = (
    "**One model, 144 heads, seven tasks.** The object of study is BERT-base-uncased: 12 transformer "
    "layers, each with 12 self-attention heads, 768 hidden units, about 110M parameters — 144 heads in "
    "total. The authors analyze how these heads behave before and after fine-tuning on seven GLUE tasks: "
    "MRPC, STS-B, SST-2, QQP, RTE, QNLI, and MNLI-matched. CoLA is excluded because its human performance "
    "is only 66.4 (with known methodology problems; GLUE itself dropped it in 2019), and the Winograd "
    "Schema challenge is too small. Fine-tuning follows Devlin et al.: batch size 32, three epochs.\n\n"
    "**Reading attention maps as pictures.** Every head produces an L-by-L matrix of weights — one number "
    "per ordered token pair, saying how much that token looks at that other token while building its "
    "representation. The paper treats these matrices as images and looks at their shapes. Five recurring "
    "patterns stand out: Vertical (a whole dark column — many tokens attend to one token such as [CLS] or "
    "[SEP]), Diagonal (dark along the diagonal and its neighbourhood — attention to the immediately "
    "previous or next token), Vertical + Diagonal (both at once), Block (for two-sentence tasks like RTE "
    "or MRPC, dark blocks confined within each sentence), and Heterogeneous (no clear structure — a "
    "catch-all). The authors hand-label about 400 maps; Vertical accounts for roughly 30% of the labeled "
    "set, so the classes are imbalanced. To scale up, they train a small convolutional network — 8 "
    "convolutional layers with ReLU activations — to classify maps, reaching F1 of 0.86 on the labeled "
    "set, and use it to estimate per-task class proportions from up to 1000 validation examples.\n\n"
    "**Probing frame semantics with FrameNet.** Do any heads encode semantic relations like frame "
    "membership? The authors use FrameNet: core frame elements are annotated spans of at most 3 tokens, "
    "sentences are limited to at most 12 tokens, and links shorter than 2 tokens apart are dropped, "
    "leaving 473 sentences. For each of the 144 heads they take the maximum absolute attention over the "
    "annotated token pairs, averaged over all examples, producing a per-head heatmap. Exactly 2 of 144 "
    "heads stand out, with average weights of 0.201 and 0.209 — beyond the 99th percentile of the "
    "all-head distribution. Both attend strongly to \"he\" while processing \"agitated\" in the sentence "
    "\"He was becoming agitated\" (the Emotion-directed frame). But when those two heads are disabled, "
    "GLUE accuracy does not drop — fine-tuned BERT simply does not rely on this semantic information.\n\n"
    "**What fine-tuning actually changes.** To compare pre-trained and fine-tuned behavior, the authors "
    "flatten each head's attention map and compute the cosine similarity between the pre-trained and "
    "fine-tuned versions, averaged over development examples (sampling 1000 when a task has more: QQP, "
    "QNLI, MNLI, STS-B). The last two layers change most for all tasks except QQP. A three-way "
    "initialization comparison shows fine-tuned models beating their un-fine-tuned pre-trained counterparts "
    "by 35.9 points of absolute difference on average; models fine-tuned from random initialization are "
    "consistently worse than those fine-tuned from pre-trained weights; and for STS-B and QNLI, random "
    "initialization without fine-tuning is worse than pre-trained without fine-tuning. Conclusion: the "
    "task-specific features live in the last two layers.\n\n"
    "**Do the stripes mean grammar?** The tempting hypothesis is that vertical stripes are task-specific "
    "attention to linguistic features — nouns, verbs, pronouns, subjects, objects, and negation words "
    "(from a hand-built list: neither, nor, not, never, none, don't, won't, didn't, hadn't, haven't, "
    "can't, isn't, wasn't, shouldn't, couldn't, nothing, nowhere). The method: per head, sum attention "
    "to the feature's tokens normalized by sequence length, take the maximum when a feature has several "
    "tokens, drop sentences lacking the feature, build 12-by-12 maps, and compare to pre-trained. "
    "Contrary to the hypothesis, vertical stripes are associated predominantly with the [CLS] and [SEP] "
    "tokens. Slightly elevated attention to nouns and direct objects shows up for MRPC, RTE, QQP, and to "
    "negation for QNLI, but the weights are negligible next to [CLS]/[SEP]. SST-2 shows the greatest "
    "[SEP] weight precisely because it has only one sentence and therefore only one [SEP]. Earlier layers "
    "attend to [CLS] and later layers to [SEP], consistently across tasks. Token-to-token probes "
    "(verb-subject, noun-pronoun) return candidates that coincide with diagonal, next/previous-token "
    "patterns, so they cannot be distinguished from language-model pre-training artifacts.\n\n"
    "**Disabling heads and layers.** A head is disabled by replacing its learned attention weights with "
    "the constant a = 1/L for every token — uniform attention, which preserves information flow instead "
    "of cutting it. The authors ablate single heads, whole layers (12 heads), and multiple layers. "
    "Disabling some heads improves performance on all tasks: single-head gains range from +0.1% "
    "(STS-B, minimum) to +1.2% (MRPC, maximum), and for MRPC and RTE disabling even a random head "
    "increases performance on average. At layer level, disabling the first layer on RTE gains 3.2% "
    "absolute, while QNLI and MNLI drop at most 0.2%. In the discussion, the authors note that fine-tuned "
    "STS-B and RTE models rely on the same pair of heads — head 1 in the fourth layer and head 12 in the "
    "second layer — which both give high weight to words appearing in both input sentences, suggesting a "
    "word-by-word comparison strategy for sentence-pair tasks."
)
P["walkthrough"] = [
    {"step": 1, "title": "Extract 144 attention maps",
     "what": "Run BERT-base-uncased on each of seven GLUE tasks and record every head's L-by-L attention matrix, before and after fine-tuning.",
     "why": "All later analyses read these matrices as pictures."},
    {"step": 2, "title": "Sort maps into five pattern classes",
     "what": "Hand-label ~400 maps as Vertical, Diagonal, Vertical+Diagonal, Block, or Heterogeneous, then train a CNN classifier (F1 0.86) to estimate per-task proportions.",
     "why": "Gives a systematic vocabulary instead of eyeballing heatmaps."},
    {"step": 3, "title": "Probe for frame-semantic heads",
     "what": "On 473 FrameNet sentences, score each head by attention between annotated linked tokens; two heads exceed the 99th percentile but disabling them costs no GLUE accuracy.",
     "why": "Tests whether BERT really uses deep semantics."},
    {"step": 4, "title": "Compare three weight initializations",
     "what": "Fine-tuned from pre-trained beats un-fine-tuned pre-trained by 35.9 points on average; random-init fine-tuning is always worse; cosine similarity locates the change in the last two layers.",
     "why": "Separates what pre-training installs from what fine-tuning adds."},
    {"step": 5, "title": "Test the grammar-stripes hypothesis",
     "what": "Measure per-head attention to nouns, verbs, negation, etc.; the stripes turn out to be [CLS]/[SEP] artifacts, not linguistic reasoning.",
     "why": "Debunks the most seductive reading of attention maps."},
    {"step": 6, "title": "Disable heads and layers",
     "what": "Replace a head's weights with uniform attention a = 1/L and re-score; single-head removal gains +0.1% to +1.2%, RTE's first layer +3.2%.",
     "why": "Direct evidence that many heads are redundant or harmful."},
]

P["key_equations"] = [
    {"name": "Scaled dot-product attention",
     "latex": r"\mathrm{Attention}(Q, K, V) = \mathrm{softmax}\left(\frac{Q K^{\top}}{\sqrt{d_k}}\right) V",
     "explanation": "The primitive inside every BERT head: queries score keys, the row is normalized to weights, and the weights average the values. The L-by-L weight matrix this produces is exactly the picture this paper analyzes.",
     "intuition": "Each token asks every other token: how relevant are you? The answers, normalized, decide what gets copied.",
     "symbols": [
         {"symbol": "Q, K, V", "meaning": "query, key, value matrices built from the layer's hidden states"},
         {"symbol": "d_k", "meaning": "key dimension; the sqrt scales dot products to keep softmax gradients healthy"},
         {"symbol": "Q K^{\\top}", "meaning": "all pairwise query-key scores, an L-by-L matrix"},
     ]},
    {"name": "Multi-head attention",
     "latex": r"\mathrm{head}_i = \mathrm{Attention}(Q W_i^{Q},\, K W_i^{K},\, V W_i^{V}), \qquad \mathrm{MultiHead} = \mathrm{Concat}(\mathrm{head}_1, \ldots, \mathrm{head}_h)\, W^{O}",
     "explanation": "BERT-base has h = 12 heads per layer over 12 layers — 144 in all. Each head sees its own learned projections, so heads can specialize; the concatenated outputs are re-mixed by W^O.",
     "intuition": "12 pairs of eyes per layer, each allowed a different viewing angle; the paper asks what each eye was actually looking at.",
     "symbols": [
         {"symbol": "W_i^{Q}, W_i^{K}, W_i^{V}", "meaning": "head i's learned projection matrices for queries, keys, values"},
         {"symbol": "\\mathrm{head}_i", "meaning": "the attention output of head i — one attention map per head"},
         {"symbol": "W^{O}", "meaning": "output projection mixing all heads back together"},
     ]},
    {"name": "Disabling a head",
     "latex": r"a_{ij} = \frac{1}{L} \quad \text{for every token pair } (i, j)",
     "explanation": "To ablate a head, the paper replaces its learned attention weights with the uniform value 1/L, the weight a single-token attention row would carry on average. Information still flows through the head — it just stops selecting.",
     "intuition": "Not cutting the wire, just forcing every token to listen to everything equally.",
     "symbols": [
         {"symbol": "a_{ij}", "meaning": "the attention weight token i pays to token j after disabling"},
         {"symbol": "L", "meaning": "sequence length; 1/L is the uniform weight"},
     ]},
    {"name": "Cosine similarity of attention maps",
     "latex": r"\mathrm{sim}(A^{\mathrm{pre}}, A^{\mathrm{ft}}) = \frac{A^{\mathrm{pre}} \cdot A^{\mathrm{ft}}}{\| A^{\mathrm{pre}} \| \; \| A^{\mathrm{ft}} \|}",
     "explanation": "Each head's attention matrix is flattened to a vector, then pre-trained and fine-tuned versions are compared by cosine similarity, averaged over development examples. Low similarity means fine-tuning rewrote that head.",
     "intuition": "Same direction means the head survived fine-tuning untouched; the heatmaps show the last two layers moved most.",
     "symbols": [
         {"symbol": "A^{\\mathrm{pre}}, A^{\\mathrm{ft}}", "meaning": "flattened pre-trained and fine-tuned attention maps of one head"},
         {"symbol": "\\cdot, \\| \\cdot \|", "meaning": "dot product and norm of the flattened maps"},
     ]},
]
P["glossary"] = [
    {"term": "attention head",
     "explanation": "One of the 12 parallel attention computations inside a transformer layer; each learns its own view of which tokens relate to which."},
    {"term": "attention map",
     "explanation": "The L-by-L matrix of attention weights one head computes for one input — the 'picture' this paper classifies, compares, and ablats."},
    {"term": "GLUE",
     "explanation": "General Language Understanding Evaluation: a suite of sentence- and sentence-pair classification tasks. This paper uses seven of them; CoLA was dropped in 2019."},
    {"term": "[CLS] and [SEP]",
     "explanation": "Special BERT tokens marking the start and the end/boundary of segments. Most attention stripes in the paper turn out to point at these tokens."},
    {"term": "FrameNet",
     "explanation": "A lexical resource linking words to semantic frames (situations) and their core frame elements, used here to probe for semantic heads."},
    {"term": "disabling a head",
     "explanation": "Setting a head's attention weights to the uniform 1/L so it stops selecting tokens but keeps passing information through."},
    {"term": "bert-base-uncased",
     "explanation": "The BERT variant studied: 12 layers, 12 heads each, 768 hidden units, ~110M parameters, lowercase vocabulary."},
]

P["keywords"] = [
    {"term": "self-attention", "foundation": "attention",
     "meaning": "Per-token weighted average over other tokens; the weights form the maps analyzed here."},
    {"term": "fine-tuning", "foundation": "fine-tuning",
     "meaning": "Further training a pre-trained model on a task; here it rewrites the last two layers."},
    {"term": "cosine similarity", "foundation": "cosine-similarity",
     "meaning": "Angle-based similarity of two vectors, used to compare pre-trained vs fine-tuned maps."},
    {"term": "F1 score", "foundation": "classification-metrics",
     "meaning": "Harmonic mean of precision and recall; the metric for the pattern classifier and MRPC."},
    {"term": "ablation", "foundation": None,
     "meaning": "Removing a component to see what breaks; here, disabling heads and layers."},
    {"term": "overparameterization", "foundation": None,
     "meaning": "Having more capacity than the task needs; the paper's conclusion about base BERT."},
]

P["prerequisites"] = (
    "You should know what a transformer and self-attention are, at the level of 'queries, keys, values "
    "and a softmax' — the BERT paper covers this. Familiarity with fine-tuning a pre-trained model on a "
    "classification task and with basic evaluation metrics (accuracy, F1) is enough. No frame semantics "
    "or linguistics background is needed; the paper explains FrameNet as it goes."
)
P["prerequisites_v2"] = [
    {"concept": "self-attention",
     "one_line": "Each token builds a weighted average of other tokens; weights come from query-key dot products.",
     "learn": "attention"},
    {"concept": "BERT pre-training",
     "one_line": "Masked-language-model pre-training on huge text, then per-task fine-tuning.",
     "learn": "bert-naacl2019"},
    {"concept": "fine-tuning",
     "one_line": "Continuing training of a pre-trained model on a specific task's labeled data.",
     "learn": "fine-tuning"},
    {"concept": "F1 and accuracy",
     "one_line": "Standard classification metrics; F1 balances precision and recall.",
     "learn": "classification-metrics"},
]

P["read_first"] = ["bert-naacl2019"]
P["read_next"] = ["bertology-tacl2020", "attention-not-explanation-naacl2019"]
P["reading_guide"] = (
    "Read the BERT paper first if attention heads are new to you, then this paper end to end — it is "
    "short and each section is a self-contained experiment. After it, Rogers et al. (BERTology) "
    "generalizes these findings across many probe-based studies, and Jain & Wallace's 'Attention is not "
    "Explanation' is the essential skeptical counterpoint to reading attention maps as evidence."
)

P["pseudocode"] = (
    "for task in [MRPC, STS-B, SST-2, QQP, RTE, QNLI, MNLI]:\n"
    "    fine-tune bert-base-uncased on task   # batch 32, 3 epochs\n"
    "    for layer in 1..12:\n"
    "        for head in 1..12:\n"
    "            record the L x L attention map   # pre-trained and fine-tuned\n"
    "classify maps: hand-label ~400 -> train 8-layer CNN -> per-task class mix\n"
    "FrameNet probe: on 473 sentences, score each head by mean max attention on linked pairs\n"
    "drift check: cosine_sim(flatten(map_pre), flatten(map_ft)) per head, averaged over examples\n"
    "initialization check: compare pre-trained / random-init, fine-tuned or not (Table 1)\n"
    "disable: set head weights to a = 1/L; re-score task; repeat per head, per layer"
)

P["paper_figures"] = [
    {"file": "assets/figs/hnl3428/fig1_classes.png",
     "label": "Figure 1",
     "section": "idea",
     "what_to_see": "Five example attention maps: dark Vertical and Diagonal columns, a Vertical+Diagonal mix, Block structure inside two sentences, and a structureless Heterogeneous panel.",
     "caption": "Figure 1: Typical self-attention classes used for training a neural network. Both axes on every image represent BERT tokens of an input example, and colors denote absolute attention weights (darker colors stand for greater weights). The first three types are most likely associated with language model pre-training, while the last two potentially encode semantic and syntactic information."},
    {"file": "assets/figs/hnl3428/fig3_framenet.png",
     "label": "Figure 3",
     "section": "results",
     "what_to_see": "Per-head heatmaps where two of 144 heads stand out, plus a zoomed example where both give high attention to \"he\" while processing \"agitated\".",
     "caption": "Figure 3: Detection of pre-trained BERT's heads that encode information correlated to semantic links in the input text. Two heads (middle) demonstrate their ability to capture semantic relations. Note that the heatmap in the middle is obtained through averaging of all the individual input example maps. For one random annotated FrameNet example (bottom) full attention maps with a zoom in the target token attention distribution are shown (leftmost and rightmost)."},
    {"file": "assets/figs/hnl3428/fig5_cosine.png",
     "label": "Figure 5",
     "section": "results",
     "what_to_see": "Twelve-by-twelve layer-by-head grids per task; the darkest (most changed) band sits in the last two rows for every task except QQP.",
     "caption": "Figure 5: Per-head cosine similarity between pre-trained BERT's and fine-tuned BERT's self-attention maps for each of the selected GLUE tasks, averaged over validation dataset examples. Darker colors correspond to greater differences."},
    {"file": "assets/figs/hnl3428/fig8_head_disable.png",
     "label": "Figure 8",
     "section": "story",
     "what_to_see": "One heatmap per task scoring the model with each single head disabled; many cells beat the orange baseline line, and STS-B/RTE light up on the same two heads.",
     "caption": "Figure 8: Performance of the model while disabling one head at a time. The orange line indicates the baseline performance with no disabled heads. Darker colors correspond to greater performance scores."},
]
P["results_tables"] = [
    {"title": "Table 1: GLUE task performance of BERT models with different initialization (validation scores)",
     "columns": ["Dataset", "Metric", "Size", "Pre-trained", "Fine-tuned, random init", "Fine-tuned, pre-trained init"],
     "rows": [
         ["MRPC", "F1 / Acc", "5.8K", "0 / 31.6", "81.2 / 68.3", "87.9 / 82.3"],
         ["STS-B", "Acc (corr)", "8.6K", "33.1", "2.9", "82.7"],
         ["SST-2", "Acc", "70K", "49.1", "80.5", "92"],
         ["QQP", "F1 / Acc", "400K", "0 / 60.9", "0 / 63.2", "65.2 / 78.6"],
         ["RTE", "Acc", "2.7K", "52.7", "52.7", "64.6"],
         ["QNLI", "Acc", "130K", "52.8", "49.5", "84.4"],
         ["MNLI-m", "Acc", "440K", "31.7", "61.0", "78.6"],
     ]},
    {"title": "The five attention pattern classes (Section 4.1, Figure 1)",
     "columns": ["Class", "What it looks like", "Likely origin"],
     "rows": [
         ["Vertical", "One dark column: many tokens attend to a single token", "Language-model pre-training"],
         ["Diagonal", "Dark band along the diagonal: attention to adjacent tokens", "Language-model pre-training"],
         ["Vertical + Diagonal", "Both a dark column and a diagonal band", "Language-model pre-training"],
         ["Block", "Dark blocks confined within each sentence (two-sentence tasks)", "Potentially semantic/syntactic"],
         ["Heterogeneous", "No clear structure", "Potentially semantic/syntactic"],
     ]},
]

P["results_takeaways"] = [
    {"claim": "Attention-map stripes are mostly [CLS]/[SEP] artifacts of pre-training, not task-specific grammar detection.",
     "evidence": "Per-task class proportions and linguistic-feature probes show vertical stripes pointing at special tokens; feature attention (nouns, negation) rises only negligibly.",
     "source": "Sections 4.1 and 4.4, Figures 1-2"},
    {"claim": "Fine-tuning mainly rewrites the last two layers, and pre-trained initialization is what drives task performance.",
     "evidence": "Cosine similarity of pre-trained vs fine-tuned maps is lowest in the last two layers for every task but QQP; fine-tuned models beat un-fine-tuned pre-trained ones by 35.9 points absolute on average.",
     "source": "Section 4.3, Table 1, Figure 5"},
    {"claim": "Many of BERT's 144 heads are redundant or actively harmful.",
     "evidence": "Replacing a head's weights with uniform 1/L attention raises scores on all tasks; single-head gains run +0.1% to +1.2%, and disabling RTE's first layer gains 3.2% absolute.",
     "source": "Section 4.6, Figures 8-9"},
]

P["metrics"] = [
    {"name": "Accuracy", "meaning": "Fraction of examples classified correctly.", "better": "higher",
     "context": "Default metric for SST-2, RTE, QNLI, MNLI-m, and the [SEP]/[CLS]-weight checks."},
    {"name": "F1", "meaning": "Harmonic mean of precision and recall.", "better": "higher",
     "context": "Reported for MRPC and QQP, and as the pattern classifier's quality (0.86 on hand-labeled maps)."},
    {"name": "Cosine similarity", "meaning": "Angular similarity between flattened pre-trained and fine-tuned attention maps.", "better": "lower means more drift",
     "context": "The drift measure of Section 4.3; darker cells in Figure 5 mean fine-tuning changed that head more."},
]

P["self_check"] = [
    {"q": "Why do the authors disable heads with uniform attention a = 1/L instead of just deleting them?",
     "a": "Uniform attention keeps information flowing through the head, so any change in score reflects the head losing its selectivity — not a broken architecture or distribution shift from a missing component."},
    {"q": "What did the FrameNet probe find, and what did the ablation conclude?",
     "a": "Two of 144 heads (average weights 0.201 and 0.209, beyond the 99th percentile) attend to frame-linked tokens such as \"he\" for \"agitated\", but disabling either causes no GLUE accuracy drop — so fine-tuned BERT does not rely on that semantic information."},
    {"q": "Which layers does fine-tuning change most, and what caveat applies?",
     "a": "The last two layers change most for all tasks except QQP. The caveat: cosine similarity says a head changed, not in what direction or why — and stripes seen earlier are largely [CLS]/[SEP] artifacts, so 'changed' does not mean 'learned grammar'."},
]

P["discussion_questions"] = [
    "If disabling random heads on MRPC and RTE helps on average, what does that say about how we choose model size for small tasks?",
    "The pattern classifier reached F1 0.86 on imbalanced hand-labeled data. How much would a cleaner labeling protocol change the per-task class proportions?",
    "STS-B and RTE share the same two task-important heads. Do other sentence-pair tasks converge on shared strategies too, or is this pair an coincidence of these two datasets?",
]

P["remember"] = [
    "Five attention-pattern classes; most stripes are [CLS]/[SEP] pre-training artifacts.",
    "Fine-tuning's real changes live in the last two layers of BERT-base.",
    "Disabling heads with uniform 1/L attention often raises scores — base BERT overparameterized.",
]

P["toy_example"] = (
    "Toy illustration, all numbers invented: consider the sentence \"The cat sat\" in a tiny 2-layer, "
    "2-head model. Head 1 of layer 1 develops a Vertical-style column — most tokens put ~0.6 of their "
    "weight on one target token (toy values). Head 2 shows a diagonal, mostly attending to the previous "
    "token (~0.4 each, toy). Now disable head 1 by setting every weight to the uniform a = 1/3: tokens "
    "still average over each other, so information flows, but the column pattern is gone. If toy-task "
    "accuracy goes UP after disabling, that head was hurting, not helping — exactly the paper's "
    "ablation logic. And if the column pointed at a [SEP]-like token instead of a content word, you "
    "would conclude it is a pre-training artifact rather than grammar."
)

P["limitations"] = (
    "The study covers only bert-base-uncased (12 layers); larger BERTs or other architectures may behave "
    "differently. Pattern labels rest on ~400 hand-annotated maps with imbalanced classes, and the CNN "
    "classifier inherits those labels' biases. Probes are correlational: a head attending to frame-linked "
    "tokens does not prove it computes the frame relation, and cosine similarity says a map changed, not "
    "what the change means. The FrameNet probe is limited to sentences of at most 12 tokens with links at "
    "least 2 tokens apart (473 sentences). Results are reported on validation, not test, sets, so they "
    "differ from the original BERT paper's numbers. The uniform-disabling ablation removes selectivity but "
    "not the head's parameters, so it may over- or under-state a head's contribution."
)

P["experiments"] = (
    "Six experiments on seven GLUE tasks with bert-base-uncased (batch 32, 3 epochs). (1) Pattern "
    "classification: ~400 hand-labeled maps, 8-conv-layer ReLU CNN, F1 0.86, applied to up to 1000 "
    "validation examples per task. (2) FrameNet probe on 473 sentences: 2 of 144 heads above the 99th "
    "percentile; disabling them causes no GLUE drop. (3) Initialization comparison (Table 1): pre-trained "
    "vs random-init, fine-tuned or not; fine-tuning gains 35.9 points absolute on average. (4) Drift: "
    "per-head cosine similarity between pre-trained and fine-tuned maps, averaged over dev examples "
    "(1000 sampled for QQP, QNLI, MNLI, STS-B). (5) Linguistic-feature attention: per-head attention sums "
    "to feature tokens normalized by length, compared to pre-trained. (6) Disabling: single heads, whole "
    "layers, and layer stacks replaced with uniform attention, scored against the no-disabling baseline."
)

P["analogy"] = (
    "Picture a 144-player orchestra. Pre-training wrote most of the sheet music: many players follow the "
    "same lines. Fine-tuning is one rehearsal rewriting only the last two desks. A couple of violinists "
    "play a lovely melody nobody asked for, and muting some players actually makes the concert better."
)

P["diagram"] = {
    "mermaid": "flowchart LR\n  A[\"BERT-base\\n12 layers x 12 heads\"] --> B[\"L x L attention maps\\nper head, per task\"]\n  B --> C[\"5 pattern classes\\nCNN F1 0.86\"]\n  B --> D[\"FrameNet probe\\n2 of 144 heads\"]\n  B --> E[\"Cosine drift\\nlast 2 layers\"]\n  B --> F[\"Disable heads\\na = 1/L\"]\n  C --> G[\"Stripes = CLS/SEP\\npre-training artifacts\"]\n  D --> H[\"No GLUE impact\"]\n  F --> I[\"Scores rise on\\nall tasks\"]"
}

P["time_to_read"] = {"quick": 7, "full": 28}
P["sources"] = [
    "https://arxiv.org/abs/1908.08593",
    "https://arxiv.org/pdf/1908.08593",
]
P["verified"] = True

json.dump(P, open(OUT, "w"), indent=2, ensure_ascii=False)
print("wrote", OUT)