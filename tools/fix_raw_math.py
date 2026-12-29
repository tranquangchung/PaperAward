#!/usr/bin/env python3
"""Wrap bare math in $...$ inside paper JSON prose fields (owner rule: formulas never bare).

Run with no args to DRY-RUN (report UNUSED pairs only, no writes).
Usage: python3 tools/fix_raw_math.py <files...>   # applies and writes
"""
import json, sys

SKIP = {"latex", "code", "pseudocode", "mermaid", "diagram"}
ARTIFACT = {"data/papers/vision/adam-iclr2015.json"}  # external double-brace bug: {{ }} -> { }

def dollar_paren(s):
    return s.replace(r"\(", "$").replace(r"\)", "$")

FIXES = {}

FIXES["data/papers/nlp/lora-iclr2022.json"] = [
 (r"the change ΔW to a pretrained weight matrix has a low 'intrinsic rank'. If true, ΔW can be represented",
  r"the change $\Delta W$ to a pretrained weight matrix has a low 'intrinsic rank'. If true, $\Delta W$ can be represented"),
 (r"For a pretrained weight matrix W0 ∈ R^{d×k}, constrain the update to a product of two smaller matrices: W0 + ΔW = W0 + BA, where B ∈ R^{d×r} and A ∈ R^{r×k} with rank r ≪ min(d, k).",
  r"For a pretrained weight matrix $W_0 \in R^{d\times k}$, constrain the update to a product of two smaller matrices: $W_0 + \Delta W = W_0 + BA$, where $B \in R^{d\times r}$ and $A \in R^{r\times k}$ with rank $r \ll \min(d, k)$."),
 (r"The forward pass becomes h = W0x + ΔWx = W0x + BAx (Eq. 3)",
  r"The forward pass becomes $h = W_0 x + \Delta W x = W_0 x + BAx$ (Eq. 3)"),
 (r"A is drawn from a random Gaussian (N(0, σ²)) and B is initialized to **zero**, so ΔW = BA starts exactly at zero",
  r"A is drawn from a random Gaussian ($\mathcal{N}(0, \sigma^2)$) and B is initialized to **zero**, so $\Delta W = BA$ starts exactly at zero"),
 (r"In practice the update is scaled by α/r, where α is a constant; because tuning α under Adam is roughly equivalent to tuning the learning rate (given appropriate initialization scaling), the authors simply fix α to the first r they try and never tune it",
  r"In practice the update is scaled by $\alpha/r$, where $\alpha$ is a constant; because tuning $\alpha$ under Adam is roughly equivalent to tuning the learning rate (given appropriate initialization scaling), the authors simply fix $\alpha$ to the first $r$ they try and never tune it"),
 (r"setting r to the rank of the pretrained matrices would roughly recover",
  r"setting $r$ to the rank of the pretrained matrices would roughly recover"),
 (r"one can explicitly compute and store W = W0 + BA and run inference",
  r"one can explicitly compute and store $W = W_0 + BA$ and run inference"),
 (r"Switching tasks is cheap: subtract BA, add a different B′A′.",
  r"Switching tasks is cheap: subtract $BA$, add a different $B'A'$."),
 (r"The self-attention module has four weight matrices (Wq, Wk, Wv, Wo) and the MLP module has two. Wq (or Wk, Wv) is treated as a single dmodel×dmodel matrix even when sliced across attention heads. The main experiments adapt only the attention weights — most commonly Wq and Wv — and freeze",
  r"The self-attention module has four weight matrices ($W_q$, $W_k$, $W_v$, $W_o$) and the MLP module has two. $W_q$ (or $W_k$, $W_v$) is treated as a single $d_{model}\times d_{model}$ matrix even when sliced across attention heads. The main experiments adapt only the attention weights — most commonly $W_q$ and $W_v$ — and freeze"),
 (r"Trainable parameter count is |Θ| = 2 × L_LoRA × dmodel × r.",
  r"Trainable parameter count is $|\Theta| = 2 \times L_{LoRA} \times d_{model} \times r$."),
 (r"VRAM use drops by up to 2/3 when r ≪ dmodel, because",
  r"VRAM use drops by up to 2/3 when $r \ll d_{model}$, because"),
 (r"with r = 4 on Wq and Wv, the checkpoint shrinks roughly 10,000x",
  r"with $r = 4$ on $W_q$ and $W_v$, the checkpoint shrinks roughly 10,000x"),
 (r"adapting both Wq and Wv at r = 4 beats putting the whole budget on a single matrix at r = 8 — even rank 4 captures",
  r"adapting both $W_q$ and $W_v$ at $r = 4$ beats putting the whole budget on a single matrix at $r = 8$ — even rank 4 captures"),
 (r"r = 1 is already competitive for {Wq, Wv} on WikiSQL and MultiNLI (Wq alone needs larger r).",
  r"$r = 1$ is already competitive for $\{W_q, W_v\}$ on WikiSQL and MultiNLI ($W_q$ alone needs larger $r$)."),
 (r"(Grassmann-distance measure φ, Eq. 4) shows the top singular-vector directions of r = 8 and r = 64 runs overlap",
  r"(Grassmann-distance measure $\varphi$, Eq. 4) shows the top singular-vector directions of $r = 8$ and $r = 64$ runs overlap"),
 (r"Two independent random seeds at r = 64 also share common directions, and ΔWq appears to have higher intrinsic rank than ΔWv.",
  r"Two independent random seeds at $r = 64$ also share common directions, and $\Delta W_q$ appears to have higher intrinsic rank than $\Delta W_v$."),
 (r"Projecting Wq onto the r-dimensional subspace of ΔWq gives ‖U⊤WqV⊤‖F = 0.32 versus 21.67 for Wq's own top directions and 0.02 for random — so ΔW correlates with W but does not repeat its top singular directions; with ‖Wq‖F = 61.95 and ‖ΔWq‖F = 6.91 (r = 4), the implied amplification factor is ≈21.5 (6.91/0.32).",
  r"Projecting $W_q$ onto the $r$-dimensional subspace of $\Delta W_q$ gives $\|U^\top W_q V^\top\|_F = 0.32$ versus 21.67 for $W_q$'s own top directions and 0.02 for random — so $\Delta W$ correlates with $W$ but does not repeat its top singular directions; with $\|W_q\|_F = 61.95$ and $\|\Delta W_q\|_F = 6.91$ ($r = 4$), the implied amplification factor is $\approx 21.5$ ($6.91/0.32$)."),
]

