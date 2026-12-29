/* asp-interspeech2018 — animated explainer for Okabe, Koshinaka, Shinoda,
 * Interspeech 2018, "Attentive Statistics Pooling for Deep Speaker Embedding"
 * (DOI 10.21437/Interspeech.2018-993).
 * Scenes: 1 the three-block embedding pipeline; 2 what a plain mean loses;
 * 3 attention scores every frame; 4 two statistics from one weight;
 * 5 one loss trains everything; 6 headline EER bars on SRE12 + VoxCeleb.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* row of n frame cells; weights (0..1) tint cells and return bar list */
  function frameRow(g, x, y, n, cw, ch, weights) {
    var cells = [], bars = [];
    for (var i = 0; i < n; i++) {
      var w = weights ? weights[i] : 0;
      var fill = weights ? (w > 0.2 ? C.teal : w > 0.08 ? "#1f7a5e" : C.grey) : C.grey;
      cells.push(S("rect", { x: x + i * (cw + 4), y: y, width: cw, height: ch, fill: fill, rx: 2 }, g));
      if (weights) {
        bars.push(S("rect", { x: x + i * (cw + 4), y: y + ch + 6, width: cw, height: 0, fill: C.teal, rx: 1 }, g));
      }
    }
    return { cells: cells, bars: bars };
  }
  function arrow(g, x1, y1, x2, y2, col) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, g);
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }

  function makeCounters(parent, defs) {
    var g = S("g", {}, parent);
    var bigs = defs.map(function (d) {
      var t = TX(g, d.x, 442, "0", { "font-size": 38, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
      TX(g, d.x, 468, d.label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return t;
    });
    return {
      set: function (vals) { bigs.forEach(function (b, i) { b.textContent = vals[i]; }); },
      hide: function (v) { bigs[v].textContent = ""; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ SCENE 1: the embedding pipeline ============ */
  step("A speaker embedding net has three blocks; this paper changes only the middle one.",
    "Okabe, Koshinaka, Shinoda — Interspeech 2018",
    function (g) {
      var b1 = box(g, 50, 190, 170, 64, ["Acoustic features", "x1 ... xT"]);
      var b2 = box(g, 270, 190, 160, 64, ["TDNN", "frame-level h1...hT"]);
      var b3 = box(g, 480, 182, 180, 80, ["Pooling layer", "(the change)", ""], C.teal);
      var b4 = box(g, 710, 190, 140, 64, ["FC layers", "512-d y"]);
      var a1 = arrow(g, 224, 222, 266, 222);
      var a2 = arrow(g, 434, 222, 476, 222, C.teal);
      var a3 = arrow(g, 664, 222, 706, 222);
      var out = TX(g, 862, 228, "Speaker", { "font-size": 15, fill: C.sub });
      TX(g, 862, 248, "IDs", { "font-size": 15, fill: C.sub });
      var n1 = TX(g, 90, 330, "The Kaldi x-vector front end and back end stay exactly as they are;", { "font-size": 16 });
      var n2 = TX(g, 90, 360, "only the pooling layer changes: T variable-length frames become one fixed vector y.", { "font-size": 16 });
      var n3 = TX(g, 90, 400, "Training: cross-entropy over speaker IDs; the bottleneck activation is the embedding.", { "font-size": 16, fill: C.dim });
      var pulse = S("rect", { x: 480, y: 182, width: 180, height: 80, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1, opacity: 0 }, g);
      return {
        update: function (t) {
          var f1 = fade(t, 0, 0.2), f2 = fade(t, 0.15, 0.35), f3 = fade(t, 0.3, 0.5), f4 = fade(t, 0.45, 0.65);
          b1.forEach(function (e) { e.setAttribute("opacity", f1); });
          b2.forEach(function (e) { e.setAttribute("opacity", f2); });
          b3.forEach(function (e) { e.setAttribute("opacity", f3); });
          b4.forEach(function (e) { e.setAttribute("opacity", f4); });
          a1.setAttribute("opacity", f2); a2.setAttribute("opacity", f3); a3.setAttribute("opacity", f4);
          out.setAttribute("opacity", f4);
          n1.setAttribute("opacity", fade(t, 0.55, 0.7));
          n2.setAttribute("opacity", fade(t, 0.65, 0.8));
          n3.setAttribute("opacity", fade(t, 0.75, 0.9));
          pulse.setAttribute("opacity", 0.5 * fade(t, 0.4, 0.6) * (0.6 + 0.4 * Math.sin(t * 20)));
        }
      };
    });

  /* ============ SCENE 2: what a plain mean loses ============ */
  step("Same frames, two summaries: the mean says what the voice averages to; the std says how it varies.",
    "Statistics pooling: mu and sigma over frame-level features",
    function (g) {
      TX(g, 90, 140, "average pooling", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var L = frameRow(g, 90, 170, 10, 28, 40, null);
      TX(g, 90, 250, "mu = mean of all T frames", { "font-size": 16 });
      TX(g, 90, 280, "silence and noise vote like speech", { "font-size": 15, fill: C.red });
      S("line", { x1: 470, y1: 120, x2: 470, y2: 310, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 520, 140, "attentive statistics pooling", { "font-size": 18, "font-weight": 700, fill: C.teal });
      var wts = [0.05, 0.08, 0.35, 0.3, 0.06, 0.04, 0.05, 0.03, 0.02, 0.01];
      var R = frameRow(g, 520, 170, 10, 28, 40, wts);
      TX(g, 520, 296, "weighted mean + weighted std", { "font-size": 16, fill: C.teal });
      TX(g, 520, 322, "weights alpha_t show which frames mattered", { "font-size": 15 });
      var n1 = TX(g, 90, 380, "The standard deviation sees the whole utterance in one closed-form statistic -", { "font-size": 16 });
      var n2 = TX(g, 90, 410, "far longer context than an LSTM, whose effective reach is ~100 frames (~1 s).", { "font-size": 16 });
      return {
        update: function (t) {
          var f = fade(t, 0, 0.3);
          L.cells.forEach(function (e, i) { e.setAttribute("opacity", fade(t, i * 0.02, i * 0.02 + 0.2)); });
          R.cells.forEach(function (e, i) { e.setAttribute("opacity", fade(t, 0.2 + i * 0.02, 0.4 + i * 0.02)); });
          R.bars.forEach(function (e, i) {
            var gr = fade(t, 0.4 + i * 0.02, 0.6 + i * 0.02);
            e.setAttribute("height", 46 * wts[i] * gr / 0.35);
          });
          n1.setAttribute("opacity", fade(t, 0.65, 0.8));
          n2.setAttribute("opacity", fade(t, 0.75, 0.9));
        }
      };
    });

  /* ============ SCENE 3: attention scores every frame ============ */
  step("A 64-unit attention network scores each frame; softmax turns scores into weights that sum to 1.",
    "e_t = v^T f(W h_t + b) + k,   alpha_t = exp(e_t) / sum_tau exp(e_tau)",
    function (g) {
      TX(g, 90, 140, "e_t = v" + "ᵀ" + " f(W h_t + b) + k", { "font-size": 20, fill: C.ink });
      TX(g, 90, 175, "alpha_t = exp(e_t) / sum_tau exp(e_tau)", { "font-size": 20, fill: C.ink });
      var n = 12, x0 = 90, cw = 44;
      var raw = [0.2, 0.3, 0.9, 0.8, 0.25, 0.15, 0.2, 0.1, 0.08, 0.05, 0.03, 0.02];
      var sm = [0.04, 0.06, 0.3, 0.27, 0.07, 0.05, 0.06, 0.03, 0.03, 0.02, 0.02, 0.01];
      TX(g, x0, 225, "raw scores e_t", { "font-size": 15 });
      var rawBars = raw.map(function (v, i) {
        return S("rect", { x: x0 + i * (cw + 6), y: 285 - v * 50, width: cw, height: v * 50, fill: C.orange, rx: 1 }, g);
      });
      S("line", { x1: x0 - 6, y1: 286, x2: x0 + n * (cw + 6), y2: 286, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, x0, 320, "softmax weights alpha_t", { "font-size": 15 });
      var smBars = sm.map(function (v, i) {
        return S("rect", { x: x0 + i * (cw + 6), y: 380 - v * 50 * 2.6, width: cw, height: v * 50 * 2.6, fill: C.teal, rx: 1 }, g);
      });
      S("line", { x1: x0 - 6, y1: 381, x2: x0 + n * (cw + 6), y2: 381, stroke: C.line, "stroke-width": 1 }, g);
      var notes = [
        TX(g, 700, 225, "one hidden layer of 64 units,", { "font-size": 15 }),
        TX(g, 700, 250, "ReLU + batch norm, then a linear", { "font-size": 15 }),
        TX(g, 700, 275, "projection to one scalar per frame", { "font-size": 15 }),
        TX(g, 700, 320, "voiced, distinctive frames get", { "font-size": 15, fill: C.teal }),
        TX(g, 700, 345, "most of the attention budget", { "font-size": 15, fill: C.teal })
      ];
      return {
        update: function (t) {
          rawBars.forEach(function (e, i) {
            var gr = fade(t, 0.1 + i * 0.03, 0.3 + i * 0.03);
            e.setAttribute("height", raw[i] * 50 * gr);
            e.setAttribute("y", 285 - raw[i] * 50 * gr);
          });
          smBars.forEach(function (e, i) {
            var gr = fade(t, 0.45 + i * 0.03, 0.65 + i * 0.03);
            e.setAttribute("height", sm[i] * 50 * 2.6 * gr);
            e.setAttribute("y", 380 - sm[i] * 50 * 2.6 * gr);
          });
          notes.forEach(function (e, i) { e.setAttribute("opacity", fade(t, 0.6 + i * 0.05, 0.75 + i * 0.05)); });
        }
      };
    });

  /* ============ SCENE 4: two statistics, one weight ============ */
  step("The same softmax weights feed both the weighted mean and the weighted standard deviation.",
    "mu-tilde = sum alpha_t h_t ;  sigma-tilde = sqrt( sum alpha_t h_t*h_t - mu-tilde*mu-tilde )",
    function (g) {
      var bm = box(g, 110, 130, 320, 84, ["weighted mean", "mu-tilde = sum_t alpha_t h_t", ""], C.teal);
      var bs = box(g, 510, 130, 360, 84, ["weighted standard deviation", "sigma-tilde = sqrt( sum_t alpha_t h_t h_t", "            - mu-tilde mu-tilde )", ""], C.teal);
      var wts = [0.05, 0.08, 0.35, 0.3, 0.06, 0.04, 0.05, 0.03];
      var R = frameRow(g, 150, 380, 8, 40, 40, wts);
      TX(g, 150, 452, "T frame-level features h_t", { "font-size": 15 });
      var am = arrow(g, 270, 372, 270, 222, C.teal);
      var as1 = arrow(g, 690, 372, 690, 222, C.teal);
      var conn = S("line", { x1: 478, y1: 372, x2: 676, y2: 372, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      var shared = TX(g, 710, 296, "same alpha_t", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      var shared2 = TX(g, 710, 320, "feeds both", { "font-size": 16, fill: C.teal });
      var note = TX(g, 380, 296, "", { "font-size": 15, fill: C.dim });
      note.textContent = "the std measures variability of";
      var noteB = TX(g, 380, 320, "exactly the frames attention selected", { "font-size": 15, fill: C.dim });
      var note2 = TX(g, 90, 470, "concatenating [mu-tilde, sigma-tilde] doubles the pooled width; the FC layers compress it to 512-d.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var f = fade(t, 0, 0.25);
          R.cells.forEach(function (e, i) { e.setAttribute("opacity", fade(t, i * 0.02, 0.15 + i * 0.02)); });
          bm.forEach(function (e) { e.setAttribute("opacity", fade(t, 0.25, 0.45)); });
          bs.forEach(function (e) { e.setAttribute("opacity", fade(t, 0.35, 0.55)); });
          am.setAttribute("opacity", fade(t, 0.45, 0.6));
          as1.setAttribute("opacity", fade(t, 0.5, 0.65));
          conn.setAttribute("opacity", fade(t, 0.5, 0.65));
          var fs = fade(t, 0.6, 0.75);
          shared.setAttribute("opacity", fs); shared2.setAttribute("opacity", fs);
          note.setAttribute("opacity", fade(t, 0.7, 0.85));
          noteB.setAttribute("opacity", fade(t, 0.7, 0.85));
          note2.setAttribute("opacity", fade(t, 0.8, 0.95));
        }
      };
    });

  /* ============ SCENE 5: one loss trains everything ============ */
  step("Everything is differentiable: one cross-entropy loss trains the TDNN, the attention and the pooling jointly.",
    "No supervision of the attention weights is needed — they emerge from the speaker-ID loss",
    function (g) {
      var b1 = box(g, 60, 170, 150, 60, ["TDNN"]);
      var b2 = box(g, 250, 170, 150, 60, ["attention"], C.orange);
      var b3 = box(g, 440, 170, 170, 60, ["ASP pooling"], C.teal);
      var b4 = box(g, 650, 170, 130, 60, ["embedding y"]);
      var b5 = box(g, 820, 170, 100, 60, ["PLDA"]);
      arrow(g, 214, 200, 246, 200); arrow(g, 404, 200, 436, 200);
      arrow(g, 614, 200, 646, 200); arrow(g, 784, 200, 816, 200);
      var bp = S("path", {
        d: "M 870 240 C 700 330, 300 330, 135 240", fill: "none",
        stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 6"
      }, g);
      var bl = TX(g, 480, 320, "cross-entropy back-propagation", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
      var n1 = TX(g, 90, 390, "The attention weights and the whole network train under the same speaker-ID loss;", { "font-size": 16 });
      var n2 = TX(g, 90, 420, "no separate supervision of which frames should matter is ever given.", { "font-size": 16 });
      var n3 = TX(g, 90, 455, "Scoring: mean subtraction, whitening, length normalization, then PLDA (512-d speaker space).", { "font-size": 15, fill: C.dim });
      var len = 700;
      bp.setAttribute("stroke-dashoffset", len);
      return {
        update: function (t) {
          var d = fade(t, 0.1, 0.7);
          bp.setAttribute("stroke-dashoffset", String(len * (1 - d)));
          bl.setAttribute("opacity", fade(t, 0.5, 0.7));
          n1.setAttribute("opacity", fade(t, 0.6, 0.75));
          n2.setAttribute("opacity", fade(t, 0.7, 0.85));
          n3.setAttribute("opacity", fade(t, 0.8, 0.95));
        }
      };
    });

  /* ============ SCENE 6: headline EER bars ============ */
  step("Attentive statistics pooling is best on both corpora: 1.47% on SRE12 CC2, 3.85% on VoxCeleb.",
    "EER (%), lower is better — Tables 1 and 3",
    function (g) {
      var base = 380, SC = 55, bw = 40, gap = 12;
      var cols = [C.grey, C.blue, C.purple, C.teal];
      var names = ["avg", "attn", "stat", "ASP"];
      var g1 = [2.57, 1.99, 1.58, 1.47], g2 = [4.70, 4.52, 4.19, 3.85];
      var bars = [], labs = [];
      function group(cx, vals) {
        var x = cx - (4 * bw + 3 * gap) / 2;
        vals.forEach(function (v, i) {
          bars.push(S("rect", { x: x + i * (bw + gap), y: base, width: bw, height: 0, fill: cols[i], rx: 2 }, g));
          labs.push(TX(g, x + i * (bw + gap) + bw / 2, 398, names[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
        });
      }
      group(180, g1);
      group(470, g2);
      TX(g, 180, 424, "SRE12 CC2 — EER (%)", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      TX(g, 470, 424, "VoxCeleb — EER (%)", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      var cnt = makeCounters(g, [
        { x: 690, c: C.teal, label: "SRE12 avg 2.57" },
        { x: 860, c: C.teal, label: "VoxCeleb stat 4.19" }
      ]);
      return {
        update: function (t) {
          bars.forEach(function (e, i) {
            var vals = i < 4 ? g1 : g2;
            var k = i % 4;
            var gr = fade(t, 0.05 + k * 0.08, 0.3 + k * 0.08);
            var h = vals[k] * SC * gr;
            e.setAttribute("height", h);
            e.setAttribute("y", base - h);
          });
          labs.forEach(function (e) { e.setAttribute("opacity", fade(t, 0.4, 0.6)); });
          var c = fade(t, 0.5, 0.9);
          cnt.set([(1.47 * c).toFixed(2), (3.85 * c).toFixed(2)]);
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Attentive Statistics Pooling", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Okabe et al., Interspeech 2018 — can attention-weighted mean + std beat plain pooling for speaker embeddings?",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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