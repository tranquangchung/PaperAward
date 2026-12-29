/* patchout-interspeech2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/dns2020-interspeech2020.js.
 * Usage: <script src="assets/anim/patchout-interspeech2022.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the problem: AST is expensive ============ */
  step("Step 1 — The problem: the Audio Spectrogram Transformer (AST) reaches strong mAP on AudioSet, but a 10 s clip becomes 1212 tokens and attention is quadratic in the token count. Training costs 2.33 GB of GPU memory per sample and 23.1 s per clip - roughly a week on 8 GPUs. Patchout asks: can we train far cheaper without losing accuracy?",
    "1212 tokens per clip · 2.33 GB per sample · ~7 days on 8 GPUs.",
    function (g) {
      var a = [];
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 264, height: 176, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 152, head, { "font-size": 14, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 182 + i * 26, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, "AST ON AUDISET", C.orange, [
        "1212 tokens per 10 s clip",
        "attention cost is O(n^2)",
        "2.33 GB GPU memory / sample",
        "23.1 s per clip on one GPU"
      ]);
      card(348, "THE COST", C.red, [
        "~7 days on 8 GPUs for a",
        "full AudioSet training run",
        "slow experiments, big bills",
        "hard to iterate or scale up"
      ]);
      card(641, "THE QUESTION", C.teal, [
        "can we keep the accuracy",
        "and train far cheaper?",
        "PaSST: patchout + smaller",
        "patch grids - same SOTA"
      ]);
      a.push(TX(g, 55, 342, "Patchout: drop random patches during training - fewer tokens, cheaper attention,", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 366, "and a regularizer. At inference, every patch is kept.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "tokens per clip (AST)" },
        { x: 480, c: C.red, label: "GPU memory per sample" },
        { x: 760, c: C.blue, label: "AST mAP on AudioSet" }
      ]);
      cnt.set(["1212", "2.33 GB", "0.459"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — PaSST architecture (Figure 2) ============ */
  step("Step 2 — PaSST (Figure 2 of the paper): the waveform becomes a log-mel spectrogram, split into 4x4 patches (no CNN front-end). Time and frequency position embeddings are added, and a classification token [C] and distillation token [D] are prepended. Patchout randomly drops patches during training only; the 8 transformer layers then produce [C] and [D], which feed the 527-class classifier.",
    "Waveform in, 527 class scores out - one forward pass.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      function box(x, y, w, title, sub, color) {
        a.push(S("rect", { x: x, y: y, width: w, height: 62, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + w / 2, y + 25, title, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, x + w / 2, y + 47, sub, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      /* row 1, left to right */
      box(55, 120, 200, "Waveform", "10 s audio", C.grey);
      arrow(255, 151, 290, 151, C.blue, g);
      box(295, 120, 200, "Log-mel spectrogram", "128 x 1024", C.blue);
      arrow(495, 151, 530, 151, C.blue, g);
      box(535, 120, 170, "Patchify 4 x 4", "no CNN front-end", C.purple);
      arrow(705, 151, 740, 151, C.purple, g);
      box(745, 120, 160, "Patch tokens", "each = one patch", C.purple);
      /* wrap down on the right */
      arrow(825, 186, 825, 232, C.teal, g);
      /* row 2, right to left */
      box(710, 236, 200, "Patchout", "drops patches (train only)", C.red);
      arrow(710, 267, 566, 267, C.teal, g);
      box(330, 236, 236, "+ pos. encodings", "time & freq · [C] [D] tokens", C.teal);
      arrow(330, 267, 291, 267, C.teal, g);
      box(55, 236, 236, "8 x MHSA + FFN", "standard transformer layers", C.blue);
      a.push(TX(g, 55, 352, "[C] and [D] feed the classifier: [C] predicts the 527 AudioSet classes, [D] copies a teacher (DeiT).", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 376, "Same backbone as AST - only the input pipeline and training change.", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 404, "Based on Figure 2 of the paper.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — the Patchout idea ============ */
  step("Step 3 — Patchout: dropout for patch inputs. Every training step drops a random subset of patches - unstructured (random patches) or structured (whole rows or columns). Fewer tokens means quadratic attention gets much cheaper, and the model sees many partial views of each clip, which regularizes it. At inference all patches are used, so nothing is given up at test time.",
    "Drop patches in training, keep them all at inference.",
    function (g) {
      var a = [];
      var CW = 30, CH = 30, COLS = 8, ROWS = 5;
      function grid(ox, oy, dropped, stroke) {
        for (var r = 0; r < ROWS; r++) {
          for (var c = 0; c < COLS; c++) {
            var x = ox + c * CW, y = oy + r * CH;
            var isDrop = dropped.indexOf(c + "," + r) >= 0;
            a.push(S("rect", { x: x, y: y, width: CW - 3, height: CH - 3, rx: 4, fill: isDrop ? "rgba(244,88,122,0.08)" : "rgba(45,212,167,0.10)", stroke: isDrop ? C.red : stroke, "stroke-width": 1, opacity: 0 }, g));
            if (isDrop) {
              a.push(S("line", { x1: x + 7, y1: y + 7, x2: x + CW - 10, y2: y + CH - 10, stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
              a.push(S("line", { x1: x + CW - 10, y1: y + 7, x2: x + 7, y2: y + CH - 10, stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
            }
          }
        }
      }
      a.push(TX(g, 70, 140, "TRAINING - random patches dropped", { "font-size": 14, "font-weight": 800, fill: C.red, opacity: 0 }));
      grid(70, 155, ["1,1", "4,0", "2,2", "6,3", "0,4", "7,1", "3,3", "5,2", "2,0", "6,4"], C.grey);
      a.push(TX(g, 70, 330, "unstructured: random patches · structured: whole rows or columns", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 560, 140, "INFERENCE - all patches kept", { "font-size": 14, "font-weight": 800, fill: C.teal, opacity: 0 }));
      grid(560, 155, [], C.teal);
      a.push(TX(g, 560, 330, "same model, full input - no test-time cost", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 55, 372, "Each step sees a different subset: attention cost falls with the token count, and the", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 396, "model learns from many partial views - classic dropout, now on spectrogram patches.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.red, label: "patches during training" },
        { x: 720, c: C.teal, label: "patches at inference" }
      ]);
      cnt.set(["random subset", "all of them"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — training setup ============ */
  step("Step 4 — Training setup: AudioSet, ~2 M weakly-labeled 30 s clips over 527 classes, 200k clips per epoch. Because classes are wildly imbalanced, each clip gets an importance-sampling weight proportional to 1/(freq + 100), where freq is how many clips contain that class. MixUp and SpecAugment are applied; AdamW with learning rate 1e-5. Everything else matches the AST baseline for a fair comparison.",
    "AudioSet · importance sampling · MixUp + SpecAugment · AdamW 1e-5.",
    function (g) {
      var a = [];
      function card(x, y, head, color, lines) {
        a.push(S("rect", { x: x, y: y, width: 410, height: 118, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, y + 28, head, { "font-size": 14, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, y + 54 + i * 24, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, 124, "DATA", C.blue, [
        "AudioSet: ~2 M clips · 527 classes",
        "weak labels, 30 s clips",
        "200k clips per epoch"
      ]);
      card(495, 124, "CLASS-BALANCED SAMPLING", C.orange, [
        "weight w proportional to 1/(freq + 100)",
        "freq = # clips containing the class",
        "tames the extreme class imbalance"
      ]);
      card(55, 262, "AUGMENTATION", C.purple, [
        "MixUp + SpecAugment",
        "time / freq masking, amplitude",
        "identical for every compared model"
      ]);
      card(495, 262, "OPTIMIZER", C.teal, [
        "AdamW · learning rate 1e-5",
        "same setup as the AST baseline",
        "fair, apples-to-apples comparison"
      ]);
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "AudioSet clips" },
        { x: 480, c: C.orange, label: "classes" },
        { x: 760, c: C.teal, label: "learning rate" }
      ]);
      cnt.set(["~2 M", "527", "1e-5"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — Table 1: accuracy vs cost ============ */
  step("Step 5 — Table 1, single models on AudioSet evaluation: the CRNN baseline reaches 0.314 mAP. CNN14 gets 0.438 at 5.5x the speed of AST. AST: 0.459. PaSST-U: 0.466 at 1.9x speed and 0.534 GB. PaSST-S: 0.471 - the best single model - at 3.8x speed and 0.513 GB per sample. PaSST-S-N: 0.466 at 8x speed with only 0.202 GB.",
    "PaSST-S: best mAP, 3.8x faster, ~4x less memory than AST.",
    function (g) {
      var a = [];
      var rows = [
        ["CRNN baseline", 0.314, C.grey, ""],
        ["CNN14", 0.438, C.blue, "5.5x faster · 0.213 GB"],
        ["AST", 0.459, C.orange, "1x · 2.33 GB"],
        ["PaSST-U", 0.466, C.purple, "1.9x faster · 0.534 GB"],
        ["PaSST-S", 0.471, C.teal, "3.8x faster · 0.513 GB"],
        ["PaSST-S-N", 0.466, C.teal, "8x faster · 0.202 GB"]
      ];
      var x0 = 230, maxW = 420, lo = 0.30, hi = 0.50;
      for (var i = 0; i < rows.length; i++) {
        var name = rows[i][0], m = rows[i][1], col = rows[i][2], note = rows[i][3];
        var y = 128 + i * 46;
        a.push(TX(g, 55, y + 16, name, { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
        var w = maxW * (m - lo) / (hi - lo);
        a.push(S("rect", { x: x0, y: y, width: w, height: 22, rx: 5, fill: col, opacity: 0 }, g));
        a.push(TX(g, x0 + w + 10, y + 16, m.toFixed(3) + (note ? "  ·  " + note : ""), { "font-size": 12.5, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 55, 398, "Speed and memory are relative to AST. mAP values from Table 1 of the paper.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "PaSST-S mAP (SOTA)" },
        { x: 480, c: C.orange, label: "faster than AST" },
        { x: 760, c: C.blue, label: "memory per sample" }
      ]);
      cnt.set(["0.471", "3.8x", "0.513 GB"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline result ============ */
  step("Step 6 — The headline: PaSST-S reaches 0.471 mAP, beating AST's 0.459, in 3.8x less training time and 0.513 GB instead of 2.33 GB per sample - about 50 hours on a single RTX 2080ti versus roughly a week on 8 GPUs. A 9-model ensemble reaches 0.496. On 7 downstream tasks, fine-tuning PaSST with 8x fewer iterations than the SOTA baseline still scores higher on average (0.840 vs 0.831).",
    "State of the art on one consumer GPU, in under two days.",
    function (g) {
      var a = [];
      a.push(TX(g, 55, 148, "Single model, AudioSet evaluation:", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 180, "PaSST-S: 0.471 mAP - better than AST (0.459) - in 3.8x less time and 0.513 GB", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 204, "instead of 2.33 GB per sample. PaSST-S-N: 0.466 at 8x faster, 0.202 GB.", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 244, "Ensembles and transfer:", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 276, "A 9-model ensemble reaches 0.496 mAP. Fine-tuned with 8x fewer iterations", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 300, "than the SOTA baseline, PaSST still averages higher across 7 tasks (0.840 vs 0.831)", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 324, "- the patch view transfers.", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 372, "~50 h on one RTX 2080ti, versus ~7 days on 8 GPUs for AST.", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 160, c: C.teal, label: "mAP, single model" },
        { x: 400, c: C.blue, label: "mAP, 9-model ensemble" },
        { x: 640, c: C.orange, label: "PaSST-S, one GPU" },
        { x: 860, c: C.purple, label: "fewer fine-tune iters" }
      ]);
      cnt.set(["0.471", "0.496", "~50 h", "8x"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PaSST: patching audio transformers for speed", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Koutini, Schlüter, Eghbal-zadeh, Widmer (JKU Linz) · Interspeech 2022", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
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

    /* state */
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