FIXES["data/papers/nlp/react-iclr2023.json"] = [
 (r"receives an observation o_t from the environment and takes an action a_t following a policy pi(a_t | c_t), where the context c_t = (o_1, a_1, ..., o_{t-1}, a_{t-1}, o_t) is the full history",
  r"receives an observation $o_t$ from the environment and takes an action $a_t$ following a policy $\pi(a_t \mid c_t)$, where the context $c_t = (o_1, a_1, \dots, o_{t-1}, a_{t-1}, o_t)$ is the full history"),
 (r"augment the agent's action space from A to A-hat = A union L, where L is the space of language",
  r"augment the agent's action space from $A$ to $\hat{A} = A \cup L$, where $L$ is the space of language"),
 (r"A thought is an action a_hat_t that lies in L instead of A.",
  r"A thought is an action $\hat{a}_t$ that lies in $L$ instead of $A$."),
 (r"updates the context to c_{t+1} = (c_t, a_hat_t), supporting",
  r"updates the context to $c_{t+1} = (c_t, \hat{a}_t)$, supporting"),
]

FIXES["data/papers/nlp/roformer-arxiv2021.json"] = [
 (r"Position-encoded queries and keys are q_m = f_q(x_m, m) and k_n = f_k(x_n, n), and the attention weight is the softmax of q_m transposed k_n over sqrt(d).",
  r"Position-encoded queries and keys are $q_m = f_q(x_m, m)$ and $k_n = f_k(x_n, n)$, and the attention weight is the softmax of $q_m^\top k_n$ over $\sqrt{d}$."),
 (r"treat the position-encoded query as the projected embedding multiplied by e^{i m theta} - a rotation",
  r"treat the position-encoded query as the projected embedding multiplied by $e^{i m \theta}$ - a rotation"),
 (r"and likewise the key by e^{i n theta}.",
  r"and likewise the key by $e^{i n \theta}$."),
 (r"the real part of (W_q x_m)(W_k x_n)* e^{i(m-n)theta}, which",
  r"the real part of $(W_q x_m)(W_k x_n)^* e^{i(m-n)\theta}$, which"),
 (r"The rotation matrix R with angles theta_i = 10000^{-2(i-1)/d} - the same geometric frequency ladder",
  r"The rotation matrix $R$ with angles $\theta_i = 10000^{-2(i-1)/d}$ - the same geometric frequency ladder"),
 (r"Multiplying out, q_m transposed k_n equals x_m transposed W_q transposed R_{n-m} W_k x_n: the absolute rotations cancel",
  r"Multiplying out, $q_m^\top k_n$ equals $x_m^\top W_q^\top R_{n-m} W_k x_n$: the absolute rotations cancel"),
 (r"each 2D pair is rotated elementwise by (cos m theta_i, sin m theta_i), costing O(d) per token.",
  r"each 2D pair is rotated elementwise by $(\cos m\theta_i, \sin m\theta_i)$, costing $O(d)$ per token."),
 (r"while keeping O(N) complexity; the rotation preserves norms",
  r"while keeping $O(N)$ complexity; the rotation preserves norms"),
 (r"in d/2 two-dimensional subspaces with theta_i = 10000^{-2(i-1)/d}; the absolute rotations cancel into one rotation by the relative angle n - m.",
  r"in $d/2$ two-dimensional subspaces with $\theta_i = 10000^{-2(i-1)/d}$; the absolute rotations cancel into one rotation by the relative angle $n - m$."),
 (r"**Frequency ladder is inherited, not derived.** theta_i = 10000^{-2(i-1)/d} comes from the sinusoidal scheme",
  r"**Frequency ladder is inherited, not derived.** $\theta_i = 10000^{-2(i-1)/d}$ comes from the sinusoidal scheme"),
 (r"Geometric sequence theta_i = 10000^{-2(i-1)/d} giving each 2D subspace",
  r"Geometric sequence $\theta_i = 10000^{-2(i-1)/d}$ giving each 2D subspace"),
 (r"multiply query by e^{i m theta} and key by e^{i n theta}; the product picks up e^{i(m-n)theta}.",
  r"multiply query by $e^{i m \theta}$ and key by $e^{i n \theta}$; the product picks up $e^{i(m-n)\theta}$."),
 (r"give pair i the angle theta_i = 10000^{-2(i-1)/d} times position.",
  r"give pair $i$ the angle $\theta_i = 10000^{-2(i-1)/d}$ times position."),
]

FIXES["data/papers/nlp/seq2seq-nips2014.json"] = [
 (r"hidden states updated word by word, h_t = sigm(W^hx x_t + W^hh h_{t−1}) — Section 2 writes these out.",
  r"hidden states updated word by word, $h_t = \mathrm{sigm}(W^{hx} x_t + W^{hh} h_{t-1})$ — Section 2 writes these out."),
 (r"the model factorizes p(y|x) into a product of per-word softmax distributions",
  r"the model factorizes $p(y|x)$ into a product of per-word softmax distributions"),
 (r"A standard RNN iterates h_t = sigm(W^hx x_t + W^hh h_{t−1}), y_t = W^yh h_t, which only maps",
  r"A standard RNN iterates $h_t = \mathrm{sigm}(W^{hx} x_t + W^{hh} h_{t-1})$, $y_t = W^{yh} h_t$, which only maps"),
 (r"an encoder LSTM reads x_1,…,x_T one timestep at a time; the representation v is its final hidden state; a decoder LSTM — essentially an RNN language model conditioned on v — generates y_1,…,y_T′ with initial hidden state set to v:",
  r"an encoder LSTM reads $x_1,\dots,x_T$ one timestep at a time; the representation $v$ is its final hidden state; a decoder LSTM — essentially an RNN language model conditioned on $v$ — generates $y_1,\dots,y_{T'}$ with initial hidden state set to $v$:"),
 (r"p(y_1,…,y_T′ | x_1,…,x_T) = ∏_{t=1..T′} p(y_t | v, y_1,…,y_{t−1}),",
  r"$p(y_1,\dots,y_{T'} \mid x_1,\dots,x_T) = \prod_{t=1..T'} p(y_t \mid v, y_1,\dots,y_{t-1})$,"),
 (r"where each conditional p(y_t | ·) is a softmax over all vocabulary words",
  r"where each conditional $p(y_t \mid \cdot)$ is a softmax over all vocabulary words"),
 (r"Mapping c,b,a → α,β,γ instead of a,b,c → α,β,γ puts a near α, b near β, and so on.",
  r"Mapping $c,b,a \to \alpha,\beta,\gamma$ instead of $a,b,c \to \alpha,\beta,\gamma$ puts $a$ near $\alpha$, $b$ near $\beta$, and so on."),
 (r"Effect: test perplexity drops 5.8 → 4.7 and decoded BLEU rises 25.9 → 30.6.",
  r"Effect: test perplexity drops $5.8 \to 4.7$ and decoded BLEU rises $25.9 \to 30.6$."),
 (r"The objective is the average log-probability of the correct translation over the training set S: (1/|S|) Σ log p(T|S). All parameters initialized uniform in [−0.08, 0.08];",
  r"The objective is the average log-probability of the correct translation over the training set $S$: $(1/|S|) \sum \log p(T|S)$. All parameters initialized uniform in $[-0.08, 0.08]$;"),
 (r"if ‖g‖₂ > 5, rescale g = 5g/‖g‖₂; minibatches",
  r"$\|g\|_2 > 5$, rescale $g = 5g/\|g\|_2$; minibatches"),
 (r"(each multiplying a 1000×20000 matrix)",
  r"(each multiplying a $1000\times 20000$ matrix)"),
 ("Translation is approximate MAP decoding, T\u0302 = argmax_T p(T|S), via a simple left-to-right beam search keeping B partial hypotheses;",
  r"Translation is approximate MAP decoding, $\hat{T} = \arg\max_T p(T|S)$, via a simple left-to-right beam search keeping $B$ partial hypotheses;"),
]

