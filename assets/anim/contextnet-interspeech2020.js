/* contextnet-interspeech2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/contextnet-interspeech2020.js"></script>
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

  /* ============ scene 1 — the problem: local kernels ============ */
  step("Step 1 — A plain CNN conv sees only its kernel: 5 frames of a ~1000-frame utterance. RNNs and attention see everything — that gap was the WER gap.",
    "the CNN-vs-RNN gap was context: a kernel-5 conv sees 5 of ~1000 frames",
    function (g) {
      var i, a = [], cnn = [], att = [], dots = mulberry32(53);
      a.push(TX(g, 60, 118, "one 10 s utterance — ~1000 frames (shown: 48)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 48; i++) cnn.push(S("rect", { x: 60 + i * 14, y: 140, width: 11, height: 16, rx: 2, fill: C.orange, "fill-opacity": 0.25 + dots() * 0.6, opacity: 0 }, g));
      var win = S("rect", { x: 60 + 20 * 14 - 3, y: 135, width: 5 * 14 + 5, height: 26, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      a.push(win);
      a.push(TX(g, 60, 186, "kernel 5: this conv knows only these 5 frames — not what was said before or after", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 48; i++) att.push(S("rect", { x: 60 + i * 14, y: 226, width: 11, height: 16, rx: 2, fill: C.grey, "fill-opacity": 0.45, opacity: 0 }, g));
      var arcs = [[2, 0], [12, 1], [36, 1], [46, 0]];
      for (i = 0; i < 4; i++) {
        var x0 = 64 + 24 * 14, x1 = 60 + arcs[i][0] * 14 + 5, mid = (x0 + x1) / 2, top = 222 - (16 + i * 8);
        a.push(S("path", { d: "M " + x0 + " 222 Q " + mid + " " + top + " " + x1 + " 222", stroke: C.blue, "stroke-width": 1.4, fill: "none", opacity: 0 }, g));
      }
      a.push(TX(g, 60, 272, "RNN / attention: every frame can relate to the whole utterance", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 300, width: 840, height: 64, rx: 10, fill: "rgba(244,88,122,0.07)", stroke: C.red, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 80, 326, "the cost: QuartzNet 11.28 vs Transformer-Transducer 5.6 test-other WER (no LM)", { "font-size": 15, fill: C.red, opacity: 0 }));
      a.push(TX(g, 80, 350, "the paper's fix: give every conv the whole utterance — squeeze-and-excitation (SE)", { "font-size": 15, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "kernel size (frames)" },
        { x: 480, c: C.orange, label: "frames per 10 s clip" },
        { x: 760, c: C.blue, label: "test-other WER, no context" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.12, 0, 1));
          for (i = 0; i < 48; i++) cnn[i].setAttribute("opacity", clamp((t - 0.1 - i * 0.004) / 0.06, 0, 1));
          for (i = 0; i < 48; i++) att[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.004) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["5", "~1000", "6.9"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — the SE module on a toy utterance ============ */
  step("Step 2 — Squeeze-and-excitation: average all frames into one vector per channel, squeeze through a C/8 bottleneck + Sigmoid into gates, multiply the gates onto every frame.",
    "squeeze → C/8 bottleneck → sigmoid gate → reweight: two tiny FC layers per block",
    function (g) {
      var i, r, a = [], cells = [];
      var vals = [[2.0, 0.0, 1.0], [1.0, 2.0, 0.0], [0.0, 1.0, 2.0], [3.0, 1.0, 1.0]];
      a.push(TX(g, 60, 122, "x — 4 frames × 3 channels (toy numbers)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (r = 0; r < 4; r++) {
        for (i = 0; i < 3; i++) {
          cells.push(S("rect", { x: 60 + i * 50, y: 140 + r * 50, width: 44, height: 44, rx: 6, fill: C.orange, "fill-opacity": 0.12 + vals[r][i] / 3 * 0.6, stroke: r === 0 ? C.teal : "none", "stroke-width": r === 0 ? 1.6 : 0, opacity: 0 }, g));
          cells.push(TX(g, 82 + i * 50, 168 + r * 50, vals[r][i].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        }
      }
      a.push(S("path", { d: "M 226 230 L 254 230 L 254 220 L 270 240 L 254 260 L 254 250 L 226 250 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 290, 122, "squeeze: mean over T", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var sq = ["ch0  1.5", "ch1  1.0", "ch2  1.0"];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 290, y: 146 + i * 52, width: 110, height: 40, rx: 7, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 345, 172 + i * 52, sq[i], { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 290, 320, "x̄ = one number per channel for the WHOLE clip", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 416 230 L 444 230 L 444 220 L 460 240 L 444 260 L 444 250 L 416 250 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 480, 122, "excite: FC → C/8 → FC → σ", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var gt = ["ch0  0.9", "ch1  0.1", "ch2  0.62"];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 480, y: 146 + i * 52, width: 110, height: 40, rx: 7, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 535, 172 + i * 52, gt[i], { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 480, 320, "learned gates θ(x) in (0,1)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 606 230 L 634 230 L 634 220 L 650 240 L 634 260 L 634 250 L 606 250 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 670, 122, "SE(frame 0) = θ ⊙ x", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var se = ["1.8", "0.0", "0.62"];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 670, y: 146 + i * 52, width: 110, height: 40, rx: 7, fill: "rgba(45,212,167,0.16)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, 725, 172 + i * 52, se[i], { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      a.push(TX(g, 670, 320, "2.0×0.9=1.8   0.0×0.1=0.0   1.0×0.62", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 366, "every frame is re-weighted by the same global gates — a local conv with utterance-level knowledge", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "FC layers in SE" },
        { x: 480, c: C.teal, label: "bottleneck width" },
        { x: 760, c: C.orange, label: "test-other WER gain (Table 3)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 24; i++) cells[i].setAttribute("opacity", clamp((t - 0.05 - Math.floor(i / 6) * 0.05 - (i % 6) * 0.008) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["2", "C/8", "29%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — inside one convolution block ============ */
  step("Step 3 — Inside a block: 5 depthwise-separable conv layers (kernel 5, BN + Swish), SE on the last conv's output, then a projected skip connection and a final activation.",
    "SE rides on the last conv of every 5-layer block; skip path keeps 23 blocks trainable",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 122, "convolution block Cᵢ (Figure 3 of the paper)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 160, width: 46, height: 56, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 83, 194, "x", { "font-size": 17, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(S("path", { d: "M 106 188 L 128 188 L 128 180 L 142 196 L 128 212 L 128 204 L 106 204 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 146, y: 150, width: 280, height: 76, rx: 10, fill: "rgba(245,166,35,0.08)", stroke: C.orange, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 286, 180, "Conv → BN → Act  ×5", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 286, 204, "depthwise separable, kernel 5, Swish", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 426 188 L 448 188 L 448 180 L 462 196 L 448 212 L 448 204 L 426 204 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 466, y: 160, width: 104, height: 56, rx: 8, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 518, 184, "SE", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      a.push(TX(g, 518, 206, "θ(x) ⊙ last", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 570 188 L 592 188 L 592 180 L 606 196 L 592 212 L 592 204 L 570 204 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("circle", { cx: 630, cy: 188, r: 17, fill: "rgba(192,132,252,0.12)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 630, 195, "+", { "font-size": 20, fill: C.purple, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      a.push(S("path", { d: "M 647 188 L 669 188 L 669 180 L 683 196 L 669 212 L 669 204 L 647 204 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 687, y: 160, width: 76, height: 56, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 725, 194, "Act", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 782, 194, "→ Cᵢ₊₁", { "font-size": 16, fill: C.sub, opacity: 0 }));
      a.push(S("path", { d: "M 83 160 L 83 132 L 630 132 L 630 168", stroke: C.purple, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 300, 124, "skip + projection P(x)", { "font-size": 13, fill: C.purple, opacity: 0 }));
      a.push(S("path", { d: "M 518 216 L 518 250", stroke: C.teal, "stroke-width": 1.2, "stroke-dasharray": "4 3", opacity: 0 }, g));
      a.push(TX(g, 518, 272, "SE internals: x̄ → FC → Act → FC → σ", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 316, "when the block downsamples (C3, C7, C14): the LAST conv layer gets stride 2, the other four stay stride 1", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 344, "SE only touches the output of the last convolution — the cost of global context is two tiny FC layers", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "conv layers per block" },
        { x: 480, c: C.red, label: "kernel size (frames)" },
        { x: 760, c: C.teal, label: "blocks in encoder" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.035) / 0.12, 0, 1));
          cnt.set(t > 0.9 ? ["5", "5", "23"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — width scaling α ============ */
  step("Step 4 — One architecture, three widths: scaling every layer by α takes ContextNet from 10.8M to 112.7M parameters, and WER from 2.9 / 7.0 to 2.1 / 4.6 without a language model (Tables 2 & 5).",
    "α scales width only — depth and the SE module stay fixed",
    function (g) {
      var i, a = [], bars = [];
      var sizes = [
        { n: "CN(S)", p: "10.8M params", pars: 10.8, wer: "with LM: 2.3 / 5.5", cx: 160 },
        { n: "CN(M)", p: "31.4M params", pars: 31.4, wer: "with LM: 2.0 / 4.5", cx: 480 },
        { n: "CN(L)", p: "112.7M params", pars: 112.7, wer: "with LM: 1.9 / 4.1", cx: 800 }
      ];
      a.push(TX(g, 60, 118, "one architecture, three widths — depth (23 blocks) and SE stay fixed", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 142, "WER shown: test-clean / test-other with LM (Table 2)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 3; i++) {
        var s = sizes[i], h = s.pars * 1.9;
        bars.push(S("rect", { x: s.cx - 60, y: 384, width: 120, height: 0, rx: 5, fill: i === 2 ? "rgba(45,212,167,0.26)" : "rgba(45,212,167,0.13)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, s.cx, 384 - h - 62, s.wer, { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, s.cx, 384 - h - 40, s.n, { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, s.cx, 384 - h - 18, s.p, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("line", { x1: 60, y1: 384, x2: 900, y2: 384, stroke: C.line, "stroke-width": 1.4 }, g));
      a.push(TX(g, 60, 410, "no LM: 2.9 / 7.0 → 2.4 / 5.4 → 2.1 / 4.6 as width grows (Table 2)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "CN(S) parameters" },
        { x: 480, c: C.teal, label: "CN(L) parameters" },
        { x: 760, c: C.orange, label: "width span S → L" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.12, 0, 1));
          for (i = 0; i < 3; i++) {
            var hh = sizes[i].pars * 1.9 * ease(clamp((t - 0.05 - i * 0.1) / 0.5, 0, 1));
            bars[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.1) / 0.12, 0, 1));
            bars[i].setAttribute("y", 384 - hh);
            bars[i].setAttribute("height", hh);
          }
          cnt.set(t > 0.9 ? ["10.8M", "112.7M", "10.4×"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — SE ablation (Table 3) ============ */
  step("Step 5 — Ablation (Table 3): the SE channel budget is the whole story — test WER with LM falls from 6.9 with no context to 4.9 with global context, a 29% relative drop from context alone.",
    "SE channels: none → 256 → 512 → 1024 → global; test WER 6.9 → 4.9",
    function (g) {
      var i, a = [], bars = [];
      var rows = [
        { l: "no SE", v: 6.9, c: C.red },
        { l: "256 ch", v: 5.5, c: C.teal },
        { l: "512 ch", v: 5.2, c: C.teal },
        { l: "1024 ch", v: 5.1, c: C.teal },
        { l: "global", v: 4.9, c: C.teal }
      ];
      a.push(TX(g, 60, 118, "Table 3 (α = 1.25): test WER (%) with LM as the SE channel budget grows", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        var r = rows[i], cx = 120 + i * 170, h = (r.v - 4.0) * 68;
        bars.push(S("rect", { x: cx - 48, y: 384, width: 96, height: 0, rx: 5, fill: i === 0 ? "rgba(244,88,122,0.16)" : "rgba(45,212,167,0.16)", stroke: r.c, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, cx, 384 - h - 12, r.v.toFixed(1), { "font-size": 17, "font-weight": 800, fill: r.c, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cx, 408, r.l, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("line", { x1: 60, y1: 384, x2: 900, y2: 384, stroke: C.line, "stroke-width": 1.4 }, g));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "no context (test)" },
        { x: 480, c: C.teal, label: "global context (test)" },
        { x: 760, c: C.orange, label: "relative WER drop" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.12, 0, 1));
          for (i = 0; i < 5; i++) {
            var hh = (rows[i].v - 4.0) * 68 * ease(clamp((t - 0.05 - i * 0.06) / 0.45, 0, 1));
            bars[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.06) / 0.12, 0, 1));
            bars[i].setAttribute("y", 384 - hh);
            bars[i].setAttribute("height", hh);
          }
          cnt.set(t > 0.9 ? ["6.9", "4.9", "−29%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — the 23-block encoder ============ */
  step("Step 4 — 23 convolution blocks C0..C22: widths 256α, 512α, 640α channels; stride-2 at C3, C7, C14 shrink the sequence 8×; α scales all sizes at once.",
    "one α scales all widths; stride-2 at C3/C7/C14 halves compute AND helps accuracy",
    function (g) {
      var i, a = [], rects = [];
      a.push(TX(g, 60, 122, "encoder: 23 blocks — height = channels, colour = width group", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 23; i++) {
        var col = i === 0 ? C.grey : i <= 10 ? C.blue : i <= 21 ? C.orange : C.purple;
        var h = 34 + i * 1.6;
        rects.push(S("rect", { x: 60 + i * 36, y: 244 - h, width: 30, height: h, rx: 4, fill: col, "fill-opacity": 0.22, stroke: col, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 75 + i * 36, 262, i === 0 ? "C0" : "C" + i, { "font-size": 10, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      var st = [3, 7, 14];
      for (i = 0; i < 3; i++) {
        var x = 75 + st[i] * 36;
        a.push(S("path", { d: "M " + (x - 6) + " 118 L " + (x + 6) + " 118 L " + x + " 130 Z", fill: C.red, opacity: 0 }, g));
        a.push(TX(g, x, 110, "÷2", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      a.push(TX(g, 60, 290, "stride-2 only at C3, C7, C14 → sequence 8× shorter; kernel 5 then sees far more speech", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 316, "C0: 256α  ·  C1–C10: 256α (blue)  ·  C11–C21: 512α (orange)  ·  C22: 640α (purple)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var chips = [["α = 0.5 → 10.8M", C.blue], ["α = 1 → 31.4M", C.teal], ["α = 2 → 112.7M", C.purple]];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: 60 + i * 290, y: 340, width: 250, height: 40, rx: 8, fill: "rgba(61,73,86,0.25)", stroke: chips[i][1], "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 185 + i * 290, 366, chips[i][0], { "font-size": 15, fill: chips[i][1], "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "blocks" },
        { x: 480, c: C.red, label: "temporal downsampling" },
        { x: 760, c: C.teal, label: "1.0 GFLOPS/s encoder" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          for (i = 0; i < 23; i++) rects[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.012) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["23", "8×", "1.04"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — Table 3: context ablation ============ */
  step("Step 5 — Table 3 ablation (α=1.25, no LM): removing SE costs 2.0 WER points on test-other; going from 256 to global context keeps improving — context is the missing piece.",
    "Table 3: more context monotonically helps; the big jump is having any global context",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [["no SE (local only)", 6.9, C.red], ["SE context 256", 5.5, C.orange], ["SE context 512", 5.2, C.orange], ["SE context 1024", 5.1, C.blue], ["global (full)", 4.9, C.teal]];
      var SC = 70, X = 300;
      a.push(TX(g, 60, 122, "test-other WER (%) vs SE context width — Table 3", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        a.push(TX(g, 60, 172 + i * 44, rows[i][0], { "font-size": 15, fill: i === 0 ? C.red : C.sub, "text-anchor": "start", opacity: 0 }));
        bars.push(S("rect", { x: X, y: 156 + i * 44, width: 0, height: 22, rx: 5, fill: rows[i][2], "fill-opacity": 0.75, opacity: 0 }, g));
        vals.push(TX(g, X + 10, 172 + i * 44, "", { "font-size": 15, fill: rows[i][2], "font-weight": 700, opacity: 0 }));
      }
      a.push(TX(g, 60, 396, "dev-other tracks test-other: 6.9 → 5.4 → 5.1 → 5.0 → 4.9 — the ranking holds on unseen data", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 422, "global context = 29% relative WER reduction vs no context (6.9 → 4.9)", { "font-size": 15, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "without context (WER)" },
        { x: 480, c: C.teal, label: "with global context (WER)" },
        { x: 760, c: C.orange, label: "relative gain" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.12, 0, 1));
          for (i = 0; i < 5; i++) {
            var w = clamp((t - 0.15 - i * 0.08) / 0.25, 0, 1) * rows[i][1] * SC;
            bars[i].setAttribute("width", w);
            bars[i].setAttribute("opacity", t > 0.12 + i * 0.08 ? 1 : 0);
            vals[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.08) / 0.1, 0, 1));
            vals[i].textContent = rows[i][1].toFixed(1);
            vals[i].setAttribute("x", X + w + 10);
          }
          cnt.set(t > 0.9 ? ["6.9", "4.9", "29%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline: Table 2 ============ */
  step("Step 6 — Table 2 headline: test-other WER. A 10.8M ContextNet(S) beats the 19M QuartzNet (7.0 vs 11.28, no LM); ContextNet(L) reaches 1.9 / 4.1 with LM — best reported on LibriSpeech.",
    "Table 2: test-other %, thin = no LM, solid = with LM — CNNs are back on top",
    function (g) {
      var i, a = [], thin = [], solid = [], vlab = [];
      var rows = [
        ["QuartzNet", "19M", 11.28, 7.25],
        ["Transformer LAS", "270M", 6.98, 5.17],
        ["Transformer Transducer", "139M", 5.6, 4.6],
        ["ContextNet (S)", "10.8M", 7.0, 5.5],
        ["ContextNet (M)", "31.4M", 5.4, 4.5],
        ["ContextNet (L)", "112.7M", 4.6, 4.1]
      ];
      var X = 310, SC = 30;
      a.push(TX(g, 60, 122, "LibriSpeech test-other WER (%) — thin = no LM, solid = with LM, right = params", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 6; i++) {
        var hot = i === 4;
        a.push(TX(g, 60, 164 + i * 38, rows[i][0], { "font-size": 15, fill: hot ? C.teal : C.sub, "font-weight": hot ? 800 : 400, opacity: 0 }));
        thin.push(S("rect", { x: X, y: 150 + i * 38, width: 0, height: 7, rx: 3, fill: C.grey, opacity: 0 }, g));
        solid.push(S("rect", { x: X, y: 161 + i * 38, width: 0, height: 12, rx: 4, fill: hot ? C.teal : C.blue, "fill-opacity": hot ? 0.95 : 0.7, opacity: 0 }, g));
        vlab.push(TX(g, X + 10, 172 + i * 38, "", { "font-size": 14, fill: hot ? C.teal : C.sub, "font-weight": hot ? 800 : 400, opacity: 0 }));
        a.push(TX(g, 900, 172 + i * 38, rows[i][1], { "font-size": 14, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      }
      a.push(TX(g, 60, 408, "10.8M ContextNet(S) beats 19M QuartzNet (7.0 vs 11.28); M matches 139M TT; L: 1.9 clean / 4.1 other with LM", { "font-size": 15, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "C(L) test-clean, LM (WER)" },
        { x: 480, c: C.teal, label: "C(L) test-other, LM (WER)" },
        { x: 760, c: C.purple, label: "C(L) parameters" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.03) / 0.1, 0, 1));
          for (i = 0; i < 6; i++) {
            var w1 = clamp((t - 0.1 - i * 0.07) / 0.22, 0, 1) * rows[i][2] * SC;
            var w2 = clamp((t - 0.16 - i * 0.07) / 0.22, 0, 1) * rows[i][3] * SC;
            thin[i].setAttribute("width", w1);
            thin[i].setAttribute("opacity", t > 0.1 + i * 0.07 ? 1 : 0);
            solid[i].setAttribute("width", w2);
            solid[i].setAttribute("opacity", t > 0.16 + i * 0.07 ? 1 : 0);
            vlab[i].setAttribute("opacity", clamp((t - 0.34 - i * 0.07) / 0.1, 0, 1));
            vlab[i].textContent = rows[i][2].toFixed(2) + " → " + rows[i][3].toFixed(2);
            vlab[i].setAttribute("x", X + w2 + 12);
          }
          cnt.set(t > 0.9 ? ["1.9", "4.1", "112.7M"] : ["", "", ""]);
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
    TX(svg, 40, 54, "ContextNet: CNNs with Global Context", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Squeeze-and-excitation gives every conv the whole utterance — 10.8M beats 19M QuartzNet", { "font-size": 17, fill: C.sub });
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