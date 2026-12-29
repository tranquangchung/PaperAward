import json

p = 'data/papers/speech/styletts2-neurips2023.json'
raw = open(p).read()

pairs = [
 ("consume sp = Ep(x) while the decoder consumes the concatenated style s = [sp, sa]",
  "consume $s_p = E_p(x)$ while the decoder consumes the concatenated style $s = [s_p, s_a]$"),
 ("Speech is modeled as p(x|t) = integral of p(x|t,s) p(s|t) ds over a generalized style latent s",
  "Speech is modeled as $p(x \\mid t) = \\int p(x \\mid t, s)\\, p(s \\mid t)\\, ds$ over a generalized style latent s"),
 ("a reference embedding c = E(xref) is injected into V",
  "a reference embedding $c = E(x_{ref})$ is injected into V"),
 ("D_SLM = C of W judges waveforms downsampled",
  "$D_{SLM} = C \\circ W$ judges waveforms downsampled"),
 ("d_pred[i] is the sum over k.",
  "$d_{pred}[i]$ is the sum over $k$."),
 ("approximated as a_i = d_i + ell_(i-1), whose PMF",
  "approximated as $a_i = d_i + \\ell_{i-1}$, whose PMF"),
 ("with sigma = 1.5 (sigma = 1.5 measured optimal by MCD and gradient norm)",
  "with $\\sigma = 1.5$ (measured optimal by MCD and gradient norm)"),
 ("sigma log-normal with Pmean = -1.2 and Pstd = 1.2, sigma_data = 0.2 estimated from style vectors",
  "$\\sigma$ log-normal ($\\ln \\sigma \\sim \\mathcal{N}(-1.2, 1.2^2)$), with $\\sigma_{data} = 0.2$ estimated from style vectors"),
 ("using sigma_min = 0.0001, sigma_max = 3 and rho = 9",
  "using $\\sigma_{min} = 0.0001$, $\\sigma_{max} = 3$ and $\\rho = 9$"),
 ("weighted by lambda(sigma) = (sigma* / (sigma * sigma_data))^2",
  "weighted by $\\lambda(\\sigma) = (\\sigma^* / (\\sigma\\, \\sigma_{data}))^2$"),
 ("the non-differentiable delta is replaced by the Gaussian of sigma = 1.5.",
  "the non-differentiable delta is replaced by the Gaussian of $\\sigma = 1.5$."),
 ("Adversarial loss against the SLM discriminator D_SLM = C of W (frozen WavLM + CNN head)",
  "Adversarial loss against the SLM discriminator $D_{SLM} = C \\circ W$ (frozen WavLM + CNN head)"),
 ("log-normal: ln sigma ~ N(-1.2, 1.2^2)",
  "log-normal: $\\ln \\sigma \\sim \\mathcal{N}(-1.2, 1.2^2)$"),
 ("loss weighting (sigma* / (sigma * sigma_data))^2",
  "loss weighting $(\\sigma^* / (\\sigma\\, \\sigma_{data}))^2$"),
 ("PMF of the aligned frame index a_i, approximated as duration d_i plus the constant offset ell_(i-1)",
  "PMF of the aligned frame index $a_i$, approximated as duration $d_i$ plus the constant offset $\\ell_{i-1}$"),
 ("point mass at ell_(i-1), swapped for Gaussian N for differentiability",
  "point mass at $\\ell_{i-1}$, swapped for Gaussian N for differentiability"),
 ("predictors consume sp = Ep(x), decoder consumes s = [sp, sa].",
  "predictors consume $s_p = E_p(x)$, decoder consumes $s = [s_p, s_a]$."),
 ("with DPM-2 to draw s from p(s|t).",
  "with DPM-2 to draw $s$ from $p(s \\mid t)$."),
 ("Duration predictor outputs q[k,i]; cross-entropy trains it so d_pred = sum_k q[k,i] matches ground truth.",
  "Duration predictor outputs $q[k,i]$; cross-entropy trains it so $d_{pred} = \\sum_k q[k,i]$ matches ground truth."),
 ("Convolve q with Gaussians (sigma = 1.5) at each phoneme end, softmax across phonemes to get a_pred.",
  "Convolve $q$ with Gaussians ($\\sigma = 1.5$) at each phoneme end, softmax across phonemes to get $a_{pred}$."),
 ("with predicted durations d = [2, 3]. Cumulative ends are ell = [2, 5]",
  "with predicted durations $d = [2, 3]$. Cumulative ends are $\\ell = [2, 5]$"),
 ("a_pred = [0.82, 0.18] at frame 2 and [0.25, 0.75] at frame 5",
  "$a_{pred} = [0.82, 0.18]$ at frame 2 and $[0.25, 0.75]$ at frame 5"),
 ("Fixed-length latent s = [sp, sa] summarizing",
  "Fixed-length latent $s = [s_p, s_a]$ summarizing"),
 ("sigma = 1.5 sits at the joint optimum",
  "$\\sigma = 1.5$ sits at the joint optimum"),
 ("justifies sigma = 1.5 via Figure 6",
  "justifies $\\sigma = 1.5$ via Figure 6"),
 ("AdamW (beta1 = 0, beta2 = 0.99, weight decay 1e-4, lr 1e-4)",
  "AdamW ($\\beta_1 = 0$, $\\beta_2 = 0.99$, weight decay $10^{-4}$, lr $10^{-4}$)"),
 ("The predictor instead outputs q[k,i], the probability",
  "The predictor instead outputs $q[k,i]$, the probability"),
 ("\"input\": \"q, ell_(i-1)\"",
  "\"input\": \"$q$, $\\ell_{i-1}$\""),
 ("Softmax across phonemes turns the unnormalized alignment into the differentiable alignment matrix a_pred",
  "Softmax across phonemes turns the unnormalized alignment into the differentiable alignment matrix $a_{pred}$"),
 ("the duration predictor's per-frame probability output q convolved with the Gaussian filter",
  "the duration predictor's per-frame probability output $q$ convolved with the Gaussian filter"),
 ("(L = 50, i.e. 1.25 s at the model frame rate)",
  "($L = 50$, i.e. 1.25 s at the model frame rate)"),
]

for old, new in pairs:
    n = raw.count(old)
    assert n == 1, (n, old[:60])
    # LaTeX backslashes must be doubled inside the raw JSON text.
    raw = raw.replace(old, new.replace("\\", "\\\\"))

json.loads(raw)
open(p, 'w').write(raw)
print('wrapped', len(pairs), 'formulas')