FIXES["data/papers/speech/attention-speech-neurips2015.json"] = [
 (r"form the representation h = (h_1, …, h_L), one vector per frame. Bidirectionality lets each h_j carry context",
  r"form the representation $h = (h_1, \dots, h_L)$, one vector per frame. Bidirectionality lets each $h_j$ carry context"),
 (r"1. **Score** every frame: e_{i,j} = w^T tanh(W s_{i-1} + V h_j + U f_{i,j} + b), where s_{i-1} is the generator state, h_j the frame representation, and f_{i,j} the new location feature.",
  r"1. **Score** every frame: $e_{i,j} = w^\top \tanh(W s_{i-1} + V h_j + U f_{i,j} + b)$, where $s_{i-1}$ is the generator state, $h_j$ the frame representation, and $f_{i,j}$ the new location feature."),
 (r"the previous alignment α_{i-1} (a length-L vector of weights) is convolved with a trainable filter matrix F ∈ R^{k×r} with k = 10 filters and r = 201 taps: f_i = F * α_{i-1}.",
  r"the previous alignment $\alpha_{i-1}$ (a length-$L$ vector of weights) is convolved with a trainable filter matrix $F \in R^{k\times r}$ with $k = 10$ filters and $r = 201$ taps: $f_i = F * \alpha_{i-1}$."),
 (r"divide by the sum: a_{i,j} = σ(e_{i,j}) / Σ_j σ(e_{i,j}).",
  r"divide by the sum: $a_{i,j} = \sigma(e_{i,j}) / \sum_j \sigma(e_{i,j})$."),
 (r"4. **Glimpse and emit**: g_i = Σ_j a_{i,j} h_j (the weighted sum of frames), then y_i ~ Generate(s_{i-1}, g_i) — a 256-unit GRU with a 64-unit maxout hidden layer — and the state updates: s_i = Recurrency(s_{i-1}, g_i, y_i).",
  r"4. **Glimpse and emit**: $g_i = \sum_j a_{i,j} h_j$ (the weighted sum of frames), then $y_i \sim \mathrm{Generate}(s_{i-1}, g_i)$ — a 256-unit GRU with a 64-unit maxout hidden layer — and the state updates: $s_i = \mathrm{Recurrency}(s_{i-1}, g_i, y_i)$."),
 (r"stays **below 20% PER even at 10× length**",
  r"stays **below 20% PER even at $10\times$ length**"),
 (r"convolutional features of the previous alignment (k = 10, r = 201).",
  r"convolutional features of the previous alignment ($k = 10$, $r = 201$)."),
 (r"computing scores for all L frames at each of T steps costs O(L·T).",
  r"computing scores for all $L$ frames at each of $T$ steps costs $O(L \cdot T)$."),
 (r"inverse temperature β > 1 in softmax, keeping only the top-k frames",
  r"inverse temperature $\beta > 1$ in softmax, keeping only the top-$k$ frames"),
 (r"score only a window of width w centered on the median of the previous alignment, dropping complexity to O(L + T).",
  r"score only a window of width $w$ centered on the median of the previous alignment, dropping complexity to $O(L + T)$."),
 (r"sharpening with β = 2 actually raises test PER to 18.7%.)",
  r"sharpening with $\beta = 2$ actually raises test PER to 18.7%.)"),
 (r"encoder parameters are reused L times, attention weights L·T times)",
  r"encoder parameters are reused $L$ times, attention weights $L \cdot T$ times)"),
 (r"The score for frame j when emitting phoneme i. It combines three signals: s_{i-1} is the generator state (what the decoder just did), h_j is the encoder's representation of frame j (what the frame contains), and f_{i,j} is a location feature",
  r"The score for frame $j$ when emitting phoneme $i$. It combines three signals: $s_{i-1}$ is the generator state (what the decoder just did), $h_j$ is the encoder's representation of frame $j$ (what the frame contains), and $f_{i,j}$ is a location feature"),
 (r"w, W, V, U, b are learned parameters; tanh keeps scores bounded.",
  r"$w, W, V, U, b$ are learned parameters; $\tanh$ keeps scores bounded."),
 (r"each score is passed through the bounded logistic sigmoid \sigma, then the results are divided by their sum so all weights a_{i,j} are positive and add to 1.",
  r"each score is passed through the bounded logistic sigmoid $\sigma$, then the results are divided by their sum so all weights $a_{i,j}$ are positive and add to 1."),
 (r"What exactly are the convolutional location features f_{i,j}?",
  r"What exactly are the convolutional location features $f_{i,j}$?"),
 (r"h, previous alignment α_{i-1}, state s_{i-1}",
  r"$h$, previous alignment $\alpha_{i-1}$, state $s_{i-1}$"),
 (r"scores e_{i,j} for all L frames",
  r"scores $e_{i,j}$ for all $L$ frames"),
 (r"The weighted sum of encoder frames (g_i = Σ a_{i,j} h_j) that the decoder reads",
  r"The weighted sum of encoder frames ($g_i = \sum a_{i,j} h_j$) that the decoder reads"),
 (r"Attention that uses both content (h_j) and location (the previous alignment, convolved into features f_{i,j}) to score frames.",
  r"Attention that uses both content ($h_j$) and location (the previous alignment, convolved into features $f_{i,j}$) to score frames."),
]

