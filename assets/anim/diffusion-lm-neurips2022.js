/* diffusion-lm-neurips2022.js — animation for "Diffusion-LM Improves
   Controllable Text Generation" — Xiang Lisa Li, Percy Liang — NeurIPS 2022.
   6 scenes: problem -> embed+diffuse+round -> classifier guidance ->
   training & speed -> ROCStories infilling -> headline Table 2 control bars. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function poly(g, pts, color, w) {
    S("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), fill: "none", stroke: color, "stroke-width": w || 2.2 }, g);
  }

  /* ================= Scene 1 — controlling text is hard ================= */
  step("Step 1: Controllable text generation means steering an LM output toward a property c - a length, a part-of-speech pattern, a syntactic tree, a topic. Autoregressive LMs write left to right and commit to every token, so enforcing c usually means retraining the model or searching over many candidates. PPLM hacks gradients through a perplexity LM (very slow); FUDGE classifies future tokens. Both fight the discrete, sequential nature of text.",
    "Text is discrete and sequential - steering it fights the decoder",
    function (g) {
      TX(g, 60, 122, "Why is controlling text generation hard?", { "font-size": 16, "font-weight": 700, fill: C.ink });
      /* left card: autoregressive decoding */
      S("rect", { x: 40, y: 138, width: 430, height: 170, fill: "#1a1418", stroke: C.red, rx: 8 }, g);
      TX(g, 56, 162, "AUTOREGRESSIVE LM", { "font-size": 12, "font-weight": 700, fill: C.red });
      var toks = ["The", "cat", "sat", "on", "..."];
      for (var i = 0; i < toks.length; i++) {
        var tx = 56 + i * 80;
        S("rect", { x: tx, y: 176, width: 64, height: 30, rx: 5, fill: "#241d22", stroke: C.red, "stroke-opacity": 0.5 }, g);
        TX(g, tx + 32, 196, toks[i], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
        if (i < toks.length - 1) arrowHead(tx + 72, 191, "r", C.sub, g);
      }
      TX(g, 56, 232, "left to right - every token is committed forever", { "font-size": 11.5, fill: C.ink });
      TX(g, 56, 252, "constraint c must be retrained in, or searched over", { "font-size": 11.5, fill: C.ink });
      TX(g, 56, 272, "PPLM: gradient hacking, ~60x slower than plain AR", { "font-size": 11.5, fill: C.sub });
      TX(g, 56, 292, "FUDGE: classifier over future tokens, weak control", { "font-size": 11.5, fill: C.sub });
      /* right card: what we want */
      S("rect", { x: 490, y: 138, width: 430, height: 170, fill: "#12241f", stroke: C.teal, rx: 8 }, g);
      TX(g, 506, 162, "WHAT WE WANT", { "font-size": 12, "font-weight": 700, fill: C.teal });
      var props = ["length = 64", "POS pattern", "syntax tree", "semantic topic", "any property c"];
      for (var j = 0; j < props.length; j++) {
        var px = 506 + (j % 2) * 205, py = 176 + Math.floor(j / 2) * 38;
        S("rect", { x: px, y: py, width: 190, height: 30, rx: 15, fill: "#12312a", stroke: C.teal, "stroke-opacity": 0.6 }, g);
        TX(g, px + 95, py + 20, props[j], { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 506, 296, "steer ANY off-the-shelf LM at DECODE time", { "font-size": 11.5, fill: C.teal });
      strip(g, 336, "Diffusion models handle continuous data beautifully - pixels, audio - but text is discrete tokens", C.orange);
      strip(g, 380, "This paper: run the whole diffusion process in a continuous EMBEDDING space instead of token space", C.teal);
    });

  /* ================= Scene 2 — embed, diffuse, round ================= */
  step("Step 2: Diffusion-LM keeps the standard forward noising and reverse denoising chains, but the data is a continuous vector sequence, not tokens. A learned embedding q_phi(x_0 | w) maps text to vectors (a Gaussian around Emb(w)), and a rounding step p_theta(w | x_0) maps vectors back to text. At every denoising step the predicted clean vector is clamped - snapped to the nearest word-embedding sequence - before sampling x_{t-1}, which forces latents to commit to real words early.",
    "Two learned bridges: embed words to vectors, round vectors back to words",
    function (g) {
      TX(g, 60, 120, "the graphical model, in words", { "font-size": 13, "font-weight": 700, fill: C.ink });
      /* chain boxes */
      function node(x, y, w, h, lab, col, fs) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 7, fill: "#171d26", stroke: col, "stroke-width": 1.6 }, g);
        TX(g, x + w / 2, y + h / 2 + 5, lab, { "font-size": fs || 13, "font-weight": 700, fill: col, "text-anchor": "middle" });
      }
      node(60, 150, 120, 46, "w  (text)", C.sub);
      node(250, 150, 150, 46, "x_0  (vector)", C.teal);
      node(470, 150, 150, 46, "x_T  (noise)", C.purple);
      node(690, 150, 170, 46, "w'  (rounded)", C.orange);
      S("line", { x1: 182, y1: 173, x2: 246, y2: 173, stroke: C.sub, "stroke-width": 1.6 }, g);
      arrowHead(246, 173, "r", C.sub, g); arrowHead(184, 173, "l", C.sub, g);
      S("line", { x1: 402, y1: 173, x2: 466, y2: 173, stroke: C.sub, "stroke-width": 1.6 }, g);
      arrowHead(466, 173, "r", C.purple, g); arrowHead(404, 173, "l", C.teal, g);
      S("line", { x1: 622, y1: 173, x2: 686, y2: 173, stroke: C.sub, "stroke-width": 1.6 }, g);
      arrowHead(686, 173, "r", C.orange, g); arrowHead(624, 173, "l", C.sub, g);
      /* bridge labels */
      TX(g, 247, 216, "Emb / round", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, 247, 232, "q_phi, p_theta", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, 467, 216, "diffusion chain", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, 467, 232, "T = 2000 steps", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* forward / reverse arrows above chain */
      S("path", { d: "M 325 150 C 325 108, 470 108, 470 150", fill: "none", stroke: C.red, "stroke-width": 1.8 }, g);
      arrowHead(470, 148, "d", C.red, g);
      TX(g, 397, 104, "noising q: add Gaussian noise", { "font-size": 11.5, fill: C.red, "text-anchor": "middle" });
      /* clamp detail */
      S("rect", { x: 60, y: 258, width: 800, height: 96, fill: "#12241f", stroke: C.teal, rx: 8 }, g);
      TX(g, 76, 282, "CLAMPING TRICK (every reverse step)", { "font-size": 12, "font-weight": 700, fill: C.teal });
      TX(g, 76, 306, "predict clean x0-hat  ->  snap to nearest word-embedding sequence  ->  then sample x_{t-1}", { "font-size": 12.5, fill: C.ink, "font-family": "Georgia, serif" });
      TX(g, 76, 330, "keeps latents near real words, so the final rounding step barely has to move them", { "font-size": 11.5, fill: C.sub });
      strip(g, 386, "Forward process and VLB loss are the textbook DDPM ones - only the data representation changes", C.line);
    });

  /* ================= Scene 3 — classifier guidance ================= */
  step("Step 3: Control needs no retraining. The reverse step is decomposed with Bayes into the plain diffusion transition times the control likelihood, p(c | x_{t-1}). A small classifier trained on the latent x_t provides the gradient; each decoding step takes three Adagrad updates on lambda log p(x_{t-1} | x_t) + log p(c | x_{t-1}), trading fluency against control with lambda. A minimum-Bayes-risk pass then samples many candidates and keeps the one closest to the rest.",
    "Control = a gradient on latents. The language model is never touched.",
    function (g) {
      TX(g, 60, 122, "Bayes-decomposed reverse step", { "font-size": 13, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 136, width: 560, height: 52, fill: "#171326", stroke: C.purple, rx: 8 }, g);
      TX(g, 340, 168, "p(x_{t-1} | x_t, c)   prop   p(x_{t-1} | x_t)  x  p(c | x_{t-1})", { "font-size": 16, fill: C.purple, "text-anchor": "middle", "font-family": "Georgia, serif" });
      TX(g, 60, 214, "plain diffusion step", { "font-size": 11.5, fill: C.sub });
      TX(g, 380, 214, "classifier on latents", { "font-size": 11.5, fill: C.orange });
      /* guidance box */
      S("rect", { x: 60, y: 232, width: 560, height: 120, fill: "#241d12", stroke: C.orange, rx: 8 }, g);
      TX(g, 76, 256, "PER DECODING STEP  (3 Adagrad updates)", { "font-size": 12, "font-weight": 700, fill: C.orange });
      TX(g, 76, 280, "maximize  lambda * log p(x_{t-1} | x_t)  +  log p(c | x_{t-1})", { "font-size": 14, fill: C.ink, "font-family": "Georgia, serif" });
      TX(g, 76, 304, "lambda tuned in {0.1, 0.01, 0.001, 0.0005} - big lambda: more control, less fluency", { "font-size": 11.5, fill: C.sub });
      TX(g, 76, 324, "classifier trained once on x_t; frozen GPT-2 teacher scores fluency", { "font-size": 11.5, fill: C.sub });
      /* MBR box */
      S("rect", { x: 650, y: 232, width: 270, height: 120, fill: "#12241f", stroke: C.teal, rx: 8 }, g);
      TX(g, 666, 256, "MBR DECODING", { "font-size": 12, "font-weight": 700, fill: C.teal });
      TX(g, 666, 280, "sample n candidates", { "font-size": 11.5, fill: C.ink });
      TX(g, 666, 300, "round each to text w'", { "font-size": 11.5, fill: C.ink });
      TX(g, 666, 320, "keep argmin expected loss", { "font-size": 11.5, fill: C.ink });
      TX(g, 666, 340, "to the other candidates", { "font-size": 11.5, fill: C.ink });
      /* flow arrows */
      arrowHead(340, 190, "d", C.sub, g);
      arrowHead(340, 230, "u", C.sub, g);
      strip(g, 386, "No retraining, no token-level search - control is just a classifier gradient on the latent chain", C.teal);
    });
  /* ================= Scene 4 — training and speed ================= */
  step("Step 4: Training is standard diffusion: maximize the variational lower bound (simplified), with the network predicting the clean x_0 and the clamping trick applied. One 80M-parameter BERT-base transformer serves as the denoiser, T = 2000 steps with a sqrt noise schedule; d = 16 for E2E generation, d = 128 for ROCStories infilling. Decoding runs 200 steps (E2E) or 2000 (ROCStories) with three Adagrad classifier calls per step - about one minute for 50 length-64 sequences.",
    "One frozen 80M denoiser; all control cost is at decode time",
    function (g) {
      TX(g, 60, 122, "Training - done once", { "font-size": 14, "font-weight": 700, fill: C.teal });
      S("rect", { x: 40, y: 136, width: 420, height: 190, fill: "#12241f", stroke: C.teal, rx: 8 }, g);
      var tr = [
        "objective: VLB bound -> simplified L_simple",
        "network predicts clean x0, then CLAMPED",
        "denoiser: 80M-param BERT-base transformer",
        "T = 2000 steps, sqrt noise schedule",
        "E2E: d = 16, seq len 64",
        "ROCStories infilling: d = 128",
        "classifier: 3 Adagrad calls per step (600 per 50 samples)"
      ];
      for (var i = 0; i < tr.length; i++) TX(g, 58, 164 + i * 23, tr[i], { "font-size": 11.5, fill: C.ink });
      TX(g, 520, 122, "Decode time per run (relative to AR, sqrt scale)", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var rows = [
        { lab: "AR baseline", x: 1, c: C.teal },
        { lab: "FUDGE", x: 4.7, c: C.orange },
        { lab: "Diffusion-LM", x: 7, c: C.blue },
        { lab: "PPLM", x: 420, c: C.red }
      ];
      rows.forEach(function (r, i) {
        var y = 150 + i * 40;
        TX(g, 520, y + 14, r.lab, { "font-size": 11.5, fill: C.sub });
        var wpx = 20 * Math.sqrt(r.x);
        S("rect", { x: 640, y: y, width: wpx, height: 20, rx: 4, fill: r.c, "fill-opacity": 0.85 }, g);
        TX(g, 640 + wpx + 8, y + 15, r.x === 420 ? "~420x  >>" : (r.x + "x"), { "font-size": 11, "font-weight": 700, fill: r.c });
      });
      TX(g, 520, 322, "Diffusion-LM: 7x slower than AR, 1.5x slower than FUDGE,", { "font-size": 11.5, fill: C.sub });
      TX(g, 520, 340, "60x faster than PPLM - about 1 min for 50 seqs of len 64.", { "font-size": 11.5, fill: C.sub });
      strip(g, 386, "FT baselines need per-task fine-tuning; Diffusion-LM needs zero task-specific training", C.line);
    });

  /* ================= Scene 5 — ROCStories infilling (Table 5) ================= */
  step("Step 5: On ROCStories sentence infilling (Table 5), diffusion beats trained-infilling baselines by a wide margin: BLEU-4 7.1 vs 1.8 for COLD, CIDEr 30.7 vs 10.7, BERTScore 89.0. In human pairwise preference it is essentially tied with an autoregressive model trained specifically for infilling (0.37 vs 0.39, overlapping confidence intervals) - while diffusion handles arbitrary control, which the AR infiller cannot.",
    "Table 5: diffusion fills in sentences better than every trained baseline",
    function (g) {
      var cols = [60, 300, 400, 500, 610, 730];
      var heads = ["Method", "BLEU-4", "ROUGE-L", "CIDEr", "BERTScore", "Human eval"];
      var rows = [
        ["Left-only", "0.9", "16.3", "3.5", "38.5", "n/a"],
        ["Delorean", "1.6", "19.1", "7.9", "41.7", "n/a"],
        ["COLD", "1.8", "19.5", "10.7", "42.7", "n/a"],
        ["Diffusion-LM", "7.1", "28.3", "30.7", "89.0", "0.37 (+.03/-.02)"],
        ["AR (infilling-trained)", "6.7", "27.0", "26.9", "89.0", "0.39 (+.02/-.03)"]
      ];
      var y0 = 132, rh = 46;
      S("rect", { x: 40, y: y0 - 26, width: 880, height: 26, fill: "#1a222c", rx: 4 }, g);
      heads.forEach(function (h, i) {
        TX(g, cols[i], y0 - 8, h, { "font-size": 12.5, "font-weight": 700, fill: C.sub });
      });
      rows.forEach(function (r, ri) {
        var y = y0 + ri * rh;
        var hl = ri === 3;
        if (hl) S("rect", { x: 40, y: y - 4, width: 880, height: rh - 6, fill: "#12241f", rx: 5 }, g);
        r.forEach(function (cell, ci) {
          var big = hl && (ci === 2 || ci === 3 || ci === 4);
          TX(g, cols[ci], y + 22, cell, { "font-size": big ? 13.5 : 12.5, "font-weight": big ? 700 : (ci === 0 ? 600 : 400), fill: hl ? C.teal : (ci === 0 ? C.ink : C.sub) });
        });
        S("line", { x1: 40, y1: y + rh - 8, x2: 920, y2: y + rh - 8, stroke: C.line }, g);
      });
      TX(g, 60, y0 + 5 * rh + 16, "human eval = pairwise preference with 95% CI; source: Table 5", { "font-size": 11, fill: C.dim });
      strip(g, 420, "Diffusion-LM wins every automatic metric by 3-7x over trained baselines", C.teal);
    });

  /* ================= Scene 6 — headline: Table 2 control accuracy ================= */
  step("Step 6: The headline (Table 2): control accuracy across five tasks. Diffusion-LM beats FUDGE everywhere - 90.0 vs 27.0 on parts-of-speech, 86.0 vs 17.9 on syntax trees, 99.9 vs 46.9 on length - and beats or matches per-task fine-tuned GPT-2 baselines on four of five tasks, without any task-specific fine-tuning. PPLM reaches only 9.9 on semantic content.",
    "Table 2: best or near-best control on 4 of 5 tasks - with zero fine-tuning",
    function (g) {
      var series = [
        { lab: "FUDGE", c: C.red },
        { lab: "Diffusion-LM", c: C.teal },
        { lab: "FT-sample", c: C.orange },
        { lab: "FT-search", c: C.purple }
      ];
      var tasks = [
        { t: "Semantic content", v: [69.9, 81.2, 72.5, 89.9] },
        { t: "Parts-of-speech", v: [27.0, 90.0, 89.5, 93.0] },
        { t: "Syntax tree", v: [17.9, 86.0, 64.8, 76.4] },
        { t: "Syntax spans", v: [54.2, 93.8, 26.3, 54.4] },
        { t: "Length", v: [46.9, 99.9, 98.1, 100.0] }
      ];
      /* legend */
      series.forEach(function (s, i) {
        var lx = 70 + i * 180;
        S("rect", { x: lx, y: 108, width: 16, height: 16, rx: 3, fill: s.c }, g);
        TX(g, lx + 22, 121, s.lab, { "font-size": 12, fill: C.ink });
      });
      TX(g, 70, 146, "PPLM (semantic content only): 9.9", { "font-size": 10.5, fill: C.dim });
      var base = 408, sc = 2.5, bw = 27, bgap = 8, gw = 4 * bw + 3 * bgap;
      S("line", { x1: 50, y1: base, x2: 910, y2: base, stroke: C.sub, "stroke-width": 1.4 }, g);
      tasks.forEach(function (task, ti) {
        var gx = 70 + ti * 168;
        task.v.forEach(function (v, si) {
          var h = v * sc, x = gx + si * (bw + bgap);
          S("rect", { x: x, y: base - h, width: bw, height: h, fill: series[si].c, "fill-opacity": si === 1 ? 0.95 : 0.7, rx: 2 }, g);
          TX(g, x + bw / 2, base - h - 5, v.toFixed(1), { "font-size": 9, fill: si === 1 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": si === 1 ? 700 : 400 });
        });
        TX(g, gx + gw / 2, base + 18, task.t, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      });
      strip(g, 448, "Length control: 99.9 vs 46.9 for FUDGE - and no task-specific fine-tuning anywhere", C.teal);
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Diffusion-LM Improves Controllable Text Generation", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li, Liang — NeurIPS 2022 — continuous diffusion for controllable text", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();