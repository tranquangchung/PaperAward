/* denoising-dae-interspeech2013 — animated explainer for Lu, Tsao, Matsuda,
 * Hori, Interspeech 2013, "Speech Enhancement Based on Deep Denoising
 * Autoencoder" (DOI 10.21437/Interspeech.2013-130).
 * Scenes: 1 clean-only vs denoising training; 2 one AE layer; 3 greedy
 * layer-wise stacking; 4 fine tuning; 5 test-time filter + criteria;
 * 6 headline PESQ bars vs MMSE.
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

  /* heat strip: deterministic pseudo-spectrum of n cells */
  function heatStrip(g, x, y, n, kind, cw, ch) {
    cw = cw || 14; ch = ch || 26;
    var warm = [C.red, C.orange, "#e8c547", "#f77f00"];
    var cool = [C.blue, C.grey, "#274060", "#31608a"];
    var cols = kind === "clean" ? warm : kind === "noisy" ? cool : [C.teal, C.blue, C.purple, "#1f7a5e"];
    var cells = [];
    for (var i = 0; i < n; i++) {
      var v = (i * 7 + (kind === "clean" ? 3 : kind === "noisy" ? 5 : 1)) % 4;
      cells.push(S("rect", { x: x + i * cw, y: y, width: cw - 2, height: ch, fill: cols[v], rx: 1 }, g));
    }
    return cells;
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

  /* ============ scene 1 — what changes: the training target ============ */
  step("Step 1: The previous deep autoencoder was trained on clean speech only, so it encoded clean statistics and never saw noise. This paper changes the target: noisy patches in, clean patches out, on pairs aligned at identical time locations - the network now learns the speech-vs-noise contrast.",
    "Denoising = noisy input, clean output",
    function (g) {
      /* column A */
      TX(g, 70, 140, "before: clean-only DAE", { "font-size": 18, "font-weight": 700, fill: C.sub });
      heatStrip(g, 80, 160, 16, "clean");
      TX(g, 80, 208, "clean speech x", { "font-size": 13, fill: C.dim });
      S("rect", { x: 120, y: 226, width: 160, height: 44, fill: "none", stroke: C.grey, "stroke-width": 2, rx: 8 }, g);
      TX(g, 200, 253, "DAE", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 200, 204, 200, 222, C.dim);
      arrow(g, 200, 274, 200, 296, C.dim);
      heatStrip(g, 80, 300, 16, "clean");
      TX(g, 80, 348, "clean again: statistics of", { "font-size": 14, fill: C.sub });
      TX(g, 80, 368, "speech only, no noise seen", { "font-size": 14, fill: C.sub });
      var inset = S("g", { opacity: 0 }, g);
      heatStrip(inset, 80, 392, 16, "noisy", 14, 18);
      TX(inset, 320, 406, "at test time, noise", { "font-size": 13, fill: C.red });
      TX(inset, 320, 424, "enters the code anyway", { "font-size": 13, fill: C.red });
      /* column B */
      TX(g, 540, 140, "this paper: denoising DAE", { "font-size": 18, "font-weight": 700, fill: C.teal });
      heatStrip(g, 550, 160, 16, "noisy");
      TX(g, 550, 208, "noisy speech y", { "font-size": 13, fill: C.dim });
      S("rect", { x: 590, y: 226, width: 160, height: 44, fill: "none", stroke: C.teal, "stroke-width": 2, rx: 8 }, g);
      TX(g, 670, 247, "DAE trained on", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 670, 264, "(y, x) pairs", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      arrow(g, 670, 204, 670, 222, C.teal);
      arrow(g, 670, 274, 670, 296, C.teal);
      heatStrip(g, 550, 300, 16, "clean");
      TX(g, 550, 348, "output chases the clean target:", { "font-size": 14, fill: C.sub });
      TX(g, 550, 368, "the gap y-x is the contrast", { "font-size": 14, fill: C.sub });
      TX(g, 550, 396, "it learns", { "font-size": 14, fill: C.ink });
      TX(g, 624, 396, "speech minus noise", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          inset.setAttribute("opacity", fade(t, 0.35, 0.7));
        }
      };
    });

  /* ============ scene 2 — one denoising autoencoder layer ============ */
  step("Step 2: One layer is a one-hidden-layer autoencoder: the noisy patch is encoded nonlinearly as h(y)=sigma(W1 y + b) and decoded linearly toward the clean patch as x-hat = W2 h + c, with tied weights and weight decay. The loss is the squared error to the clean target.",
    "h(y) = sigma(W1 y + b);  x-hat = W2 h(y) + c",
    function (g) {
      heatStrip(g, 60, 170, 14, "noisy", 16, 30);
      TX(g, 60, 222, "y: noisy MFP patch", { "font-size": 14, fill: C.dim });
      arrow(g, 292, 185, 330, 185, C.dim);
      S("rect", { x: 334, y: 150, width: 190, height: 70, fill: "none", stroke: C.purple, "stroke-width": 2, rx: 10 }, g);
      TX(g, 429, 178, "encoder", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      TX(g, 429, 202, "h = sigma(W1 y + b)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var hid = [];
      for (var i = 0; i < 6; i++) hid.push(S("circle", { cx: 360 + i * 28, cy: 262, r: 10, fill: C.purple }, g));
      arrow(g, 429, 224, 429, 248, C.purple);
      TX(g, 534, 268, "hidden layer", { "font-size": 13, fill: C.dim });
      arrow(g, 429, 276, 429, 300, C.purple);
      S("rect", { x: 334, y: 304, width: 190, height: 62, fill: "none", stroke: C.blue, "stroke-width": 2, rx: 10 }, g);
      TX(g, 429, 330, "decoder (linear)", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      TX(g, 429, 352, "x-hat = W2 h + c", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 528, 335, 570, 335, C.dim);
      heatStrip(g, 574, 320, 14, "mid", 16, 30);
      TX(g, 574, 372, "x-hat: reconstruction", { "font-size": 14, fill: C.dim });
      heatStrip(g, 574, 170, 14, "clean", 16, 30);
      TX(g, 574, 222, "x: clean target", { "font-size": 14, fill: C.dim });
      var err = S("line", { x1: 700, y1: 200, x2: 700, y2: 300, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 712, 246, "minimize", { "font-size": 14, fill: C.red });
      TX(g, 712, 266, "||x - x-hat||^2", { "font-size": 15, fill: C.red });
      TX(g, 60, 420, "weight decay alpha ||W||^2 (alpha = 0.0002) regularizes the layer; sparsity beta = 0;",
        { "font-size": 14, fill: C.sub });
      TX(g, 60, 444, "quasi-Newton optimizes the unconstrained objective directly - no SGD needed.",
        { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.8 - 0.6, 0, 1));
          for (var i = 0; i < 6; i++) hid[i].setAttribute("r", 4 + 6 * p * (0.7 + 0.3 * ((i % 3) / 2)));
          err.setAttribute("opacity", p);
        }
      };
    });

  /* ============ scene 3 — greedy layer-wise stacking ============ */
  step("Step 3: Depth is grown one layer at a time. The first autoencoder trains on the raw pairs (y, x); the next layer takes the hidden activations as input and trains on the transformed pairs (h(y), h(x)); repeat. Each step stays a solvable one-hidden-layer problem.",
    "Pairs transform as they pass each pretrained layer",
    function (g) {
      var xs = [90, 380, 670];
      for (var L = 0; L < 3; L++) {
        var x = xs[L];
        TX(g, x, 140, "layer " + (L + 1), { "font-size": 17, "font-weight": 700, fill: L === 0 ? C.teal : C.sub });
        heatStrip(g, x, 160, 10, L === 0 ? "noisy" : "mid", 15, 24);
        TX(g, x, 204, L === 0 ? "y (raw noisy)" : "h^(L) (hidden of layer " + L + ")", { "font-size": 12, fill: C.dim });
        S("rect", { x: x + 10, y: 220, width: 110, height: 40, fill: "none", stroke: C.purple, "stroke-width": 2, rx: 8 }, g);
        TX(g, x + 65, 245, "AE " + (L + 1), { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
        arrow(g, x + 65, 190, x + 65, 216, C.dim);
        arrow(g, x + 65, 264, x + 65, 292, C.dim);
        heatStrip(g, x, 296, 10, L === 2 ? "clean" : "mid", 15, 24);
        TX(g, x, 340, L === 0 ? "target x (clean)" : "target h^(L+1)(x)", { "font-size": 12, fill: C.dim });
        if (L < 2) arrow(g, x + 152, 176, xs[L + 1] - 8, 176, C.teal);
      }
      TX(g, 90, 392, "greedy layer-wise pretraining: every new layer sees the previous layer's hidden activations,",
        { "font-size": 15, fill: C.sub });
      TX(g, 90, 416, "and its clean partner pushed through the same layer, so no layer ever trains on raw deep features.",
        { "font-size": 15, fill: C.sub });
      TX(g, 90, 448, "each AE stays one hidden layer: greedy stacking keeps every sub-problem shallow and solvable.",
        { "font-size": 15, fill: C.teal });
      return {
        update: function (t) { }
      };
    });

  /* ============ scene 4 — fine tuning the stack ============ */
  step("Step 4: After pretraining, the whole stack is fine tuned end to end on the same noisy-clean pairs, initialized from the pretrained weights, not randomly. The objective stays squared reconstruction error plus weight decay; the paper reports 200 quasi-Newton iterations and picks the model with the smallest validation error.",
    "init = pretrained weights; joint tuning on (y, x)",
    function (g) {
      var layers = [];
      for (var i = 0; i < 3; i++) {
        layers.push(S("rect", { x: 110, y: 160 + i * 80, width: 200, height: 56, fill: "none", stroke: C.teal, "stroke-width": 2, rx: 10 }, g));
        TX(g, 210, 193 + i * 80, "layer " + (i + 1) + " (hidden 300-500)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        if (i < 2) arrow(g, 210, 220 + i * 80, 210, 236 + i * 80, C.teal);
      }
      TX(g, 60, 130, "y", { "font-size": 15, fill: C.dim });
      arrow(g, 70, 140, 100, 170, C.dim);
      TX(g, 186, 440, "x-hat", { "font-size": 15, fill: C.dim });
      arrow(g, 210, 380, 210, 414, C.dim);
      var loop = S("path", { d: "M 320 188 C 420 160, 420 380, 320 352", fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g);
      var loopTx = TX(g, 430, 275, "all weights tuned jointly", { "font-size": 15, fill: C.orange });
      var notes = [
        ["J = L + alpha ||W||^2 stays the objective", C.ink],
        ["start: pretrained weights (not random)", C.teal],
        ["linear-search quasi-Newton optimizer", C.sub],
        ["pick the model with the smallest", C.sub],
        ["validation error on held-out patches", C.sub]
      ];
      var nt = notes.map(function (n, i) { return TX(g, 430, 310 + i * 26, n[0], { "font-size": 14, fill: n[1] }); });
      return {
        update: function (t) {
          var p = fade(t, 0.2, 0.6);
          loop.setAttribute("opacity", p);
          loopTx.setAttribute("opacity", p);
          nt.forEach(function (n, i) { n.setAttribute("opacity", fade(t, 0.35 + i * 0.1, 0.55 + i * 0.1)); });
        }
      };
    });

  /* ============ scene 5 — the DAE as a test-time filter ============ */
  step("Step 5: At test time the trained DAE is just a filter on each 40-band MFP patch: noisy patch in, enhanced patch out, then the waveform is re-synthesized by inverting the features and keeping the noisy phase. Quality is judged by three criteria: Reduct (noise removed), Dist (speech kept), and PESQ on the re-synthesized waveform.",
    "DAE = patch filter; phase stays noisy",
    function (g) {
      heatStrip(g, 50, 180, 8, "noisy", 15, 30);
      TX(g, 50, 232, "noisy patch", { "font-size": 13, fill: C.dim });
      arrow(g, 176, 195, 206, 195, C.dim);
      S("rect", { x: 210, y: 156, width: 150, height: 78, fill: "none", stroke: C.teal, "stroke-width": 2, rx: 10 }, g);
      TX(g, 285, 188, "trained DAE", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 285, 210, "(3 layers deep)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 364, 195, 394, 195, C.dim);
      heatStrip(g, 398, 180, 8, "mid", 15, 30);
      TX(g, 398, 232, "enhanced MFP", { "font-size": 13, fill: C.dim });
      arrow(g, 524, 195, 554, 195, C.dim);
      S("rect", { x: 558, y: 164, width: 150, height: 62, fill: "none", stroke: C.blue, "stroke-width": 2, rx: 10 }, g);
      TX(g, 633, 190, "inverse transform", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, 633, 210, "+ noisy phase", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      arrow(g, 712, 195, 742, 195, C.dim);
      var wave = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var pts = [];
      for (var i = 0; i <= 60; i++) {
        var x = 748 + i * 2.6;
        var y = 195 - 26 * Math.sin(i * 0.55) * (0.4 + 0.6 * Math.abs(Math.sin(i * 0.13)));
        pts.push((i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1));
      }
      wave.setAttribute("d", pts.join(" "));
      TX(g, 748, 240, "enhanced waveform", { "font-size": 13, fill: C.dim });
      var cards = [
        ["Reduct", "higher = more noise removed", C.teal],
        ["Dist", "lower = less speech distorted", C.red],
        ["PESQ", "-0.5 to 4.5, perceptual MOS-like", C.orange]
      ];
      cards.forEach(function (c, i) {
        var cx = 60 + i * 290;
        S("rect", { x: cx, y: 300, width: 260, height: 84, fill: "none", stroke: C.line, "stroke-width": 1.5, rx: 10 }, g);
        TX(g, cx + 20, 332, c[0], { "font-size": 18, "font-weight": 700, fill: c[2] });
        TX(g, cx + 20, 360, c[1], { "font-size": 14, fill: C.sub });
      });
      TX(g, 60, 424, "evaluation: 50 held-out utterances, factory and car noise at 0 / 5 / 10 dB SNR;",
        { "font-size": 14, fill: C.sub });
      TX(g, 60, 448, "80k training patches (350 utterances), 40-band MFP features, 16 ms frames.",
        { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          wave.setAttribute("opacity", fade(t, 0.4, 0.8));
        }
      };
    });

  /* ============ scene 6 — headline: DAE vs MMSE ============ */
  step("Step 6: The headline result. On factory noise the denoising DAE beats the MMSE+IMCRA baseline at every SNR - PESQ 2.82 vs 1.22 at 0 dB, 3.19 vs 1.73 at 5 dB, and 3.39 vs 2.15 at 10 dB - and it keeps winning in car noise too (4.18 vs 3.17 at 10 dB). More depth keeps helping: 3 layers reach PESQ 3.61 with Dist 0.40 dB.",
    "DAE beats MMSE+IMCRA at every SNR",
    function (g) {
      var base = 380, SC = 55, bw = 46;
      var groups = [
        { cx: 180, mmse: 1.22, dae: 2.82, lab: "SNR 0 dB" },
        { cx: 430, mmse: 1.73, dae: 3.19, lab: "SNR 5 dB" },
        { cx: 680, mmse: 2.15, dae: 3.39, lab: "SNR 10 dB" }
      ];
      S("line", { x1: 80, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 80, 140, "PESQ, factory noise: MMSE+IMCRA vs denoising DAE (Table 10)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var bars = [];
      groups.forEach(function (gr) {
        var hm = gr.mmse * SC, hd = gr.dae * SC;
        var b1 = S("rect", { x: gr.cx - bw - 4, y: base, width: bw, height: 0, fill: C.grey, rx: 3 }, g);
        var b2 = S("rect", { x: gr.cx + 4, y: base, width: bw, height: 0, fill: C.teal, rx: 3 }, g);
        var v1 = TX(g, gr.cx - bw / 2 - 4, base - 8, gr.mmse.toFixed(2), { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
        var v2 = TX(g, gr.cx + bw / 2 + 4, base - 8, gr.dae.toFixed(2), { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
        TX(g, gr.cx, base + 24, gr.lab, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        bars.push({ b1: b1, b2: b2, hm: hm, hd: hd, v1: v1, v2: v2, gr: gr });
      });
      TX(g, 80, 444, "MMSE", { "font-size": 14, fill: C.sub });
      S("rect", { x: 140, y: 432, width: 16, height: 14, fill: C.grey, rx: 2 }, g);
      TX(g, 170, 444, "DAE", { "font-size": 14, fill: C.sub });
      S("rect", { x: 215, y: 432, width: 16, height: 14, fill: C.teal, rx: 2 }, g);
      var cnt = makeCounters(g, [
        { x: 480, c: C.teal, label: "DAE PESQ, factory 10 dB (MMSE: 2.15)" },
        { x: 780, c: C.orange, label: "Dist dB, depth 3 (Table 6)" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.9 - 0.35, 0, 1));
          bars.forEach(function (b) {
            var h1 = b.hm * p, h2 = b.hd * p;
            b.b1.setAttribute("height", h1); b.b1.setAttribute("y", base - h1);
            b.b2.setAttribute("height", h2); b.b2.setAttribute("y", base - h2);
            b.v1.setAttribute("y", base - h1 - 8);
            b.v2.setAttribute("y", base - h2 - 8);
            b.v1.setAttribute("opacity", p); b.v2.setAttribute("opacity", p);
          });
          var c = ease(clamp(t * 2.2 - 1.2, 0, 1));
          cnt.set([(3.39 * c).toFixed(2), (0.40 * c).toFixed(2)]);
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
    TX(svg, 40, 54, "Speech Enhancement by Denoising", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lu et al., Interspeech 2013 — can a deep autoencoder trained on noisy-clean pairs beat MMSE?",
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