FIXES["data/papers/speech/naturalspeech2-iclr2024.json"] = [
 (r"with total downsampling 200× on 16 kHz audio",
  r"with total downsampling $200\times$ on 16 kHz audio"),
 (r"Its output h is passed through a residual vector quantizer with a very large number R of quantizers and codebook size V: quantizer j produces embedding e^i_j for frame i, and the frame's latent vector is the **sum** z^i = Σ_j e^i_j.",
  r"Its output $h$ is passed through a residual vector quantizer with a very large number $R$ of quantizers and codebook size $V$: quantizer $j$ produces embedding $e^i_j$ for frame $i$, and the frame's latent vector is the **sum** $z^i = \sum_j e^i_j$."),
 (r"reconstructs the waveform from z (trained with SoundStream's losses)",
  r"reconstructs the waveform from $z$ (trained with SoundStream's losses)"),
 (r"sequence length stays 80× shorter than a flattened R-quantizer token stream.",
  r"sequence length stays $80\times$ shorter than a flattened $R$-quantizer token stream."),
 (r"The forward SDE gradually destroys z₀ (the codec latents) into Gaussian noise over t ∈ [0,1] with noise schedule β_t; the reverse SDE (or, at inference, the probability-flow ODE) regenerates z₀ from noise.",
  r"The forward SDE gradually destroys $z_0$ (the codec latents) into Gaussian noise over $t \in [0,1]$ with noise schedule $\beta_t$; the reverse SDE (or, at inference, the probability-flow ODE) regenerates $z_0$ from noise."),
 (r"A neural network s_θ(z_t, t, c) — a 40-layer WaveNet",
  r"A neural network $s_\theta(z_t, t, c)$ — a 40-layer WaveNet"),
 (r"takes the noisy latent, the timestep, and the condition c, and predicts",
  r"takes the noisy latent, the timestep, and the condition $c$, and predicts"),
 (r"predicts the clean data ẑ₀ directly rather than the score (found to give better speech quality); the score is then derived analytically as Σ_t⁻¹(ρ(ẑ₀,t) − z_t).",
  r"predicts the clean data $\hat{z}_0$ directly rather than the score (found to give better speech quality); the score is then derived analytically as $\Sigma_t^{-1}(\rho(\hat{z}_0, t) - z_t)$."),
 (r"The training loss combines a data term ‖ẑ₀ − z₀‖², a score-matching term",
  r"The training loss combines a data term $\|\hat{z}_0 - z_0\|^2$, a score-matching term"),
 (r"for each quantizer j, the residual ẑ₀ − Σ_{i<j} e_i is matched against codebook j by L2 distance and softmax, and the CE between the predicted distribution and the ground-truth ID e_j is averaged over all R quantizers (weight 0.1).",
  r"for each quantizer $j$, the residual $\hat{z}_0 - \sum_{i<j} e_i$ is matched against codebook $j$ by L2 distance and softmax, and the CE between the predicted distribution and the ground-truth ID $e_j$ is averaged over all $R$ quantizers (weight 0.1)."),
 (r"Inference samples the terminal condition from N(0, τ⁻¹I) with temperature τ = 1.2² and integrates",
  r"Inference samples the terminal condition from $\mathcal{N}(0, \tau^{-1} I)$ with temperature $\tau = 1.2^2$ and integrates"),
 (r"forming the diffusion condition c; at inference",
  r"forming the diffusion condition $c$; at inference"),
 (r"a random segment z^{u:v} of the target utterance is cut out as prompt z^p, and the diffusion model is trained to predict only the remaining latents z^{1:u} ∪ z^{v:n}.",
  r"a random segment $z^{u:v}$ of the target utterance is cut out as prompt $z^p$, and the diffusion model is trained to predict only the remaining latents $z^{1:u} \cup z^{v:n}$."),
 (r"A 6-layer Transformer prompt encoder processes z^p.",
  r"A 6-layer Transformer prompt encoder processes $z^p$."),
 (r"first, m = 32 randomly initialized learnable queries attend to the prompt hidden sequence",
  r"first, $m = 32$ randomly initialized learnable queries attend to the prompt hidden sequence"),
]

FIXES["data/papers/speech/owsm-v4-interspeech2025.json"] = [
 (r"\theta_{CTC}=0",
  r"$\theta_{CTC}=0$"),
 (r"while any threshold in {0.10, ..., 0.30} trains stably.",
  r"while any threshold in $\{0.10, \dots, 0.30\}$ trains stably."),
]

FIXES["data/papers/speech/tacotron-interspeech2017.json"] = [
 (r"a score between the decoder query s_{t-1} and each encoder state h_i is computed with a tanh nonlinearity, softmaxed into weights alpha, and mixed into a context vector c_t that is concatenated",
  r"a score between the decoder query $s_{t-1}$ and each encoder state $h_i$ is computed with a $\tanh$ nonlinearity, softmaxed into weights $\alpha$, and mixed into a context vector $c_t$ that is concatenated"),
]

FIXES["data/papers/speech/wavenet-arxiv2016.json"] = [
 (r"WaveNet models p(x_t | x_1, ..., x_{t-1}) — the next sample",
  r"WaveNet models $p(x_t \mid x_1, \dots, x_{t-1})$ — the next sample"),
 (r"the mu-law companding transform f(x) = sign(x) * ln(1 + mu|x|) / ln(1 + mu) with mu = 255",
  r"the mu-law companding transform $f(x) = \mathrm{sign}(x) \cdot \ln(1 + \mu|x|) / \ln(1 + \mu)$ with $\mu = 255$"),
 (r"stacked naively grow the receptive field by just #layers + filter_length - 1 — tiny",
  r"stacked naively grow the receptive field by just $\#\mathrm{layers} + \mathrm{filter\_length} - 1$ — tiny"),
 (r"With dilation 1, 2, 4, 8, ..., 512 cycling back and repeating, each 1-2-4-...-512 block reaches",
  r"With dilation $1, 2, 4, 8, \dots, 512$ cycling back and repeating, each $1\text{-}2\text{-}4\text{-}\ldots\text{-}512$ block reaches"),
 (r"each block acts like a nonlinear 1x1024 convolution",
  r"each block acts like a nonlinear $1\times 1024$ convolution"),
 (r"Each layer computes z = tanh(W_f * x) ⊙ sigma(W_g * x): a tanh branch and a sigmoid gate",
  r"Each layer computes $z = \tanh(W_f * x) \odot \sigma(W_g * x)$: a $\tanh$ branch and a sigmoid gate"),
 (r"as a bias broadcast across time: tanh(W_f * x + V_f^T h) — a one-hot speaker ID",
  r"as a bias broadcast across time: $\tanh(W_f * x + V_f^\top h)$ — a one-hot speaker ID"),
 (r"takes a low-rate timeseries h_t, upsamples it to sample rate",
  r"takes a low-rate timeseries $h_t$, upsamples it to sample rate"),
 (r"and convolves it into the activation with 1x1 filters.",
  r"and convolves it into the activation with $1\times 1$ filters."),
 (r"mean-pooling to 10 ms frames (160x downsampling)",
  r"mean-pooling to 10 ms frames ($160\times$ downsampling)"),
]

