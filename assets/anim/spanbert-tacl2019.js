/* spanbert-tacl2019.js - SpanBERT animation (TACL 2019) */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
  /* ---------------- Scene 1: token masking vs span masking ---------------- */
  step(
    "BERT hides scattered single tokens. SpanBERT hides one contiguous span of whole words.",
    "Same sentence, same encoder · the difference is the corruption",
    function (g) {
      var words = ["Super", "Bowl", "50", "was", "an", "American", "football", "game", "to", "determine", "the", "champion"];
      var bertMask = { 2: 1, 5: 1, 10: 1 };
      var spanMask = { 4: 1, 5: 1, 6: 1, 7: 1 };
      var lblA = TX(g, 60, 138, "BERT: random single tokens", { "font-size": 15, "font-weight": 700, fill: C.blue, opacity: 0 });
      var rowA = [];
      for (var i = 0; i < 12; i++) {
        var m = bertMask[i] ? "[MASK]" : words[i];
        rowA.push(box(g, 60 + i * 70, 152, 64, 36, m, bertMask[i] ? C.red : C.dim, bertMask[i] ? 11 : 11.5));
      }
      var noteA = TX(g, 60, 218, "each hole is small - guessable from the immediate neighbors alone", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var lblB = TX(g, 60, 270, "SpanBERT: whole-word spans", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 });
      var rowB = [];
      var spanSet = [4, 5, 6, 7];
      for (var j = 0; j < 12; j++) {
        var isM = spanMask[j] ? 1 : 0;
        var isB = (j === 3 || j === 8) ? 1 : 0;
        var m2 = isM ? "[MASK]" : words[j];
        rowB.push(box(g, 60 + j * 70, 284, 64, 36, m2, isM ? C.red : (isB ? C.teal : C.dim), isM ? 11 : 11.5));
      }
      var noteB = TX(g, 60, 350, "an entire phrase - \"an American football game\" - vanishes at once (teal = span boundaries)", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var fin = TX(g, 480, 420, "Downstream answers are SPANS: QA answers, entity mentions, arguments.", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var fin2 = TX(g, 480, 448, "Pre-training must therefore teach the model about spans, not just single words.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show(lblA, e > 0.04 ? 1 : 0);
          for (var k = 0; k < 12; k++) show(rowA[k], e > 0.08 + k * 0.02 ? 1 : 0);
          show(noteA, e > 0.36 ? 1 : 0);
          show(lblB, e > 0.44 ? 1 : 0);
          for (var q = 0; q < 12; q++) show(rowB[q], e > 0.48 + q * 0.02 ? 1 : 0);
          show(noteB, e > 0.76 ? 1 : 0);
          show(fin, e > 0.84 ? 1 : 0); show(fin2, e > 0.9 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 2: geometric span lengths ---------------- */
  step(
    "Span lengths are drawn from a geometric distribution: mostly short, occasionally long.",
    "l ~ Geo(p = 0.2), clipped at 10 words · mean span = 3.8 words",
    function (g) {
      var frame = box(g, 100, 112, 760, 330, "", C.line, 12);
      var ttl = TX(g, 480, 142, "probability of each span length (words)", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var baseY = 400;
      var axis = S("line", { x1: 150, y1: baseY, x2: 830, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var bars = [], labs = [];
      for (var i = 0; i < 10; i++) {
        var h = 230 * Math.pow(0.8, i);
        var bx = 175 + i * 64;
        var b = bar(g, bx, baseY, 42, i === 9 ? C.orange : C.teal, h / 230, 1, 230, "");
        bars.push(b);
        labs.push(TX(g, bx + 21, baseY + 20, String(i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var clip = TX(g, 772, 350, "clip at 10", { "font-size": 12, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var n1 = TX(g, 150, 448, "Length 1 is most likely; length 10 is rare but real.", { "font-size": 13, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 150, 470, "Mean across draws: 3.8 words per span.", { "font-size": 13, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          show(frame, e > 0.04 ? 1 : 0); show(ttl, e > 0.08 ? 1 : 0); show(axis, e > 0.1 ? 1 : 0);
          for (var k = 0; k < 10; k++) {
            var t0 = 0.14 + k * 0.045;
            bars[k].set(clamp((e - t0) / 0.4, 0, 1));
            show(bars[k].rect, e > t0 ? 1 : 0);
            show(labs[k], e > t0 ? 1 : 0);
          }
          show(clip, e > 0.66 ? 1 : 0);
          show(n1, e > 0.76 ? 1 : 0); show(n2, e > 0.84 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 3: 80/10/10 span-level replacement ---------------- */
  step(
    "All tokens in a span get the SAME replacement policy: 80% all-[MASK], 10% random, 10% kept.",
    "15% of tokens masked per sequence · whole words only, never partial subwords",
    function (g) {
      function tokRow(y, idxMask, cols, mode) {
        var words = ["Super", "Bowl", "50", "was", "an", "American", "football", "game", "to", "determine", "the", "champion"];
        var out = [];
        for (var i = 0; i < 12; i++) {
          var inSpan = idxMask[i] ? 1 : 0;
          var txt = words[i];
          if (inSpan) {
            if (mode === "mask") txt = "[MASK]";
            else if (mode === "rand") txt = ["desk", "slowly", "1974"][i - 4] || "?";
          }
          out.push(box(g, 200 + i * 56, y, 52, 32, txt, inSpan ? cols : C.dim, 10));
        }
        return out;
      }
      var l1 = TX(g, 40, 148, "80%", { "font-size": 17, "font-weight": 800, fill: C.red, opacity: 0 });
      var l1b = TX(g, 40, 168, "of spans", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var r1 = tokRow(130, { 4: 1, 5: 1, 6: 1, 7: 1 }, C.red, "mask");
      var l2 = TX(g, 40, 248, "10%", { "font-size": 17, "font-weight": 800, fill: C.orange, opacity: 0 });
      var l2b = TX(g, 40, 268, "of spans", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var r2 = tokRow(230, { 4: 1, 5: 1, 6: 1, 7: 1 }, C.orange, "rand");
      var l3 = TX(g, 40, 348, "10%", { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
      var l3b = TX(g, 40, 368, "of spans", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      var r3 = tokRow(330, { 4: 1, 5: 1, 6: 1, 7: 1 }, C.teal, "keep");
      var keepNote = TX(g, 200, 318, "kept words still sit in the masked region - the model must not assume every hole is [MASK]", { "font-size": 12, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          show([l1, l1b], e > 0.05 ? 1 : 0);
          for (var k = 0; k < 12; k++) show(r1[k], e > 0.1 + k * 0.015 ? 1 : 0);
          show([l2, l2b], e > 0.35 ? 1 : 0);
          for (var m = 0; m < 12; m++) show(r2[m], e > 0.4 + m * 0.015 ? 1 : 0);
          show([l3, l3b], e > 0.65 ? 1 : 0);
          for (var q = 0; q < 12; q++) show(r3[q], e > 0.7 + q * 0.015 ? 1 : 0);
          show(keepNote, e > 0.9 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 4: span boundary objective ---------------- */
  step(
    "The boundary objective: only the two boundary tokens reconstruct every masked word in between.",
    "x4 = \"was\" and x9 = \"to\" carry the whole span's meaning",
    function (g) {
      var y0 = 150;
      var bl = box(g, 90, y0, 80, 40, "was\n(x4)", C.teal, 13);
      var masks = [];
      for (var i = 0; i < 4; i++) {
        masks.push(box(g, 190 + i * 90, y0, 76, 40, "[MASK]\np" + (i + 1), C.red, 12));
      }
      var br = box(g, 560, y0, 80, 40, "to\n(x9)", C.teal, 13);
      var ff = box(g, 300, 250, 250, 56, "span boundary FFN\n2 layers · GeLU + LayerNorm", C.blue, 13.5);
      var a1 = arrow(g, 130, y0 + 40, 340, 250, C.teal);
      var a2 = arrow(g, 600, y0 + 40, 520, 250, C.teal);
      var out = box(g, 350, 340, 150, 40, "y_i (i = 1..4)", C.blue, 13);
      var a3 = arrow(g, 425, 306, 425, 340, C.blue);
      var pred = TX(g, 480, 420, "predicted word for p3:  football", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var fml = TX(g, 480, 452, "y_i = f( boundary-left , boundary-right , position i )", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 90, 124, "no other tokens inside the span are visible to the predictor", { "font-size": 12, fill: C.sub, opacity: 0 });
      return {
        update: function (e) {
          show(bl, e > 0.04 ? 1 : 0);
          for (var k = 0; k < 4; k++) show(masks[k], e > 0.08 + k * 0.04 ? 1 : 0);
          show(br, e > 0.26 ? 1 : 0);
          show(a1, e > 0.36 ? 1 : 0); show(a2, e > 0.4 ? 1 : 0);
          show(ff, e > 0.46 ? 1 : 0);
          show(a3, e > 0.58 ? 1 : 0);
          show(out, e > 0.62 ? 1 : 0);
          show(pred, e > 0.74 ? 1 : 0);
          show(fml, e > 0.82 ? 1 : 0);
          show(note, e > 0.9 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 5: one summed loss ---------------- */
  step(
    "Both objectives train in one pass: MLM loss plus boundary loss per token.",
    "L(x_i) = MLM loss (context) + SBO loss (boundaries only)",
    function (g) {
      var seq = TX(g, 480, 128, "input: masked sequence  ·  one encoder pass", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var enc = box(g, 360, 146, 240, 44, "BERT encoder (shared)", C.blue, 14);
      var mlm = box(g, 140, 240, 250, 52, "MLM head\nall context tokens visible", C.orange, 13.5);
      var sbo = box(g, 570, 240, 250, 52, "SBO head\nboundaries + position only", C.teal, 13.5);
      var aL = arrow(g, 420, 190, 300, 240, C.orange);
      var aR = arrow(g, 540, 190, 660, 240, C.teal);
      var sum = box(g, 340, 348, 280, 52, "L(x_i) = MLM loss + SBO loss", C.red, 14.5);
      var a1 = arrow(g, 265, 292, 400, 348, C.orange);
      var a2 = arrow(g, 695, 292, 560, 348, C.teal);
      var n1 = TX(g, 480, 432, "Same encoder, same output embeddings - the boundary head adds parameters, not a second forward pass.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 480, 456, "Training uses fresh masks each epoch, 2.4M steps, batch 256.", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show(seq, e > 0.04 ? 1 : 0);
          show(enc, e > 0.08 ? 1 : 0);
          show(aL, e > 0.18 ? 1 : 0); show(aR, e > 0.22 ? 1 : 0);
          show(mlm, e > 0.28 ? 1 : 0);
          show(sbo, e > 0.38 ? 1 : 0);
          show(a1, e > 0.52 ? 1 : 0); show(a2, e > 0.56 ? 1 : 0);
          show(sum, e > 0.62 ? 1 : 0);
          show(n1, e > 0.76 ? 1 : 0);
          show(n2, e > 0.86 ? 1 : 0);
        }
      };
    }
  );

  /* ---------------- Scene 6: headline results (Table 1) ---------------- */
  step(
    "SpanBERT beats BERT on every extractive benchmark - SQuAD 1.1 F1 reaches 94.6.",
    "Table 1 · exact match and F1 on SQuAD 1.1 / 2.0",
    function (g) {
      var panels = [
        { cx: 270, title: "SQuAD 1.1  F1", vals: [91.3, 92.6, 93.3, 94.6], cols: [C.dim, C.blue, C.blue, C.teal] },
        { cx: 690, title: "SQuAD 2.0  F1", vals: [83.3, 85.9, 86.6, 88.7], cols: [C.dim, C.blue, C.blue, C.teal] }
      ];
      var names = ["Google", "Our BERT", "1seq", "SpanBERT"];
      var items = [], titles = [], frames = [];
      for (var p = 0; p < 2; p++) {
        var pn = panels[p];
        frames.push(box(g, pn.cx - 150, 118, 300, 330, "", C.line, 12));
        titles.push(TX(g, pn.cx, 146, pn.title, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        var baseY = 420, maxH = 230, maxV = 100;
        for (var i = 0; i < 4; i++) {
          var bx = pn.cx - 120 + i * 66;
          var b = bar(g, bx, baseY, 40, pn.cols[i], pn.vals[i], maxV, maxH, pn.vals[i].toFixed(1));
          var lab = TX(g, bx + 20, baseY + 18, names[i], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
          items.push({ b: b, lab: lab, t0: 0.15 + i * 0.09 + p * 0.05, hi: i === 3 });
        }
      }
      var hl = TX(g, 480, 476, "SpanBERT: +3.3 F1 over Google's BERT on SQuAD 1.1 · +5.4 on SQuAD 2.0", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var f = 0; f < frames.length; f++) show(frames[f], e > 0.04 ? 1 : 0);
          for (var tt = 0; tt < titles.length; tt++) show(titles[tt], e > 0.08 ? 1 : 0);
          for (var k = 0; k < items.length; k++) {
            var it = items[k];
            it.b.set(clamp((e - it.t0) / 0.45, 0, 1));
            show(it.b.rect, e > it.t0 ? 1 : 0);
            show(it.lab, e > it.t0 ? 1 : 0);
            show(it.b.val, e > it.t0 + 0.3 ? 1 : 0);
            if (it.hi) it.b.val.setAttribute("font-size", 14);
          }
          show(hl, e > 0.85 ? 1 : 0);
        }
      };
    }
  );
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SpanBERT: Pre-training by Predicting Spans", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mask whole-word spans; boundary tokens reconstruct them · TACL 2019 · Joshi et al.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();