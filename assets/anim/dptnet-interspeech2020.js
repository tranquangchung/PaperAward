/* dptnet-interspeech2020 — animated explainer for Chen, Mao, Liu,
 * Interspeech 2020, "Dual-Path Transformer Network: Direct Context-Aware
 * Modeling for End-to-End Monaural Speech Separation" (arXiv 2007.13975).
 * Scenes: 1 the pipeline and the context bottleneck; 2 the chunk split;
 * 3 the improved transformer; 4 intra vs inter dual paths; 5 masks and
 * training; 6 headline WSJ0-2mix SDR bars.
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

  /* ============ SCENE 1: the pipeline and the context bottleneck ============ */
  step("The pipeline is Conv-TasNet's; the sequence model inside the blocks is the change.",
    "Chen, Mao, Liu — Interspeech 2020",
    function (g) {
      var b1 = box(g, 40, 180, 130, 64, ["Mixture", "x"]);
      var b2 = box(g, 205, 180, 145, 64, ["Encoder", "1-D conv, 64 filters"]);
      var b3 = box(g, 385, 180, 145, 64, ["Segmentation", "P chunks"]);
      var b4 = box(g, 565, 172, 185, 80, ["Dual-path blocks", "intra + inter attention", "B = 6"], C.teal);
      var b5 = box(g, 785, 180, 140, 64, ["Masks + decoder", "transposed conv"]);
      var a1 = arrow(g, 174, 212, 201, 212);
      var a2 = arrow(g, 354, 212, 381, 212);
      var a3 = arrow(g, 534, 212, 561, 212, C.teal);
      var a4 = arrow(g, 754, 212, 781, 212);
      TX(g, 480, 150, "the only new piece", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var n1 = TX(g, 60, 320, "The problem is context: RNNs pass it through hidden states transformed at every step,", { "font-size": 16 });
      var n2 = TX(g, 60, 346, "and CNNs only see a fixed window. Samples thousands apart never talk directly.", { "font-size": 16 });
      var n3 = TX(g, 60, 392, "DPTNet: self-attention gives every sample two-hop access to every other -", { "font-size": 16, fill: C.ink });
      var n4 = TX(g, 60, 418, "inside a chunk and across chunks - while keeping the model small (2.69M params).", { "font-size": 16, fill: C.ink });
      var pulse = S("rect", { x: 565, y: 172, width: 185, height: 80, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1, opacity: 0 }, g);
      return {
        update: function (t) {
          var f1 = fade(t, 0, 0.15), f2 = fade(t, 0.1, 0.25), f3 = fade(t, 0.2, 0.35), f4 = fade(t, 0.3, 0.45), f5 = fade(t, 0.4, 0.55);
          b1.forEach(function (e) { e.setAttribute("opacity", f1); });
          b2.forEach(function (e) { e.setAttribute("opacity", f2); });
          b3.forEach(function (e) { e.setAttribute("opacity", f3); });
          b4.forEach(function (e) { e.setAttribute("opacity", f4); });
          b5.forEach(function (e) { e.setAttribute("opacity", f5); });
          a1.setAttribute("opacity", f2); a2.setAttribute("opacity", f3);
          a3.setAttribute("opacity", f4); a4.setAttribute("opacity", f5);
          var fn = fade(t, 0.55, 0.75);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn);
          var fi = fade(t, 0.7, 0.9);
          n3.setAttribute("opacity", fi); n4.setAttribute("opacity", fi);
          pulse.setAttribute("opacity", fi * (0.4 + 0.6 * Math.abs(Math.sin(t * 6))));
        }
      };
    });

  /* ============ SCENE 2: the chunk split ============ */
  step("A 4-second mixture is too long for full attention, so it is split into overlapping chunks.",
    "Chen, Mao, Liu — Interspeech 2020",
    function (g) {
      var n = 24, cw = 26, gap = 4, x0 = 90, y0 = 200;
      var cells = [];
      for (var i = 0; i < n; i++) cells.push(S("rect", { x: x0 + i * (cw + gap), y: y0, width: cw, height: 40, fill: C.grey, rx: 2 }, g));
      function tint(from, to, col, op) {
        var out = [];
        for (var i = from; i < to; i++) {
          out.push(S("rect", { x: x0 + i * (cw + gap), y: y0, width: cw, height: 40, fill: col, rx: 2, opacity: 0 }, g));
        }
        return { rects: out, op: op };
      }
      var c1 = tint(0, 8, C.teal, 0.85);
      var c2 = tint(4, 12, C.blue, 0.85);
      var c3 = tint(8, 16, C.orange, 0.85);
      function bracket(from, to, col, label) {
        var xa = x0 + from * (cw + gap), xb = x0 + (to - 1) * (cw + gap) + cw;
        var g2 = S("g", { opacity: 0 }, g);
        S("line", { x1: xa, y1: y0 + 58, x2: xa, y2: y0 + 66, stroke: col, "stroke-width": 2 }, g2);
        S("line", { x1: xa, y1: y0 + 66, x2: xb, y2: y0 + 66, stroke: col, "stroke-width": 2 }, g2);
        S("line", { x1: xb, y1: y0 + 58, x2: xb, y2: y0 + 66, stroke: col, "stroke-width": 2 }, g2);
        TX(g2, (xa + xb) / 2, y0 + 90, label, { "font-size": 15, fill: col, "text-anchor": "middle" });
        return g2;
      }
      var br1 = bracket(0, 8, C.teal, "chunk 1  (K frames)");
      var br2 = bracket(4, 12, C.blue, "chunk 2");
      var br3 = bracket(8, 16, C.orange, "chunk 3");
      TX(g, x0, y0 - 16, "encoded features X", { "font-size": 15, fill: C.sub });
      var hop = S("g", { opacity: 0 }, g);
      arrow(hop, x0 + 8 * (cw + gap) + cw / 2, y0 + 118, x0 + 12 * (cw + gap) + cw / 2, y0 + 118, C.dim);
      TX(hop, x0 + 10 * (cw + gap) + cw / 2, y0 + 142, "hop H", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var n1 = TX(g, 60, 380, "4 s at 8 kHz is tens of thousands of samples; full self-attention is quadratic in length.", { "font-size": 16 });
      var n2 = TX(g, 60, 406, "Segmentation stacks overlapping chunks of length K into D (N x K x P) -", { "font-size": 16, fill: C.ink });
      var n3 = TX(g, 60, 432, "so attention only ever runs on short sequences.", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          var fc = fade(t, 0, 0.2);
          cells.forEach(function (e) { e.setAttribute("opacity", fc); });
          var f1 = fade(t, 0.15, 0.35), f2 = fade(t, 0.3, 0.5), f3 = fade(t, 0.45, 0.65);
          c1.rects.forEach(function (e) { e.setAttribute("opacity", f1 * c1.op); });
          c2.rects.forEach(function (e) { e.setAttribute("opacity", f2 * c2.op); });
          c3.rects.forEach(function (e) { e.setAttribute("opacity", f3 * c3.op); });
          br1.setAttribute("opacity", f1); br2.setAttribute("opacity", f2); br3.setAttribute("opacity", f3);
          hop.setAttribute("opacity", fade(t, 0.6, 0.75));
          var fn = fade(t, 0.65, 0.9);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn); n3.setAttribute("opacity", fn);
        }
      };
    });

  /* ============ SCENE 3: the improved transformer ============ */
  step("Two edits make attention stable on waveforms: drop positional encodings, put an RNN inside the FFN.",
    "Chen, Mao, Liu — Interspeech 2020",
    function (g) {
      var lb = box(g, 60, 130, 380, 250, [], C.line);
      TX(g, 250, 162, "Origin transformer", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var rowsL = [];
      ["Multi-head attention", "Add & LayerNorm", "Positional encoding", "FFN: Linear - ReLU - Linear"].forEach(function (s, i) {
        rowsL.push(TX(g, 90, 195 + i * 44, s, { "font-size": 16, fill: C.ink }));
        if (i < 3) rowsL.push(TX(g, 90, 210 + i * 44, "|", { "font-size": 14, fill: C.dim }));
      });
      var strike = S("line", { x1: 85, y1: 278, x2: 290, y2: 278, stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
      var rb = box(g, 520, 130, 380, 250, [], C.teal);
      TX(g, 710, 162, "Improved transformer (DPTNet)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var rowsR = [];
      ["Multi-head attention", "Add & LayerNorm", "no positional encoding (diverged)", "FFN: RNN - ReLU - Linear"].forEach(function (s, i) {
        var col = i === 2 ? C.dim : i === 3 ? C.teal : C.ink;
        rowsR.push(TX(g, 550, 195 + i * 44, s, { "font-size": 16, fill: col }));
        if (i < 3) rowsR.push(TX(g, 550, 210 + i * 44, "|", { "font-size": 14, fill: C.dim }));
      });
      var arw = S("g", { opacity: 0 }, g);
      arrow(arw, 448, 255, 512, 255, C.teal);
      TX(arw, 480, 235, "the change", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var n1 = TX(g, 60, 420, "Order information now enters through recurrence inside the feed-forward layer:", { "font-size": 16, fill: C.ink });
      var n2 = TX(g, 60, 446, "FFN = ReLU(RNN(Mid)) W2 + b2 - and training stops diverging.", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          var fl = fade(t, 0, 0.2), fr = fade(t, 0.25, 0.45);
          lb.forEach(function (e) { e.setAttribute("opacity", fl); });
          rowsL.forEach(function (e, i) { e.setAttribute("opacity", fade(t, 0.05 + i * 0.03, 0.2 + i * 0.03)); });
          strike.setAttribute("opacity", fade(t, 0.35, 0.5));
          rb.forEach(function (e) { e.setAttribute("opacity", fr); });
          rowsR.forEach(function (e, i) { e.setAttribute("opacity", fade(t, 0.3 + i * 0.03, 0.45 + i * 0.03)); });
          arw.setAttribute("opacity", fade(t, 0.5, 0.65));
          var fn = fade(t, 0.65, 0.9);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn);
        }
      };
    });

  /* ============ SCENE 4: intra vs inter dual paths ============ */
  step("Dual path: intra-attention runs inside each chunk, inter-attention across chunks.",
    "Chen, Mao, Liu — Interspeech 2020",
    function (g) {
      var rows = 3, cols = 8, x0 = 150, y0 = 150, cw = 62, ch = 44, gx = 10, gy = 26;
      var cells = [];
      for (var r = 0; r < rows; r++) {
        cells.push([]);
        for (var c = 0; c < cols; c++) {
          cells[r].push(S("rect", { x: x0 + c * (cw + gx), y: y0 + r * (ch + gy), width: cw, height: ch, fill: "#1b2530", stroke: C.line, "stroke-width": 1, rx: 3 }, g));
        }
        TX(g, x0 - 16, y0 + r * (ch + gy) + ch / 2 + 5, "chunk " + (r + 1), { "font-size": 15, fill: C.sub, "text-anchor": "end" });
      }
      TX(g, x0 + (cols * (cw + gx)) / 2, y0 - 14, "within-chunk position j", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var intraG = S("g", { opacity: 0 }, g);
      for (var r2 = 0; r2 < rows; r2++) {
        var y = y0 + r2 * (ch + gy) + ch / 2;
        arrow(intraG, x0 + 6, y, x0 + cols * (cw + gx) - 16, y, C.teal);
      }
      TX(intraG, x0 + cols * (cw + gx) + 24, y0 + (ch + gy) + ch / 2 + 5, "intra: attention", { "font-size": 15, fill: C.teal });
      TX(intraG, x0 + cols * (cw + gx) + 24, y0 + (ch + gy) + ch / 2 + 27, "within one chunk", { "font-size": 15, fill: C.teal });
      var interG = S("g", { opacity: 0 }, g);
      var jx = x0 + 3 * (cw + gx) + cw / 2;
      arrow(interG, jx, y0 + ch + 4, jx, y0 + 2 * (ch + gy) - 6, C.blue);
      arrow(interG, jx - 14, y0 + ch + 4, jx - 14, y0 + 2 * (ch + gy) - 6, C.blue);
      TX(interG, jx, y0 + 3 * (ch + gy) + 16, "inter: attention across chunks", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      var n1 = TX(g, 60, 400, "Every sample meets its chunk-mates directly (intra), and through the inter path", { "font-size": 16, fill: C.ink });
      var n2 = TX(g, 60, 426, "it meets samples in every other chunk - two hops for the farthest, not thousands.", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          var fc = fade(t, 0, 0.2);
          cells.forEach(function (row) { row.forEach(function (e) { e.setAttribute("opacity", fc); }); });
          interG.setAttribute("opacity", 0);
          var fi = fade(t, 0.2, 0.45);
          intraG.setAttribute("opacity", fi);
          var ff = fade(t, 0.5, 0.75);
          interG.setAttribute("opacity", ff);
          var fn = fade(t, 0.7, 0.9);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn);
        }
      };
    });

  /* ============ SCENE 5: masks and training ============ */
  step("Masks do the separating; uPIT + SI-SNR make training order-free and scale-free.",
    "Chen, Mao, Liu — Interspeech 2020",
    function (g) {
      var steps5 = [
        ["Dual-path output D", ""],
        ["2-D conv -> per-source masks", ""],
        ["overlap-add to full length", ""],
        ["Y_s = X . M_s", ""],
        ["transposed-conv decoder", ""],
        ["separated sources y1, y2", ""]
      ];
      var els = [];
      steps5.forEach(function (ln, i) {
        var col = i === 5 ? C.teal : C.line;
        els.push(box(g, 60, 120 + i * 56, 300, 44, [ln[0]], col));
        if (i < 5) arrow(g, 210, 120 + i * 56 + 46, 210, 120 + (i + 1) * 56 - 4);
      });
      var p1 = TX(g, 420, 150, "Training objective (uPIT + SI-SNR):", { "font-size": 16, fill: C.sub });
      var f1 = TX(g, 420, 196, "SI-SNR = 10 log10( ||s_target||^2 / ||e_noise||^2 )", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      var f2 = TX(g, 420, 232, "s_target = <x~, x> / ||x||^2 . x      (rescale estimate to clean source)", { "font-size": 15, fill: C.sub });
      var f3 = TX(g, 420, 258, "e_noise = x~ - s_target               (what is left over)", { "font-size": 15, fill: C.sub });
      var n1 = TX(g, 420, 310, "Scale invariance: masks care about waveform shape, not loudness.", { "font-size": 16 });
      var n2 = TX(g, 420, 336, "uPIT: for each utterance, pick the output-to-source order", { "font-size": 16 });
      var n3 = TX(g, 420, 362, "that maximizes SI-SNR; uPIT picks the best speaker-to-output match during training.", { "font-size": 16 });
      var n4 = TX(g, 420, 408, "The network only ever predicts masks; the decoder stays clean.", { "font-size": 16, fill: C.ink });
      return {
        update: function (t) {
          els.forEach(function (e, i) {
            var f = fade(t, i * 0.08, i * 0.08 + 0.15);
            e.forEach(function (el) { el.setAttribute("opacity", f); });
          });
          var fp = fade(t, 0.45, 0.6);
          p1.setAttribute("opacity", fp); f1.setAttribute("opacity", fp);
          var ff = fade(t, 0.55, 0.7);
          f2.setAttribute("opacity", ff); f3.setAttribute("opacity", ff);
          var fn = fade(t, 0.65, 0.85);
          n1.setAttribute("opacity", fn); n2.setAttribute("opacity", fn); n3.setAttribute("opacity", fn);
          n4.setAttribute("opacity", fn);
        }
      };
    });

  /* ============ SCENE 6: headline results ============ */
  step("20.6 dB SDR on WSJ0-2mix - 1.6 dB above DPRNN at the same model size.",
    "Chen, Mao, Liu — Interspeech 2020 — Table 1",
    function (g) {
      TX(g, 290, 118, "WSJ0-2mix — SDR (dB)", { "font-size": 17, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var data = [
        { name: "Conv-TasNet-gLN", v: 15.6, col: C.grey },
        { name: "FurcaNeXt", v: 18.4, col: C.grey },
        { name: "DPRNN", v: 19.0, col: C.blue },
        { name: "DPTNet", v: 20.6, col: C.teal }
      ];
      var base = 410, scale = 13, bw = 70;
      var bars = [], vls = [], nms = [];
      data.forEach(function (d, i) {
        var cx = 110 + i * 120;
        bars.push(S("rect", { x: cx - bw / 2, y: base, width: bw, height: 0, fill: d.col, rx: 3 }, g));
        vls.push(TX(g, cx, base - d.v * scale - 10, d.v.toFixed(1), { "font-size": 17, fill: d.col, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
        nms.push(TX(g, cx, base + 26, d.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
      });
      var counters = makeCounters(g, [
        { x: 700, c: C.teal, label: "SDR (dB)" },
        { x: 856, c: C.blue, label: "params (M)" }
      ]);
      counters.hide(0); counters.hide(1);
      var r1 = TX(g, 620, 170, "Beats DPRNN by 1.6 dB at", { "font-size": 16, fill: C.ink });
      var r2 = TX(g, 620, 196, "essentially the same size.", { "font-size": 16, fill: C.ink });
      var r3 = TX(g, 620, 242, "19x smaller than FurcaNeXt", { "font-size": 16 });
      var r4 = TX(g, 620, 268, "(51.4M) while beating it by 2.2 dB.", { "font-size": 16 });
      var r5 = TX(g, 620, 314, "LS-2mix (harder corpus):", { "font-size": 16, fill: C.sub });
      var r6 = TX(g, 620, 340, "16.8 dB vs 15.6 dB for DPRNN.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          data.forEach(function (d, i) {
            var f = fade(t, i * 0.12, i * 0.12 + 0.2);
            bars[i].setAttribute("height", d.v * scale * f);
            bars[i].setAttribute("y", base - d.v * scale * f);
            vls[i].setAttribute("opacity", f);
          });
          var fc = fade(t, 0.55, 0.7);
          if (fc > 0.5) { counters.set(["20.6", "2.69"]); } else { counters.hide(0); counters.hide(1); }
          var fr = fade(t, 0.5, 0.7);
          r1.setAttribute("opacity", fr); r2.setAttribute("opacity", fr);
          var fr2 = fade(t, 0.65, 0.85);
          r3.setAttribute("opacity", fr2); r4.setAttribute("opacity", fr2);
          var fr3 = fade(t, 0.8, 0.95);
          r5.setAttribute("opacity", fr3); r6.setAttribute("opacity", fr3);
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
    TX(svg, 40, 54, "Dual-Path Transformer Network", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen, Mao, Liu, Interspeech 2020 — can self-attention model long speech mixtures directly?",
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