FIXES["data/papers/vision/ddpm-neurips2020.json"] = [
 (r"with T=1000 learned Gaussian transitions",
  r"with $T=1000$ learned Gaussian transitions"),
 (r"q(x_t|x_0) and q(x_{t-1}|x_t,x_0) are computed in closed form",
  r"$q(x_t|x_0)$ and $q(x_{t-1}|x_t,x_0)$ are computed in closed form"),
 (r"shows ε-prediction makes the training loss resemble denoising score matching and the sampler resemble annealed Langevin dynamics",
  r"shows $\varepsilon$-prediction makes the training loss resemble denoising score matching and the sampler resemble annealed Langevin dynamics"),
 (r"self-attention at 16×16 resolution",
  r"self-attention at $16\times 16$ resolution"),
 (r"latent-variable model p_θ(x_0) = ∫ p_θ(x_{0:T}) dx_{1:T} whose",
  r"latent-variable model $p_\theta(x_0) = \int p_\theta(x_{0:T})\,dx_{1:T}$ whose"),
 (r"noise: p_θ(x_{t-1}|x_t) = N(x_{t-1}; μ_θ(x_t, t), Σ_θ(x_t, t)), with p(x_T) = N(0, I).",
  r"noise: $p_\theta(x_{t-1}|x_t) = \mathcal{N}(x_{t-1}; \mu_\theta(x_t, t), \Sigma_\theta(x_t, t))$, with $p(x_T) = \mathcal{N}(0, I)$."),
 (r"variance schedule β_1,…,β_T, q(x_t|x_{t-1}) = N(x_t; √(1−β_t) x_{t-1}, β_t I).",
  r"variance schedule $\beta_1, \dots, \beta_T$, $q(x_t|x_{t-1}) = \mathcal{N}(x_t; \sqrt{1-\beta_t}\, x_{t-1}, \beta_t I)$."),
 ("With α_t = 1−β_t and \u1fb1_t = ∏_{s≤t} α_s, the forward process has the closed form q(x_t|x_0) = N(x_t; √\u1fb1_t x_0, (1−\u1fb1_t)I), so",
  "With $\\alpha_t = 1-\\beta_t$ and $\\bar{\\alpha}_t = \\prod_{s\\le t} \\alpha_s$, the forward process has the closed form $q(x_t|x_0) = \\mathcal{N}(x_t; \\sqrt{\\bar{\\alpha}_t}\\, x_0, (1-\\bar{\\alpha}_t) I)$, so"),
 (r"Training minimizes the variational bound L on negative log likelihood, which decomposes (Rao-Blackwellized, all-Gaussian KLs) into L_T + Σ_{t>1} L_{t-1} − log p_θ(x_0|x_1), where each L_{t-1} compares",
  r"Training minimizes the variational bound $\mathcal{L}$ on negative log likelihood, which decomposes (Rao-Blackwellized, all-Gaussian KLs) into $L_T + \sum_{t>1} L_{t-1} - \log p_\theta(x_0|x_1)$, where each $L_{t-1}$ compares"),
 ("the tractable forward posterior q(x_{t-1}|x_t, x_0) = N(\u03bc\u0303_t(x_t, x_0), \u03b2\u0303_t I), with \u03bc\u0303_t = (√\u1fb1_{t-1} β_t/(1−\u1fb1_t)) x_0 + (√α_t (1−\u1fb1_{t-1})/(1−\u1fb1_t)) x_t.",
  "the tractable forward posterior $q(x_{t-1}|x_t, x_0) = \\mathcal{N}(\\tilde{\\mu}_t(x_t, x_0), \\tilde{\\beta}_t I)$, with $\\tilde{\\mu}_t = \\frac{\\sqrt{\\bar{\\alpha}_{t-1}}\\, \\beta_t}{1-\\bar{\\alpha}_t} x_0 + \\frac{\\sqrt{\\alpha_t}\\, (1-\\bar{\\alpha}_{t-1})}{1-\\bar{\\alpha}_t} x_t$."),
 (r"The β_t could be learned by reparameterization, but are fixed as constants, making L_T a constant that can be ignored during training.",
  r"The $\beta_t$ could be learned by reparameterization, but are fixed as constants, making $L_T$ a constant that can be ignored during training."),
 ("to have μ_θ predict \u03bc\u0303_t (the posterior mean given x_0). Substituting the reparameterization x_t = √\u1fb1_t x_0 + √(1−\u1fb1_t) ε reveals that μ_θ must effectively predict (1/√α_t)(x_t − (β_t/√(1−\u1fb1_t)) ε).",
  "to have $\\mu_\\theta$ predict $\\tilde{\\mu}_t$ (the posterior mean given $x_0$). Substituting the reparameterization $x_t = \\sqrt{\\bar{\\alpha}_t}\\, x_0 + \\sqrt{1-\\bar{\\alpha}_t}\\, \\varepsilon$ reveals that $\\mu_\\theta$ must effectively predict $(1/\\sqrt{\\alpha_t})(x_t - (\\beta_t/\\sqrt{1-\\bar{\\alpha}_t})\\, \\varepsilon)$."),
 ("the paper instead defines the network to predict ε directly: ε_θ(x_t, t), and sets μ_θ(x_t, t) = (1/√α_t)(x_t − (β_t/√(1−\u1fb1_t)) ε_θ(x_t, t)). Predicting x_0 directly was tried",
  "the paper instead defines the network to predict $\\varepsilon$ directly: $\\varepsilon_\\theta(x_t, t)$, and sets $\\mu_\\theta(x_t, t) = (1/\\sqrt{\\alpha_t})(x_t - (\\beta_t/\\sqrt{1-\\bar{\\alpha}_t})\\, \\varepsilon_\\theta(x_t, t))$. Predicting $x_0$ directly was tried"),
 (r"with ε_θ acting as a learned gradient of the data density, and each KL term L_{t-1} becomes proportional to ||ε − ε_θ||², i.e. denoising score matching over multiple noise levels indexed by t.",
  r"with $\varepsilon_\theta$ acting as a learned gradient of the data density, and each KL term $L_{t-1}$ becomes proportional to $\|\varepsilon - \varepsilon_\theta\|^2$, i.e. denoising score matching over multiple noise levels indexed by $t$."),
 ("The bound L weights each denoising term by factors depending on β_t and the schedule. Dropping those weights gives L_simple = E_{t, x_0, ε} [ ||ε − ε_θ(√\u1fb1_t x_0 + √(1−\u1fb1_t) ε, t)||² ] with t uniform in 1..T.",
  "The bound $\\mathcal{L}$ weights each denoising term by factors depending on $\\beta_t$ and the schedule. Dropping those weights gives $L_{\\mathrm{simple}} = \\mathbb{E}_{t, x_0, \\varepsilon} [ \\|\\varepsilon - \\varepsilon_\\theta(\\sqrt{\\bar{\\alpha}_t}\\, x_0 + \\sqrt{1-\\bar{\\alpha}_t}\\, \\varepsilon, t)\\|^2 ]$ with $t$ uniform in $1..T$."),
 (r"Because the schedule makes small-t terms easy (denoising barely-noised data), L_simple down-weights them and lets the network focus capacity on harder, larger-t denoising tasks — at the cost of no longer being the exact bound. Empirically this reweighting yields the best sample quality, while true-L training yields better codelengths.",
  r"Because the schedule makes small-$t$ terms easy (denoising barely-noised data), $L_{\mathrm{simple}}$ down-weights them and lets the network focus capacity on harder, larger-$t$ denoising tasks — at the cost of no longer being the exact bound. Empirically this reweighting yields the best sample quality, while true-$\mathcal{L}$ training yields better codelengths."),
 (r"Images are integers in {0,…,255} scaled linearly to [−1,1], so",
  r"Images are integers in $\{0, \dots, 255\}$ scaled linearly to $[-1, 1]$, so"),
 (r"The final decoder term L_0 approximates the discrete decoder integral with a Gaussian density times the bin width, ignoring σ_1² and edge effects.",
  r"The final decoder term $L_0$ approximates the discrete decoder integral with a Gaussian density times the bin width, ignoring $\sigma_1^2$ and edge effects."),
 (r"T = 1000 for all experiments, matching",
  r"$T = 1000$ for all experiments, matching"),
 (r"increasing linearly from β_1 = 10⁻⁴ to β_T = 0.02 — small relative to [−1,1]-scaled data",
  r"increasing linearly from $\beta_1 = 10^{-4}$ to $\beta_T = 0.02$ — small relative to $[-1,1]$-scaled data"),
 (r"while keeping the signal-to-noise ratio at x_T minimal (L_T ≈ 10⁻⁵ bits per dimension).",
  r"while keeping the signal-to-noise ratio at $x_T$ minimal ($L_T \approx 10^{-5}$ bits per dimension)."),
 (r"self-attention operates at the 16×16 feature-map resolution. Reverse-process variances are fixed isotropic constants rather than learned — learned diagonal Σ_θ caused unstable training",
  r"self-attention operates at the $16\times 16$ feature-map resolution. Reverse-process variances are fixed isotropic constants rather than learned — learned diagonal $\Sigma_\theta$ caused unstable training"),
 (r"Training (Algorithm 1): sample x_0, sample t uniform, sample ε, take a gradient step on L_simple. Sampling (Algorithm 2): start from x_T ~ N(0,I) and iteratively apply the ε-parameterized mean plus the fixed-variance Gaussian noise.",
  r"Training (Algorithm 1): sample $x_0$, sample $t$ uniform, sample $\varepsilon$, take a gradient step on $L_{\mathrm{simple}}$. Sampling (Algorithm 2): start from $x_T \sim \mathcal{N}(0, I)$ and iteratively apply the $\varepsilon$-parameterized mean plus the fixed-variance Gaussian noise."),
 (r"The L_simple-trained model reaches an Inception score",
  r"The $L_{\mathrm{simple}}$-trained model reaches an Inception score"),
 (r"Codelengths: the L_simple model achieves ≤ 3.75 bits/dim (3.72 test), the true-bound L model with fixed isotropic Σ achieves IS 7.67 ± 0.13 / FID 13.51 but better codelengths ≤ 3.70 (3.69 test).",
  r"Codelengths: the $L_{\mathrm{simple}}$ model achieves $\le 3.75$ bits/dim (3.72 test), the true-bound $\mathcal{L}$ model with fixed isotropic $\Sigma$ achieves IS 7.67 ± 0.13 / FID 13.51 but better codelengths $\le 3.70$ (3.69 test)."),
 ("(1) Predicting the posterior mean \u03bc\u0303 works well only when trained on the true variational bound L; under unweighted MSE it fails (unstable, out-of-range scores).",
  "(1) Predicting the posterior mean $\\tilde{\\mu}$ works well only when trained on the true variational bound $\\mathcal{L}$; under unweighted MSE it fails (unstable, out-of-range scores)."),
 (r"(2) Learning reverse-process variances via a parameterized diagonal Σ_θ leads to unstable training",
  r"(2) Learning reverse-process variances via a parameterized diagonal $\Sigma_\theta$ leads to unstable training"),
 ("(3) ε-prediction performs approximately as well as \u03bc\u0303-prediction under true L with fixed isotropic Σ (ε: 7.67 ± 0.13 IS / 13.51 FID vs \u03bc\u0303: 8.06 ± 0.09 / 13.22), but much better under L_simple (9.46 ± 0.11 / 3.17) — the ε-parameterization is what unlocks the simplified objective.",
  "(3) $\\varepsilon$-prediction performs approximately as well as $\\tilde{\\mu}$-prediction under true $\\mathcal{L}$ with fixed isotropic $\\Sigma$ ($\\varepsilon$: 7.67 ± 0.13 IS / 13.51 FID vs $\\tilde{\\mu}$: 8.06 ± 0.09 / 13.22), but much better under $L_{\\mathrm{simple}}$ (9.46 ± 0.11 / 3.17) — the $\\varepsilon$-parameterization is what unlocks the simplified objective."),
 (r"On 256×256 LSUN, the model obtains",
  r"On $256\times 256$ LSUN, the model obtains"),
 (r"CelebA-HQ 256×256 samples (Figure 1)",
  r"CelebA-HQ $256\times 256$ samples (Figure 1)"),
 (r"Treating the bound terms L_1+…+L_T as rate and L_0 as distortion,",
  r"Treating the bound terms $L_1 + \dots + L_T$ as rate and $L_0$ as distortion,"),
 ("(transmit x_T, then x_{T-1},…, via minimal random coding against the model's transitions) in which the receiver can decode an estimate x\u0302_0 = (x_t − √(1−\u1fb1_t) ε_θ(x_t))/√\u1fb1_t at any point",
  "(transmit $x_T$, then $x_{T-1}, \\dots$, via minimal random coding against the model's transitions) in which the receiver can decode an estimate $\\hat{x}_0 = (x_t - \\sqrt{1-\\bar{\\alpha}_t}\\, \\varepsilon_\\theta(x_t))/\\sqrt{\\bar{\\alpha}_t}$ at any point"),
 ("Sampling while monitoring x\u0302_0 shows",
  "Sampling while monitoring $\\hat{x}_0$ shows"),
 (r"Latent interpolation — encode two images to x_t, x'_t with fixed noise, linearly interpolate at t=500, decode — produces",
  r"Latent interpolation — encode two images to $x_t$, $x'_t$ with fixed noise, linearly interpolate at $t=500$, decode — produces"),
 (r"but not eyewear; larger t gives coarser, more varied interpolations, and t=1000 yields entirely novel samples.",
  r"but not eyewear; larger $t$ gives coarser, more varied interpolations, and $t=1000$ yields entirely novel samples."),
 ("The parameter-free noising chain q(x_t|x_{t-1}) = N(√(1−β_t) x_{t-1}, β_t I). Because it admits the closed form q(x_t|x_0) = N(√\u1fb1_t x_0, (1−\u1fb1_t)I), any",
  "The parameter-free noising chain $q(x_t|x_{t-1}) = \\mathcal{N}(\sqrt{1-\\beta_t}\\, x_{t-1}, \\beta_t I)$. Because it admits the closed form $q(x_t|x_0) = \\mathcal{N}(\sqrt{\\bar{\\alpha}_t}\\, x_0, (1-\\bar{\\alpha}_t) I)$, any"),
 (r"Variational bound decomposition (L_T, L_{t-1}, L_0)",
  r"Variational bound decomposition ($L_T$, $L_{t-1}$, $L_0$)"),
 (r"The ELBO on −log p_θ(x_0) split into a prior-matching term L_T at the top of the chain, T−1 KL terms L_{t-1} comparing each learned transition to the tractable forward posterior, and a decoder term L_0 for the final reconstruction.",
  r"The ELBO on $-\log p_\theta(x_0)$ split into a prior-matching term $L_T$ at the top of the chain, $T-1$ KL terms $L_{t-1}$ comparing each learned transition to the tractable forward posterior, and a decoder term $L_0$ for the final reconstruction."),
 (r"that transmits x_T, x_{T−1}, …, x_0 using the model's transitions as codes. The receiver can decode an estimate of x_0 at any intermediate t,",
  r"that transmits $x_T, x_{T-1}, \dots, x_0$ using the model's transitions as codes. The receiver can decode an estimate of $x_0$ at any intermediate $t$,"),
]

