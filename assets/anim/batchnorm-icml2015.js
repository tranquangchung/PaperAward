/* batchnorm-icml2015 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/batchnorm-icml2015.js.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the problem: shifting input distributions ============ */
  step("Step 1 — the problem: as weights update, every layer's input distribution keeps shifting.",
    "internal covariate shift forced tiny learning rates, careful init and crutches",
    function (g) {
      var i, a = [];
      function bell(cx, col, dash, op) {
        return S("path", { d: "M" + (cx - 100) + " 340 C " + (cx - 50) + " 332, " + (cx - 40) + " 190, " + cx + " 190 C " + (cx + 40) + " 190, " + (cx + 50) + " 332, " + (cx + 100) + " 340", fill: "none", stroke: col, "stroke-width": dash ? 2 : 3, "stroke-dasharray": dash ? "6 6" : "none", opacity: op }, g);
      }
      a.push(S("path", { d: "M110 340 L780 340", stroke: C.line, "stroke-width": 1.5 }, g));
      a.push(bell(250, C.grey, "6 6", 0));
      a.push(bell(430, C.sub, "6 6", 0));
      a.push(bell(610, C.teal, null, 0));
      a.push(S("path", { d: "M330 170 C 370 150, 400 150, 420 165", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M420 165 L408 160 L414 172 z", fill: C.orange, opacity: 0 }, g));
      a.push(S("path", { d: "M510 170 C 550 150, 580 150, 600 165", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M600 165 L588 160 L594 172 z", fill: C.orange, opacity: 0 }, g));
      a.push(TX(g, 250, 366, "step 0", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 430, 366, "step 1k", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 610, 366, "step 10k", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var note = TX(g, 60, 396, "each layer sees a new input distribution after every update → slow, fragile training", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "input distributions" },
        { x: 480, c: C.red, label: "lr that worked" },
        { x: 760, c: C.sub, label: "training was" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.12, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["shift", "0.0015", "slow"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — measure the batch (toy numbers) ============ */
  step("Step 2 — measure the mini-batch: mean and variance per activation channel.",
    "toy numbers: one channel outputs [2, 4, 6, 8] in a batch of m=32 images",
    function (g) {
      var i, a = [], raw = [2.0, 4.0, 6.0, 8.0], std = [-1.34, -0.45, 0.45, 1.34];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 80 + i * 90, y: 130, width: 74, height: 40, rx: 7, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, 117 + i * 90, 156, raw[i].toFixed(1), { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("path", { d: "M100 226 L404 226", stroke: C.line, "stroke-width": 1.5 }, g));
      for (i = 0; i < 4; i++) a.push(S("circle", { cx: 117 + i * 90, cy: 226, r: 6, fill: C.blue, opacity: 0 }, g));
      a.push(S("path", { d: "M252 200 L252 252", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, g));
      a.push(TX(g, 260, 212, "μ = 5.0", { "font-size": 15, fill: C.orange, opacity: 0 }));
      a.push(S("path", { d: "M488 176 L488 278", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M482 278 L488 288 L494 278 z", fill: C.teal, opacity: 0 }, g));
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 72 + i * 100, y: 286, width: 88, height: 40, rx: 7, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, 116 + i * 100, 312, (std[i] > 0 ? "+" : "") + std[i].toFixed(2), { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      var note = TX(g, 60, 366, "σ² = 5.0 → √(var + ε) ≈ 2.24;  x̂ = (x − μ) / √(var + ε)   (toy numbers)", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "mean μ over batch" },
        { x: 480, c: C.blue, label: "variance σ²" },
        { x: 760, c: C.teal, label: "√(var + ε)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.7) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["5.0", "5.0", "2.24"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — normalize then rescale (affine) ============ */
  step("Step 3 — rescale with two learned numbers per channel: γ and β keep full capacity.",
    "γ = 2, β = 1 on the toy row: the layer can re-learn identity or any scale it wants",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 60, y: 126, width: 300, height: 44, rx: 8, fill: "rgba(238,243,248,0.05)", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 210, 154, "x̂ = (x − μ) / √(var + ε)", { "font-size": 17, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M210 174 L210 200", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M204 200 L210 210 L216 200 z", fill: C.teal, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 214, width: 300, height: 44, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 210, 242, "y = γ · x̂ + β", { "font-size": 17, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 380, y: 214, width: 70, height: 44, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 415, 242, "γ = 2", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 460, y: 214, width: 70, height: 44, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 495, 242, "β = 1", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      var out = [-1.68, 0.10, 1.90, 3.68];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 72 + i * 100, y: 292, width: 88, height: 40, rx: 7, fill: "rgba(45,212,167,0.16)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
        a.push(TX(g, 116 + i * 100, 318, out[i].toFixed(2), { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 600, 150, "affine pair keeps capacity:", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 600, 176, "γ = 0, β = 0 → nothing;", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 600, 200, "γ, β tuned → identity", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 600, 224, "or any scale / shift", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var note = TX(g, 60, 366, "toy outputs of 2·x̂ + 1 on the standardized row above", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "γ learned per channel" },
        { x: 480, c: C.purple, label: "β learned per channel" },
        { x: 760, c: C.teal, label: "capacity" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.035) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["2", "1", "kept"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — placement + frozen stats at inference ============ */
  step("Step 4 — BN sits before every nonlinearity; at inference the stats freeze and fold away.",
    "train: batch stats + moving averages; test: one frozen linear map folded into conv weights",
    function (g) {
      var i, a = [], chain = ["conv", "BN", "ReLU", "conv", "…"], x = 60;
      for (i = 0; i < 5; i++) {
        var hot = chain[i] === "BN";
        a.push(S("rect", { x: x, y: 130, width: hot ? 80 : 110, height: 44, rx: 8, fill: hot ? "rgba(45,212,167,0.14)" : "rgba(238,243,248,0.05)", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1.4, opacity: 0 }, g));
        a.push(TX(g, x + (hot ? 40 : 55), 158, chain[i], { "font-size": 16, fill: hot ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        if (i < 4) {
          var x2 = x + (hot ? 80 : 110);
          a.push(S("path", { d: "M" + (x2 + 4) + " 152 L" + (x2 + 26) + " 152", stroke: C.sub, "stroke-width": 2, opacity: 0 }, g));
          a.push(S("path", { d: "M" + (x2 + 26) + " 146 L" + (x2 + 36) + " 152 L" + (x2 + 26) + " 158 z", fill: C.sub, opacity: 0 }, g));
        }
        x += (hot ? 80 : 110) + 40;
      }
      a.push(S("path", { d: "M250 178 L250 214", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, g));
      a.push(TX(g, 266, 232, "train: μ, σ² from m = 32  +  moving average kept", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 258, width: 470, height: 44, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 295, 286, "test: y = (γ/σ̂)·x + (β − μ̂·γ/σ̂)   (μ̂ = 4.8, σ̂² = 5.2)", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 560, y: 258, width: 340, height: 44, rx: 8, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.8, opacity: 0 }, g));
      a.push(TX(g, 730, 286, "folded into conv weights", { "font-size": 16, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      var note = TX(g, 60, 348, "deployed cost = pre-BN cost: the whole map is one affine transform of x", { "font-size": 14, fill: C.dim, opacity: 0 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "batch m (train stats)" },
        { x: 480, c: C.blue, label: "running mean μ̂" },
        { x: 760, c: C.orange, label: "extra FLOPs at test" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          cnt.set(t > 0.85 ? ["32", "4.8", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — raise the learning rate ============ */
  step("Step 5 — gradients stabilized, so training gets braver: 30x lr, 14x fewer steps.",
    "dropout drops to 5-10%, L2 by 5x; even sigmoid activations train fine with BN",
    function (g) {
      var i, a = [], lrs = [["0.0015 plain", 0.0015, C.grey], ["0.0075 BN ×5", 0.0075, C.blue], ["0.045 BN ×30", 0.045, C.teal]], bw = [];
      TX(g, 60, 124, "learning rate", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 3; i++) {
        a.push(TX(g, 60, 166 + i * 46, lrs[i][0], { "font-size": 15, fill: C.ink, opacity: 0 }));
        bw.push(S("rect", { x: 220, y: 150 + i * 46, width: 0, height: 22, rx: 4, fill: lrs[i][2], opacity: 0 }, g));
      }
      a.push(S("path", { d: "M520 110 L520 380", stroke: C.line, "stroke-width": 1.2 }, g));
      TX(g, 560, 124, "steps to converge", { "font-size": 15, fill: C.sub });
      a.push(TX(g, 560, 166, "no BN", { "font-size": 15, fill: C.ink, opacity: 0 }));
      bw.push(S("rect", { x: 660, y: 150, width: 0, height: 22, rx: 4, fill: C.red, opacity: 0 }, g));
      a.push(TX(g, 560, 212, "with BN", { "font-size": 15, fill: C.ink, opacity: 0 }));
      bw.push(S("rect", { x: 660, y: 196, width: 0, height: 22, rx: 4, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 560, 262, "dropout 5-10% · L2 ÷ 5", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 288, "sigmoid activations OK", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "lr jump (BN ×30)" },
        { x: 480, c: C.blue, label: "fewer training steps" },
        { x: 760, c: C.orange, label: "dropout kept at" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bw.length; i++) bw[i].setAttribute("opacity", 1);
          for (i = 0; i < 3; i++) bw[i].setAttribute("width", lrs[i][1] / 0.045 * 260 * ease(clamp((t - 0.1 - i * 0.1) / 0.3, 0, 1)));
          bw[3].setAttribute("width", 220 * ease(clamp((t - 0.45) / 0.25, 0, 1)));
          bw[4].setAttribute("width", 220 / 14 * ease(clamp((t - 0.6) / 0.25, 0, 1)));
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          cnt.set(t > 0.85 ? ["30×", "14×", "5-10%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline ImageNet result ============ */
  step("Headline: BN-Inception ensemble hits a new state of the art on ImageNet.",
    "top-5 error, Figure 4: BN nets train faster AND end lower than previous ensembles",
    function (g) {
      var i, rows = [
        { n: "GoogLeNet ens · 7 models", v: 6.67, c: C.grey },
        { n: "Deep Image ens", v: 5.98, c: C.grey },
        { n: "He et al. ens (prev best)", v: 4.94, c: C.grey },
        { n: "BN-Inception · 1 crop", v: 5.82, c: C.blue },
        { n: "BN-Inception ens · 6", v: 4.9, c: C.teal }
      ], bars = [], vls = [];
      TX(g, 380, 122, "top-5 error (%) — lower is better", { "font-size": 14, fill: C.dim });
      for (i = 0; i < rows.length; i++) {
        TX(g, 370, 168 + i * 44, rows[i].n, { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        bars.push(S("rect", { x: 380, y: 152 + i * 44, width: 0, height: 22, rx: 4, fill: rows[i].c }, g));
        vls.push(TX(g, 388 + rows[i].v / 7 * 420, 169 + i * 44, rows[i].v.toFixed(2), { "font-size": 14, fill: C.ink, opacity: 0 }));
      }
      var note = TX(g, 60, 380, "BN-Inception ensemble: 4.9 top-5 (4.82 on the test set) — state of the art in 2015", { "font-size": 14, fill: C.teal });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "top-5 BN ensemble" },
        { x: 480, c: C.blue, label: "top-1 BN ensemble" },
        { x: 760, c: C.orange, label: "status in 2015" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) bars[i].setAttribute("width", rows[i].v / 7 * 420 * ease(clamp((t - 0.1 - i * 0.1) / 0.35, 0, 1)));
          for (i = 0; i < vls.length; i++) vls[i].setAttribute("opacity", clamp((t - 0.55 - i * 0.06) / 0.12, 0, 1));
          cnt.set(t > 0.85 ? ["4.9", "20.1", "SOTA"] : ["", "", ""]);
        }
      };
    });

  /* ============ mount ============ */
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
    TX(svg, 40, 54, "BatchNorm: fix the input distribution", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Normalize per mini-batch, rescale with learned gamma/beta: trains 14x faster, tolerates 30x lr", { "font-size": 17, fill: C.sub });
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