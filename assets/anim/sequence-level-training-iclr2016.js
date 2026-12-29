/* sequence-level-training-iclr2016.js — animation for "Sequence Level Training with
   Recurrent Neural Networks" (MIXER) — Ranzato, Chopra, Auli, Zaremba — ICLR 2016
   6 scenes: exposure bias -> REINFORCE -> MIXER annealing -> schedule -> Fig. 5 bars
   -> headline. Engine copied from perceptual-losses-eccv2016.js */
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

  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
    return {
      title: TX(g, x + 14, y + 26, "", { "font-size": 15, "font-weight": 700, fill: color }),
      line: function (i, str, attrs) {
        return TX(g, x + 14, y + 52 + i * 22, str, Object.assign({ "font-size": 14, fill: C.sub }, attrs || {}));
      }
    };
  }

  /* ================= Scene 1 — exposure bias (Fig. 1) ================= */
  step("Step 1: The problem. XENT training clamps every input to the ground-truth word, so the model only ever continues a perfect prefix. At test time the inputs are its OWN predictions - a distribution it never trained on - and one early mistake compounds.",
    "Fig. 1: training inputs are ground truth (top); test inputs are the model's own predictions (bottom)",
    function (g) {
      TX(g, 40, 124, "Exposure bias: trained on perfect prefixes, tested on own errors", { "font-size": 20, "font-weight": 800, fill: C.ink });
      function lane(y, lab, labCol, words, wrong, loss) {
        TX(g, 60, y - 14, lab, { "font-size": 15, "font-weight": 800, fill: labCol });
        for (var i = 0; i < 4; i++) {
          var bad = wrong && i >= wrong;
          var col = bad ? C.red : C.teal;
          S("rect", { x: 60 + i * 150, y: y, width: 120, height: 52, rx: 8, fill: "none", stroke: col, "stroke-width": 1.8 }, g);
          TX(g, 78 + i * 150, y + 32, words[i], { "font-size": 15, "font-weight": 700, fill: bad ? C.red : C.ink });
          if (i < 3) {
            S("path", { d: "M " + (180 + i * 150) + " " + (y + 26) + " L " + (208 + i * 150) + " " + (y + 26), fill: "none", stroke: C.dim, "stroke-width": 2 });
            S("path", { d: "M " + (200 + i * 150) + " " + (y + 20) + " L " + (208 + i * 150) + " " + (y + 26) + " L " + (200 + i * 150) + " " + (y + 32), fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
          }
        }
        if (loss) {
          S("ellipse", { cx: 700, cy: y + 26, rx: 66, ry: 30, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
          TX(g, 664, y + 32, loss, { "font-size": 15, "font-weight": 800, fill: C.red });
        }
      }
      lane(170, "TRAIN — XENT: inputs clamped to ground truth", C.teal, ["w₁", "the", "cat", "slept"], 0, "XENT");
      var wrongTx = TX(g, 210, 262, "one wrong word...", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      lane(320, "TEST — generation: inputs are the model's own words wᵍ", C.orange, ["w₁", "the", "dog", "ran"], 2, "argmax");
      var wrongTx2 = TX(g, 360, 412, "error feeds itself forward", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var n1 = TX(g, 60, 462, "The model has never seen the state 'my previous prediction was wrong' — that is exposure bias.", { "font-size": 15, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          wrongTx.setAttribute("opacity", clamp((e - 0.4) / 0.2, 0, 1));
          wrongTx2.setAttribute("opacity", clamp((e - 0.6) / 0.2, 0, 1));
          n1.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
        }
      };
    });

  /* ================= Scene 2 — REINFORCE ================= */
  step("Step 2: REINFORCE. Sample the whole sequence from the model, score the finished sentence with the test metric (BLEU), then push up every sampled word in proportion to (r - r̄). The baseline r̄ - a linear regressor on hidden states, trained with MSE and never backpropagated - keeps the single-sample gradient from exploding.",
    "Eq. 11: the gradient of every sampled step is the advantage (r − r̄) times (p − 1(w))",
    function (g) {
      TX(g, 40, 124, "REINFORCE: sample, score the whole sequence, push up what worked", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var xs = [90, 260, 430, 600];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: xs[i], y: 160, width: 130, height: 56, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.8 }, g);
        TX(g, xs[i] + 14, 194, "RNN  h" + (i + 2), { "font-size": 15, "font-weight": 700, fill: C.blue });
        S("rect", { x: xs[i] + 20, y: 250, width: 90, height: 40, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 1.8 }, g);
        TX(g, xs[i] + 36, 276, "sample", { "font-size": 13, "font-weight": 700, fill: C.orange });
        TX(g, xs[i] + 24, 330, "w" + (i + 1) + "ᵍ ~ p(·)", { "font-size": 15, "font-weight": 700, fill: C.ink });
        if (i < 3) S("path", { d: "M " + (xs[i] + 130) + " 188 L " + xs[i + 1] + " 188", fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
        S("path", { d: "M " + (xs[i] + 65) + " 236 L " + (xs[i] + 65) + " 250", fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
      }
      S("ellipse", { cx: 830, cy: 270, rx: 78, ry: 40, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 782, 264, "reward r =", { "font-size": 15, "font-weight": 800, fill: C.teal });
      TX(g, 782, 288, "BLEU / ROUGE", { "font-size": 13, "font-weight": 700, fill: C.teal });
      S("path", { d: "M 740 300 L 752 272", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var gr = [];
      for (var j = 0; j < 4; j++) {
        var p = S("path", { d: "M " + (xs[j] + 65) + " 350 C " + (xs[j] + 65) + " 390 " + (xs[j] + 40) + " 400 " + (xs[j] + 30) + " 415", fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g);
        gr.push(p);
      }
      var gt = TX(g, 90, 430, "gradient on sampled words: (r − r̄) (p(w) − 1(wᵍ))   [Eq. 11]", { "font-size": 16, "font-weight": 800, fill: C.red, opacity: 0 });
      var bl1 = TX(g, 620, 350, "r̄: linear regressor on hidden states", { "font-size": 13, fill: C.dim, opacity: 0 });
      var bl2 = TX(g, 620, 370, "MSE-trained; no backprop into the RNN", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          gr.forEach(function (p, i) { p.setAttribute("opacity", clamp((e - 0.45 - i * 0.08) / 0.15, 0, 1)); });
          gt.setAttribute("opacity", clamp((e - 0.6) / 0.2, 0, 1));
          bl1.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
          bl2.setAttribute("opacity", clamp((e - 0.8) / 0.2, 0, 1));
        }
      };
    });

  /* ================= Scene 3 — MIXER annealing (Fig. 4) ================= */
  step("Step 3: MIXER. Each training round splits the sequence in two: the first s steps are teacher-forced with XENT (blue), the rest are sampled from the model and rewarded (orange). After every round s shrinks, so the model practices on its own errors only once it is strong enough to survive them.",
    "Fig. 4: XENT on the first s steps, REINFORCE on the rest — s anneals from T down to 1",
    function (g) {
      TX(g, 40, 124, "MIXER: hand the model more of its own predictions every round", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { y: 160, s: 5, lab: "round 1   s = T − 1", note: "almost all teacher-forced" },
        { y: 258, s: 3, lab: "round 2   s = T − 1 − Δ", note: "more sampled steps" },
        { y: 356, s: 1, lab: "round 3   s = 1", note: "one forced step, rest sampled" }
      ];
      var gs = [];
      rows.forEach(function (r) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 60, r.y - 12, r.lab, { "font-size": 15, "font-weight": 800, fill: C.ink });
        for (var i = 0; i < 6; i++) {
          var forced = i < r.s;
          S("rect", { x: 60 + i * 108, y: r.y, width: 92, height: 48, rx: 8, fill: "none", stroke: forced ? C.blue : C.orange, "stroke-width": 1.8 }, grp);
          TX(grp, 74 + i * 108, r.y + 30, forced ? "XENT" : "sample", { "font-size": 13, "font-weight": 700, fill: forced ? C.blue : C.orange });
        }
        TX(grp, 716, r.y + 30, r.note, { "font-size": 13, fill: C.dim });
        gs.push(grp);
      });
      var ar = S("path", { d: "M 905 215 L 905 340 M 897 328 L 905 342 L 913 328", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var n1 = TX(g, 60, 440, "Every sequence is scored at the end (BLEU/ROUGE) — REINFORCE sends reward back through the samplers.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 468, "When s = 1 the model is trained exactly as it is tested: greedy generation from its own predictions.", { "font-size": 15, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.2) / 0.25, 0, 1)); });
          ar.setAttribute("opacity", clamp((e - 0.55) / 0.2, 0, 1));
          n1.setAttribute("opacity", clamp((e - 0.7) / 0.15, 0, 1));
          n2.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        }
      };
    });
  /* ================= Scene 4 — schedule (Table 2) ================= */
  step("Step 4: The recipe in practice (Table 2). First NXENT epochs of plain XENT — from random, REINFORCE never converges. Then NXE+R rounds with s shrinking by Δ each. Best settings: summarization 20 / 5 / 2, translation 25 / 5 / 3, captioning 20 / 5 / 2.",
    "Table 2: (NXENT, NXE+R, Δ) per task — blue = XENT epochs, orange = annealed rounds",
    function (g) {
      TX(g, 40, 124, "The schedule: XENT epochs first, then shrinking-s rounds", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { lab: "Summarization", nx: 20, r: 5, d: 2 },
        { lab: "Translation", nx: 25, r: 5, d: 3 },
        { lab: "Captioning", nx: 20, r: 5, d: 2 }
      ];
      var bars = [];
      rows.forEach(function (r, ri) {
        var y = 170 + ri * 96;
        TX(g, 60, y + 20, r.lab, { "font-size": 16, "font-weight": 800, fill: C.ink });
        TX(g, 60, y + 44, "NXE+R = " + r.r + ",  Δ = " + r.d, { "font-size": 13, fill: C.dim });
        var bw = r.nx * 5.4;
        var b1 = S("rect", { x: 260, y: y, width: 0, height: 34, rx: 5, fill: C.blue }, g);
        var t1 = TX(g, 268, y + 23, "epochs", { "font-size": 14, "font-weight": 800, fill: "#04231c", opacity: 0 });
        var t2 = TX(g, 260 + bw + 10, y + 23, "XENT " + r.nx, { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
        var rb = [];
        for (var j = 0; j < r.r; j++) {
          var rx = 260 + bw + 130 + j * 34;
          var b = S("rect", { x: rx, y: y, width: 0, height: 34, rx: 5, fill: C.orange }, g);
          rb.push(b);
        }
        var t3 = TX(g, 260 + bw + 122, y + 62, "then " + r.r + " rounds:  s = T, T−Δ, T−2Δ … 1", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 });
        bars.push({ b1: b1, bw: bw, t1: t1, t2: t2, t3: t3, rb: rb });
      });
      var n1 = TX(g, 60, 470, "Plain REINFORCE from a random policy never converged on any task — the XENT warm-up is not optional.", { "font-size": 15, fill: C.red, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var ph = clamp((e - i * 0.15) / 0.3, 0, 1);
            b.b1.setAttribute("width", b.bw * ph);
            b.t1.setAttribute("opacity", ph > 0.85 ? 1 : 0);
            b.t2.setAttribute("opacity", clamp((ph - 0.85) / 0.15, 0, 1));
            b.rb.forEach(function (rb, j) {
              var ph2 = clamp((e - i * 0.15 - 0.25 - j * 0.04) / 0.15, 0, 1);
              rb.setAttribute("width", 26 * ph2);
            });
            b.t3.setAttribute("opacity", clamp((e - i * 0.15 - 0.5) / 0.2, 0, 1));
          });
          n1.setAttribute("opacity", clamp((e - 0.75) / 0.2, 0, 1));
        }
      };
    });

  /* ================= Scene 5 — Fig. 5 results ================= */
  step("Step 5: The head-to-head (Fig. 5), all with greedy decoding. MIXER wins every task: ROUGE-2 16.22 vs 13.01 for XENT on summarization, BLEU-4 20.73 vs 20.12 on translation, BLEU-4 29.16 vs 28.16 on captioning — while DAD and E2E only fix the inputs, never the loss.",
    "Fig. 5: greedy-generation scores — XENT grey, DAD purple, E2E blue, MIXER teal",
    function (g) {
      TX(g, 40, 124, "Greedy decoding: MIXER beats every baseline on all three tasks", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var groups = [
        { lab: "Summarization (ROUGE-2)", vals: [13.01, 12.18, 12.78, 16.22], max: 20 },
        { lab: "Translation (BLEU-4)", vals: [17.74, 20.12, 17.77, 20.73], max: 24 },
        { lab: "Captioning (BLEU-4)", vals: [27.8, 28.16, 26.42, 29.16], max: 34 }
      ];
      var cols = [C.grey, C.purple, C.blue, C.teal];
      var names = ["XENT", "DAD", "E2E", "MIXER"];
      var base = 430, bars = [];
      groups.forEach(function (gp, gi) {
        var gx = 90 + gi * 290;
        TX(g, gx, 158, gp.lab, { "font-size": 14, "font-weight": 800, fill: C.ink });
        S("line", { x1: gx - 14, y1: base, x2: gx + 240, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
        gp.vals.forEach(function (v, vi) {
          var bx = gx + vi * 62;
          var bh = 230 * v / gp.max;
          var bar = S("rect", { x: bx, y: base, width: 48, height: 0, rx: 4, fill: cols[vi] }, g);
          var tv = TX(g, bx, base, "", { "font-size": 13, "font-weight": 800, fill: vi === 3 ? C.teal : C.sub });
          TX(g, bx + 4, base + 22, names[vi], { "font-size": 12.5, "font-weight": vi === 3 ? 800 : 400, fill: vi === 3 ? C.teal : C.dim });
          bars.push({ bar: bar, tv: tv, v: v, bh: bh, bx: bx });
        });
      });
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, i) {
            var ph = clamp((e - (i % 4) * 0.08 - Math.floor(i / 4) * 0.12) / 0.35, 0, 1);
            var h = b.bh * ph;
            b.bar.setAttribute("height", h);
            b.bar.setAttribute("y", base - h);
            b.tv.setAttribute("y", base - h - 8);
            b.tv.setAttribute("x", b.bx + (b.v >= 10 ? 2 : -2));
            b.tv.textContent = ph > 0.9 ? String(b.v) : "";
          });
        }
      };
    });

  /* ================= Scene 6 — headline ================= */
  step("Step 6: Headline. Train the decoder on the metric you are evaluated with: greedy MIXER outscores beam-searched baselines on two of three tasks at 10× less decoding cost. This recipe — pretrain, then REINFORCE on the test metric — is the direct ancestor of RLHF for language models.",
    "Ranzato, Chopra, Auli, Zaremba — ICLR 2016 — sequence-level training born here",
    function (g) {
      TX(g, 40, 124, "What training on the test metric bought", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var tiles = [
        { x: 45, big: "16.22", lab: "ROUGE-2 summarization", sub: "vs 13.01 XENT (Fig. 5)", col: C.teal },
        { x: 277, big: "20.73", lab: "BLEU-4 translation", sub: "vs 20.12 DAD (Fig. 5)", col: C.blue },
        { x: 509, big: "29.16", lab: "BLEU-4 captioning", sub: "vs 28.16 DAD (Fig. 5)", col: C.purple },
        { x: 741, big: "≥ 10×", lab: "cheaper than beam-10", sub: "greedy > beam (Fig. 6)", col: C.orange }
      ];
      var gs = [];
      tiles.forEach(function (tl) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: tl.x, y: 170, width: 210, height: 170, rx: 14, fill: "none", stroke: tl.col, "stroke-width": 2 }, grp);
        TX(grp, tl.x + 20, 240, tl.big, { "font-size": 38, "font-weight": 800, fill: tl.col });
        TX(grp, tl.x + 20, 274, tl.lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(grp, tl.x + 20, 300, tl.sub, { "font-size": 12.5, fill: C.sub });
        gs.push(grp);
      });
      var note = TX(g, 45, 404, "One idea — optimize the sequence, not the next word — flows from MIXER through policy gradients to today's RLHF.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 45, 432, "And match the reward to the metric: BLEU-trained MIXER gains BLEU (+9.32), not ROUGE (Fig. 8).", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.18) / 0.28, 0, 1)); });
          note.setAttribute("opacity", clamp((e - 0.7) / 0.2, 0, 1));
          note2.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        }
      };
    });

  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Sequence Level Training with RNNs (MIXER)", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ranzato, Chopra, Auli, Zaremba — ICLR 2016 — optimize the sequence, not the next word", { "font-size": 17, fill: C.sub });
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