# extra pairs for files whose main lists were written earlier
FIXES["data/papers/nlp/lora-iclr2022.json"] += [
 (r"far fewer parameters than ΔW itself",
  r"far fewer parameters than $\Delta W$ itself"),
 (r"During training W0 receives no gradients; only A and B are learned.",
  r"During training $W_0$ receives no gradients; only $A$ and $B$ are learned."),
 (r"Because ΔW = BA is linear, at deployment",
  r"Because $\Delta W = BA$ is linear, at deployment"),
 (r"similarity > 0.5 for both ΔWq and ΔWv",
  r"similarity $> 0.5$ for both $\Delta W_q$ and $\Delta W_v$"),
 (r"increasing r mostly adds accumulated noise",
  r"increasing $r$ mostly adds accumulated noise"),
]
FIXES["data/papers/nlp/react-iclr2023.json"] += [
 (r"At each time step t, an agent receives",
  r"At each time step $t$, an agent receives"),
]
FIXES["data/papers/nlp/roformer-arxiv2021.json"] += [
 (r"should be a function g of",
  r"should be a function $g$ of"),
 (r"the encoding of position m in the query and of position n in the key must conspire",
  r"the encoding of position $m$ in the query and of position $n$ in the key must conspire"),
 (r"and only m - n survives.",
  r"and only $m - n$ survives."),
 (r"splits the d-dimensional space into d/2 two-dimensional subspaces",
  r"splits the $d$-dimensional space into $d/2$ two-dimensional subspaces"),
 (r"rotates position m's query and position n's key.",
  r"rotates position $m$'s query and position $n$'s key."),
 (r"because R is orthogonal",
  r"because $R$ is orthogonal"),
 (r"rotate each of q and k by its position angle",
  r"rotate each of $q$ and $k$ by its position angle"),
 (r"Split d dimensions into d/2 pairs;",
  r"Split $d$ dimensions into $d/2$ pairs;"),
]

