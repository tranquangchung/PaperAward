/* squeezeformer-neurips2022 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/squeezeformer-neurips2022.js"></script>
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

  /* ============ scene 1 — the U-Net frame-rate schedule ============ */
  step("Step 1 — Squeezeformer is a U-Net in time: 16 encoder blocks run at 40 ms frames, but blocks 8-15 run at 80 ms (half the frames), and the final block restores full resolution.",
    "U-Net in time: heavy middle at 80 ms, detail restored at the end",
    function (g) {
      var i, a = [], cells = [];
      a.push(TX(g, 60, 122, "16 blocks — colour = frame rate of the frames each block processes", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var segs = [[60, 367, C.teal, "C1–C7 · 40 ms"], [427, 420, C.orange, "C8–C15 · 80 ms"], [847, 53, C.teal, "C16"]];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: segs[i][0], y: 150, width: segs[i][1], height: 34, rx: 6, fill: segs[i][2], "fill-opacity": 0.25, stroke: segs[i][2], "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, segs[i][0] + segs[i][1] / 2, 172, segs[i][3], { "font-size": 13, fill: segs[i][2], "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      for (i = 0; i < 40; i++) cells.push(S("rect", { x: 62 + i * 9, y: 200, width: 6, height: 12, rx: 1, fill: C.teal, "fill-opacity": 0.7, opacity: 0 }, g));
      for (i = 0; i < 23; i++) cells.push(S("rect", { x: 430 + i * 18, y: 200, width: 6, height: 12, rx: 1, fill: C.orange, "fill-opacity": 0.7, opacity: 0 }, g));
      for (i = 0; i < 5; i++) cells.push(S("rect", { x: 850 + i * 9, y: 200, width: 6, height: 12, rx: 1, fill: C.teal, "fill-opacity": 0.7, opacity: 0 }, g));
      a.push(TX(g, 60, 238, "40 ms frames (dense ticks)  →  80 ms frames (sparse ticks)  →  40 ms again", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 272, "attention and conv costs scale with frame count — half the frames in the middle means ~half the compute there", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 300, "but accuracy needs detail back at the end: the U-Net skip restores 40 ms frames before the final block", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "encoder blocks" },
        { x: 480, c: C.orange, label: "middle frame rate (ms)" },
        { x: 760, c: C.teal, label: "FLOPs vs Conformer-CTC-M" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.12, 0, 1));
          for (i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", clamp((t - 0.25 - i * 0.006) / 0.05, 0, 1));
          cnt.set(t > 0.9 ? ["16", "80", "−20%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — the squeeze ============ */
  step("Step 2 — The squeeze after block 7: one depthwise-separable convolution with kernel 3 and stride 2 turns every two 40 ms frames into one 80 ms frame — learned pooling, almost free.",
    "depthwise sep. conv stride 2: halve frame rate for ~free",
    function (g) {
      var i, a = [], fin = [], fout = [];
      a.push(TX(g, 60, 122, "squeeze: depthwise separable conv, kernel 3, stride 2", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 8; i++) {
        fin.push(S("rect", { x: 60 + i * 26, y: 160, width: 22, height: 44, rx: 4, fill: C.teal, "fill-opacity": 0.35 + (i % 3) * 0.15, stroke: C.teal, "stroke-width": 0.8, opacity: 0 }, g));
        a.push(TX(g, 71 + i * 26, 224, String(i), { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 60, 250, "8 frames @ 40 ms", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 286 182 L 330 182 L 330 170 L 352 192 L 330 214 L 330 202 L 286 202 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 318, 150, "conv k=3, stride 2", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      for (i = 0; i < 4; i++) {
        fout.push(S("rect", { x: 380 + i * 56, y: 160, width: 50, height: 44, rx: 5, fill: C.orange, "fill-opacity": 0.4, stroke: C.orange, "stroke-width": 1, opacity: 0 }, g));
        a.push(TX(g, 405 + i * 56, 224, String(i), { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 380, 250, "4 frames @ 80 ms", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 600, y: 140, width: 330, height: 96, rx: 10, fill: "rgba(61,73,86,0.25)", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 616, 166, "out[t] = w0·x[2t] + w1·x[2t+1]", { "font-size": 13, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 616, 186, "           + w2·x[2t+2]", { "font-size": 13, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 616, 210, "depthwise: 3 weights per channel, then", { "font-size": 12, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 616, 228, "a 1×1 pointwise mix — a cheap layer", { "font-size": 12, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 296, "the heavy middle blocks (8-15) now see half as many frames: MHSA and conv modules get cheaper where speech is redundant", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "frame-rate cut" },
        { x: 480, c: C.blue, label: "kernel size" },
        { x: 760, c: C.teal, label: "added FLOPs" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.035) / 0.12, 0, 1));
          for (i = 0; i < 8; i++) fin[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.02) / 0.08, 0, 1));
          for (i = 0; i < 4; i++) fout[i].setAttribute("opacity", clamp((t - 0.4 - i * 0.05) / 0.08, 0, 1));
          cnt.set(t > 0.9 ? ["2×", "3", "low"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — the U-Net skip restore ============ */
  step("Step 3 — Before the final block the skip connection is upsampled back to 40 ms and added to the squeezed stream: full-resolution detail returns exactly where the CTC head needs it.",
    "the skip puts 40 ms detail back before block 16",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 122, "restore: upsample ×2, add, then block 16 at 40 ms", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 170, width: 340, height: 30, rx: 6, fill: "rgba(45,212,167,0.2)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 230, 190, "blocks 1-7 · 40 ms", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 430, y: 170, width: 380, height: 30, rx: 6, fill: "rgba(245,166,35,0.2)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 620, 190, "blocks 8-15 · 80 ms (squeezed)", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 850, y: 170, width: 50, height: 30, rx: 6, fill: "rgba(45,212,167,0.2)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 875, 190, "C16", { "font-size": 12, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 875, 222, "40 ms", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 230 170 L 230 140 L 810 140 L 810 171", stroke: C.purple, "stroke-width": 1.6, fill: "none", "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 480, 162, "skip copy of the 40 ms stream", { "font-size": 13, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(S("circle", { cx: 810, cy: 185, r: 14, fill: "rgba(192,132,252,0.15)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 810, 191, "+", { "font-size": 16, fill: C.purple, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      a.push(TX(g, 700, 162, "upsample ×2", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 400 185 L 430 185", stroke: C.grey, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M 824 185 L 850 185", stroke: C.grey, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 60, 268, "the squeezed path keeps the global context; the skip re-injects local detail — the same trick U-Nets use in vision", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 296, "without the upsampling layer the model fails to converge", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "skip connection" },
        { x: 480, c: C.orange, label: "upsample factor" },
        { x: 760, c: C.teal, label: "rate at CTC head (ms)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.045) / 0.14, 0, 1));
          cnt.set(t > 0.9 ? ["✓", "×2", "40"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — inside a block ============ */
  step("Step 4 — A Squeezeformer block is Transformer-like: self-attention then feed-forward, convolution then feed-forward. No Macaron half-steps, Swish everywhere, and preLN replaced by a learned scaling.",
    "MHSA→FFN, Conv→FFN; Swish; postLN + learned scaling",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 122, "one block: an attention sub-block (MF) and a convolution sub-block (CF)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var boxes = [
        ["MHSA", C.blue, 60, 120],
        ["Feed-forward", C.teal, 210, 130],
        ["Convolution (k=31)", C.orange, 370, 170],
        ["Feed-forward", C.teal, 570, 110]
      ];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: boxes[i][2], y: 160, width: boxes[i][3], height: 56, rx: 9, fill: "rgba(61,73,86,0.22)", stroke: boxes[i][1], "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, boxes[i][2] + boxes[i][3] / 2, 193, boxes[i][0], { "font-size": 14, fill: boxes[i][1], "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      for (i = 0; i < 3; i++) {
        var x0 = boxes[i][2] + boxes[i][3] + 6, x1 = boxes[i + 1][2] - 6;
        a.push(S("path", { d: "M " + x0 + " 188 L " + x1 + " 188 L " + x1 + " 180 L " + (x1 + 12) + " 188 L " + x1 + " 196 L " + x1 + " 188", stroke: C.grey, "stroke-width": 1.6, fill: C.grey, opacity: 0 }, g));
      }
      a.push(TX(g, 690, 188, "→ next block", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 250, width: 620, height: 88, rx: 10, fill: "rgba(244,88,122,0.06)", stroke: C.red, "stroke-width": 1.1, opacity: 0 }, g));
      a.push(TX(g, 80, 278, "dropped: the Macaron half-step FFNs around attention and convolution", { "font-size": 14, fill: C.red, opacity: 0 }));
      a.push(TX(g, 80, 302, "dropped: every pre-LN, replaced by a learned gamma/beta; post-LN stays", { "font-size": 14, fill: C.red, opacity: 0 }));
      a.push(TX(g, 80, 326, "kept: one feed-forward after attention and one after convolution", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 372, "Scaling(x) = gamma·x + beta merges into the following linear layer: zero inference cost", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "conv kernel size" },
        { x: 480, c: C.red, label: "half-step FFNs" },
        { x: 760, c: C.teal, label: "activation types" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.12, 0, 1));
          cnt.set(t > 0.9 ? ["31", "0", "1"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — Table 1: the simplification ladder ============ */
  step("Step 5 — Table 1 ablation on top of Conformer-CTC-M (test-other WER %): the temporal U-Net is the biggest single win, and each further change improves WER while GFLOPs stay roughly flat.",
    "Table 1: every change helps WER; the U-Net cuts GFLOPs",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["Conformer-CTC-M baseline", 7.90, 71.7, C.red],
        ["+ temporal U-Net", 7.28, 57.0, C.orange],
        ["+ Transformer-style block", 7.12, 57.0, C.orange],
        ["+ unified Swish", 7.09, 58.4, C.blue],
        ["+ simplified LN", 6.89, 58.4, C.teal]
      ];
      var X = 330, SC = 55;
      a.push(TX(g, 60, 122, "test-other WER (%) and GFLOPs for a 30 s input — Table 1", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        a.push(TX(g, 60, 168 + i * 42, rows[i][0], { "font-size": 14, fill: i === 0 ? C.red : C.sub, opacity: 0 }));
        bars.push(S("rect", { x: X, y: 152 + i * 42, width: 0, height: 20, rx: 5, fill: rows[i][3], "fill-opacity": 0.75, opacity: 0 }, g));
        vals.push(TX(g, X + 10, 167 + i * 42, "", { "font-size": 14, fill: rows[i][3], "font-weight": 700, opacity: 0 }));
      }
      a.push(TX(g, 900, 167, "71.7 GF", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, 900, 209, "57.0 GF", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, 900, 251, "57.0 GF", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, 900, 293, "58.4 GF", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, 900, 335, "58.4 GF", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, 60, 386, "U-Net alone: −20% GFLOPs and −0.62 WER; the next three changes add another −0.39 at near-flat cost", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "baseline test-other (WER)" },
        { x: 480, c: C.teal, label: "SF-SM test-other (WER)" },
        { x: 760, c: C.orange, label: "GFLOPs change" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.12, 0, 1));
          for (i = 0; i < 5; i++) {
            var w = clamp((t - 0.15 - i * 0.08) / 0.25, 0, 1) * rows[i][1] * SC;
            bars[i].setAttribute("width", w);
            bars[i].setAttribute("opacity", t > 0.12 + i * 0.08 ? 1 : 0);
            vals[i].setAttribute("opacity", clamp((t - 0.3 + i * 0.08) / 0.1, 0, 1));
            vals[i].textContent = rows[i][1].toFixed(2);
            vals[i].setAttribute("x", X + w + 10);
          }
          cnt.set(t > 0.9 ? ["7.90", "6.89", "−40%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline: Table 3 ============ */
  step("Step 6 — Table 3 headline: at every size Squeezeformer beats the size-matched Conformer-CTC. SF-L reaches 2.47 / 5.97 WER at 277.9 GFLOPs — better than Conformer-CTC-L (2.80 / 6.55) at 280.6.",
    "Table 3: SF-L beats Conformer-CTC-L at equal FLOPs",
    function (g) {
      var i, a = [], b1 = [], b2 = [], v1 = [], v2 = [];
      var rows = [
        ["Small: CTC-S vs SF-XS", 10.58, 9.09, "26.2 vs 15.8 GF"],
        ["Mid: CTC-M vs SF-SM", 7.90, 6.89, "71.7 vs 42.7 GF"],
        ["Large: CTC-L vs SF-L", 6.55, 5.97, "280.6 vs 277.9 GF"]
      ];
      var X = 330, SC = 42;
      a.push(TX(g, 60, 122, "test-other WER (%) — grey = Conformer-CTC, teal = Squeezeformer", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 3; i++) {
        var y = 160 + i * 76;
        a.push(TX(g, 60, y + 14, rows[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        a.push(TX(g, 60, y + 52, rows[i][3], { "font-size": 12, fill: C.dim, opacity: 0 }));
        b1.push(S("rect", { x: X, y: y, width: 0, height: 16, rx: 4, fill: C.grey, opacity: 0 }, g));
        b2.push(S("rect", { x: X, y: y + 22, width: 0, height: 16, rx: 4, fill: C.teal, "fill-opacity": 0.85, opacity: 0 }, g));
        v1.push(TX(g, X + 10, y + 13, "", { "font-size": 13, fill: C.sub, opacity: 0 }));
        v2.push(TX(g, X + 10, y + 35, "", { "font-size": 13, fill: C.teal, "font-weight": 700, opacity: 0 }));
      }
      a.push(TX(g, 60, 396, "SF-XS uses 60% of Conformer-CTC-S FLOPs for better WER; SF-SM uses 60% of CTC-M; SF-L matches CTC-L cost and wins", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "SF-L test-clean (WER)" },
        { x: 480, c: C.teal, label: "SF-L test-other (WER)" },
        { x: 760, c: C.orange, label: "SF-L GFLOPs" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.04) / 0.12, 0, 1));
          for (i = 0; i < 3; i++) {
            var w1 = clamp((t - 0.15 - i * 0.12) / 0.25, 0, 1) * rows[i][1] * SC;
            var w2 = clamp((t - 0.25 - i * 0.12) / 0.25, 0, 1) * rows[i][2] * SC;
            b1[i].setAttribute("width", w1);
            b1[i].setAttribute("opacity", t > 0.12 + i * 0.12 ? 1 : 0);
            b2[i].setAttribute("width", w2);
            b2[i].setAttribute("opacity", t > 0.22 + i * 0.12 ? 1 : 0);
            v1[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.12) / 0.1, 0, 1));
            v1[i].textContent = rows[i][1].toFixed(2);
            v1[i].setAttribute("x", X + w1 + 8);
            v2[i].setAttribute("opacity", clamp((t - 0.45 - i * 0.12) / 0.1, 0, 1));
            v2[i].textContent = rows[i][2].toFixed(2);
            v2[i].setAttribute("x", X + w2 + 8);
          }
          cnt.set(t > 0.9 ? ["2.47", "5.97", "277.9"] : ["", "", ""]);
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
    TX(svg, 40, 54, "Squeezeformer: a U-Net for time", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Run the encoder's middle at half the frame rate — SF-L beats Conformer-CTC-L at equal FLOPs", { "font-size": 17, fill: C.sub });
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