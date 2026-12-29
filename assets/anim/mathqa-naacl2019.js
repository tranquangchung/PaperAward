/* MathQA: Towards Interpretable Math Word Problem Solving (NAACL 2019) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/mathqa-naacl2019.js"></script> */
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
/* Scenes: MathQA (Amini et al., NAACL 2019) — word problems as operation programs */

var FOOT = "Amini et al. — NAACL 2019 · MathQA: 37k problems aligned with operation programs";

/* ---- Scene 1: problem -> operation program ---- */
step(
  "Each problem is aligned with a chain of domain-aware operations — every intermediate value becomes a named, checkable step.",
  FOOT,
  function (g) {
    var p1 = TX(g, 60, 140, "An artist wishes to paint a circular region on a square poster that is 3.4 feet on", { "font-size": 15, fill: C.ink, opacity: 0 });
    var p2 = TX(g, 60, 164, "a side. If the area of the circular region is to be 1/2 the poster area, what is the radius?", { "font-size": 15, fill: C.ink, opacity: 0 });
    var ops = ["Square_area(3.4)", "Multiply(11.56, 0.5)", "Divide(5.78, const_pi)", "Sqrt(1.8343)"];
    var chain = [];
    for (var i = 0; i < ops.length; i++) {
      chain.push(box(g, 40 + i * 185, 230, 165, 52, ops[i], C.blue, 13));
    }
    var out = box(g, 780, 230, 140, 52, "Answer 1.3543", C.teal, 15);
    var ars = [];
    for (var j = 0; j < 4; j++) ars.push(arrow(g, 205 + j * 185, 256, 225 + j * 185, 256, C.dim));
    var n1 = TX(g, 60, 340, "58 operations in 5 category hierarchies · arguments can reference numbers in the text", { "font-size": 15, fill: C.sub, opacity: 0 });
    var n2 = TX(g, 60, 372, "Lily's scores 85, 89, 80, 95  →  add1(85, 89) add2(174, 80) add3(254, 95) divide4(349, 4)", { "font-size": 15, fill: C.sub, opacity: 0 });
    var n3 = TX(g, 60, 420, "Crowd-annotated with a dynamic platform: 92% of programs judged valid by experts.", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
    return {
      update: function (e) {
        show([p1, p2], e > 0.03 ? 1 : 0);
        for (var i = 0; i < ops.length; i++) show(chain[i], e > 0.18 + i * 0.12 ? 1 : 0);
        for (var j = 0; j < ars.length; j++) show(ars[j], e > 0.24 + j * 0.12 ? 1 : 0);
        show(out, e > 0.68 ? 1 : 0);
        show(n1, e > 0.74 ? 1 : 0);
        show(n2, e > 0.82 ? 1 : 0);
        show(n3, e > 0.9 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 2: the solvability audit ---- */
step(
  "Before annotating, the authors audited all 97,467 AQuA problems and kept only the solvable ones.",
  FOOT,
  function (g) {
    var rows = [
      ["Total AQuA problems", 97467, C.dim],
      ["Solvable", 65991, C.blue],
      ["MathQA (annotated)", 37259, C.teal]
    ];
    var rects = [], labs = [], vals = [];
    for (var i = 0; i < rows.length; i++) {
      var w = Math.round(640 * rows[i][1] / 97467);
      labs.push(TX(g, 60, 168 + i * 76, rows[i][0], { "font-size": 16, fill: C.ink, opacity: 0 }));
      rects.push(S("rect", { x: 60, y: 180 + i * 76, width: 0, height: 40, rx: 6, fill: rows[i][2], opacity: 0.9 }, g));
      vals.push(TX(g, 60 + w + 14, 207 + i * 76, rows[i][1].toLocaleString("en-US"), { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 }));
    }
    var drops = TX(g, 60, 420, "Removed: 17,294 duplicates · 10,227 non-numeric · 6,643 need options · 1,991 sequence · 37 no words", { "font-size": 15, fill: C.red, opacity: 0 });
    var note = TX(g, 60, 452, "80 / 12 / 8 train–dev–test split for the 37,259 surviving problems.", { "font-size": 15, fill: C.sub, opacity: 0 });
    var widths = [640, 433, 245];
    return {
      update: function (e) {
        for (var i = 0; i < rects.length; i++) {
          var p = clamp((e - 0.05 - i * 0.22) / 0.2, 0, 1);
          show([rects[i], labs[i], vals[i]], p > 0 ? 1 : 0);
          rects[i].setAttribute("width", Math.round(widths[i] * ease(p)));
        }
        show(drops, e > 0.72 ? 1 : 0);
        show(note, e > 0.85 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 3: the seq2prog model ---- */
step(
  "Seq2prog: a bidirectional RNN encoder reads the problem; an attentional LSTM decoder writes the program token by token.",
  FOOT,
  function (g) {
    var enc = box(g, 60, 220, 200, 90, "Bidirectional\nRNN encoder", C.blue, 16);
    var att = S("circle", { cx: 380, cy: 265, r: 44, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
    var attl = TX(g, 344, 271, "attention", { "font-size": 14, fill: C.orange, opacity: 0 });
    var dec = box(g, 500, 220, 200, 90, "LSTM decoder", C.teal, 16);
    var toks = [];
    var ptoks = ["divide4", "(", "349", ",", "4", ")"];
    for (var i = 0; i < ptoks.length; i++) {
      toks.push(box(g, 60 + i * 96, 380, 86, 42, ptoks[i], C.blue, 15));
    }
    var a1 = arrow(g, 260, 265, 336, 265, C.dim);
    var a2 = arrow(g, 424, 265, 500, 265, C.dim);
    var a3 = arrow(g, 600, 265, 740, 265, C.dim);
    var ctx = S("path", { d: "M 160 220 Q 380 130 600 220", stroke: C.orange, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "5 4", opacity: 0 }, g);
    var ctxl = TX(g, 300, 152, "context vector a_i", { "font-size": 14, fill: C.orange, opacity: 0 });
    var run = box(g, 740, 220, 180, 90, "Execute beam", C.dim, 15);
    var note = TX(g, 60, 460, "Beam search, size 100 (200 for AQuA) · negative log-likelihood training · category variant switches decoder weights", { "font-size": 15, fill: C.sub, opacity: 0 });
    return {
      update: function (e) {
        show(enc, e > 0.05 ? 1 : 0);
        show(a1, e > 0.15 ? 1 : 0);
        show([att, attl], e > 0.25 ? 1 : 0);
        show(a2, e > 0.35 ? 1 : 0);
        show(dec, e > 0.42 ? 1 : 0);
        show(ctx, e > 0.5 ? 1 : 0);
        show(ctxl, e > 0.55 ? 1 : 0);
        for (var i = 0; i < toks.length; i++) show(toks[i], e > 0.55 + i * 0.05 ? 1 : 0);
        show(a3, e > 0.8 ? 1 : 0);
        show(run, e > 0.84 ? 1 : 0);
        show(note, e > 0.9 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 4: the category hard switch ---- */
step(
  "Categorization: n-gram lexicon scores pick a category, and the category hard-switches the decoder's parameters.",
  FOOT,
  function (g) {
    var cats = [["Geometry", C.dim], ["Physics", C.teal], ["Probability", C.dim], ["Gain-Loss", C.dim], ["General", C.dim]];
    var chips = [];
    for (var i = 0; i < cats.length; i++) {
      chips.push(box(g, 60 + i * 175, 170, 155, 50, cats[i][0], cats[i][1], 14));
    }
    var sw = TX(g, 60, 262, "fpc(c) counts lexicon n-grams of operations; argmax over categories with fpc > 0", { "font-size": 15, fill: C.sub, opacity: 0 });
    var on = box(g, 200, 310, 240, 64, "LSTM_Physics", C.teal, 17);
    var off = box(g, 520, 310, 240, 64, "LSTM_Geometry", C.dim, 17);
    var a1 = arrow(g, 355, 220, 320, 310, C.teal);
    var a2 = arrow(g, 355, 220, 640, 310, C.dim);
    var win = TX(g, 240, 402, "selected: one parameter set per category", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });
    var note = TX(g, 60, 440, "Lexicons are noisy — unit words like cm or liter can mislabel geometry as physics (error analysis).", { "font-size": 15, fill: C.orange, opacity: 0 });
    return {
      update: function (e) {
        for (var i = 0; i < chips.length; i++) show(chips[i], e > 0.04 + i * 0.07 ? 1 : 0);
        show(sw, e > 0.42 ? 1 : 0);
        show(off, e > 0.55 ? 1 : 0);
        show(a2, e > 0.55 ? 1 : 0);
        show(on, e > 0.7 ? 1 : 0);
        show(a1, e > 0.7 ? 1 : 0);
        show(win, e > 0.78 ? 1 : 0);
        show(note, e > 0.88 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 5: headline results (Table 3) ---- */
step(
  "Headline: category switching lifts Seq2prog to 54.2% on MathQA and 37.9% on AQuA — against a 20.0% random baseline.",
  FOOT,
  function (g) {
    var baseY = 430, maxH = 250, maxV = 60;
    var g1 = TX(g, 210, 160, "MathQA", { "font-size": 17, fill: C.ink, "font-weight": 700, opacity: 0 });
    var g2 = TX(g, 620, 160, "AQuA", { "font-size": 17, fill: C.ink, "font-weight": 700, opacity: 0 });
    var b1 = bar(g, 160, baseY, 84, C.blue, 51.9, maxV, maxH, "51.9");
    var b2 = bar(g, 268, baseY, 84, C.teal, 54.2, maxV, maxH, "54.2");
    var b3 = bar(g, 570, baseY, 84, C.blue, 33.0, maxV, maxH, "33.0");
    var b4 = bar(g, 678, baseY, 84, C.teal, 37.9, maxV, maxH, "37.9");
    var rndY = baseY - 20.0 / maxV * maxH;
    var rnd = S("line", { x1: 110, y1: rndY, x2: 850, y2: rndY, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "7 5", opacity: 0 }, g);
    var rndl = TX(g, 858, rndY + 5, "Random 20.0", { "font-size": 14, fill: C.red, opacity: 0 });
    var l1 = TX(g, 150, 458, "Seq2prog", { "font-size": 14, fill: C.sub, opacity: 0 });
    var l2 = TX(g, 262, 458, "+cat", { "font-size": 14, fill: C.teal, opacity: 0 });
    var l3 = TX(g, 560, 458, "Seq2prog", { "font-size": 14, fill: C.sub, opacity: 0 });
    var l4 = TX(g, 672, 458, "+cat", { "font-size": 14, fill: C.teal, opacity: 0 });
    var bars = [b1, b2, b3, b4];
    return {
      update: function (e) {
        show([g1, g2], e > 0.03 ? 1 : 0);
        show([l1, l2, l3, l4], e > 0.05 ? 1 : 0);
        for (var i = 0; i < bars.length; i++) {
          var p = clamp((e - 0.1 - i * 0.16) / 0.3, 0, 1);
          show([bars[i].rect, bars[i].val], p > 0 ? 1 : 0);
          bars[i].set(ease(p));
        }
        show([rnd, rndl], e > 0.78 ? 1 : 0);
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
    TX(svg, 40, 54, "MathQA: Interpretable Math Word Problem Solving with Operation-Based Formalisms", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Word problems as operation programs · NAACL 2019 · Amini et al.", { "font-size": 17, fill: C.sub });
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