FIXES["data/papers/nlp/fasttext-tacl2017.json"] = [
 (r"given the center word, Σₜ Σ_{c∈Cₜ} log p(w_c | w_t).",
  r"given the center word, $\sum_t \sum_{c\in C_t} \log p(w_c \mid w_t)$."),
 (r"for a true context word w_c and a set of random negatives N_{t,c}, the negative log-likelihood is logistic: log(1 + e^{−s(w_t,w_c)}) + Σ_{n∈N} log(1 + e^{s(w_t,n)}).",
  r"for a true context word $w_c$ and a set of random negatives $N_{t,c}$, the negative log-likelihood is logistic: $\log(1 + e^{-s(w_t,w_c)}) + \sum_{n\in N} \log(1 + e^{s(w_t,n)})$."),
 (r"an input vector u_w and an output vector v_w, with s(w_t, w_c) = u_{w_t}ᵀ v_{w_c}.",
  r"an input vector $u_w$ and an output vector $v_w$, with $s(w_t, w_c) = u_{w_t}^\top v_{w_c}$."),
 (r"Each word w is represented as a bag of character n-grams:",
  r"Each word $w$ is represented as a bag of character n-grams:"),
 (r"Extract all n-grams for n from 3 to 6.",
  r"Extract all n-grams for $n$ from 3 to 6."),
 (r"The paper's example: 'where' with n = 3 is represented",
  r"The paper's example: 'where' with $n = 3$ is represented"),
 (r"Each n-gram g in the dictionary is associated with a vector z_g, and a word is represented by the sum of its n-gram vectors: u_w = Σ_{g∈G_w} z_g. The scoring function becomes s(w, c) = Σ_{g∈G_w} z_gᵀ v_c —",
  r"Each n-gram $g$ in the dictionary is associated with a vector $z_g$, and a word is represented by the sum of its n-gram vectors: $u_w = \sum_{g\in G_w} z_g$. The scoring function becomes $s(w, c) = \sum_{g\in G_w} z_g^\top v_c$ —"),
 (r"sum the z_g of their n-grams",
  r"sum the $z_g$ of their n-grams"),
 (r"to integers in 1…K, setting K = 2·10⁶.",
  r"to integers in $1\dots K$, setting $K = 2\cdot 10^6$."),
 (r"with linearly decaying step size γ₀(1 − t/(TP)) for T training words and P passes,",
  r"with linearly decaying step size $\gamma_0 (1 - t/(TP))$ for $T$ training words and $P$ passes,"),
 (r"word vectors of dimension d = 300;",
  r"word vectors of dimension $d = 300$;"),
 (r"subsampling rejection threshold 10⁻⁴;",
  r"subsampling rejection threshold $10^{-4}$;"),
 (r"γ₀ = 0.05 for the subword model",
  r"$\gamma_0 = 0.05$ for the subword model"),
 (r"roughly 1.5× slower to train",
  r"roughly $1.5\times$ slower to train"),
 (r"Negative-sampling loss for one (t, c) pair:",
  r"Negative-sampling loss for one $(t, c)$ pair:"),
 (r"N_{t,c} holds the sampled negatives",
  r"$N_{t,c}$ holds the sampled negatives"),
 (r"with the logistic loss ℓ(x) = log(1 + e^{-x}): positive pairs enter with +s (their score is raised) and negatives with −s (their score is lowered), summed over the whole corpus. With fastText's parameterization every gradient lands in the n-gram vectors z_g through u_w = Σ z_g.",
  r"with the logistic loss $\ell(x) = \log(1 + e^{-x})$: positive pairs enter with $+s$ (their score is raised) and negatives with $-s$ (their score is lowered), summed over the whole corpus. With fastText's parameterization every gradient lands in the n-gram vectors $z_g$ through $u_w = \sum z_g$."),
 (r"Logistic loss log(1 + e^{-x}); small when x is large",
  r"Logistic loss $\log(1 + e^{-x})$; small when $x$ is large"),
]

