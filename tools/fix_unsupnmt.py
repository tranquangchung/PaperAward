import json

p = 'data/papers/nlp/unsup-nmt-emnlp2018.json'
raw = open(p, encoding='utf-8').read()

def rep(old, new):
    global raw
    assert raw.count(old) == 1, ('count!=1', old[:60], raw.count(old))
    raw = raw.replace(old, new)

# Fix 1: problem's "~34 BLEU" (Figure 2 caps at 30; paper never states 34)
rep('far below the ~34 BLEU of supervised systems.',
    'far below what supervised systems reach when trained on parallel data.')

# Fix 2: method — first DECODER token fed in, not first generated token
rep("The decoder's first generated token specifies the target language, since the encoder itself carries no language identity.",
    'The first token fed to the decoder specifies which language the module is operating in, since the encoder carries no language identifier.')

# Fix 4: experiments — citation spelling (single author, Tiedemann)
rep("Tidemann et al. 2012's 800k noisy parallel sentences",
    "Tiedemann (2012)'s 800k noisy, out-of-domain parallel sentences")

# Fix 5: limitations — paper says "noisy and out-of-domain", never "unreliable"
rep('The Urdu comparison rests on a noisy 800k-sentence supervised baseline the authors themselves describe as unreliable',
    'The Urdu comparison rests on an 800k-sentence supervised baseline trained on data the paper itself calls noisy and out-of-domain')

# Fix 3: rewrite key_equations entries 1-2 into the paper's expectation form
i0 = raw.index('"key_equations"')
i1 = raw.index('"Embedding-scored phrase-table entry')
region = raw[i0:i1]

def rrep(old, new):
    global region
    assert region.count(old) == 1, ('count!=1', old[:60], region.count(old))
    region = region.replace(old, new)

# Entry 1: latex -> paper Eq.1
rrep(r'"latex": "\\mathcal{L}_{lm} = -\\frac{1}{|X|}\\sum_{i=1}^{|X|} [\\hat{x}_i = x_i] \\log P(x_i | \\hat{X}_{\\setminus i}; \\theta)",',
     r'"latex": "\\mathcal{L}_{lm} = \\mathbb{E}_{x\\sim S}[-\\log P_{s\\to s}(x \\mid \\mathcal{C}(x))] + \\mathbb{E}_{y\\sim T}[-\\log P_{t\\to t}(y \\mid \\mathcal{C}(y))]",')

rrep('"explanation": "Corrupt a sentence by dropping (or swapping) some tokens; the model, which doubles as the translation model, must predict each dropped token from the corrupted context. The indicator keeps only corrupted positions in the loss.",',
     r'"explanation": "For each language, corrupt sentences with the noise model $\\mathcal{C}$ (words randomly dropped or swapped) and train the same encoder-decoder to reconstruct the originals. $P_{s\\to s}$ and $P_{t\\to t}$ are the encoder+decoder compositions for the two languages; these pretrained models act as both the language models and the starting point of the translation models.",')

new_sym1 = r'''      "symbols": [
        {
          "symbol": "$S,\\ T$",
          "meaning": "the monolingual corpora of the source and target languages"
        },
        {
          "symbol": "$x \\sim S,\\ y \\sim T$",
          "meaning": "a sentence drawn from the source or target monolingual corpus"
        },
        {
          "symbol": "$\\mathcal{C}(x)$",
          "meaning": "the corrupted sentence: words of $x$ randomly dropped or replaced by random vocabulary words"
        },
        {
          "symbol": "$P_{s\\to s}$",
          "meaning": "the encoder+decoder composition denoising the source language"
        },
        {
          "symbol": "$P_{t\\to t}$",
          "meaning": "the encoder+decoder composition denoising the target language"
        },
        {
          "symbol": "$\\mathbb{E}$",
          "meaning": "expectation over sentences sampled from the monolingual corpus"
        }
      ]'''

a = region.index('"symbols": [')
e = region.index('\n      ]', a) + len('\n      ]')
region = region[:a] + new_sym1 + region[e:]

# Entry 2: latex -> paper Eq.2 (fixes reversed direction + expectation form)
rrep(r'"latex": "\\mathcal{L}_{back} = -\\sum_{i=1}^{|X|} \\log P(x_i | y_1, \\ldots, y_{i-1}; \\theta)",',
     r'"latex": "\\mathcal{L}_{back} = \\mathbb{E}_{y\\sim T}[-\\log P_{s\\to t}(y \\mid u^{*}(y))] + \\mathbb{E}_{x\\sim S}[-\\log P_{t\\to s}(x \\mid v^{*}(x))]",')

rrep('"explanation": "Train the source-to-target model on generated pairs: given a back-translated target sentence $Y$ for an original source sentence $X$, learn to regenerate $X$ token by token. No gradient flows through the reverse model that produced $Y$.",',
     r'"explanation": "Build pseudo-pairs in both directions and train on them: from each target sentence $y$, take its best source reconstruction $u^{*}(y)=\\arg\\max P_{t\\to s}(u \\mid y)$ and train the source-to-target model to regenerate $y$ from it; symmetrically, from each source sentence $x$, train the target-to-source model to regenerate $x$ from $v^{*}(x)$. No gradient flows through the reverse model that produced the pseudo-pairs.",')

new_sym2 = r'''      "symbols": [
        {
          "symbol": "$y \\sim T,\\ x \\sim S$",
          "meaning": "monolingual sentences in the target and source languages"
        },
        {
          "symbol": "$u^{*}(y) = \\arg\\max P_{t\\to s}(u \\mid y)$",
          "meaning": "the best source sentence reconstructed from $y$ by the current target-to-source model"
        },
        {
          "symbol": "$v^{*}(x) = \\arg\\max P_{s\\to t}(v \\mid x)$",
          "meaning": "the best target sentence generated from $x$ by the current source-to-target model"
        },
        {
          "symbol": "$P_{s\\to t}$",
          "meaning": "the source-to-target model being trained (and symmetrically $P_{t\\to s}$)"
        },
        {
          "symbol": "$\\theta$",
          "meaning": "parameters of the trained models; the generating reverse models are constants, so no gradient flows through them"
        }
      ]'''

a2 = region.index('"symbols": [', region.index('Build pseudo-pairs'))
e2 = region.index('\n      ]', a2) + len('\n      ]')
region = region[:a2] + new_sym2 + region[e2:]

raw = raw[:i0] + region + raw[i1:]

json.loads(raw)  # sanity: still valid JSON
open(p, 'w', encoding='utf-8').write(raw)
print('ALL 5 FIXES APPLIED OK')