FIXES["data/papers/nlp/flashattention-neurips2022.json"] = [
 (r"value matrices Q, K, V of shape N-by-d, it computes the N-by-N score matrix S = QK transposed, writes S to HBM, applies masking and softmax to produce P, writes P, and multiplies by V.",
  r"value matrices $Q$, $K$, $V$ of shape $N\times d$, it computes the $N\times N$ score matrix $S = QK^\top$, writes $S$ to HBM, applies masking and softmax to produce $P$, writes $P$, and multiplies by $V$."),
 (r"writing the full N-by-N intermediates, so the algorithm makes Theta(Nd + N^2) HBM accesses, with the N^2 term dominating for realistic sequence lengths. For GPT-2 at N = 1024 and d = 64,",
  r"writing the full $N\times N$ intermediates, so the algorithm makes $\Theta(Nd + N^2)$ HBM accesses, with the $N^2$ term dominating for realistic sequence lengths. For GPT-2 at $N = 1024$ and $d = 64$,"),
 (r"split Q, K, V into blocks small enough to fit in SRAM - K/V blocks of B_c = ceil(M/4d) rows and Q blocks of B_r = min(ceil(M/4d), d) rows for an on-chip budget of M bytes.",
  r"split $Q$, $K$, $V$ into blocks small enough to fit in SRAM - K/V blocks of $B_c = \lceil M/4d \rceil$ rows and Q blocks of $B_r = \min(\lceil M/4d \rceil, d)$ rows for an on-chip budget of $M$ bytes."),
 (r"carry a running maximum m(x) and a running sum l(x) of the exponentials",
  r"carry a running maximum $m(x)$ and a running sum $l(x)$ of the exponentials"),
 (r"add more elementwise passes over N-by-N matrices, become free rides",
  r"add more elementwise passes over $N\times N$ matrices, become free rides"),
 (r"storing them costs O(N^2) memory. FlashAttention instead stores only the output and the small per-row statistics (m, l) - linear memory - and recomputes each block of S and P on-chip from Q, K, V during backward.",
  r"storing them costs $O(N^2)$ memory. FlashAttention instead stores only the output and the small per-row statistics $(m, l)$ - linear memory - and recomputes each block of $S$ and $P$ on-chip from $Q$, $K$, $V$ during backward."),
 (r"standard attention makes Theta(Nd + N^2) HBM accesses, while FlashAttention makes Theta(N^2 d^2 M^{-1}). For head dimensions d = 64-128 and M around 100 KB, d^2 is far smaller than M, so the bound is many times tighter.",
  r"standard attention makes $\Theta(Nd + N^2)$ HBM accesses, while FlashAttention makes $\Theta(N^2 d^2 M^{-1})$. For head dimensions $d = 64\text{-}128$ and $M$ around 100 KB, $d^2$ is far smaller than $M$, so the bound is many times tighter."),
 (r"no exact attention algorithm can achieve o(N^2 d^2 M^{-1}) HBM accesses for all M in the range [d, Nd],",
  r"no exact attention algorithm can achieve $o(N^2 d^2 M^{-1})$ HBM accesses for all $M$ in the range $[d, Nd]$,"),
 (r"Theorem 2 bounds FlashAttention at Theta(N^2 d^2 M^{-1}) HBM accesses;",
  r"Theorem 2 bounds FlashAttention at $\Theta(N^2 d^2 M^{-1})$ HBM accesses;"),
]

# --- MORE FIXES ---

PRE = {}

def walk(v, path, counts):
    if isinstance(v, dict):
        return {k: (x if k in SKIP else walk(x, path + "." + k, counts)) for k, x in v.items()}
    if isinstance(v, list):
        return [walk(x, f"{path}[{i}]", counts) for i, x in enumerate(v)]
    if isinstance(v, str):
        s = v
        pre = PRE.get(CUR)
        if pre: s = pre(s)
        if CUR in ARTIFACT:
            if "{{" in s or "}}" in s:
                counts["<artifact {{/}} fix>"] = counts.get("<artifact {{/}} fix>", 0) + 1
            s = s.replace("{{", "{").replace("}}", "}")
        for old, new in FIXES.get(CUR, []):
            if old in s:
                s = s.replace(old, new)
                counts[old] = counts.get(old, 0) + 1
        return s
    return v

APPLY = "--apply" in sys.argv
CUR = None
for path in [a for a in sys.argv[1:] if a != "--apply"]:
    CUR = path
    d = json.load(open(path))
    counts = {}
    d2 = walk(d, "", counts)
    unused = [o[:60] for o, _ in FIXES.get(path, []) if o not in counts]
    if unused:
        print(f"UNUSED in {path}:")
        for u in unused: print("  ", u)
    if APPLY:
        with open(path, "w") as f:
            json.dump(d2, f, indent=2, ensure_ascii=False)
            f.write("\n")
    print(f"{path}: {sum(counts.values())} replacements")
print("done")