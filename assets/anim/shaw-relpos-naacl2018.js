/* Shaw et al. 2018 - relative position representations
 * Assembled from .cache/shaw_scenes.js + cql_head + editfk_tail
 */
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
/* Scenes: Shaw, Uszkoreit, Vaswani 2018 — Self-Attention with Relative Position Representations (NAACL 2018) */

var FOOT = "Shaw, Uszkoreit, Vaswani — NAACL 2018 · relative position representations for self-attention";

/* ---- Scene 1: the blind spot ---- */
step(
  "The original Transformer adds sinusoidal position encodings to inputs — but attention scores still compare token content only.",
  FOOT,
  function (g) {
    var toks = ["the", "cat", "sat", "on", "mat"];
    var tks = [];
    for (var i = 0; i < toks.length; i++) {
      tks.push(box(g, 70 + i * 150, 150, 110, 46, toks[i], C.blue, 17));
      tks.push(box(g, 70 + i * 150, 208, 110, 40, "+ PE(pos " + (i + 1) + ")", C.dim, 13));
    }
    var t1 = TX(g, 70, 320, "score e_ij = (x_i W_Q) · (x_j W_K)ᵀ / √dz   ← content only", { "font-size": 17, fill: C.ink, opacity: 0 });
    var t2 = TX(g, 70, 356, "The distance between i and j never appears in the score.", { "font-size": 15, fill: C.sub, opacity: 0 });
    var warn = TX(g, 70, 412, "Order is a hint from the added encodings — not a first-class input.", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
    return {
      update: function (e) {
        for (var i = 0; i < tks.length; i++) show(tks[i], e > 0.04 + i * 0.06 ? 1 : 0);
        show(t1, e > 0.6 ? 1 : 0);
        show(t2, e > 0.72 ? 1 : 0);
        show(warn, e > 0.85 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 2: graph view with edges (mirrors Figure 1) ---- */
step(
  "Treat the sequence as a labeled, directed, fully connected graph: every ordered pair (i, j) carries an edge vector.",
  FOOT,
  function (g) {
    var xs = 90, ys = 400, w = 84, gap = 150;
    var labels = ["x1", "x2", "x3", "x4", "…", "xn"];
    var bx = [];
    for (var i = 0; i < labels.length; i++) {
      bx.push(box(g, xs + i * gap, ys, w, 44, labels[i], C.blue, 16));
    }
    function arc(x1, x2, hgt, col) {
      var mid = (x1 + x2) / 2;
      var p = S("path", {
        d: "M " + x1 + " " + (ys - 2) + " Q " + mid + " " + (ys - hgt) + " " + x2 + " " + (ys - 2),
        stroke: col, "stroke-width": 2, fill: "none", opacity: 0
      }, g);
      return p;
    }
    var a1 = arc(174, 240, 80, C.teal);
    var a2 = arc(324, 540, 150, C.teal);
    var a3 = arc(474, 840, 230, C.teal);
    var l1 = TX(g, 120, 302, "a = w₋₁  (one step)", { "font-size": 14, fill: C.teal, opacity: 0 });
    var l2 = TX(g, 390, 232, "a = w₂", { "font-size": 14, fill: C.teal, opacity: 0 });
    var l3 = TX(g, 590, 152, "a = w_k  (far apart)", { "font-size": 14, fill: C.teal, opacity: 0 });
    var note = TX(g, 70, 470, "Each edge carries learned vectors a_V and a_K, indexed by the relative distance j − i.", { "font-size": 15, fill: C.sub, opacity: 0 });
    return {
      update: function (e) {
        for (var i = 0; i < bx.length; i++) show(bx[i], e > 0.03 + i * 0.05 ? 1 : 0);
        show(a1, e > 0.4 ? 1 : 0); show(l1, e > 0.45 ? 1 : 0);
        show(a2, e > 0.55 ? 1 : 0); show(l2, e > 0.6 ? 1 : 0);
        show(a3, e > 0.7 ? 1 : 0); show(l3, e > 0.75 ? 1 : 0);
        show(note, e > 0.85 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 3: two injection points ---- */
step(
  "Relative vectors enter attention in exactly two places: the score (key path) and the output sum (value path).",
  FOOT,
  function (g) {
    var pa = box(g, 60, 130, 400, 300, "", C.line, 1);
    var pb = box(g, 500, 130, 400, 300, "", C.line, 1);
    var ha = TX(g, 80, 168, "KEY PATH — changes what is attended to", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
    var qa = box(g, 90, 190, 340, 44, "query  x_i W_Q", C.blue, 15);
    var ka = box(g, 90, 252, 340, 44, "key  x_j W_K  +  a_K", C.orange, 15);
    var sa = box(g, 90, 330, 340, 60, "e_ij = (x_i W_Q)(x_j W_K + a_K)ᵀ / √dz", C.teal, 13);
    var hb = TX(g, 520, 168, "VALUE PATH — changes what is summed", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
    var vb = box(g, 530, 190, 340, 44, "value  x_j W_V  +  a_V", C.orange, 15);
    var sb = box(g, 530, 270, 340, 60, "z_i = Σ_j  α_ij (x_j W_V + a_V)", C.teal, 15);
    var note = TX(g, 70, 462, "Everything else — softmax, multi-head split, residuals — stays the same.", { "font-size": 15, fill: C.sub, opacity: 0 });
    var nodes = [pa, pb, ha, qa, ka, sa, hb, vb, sb, note];
    return {
      update: function (e) {
        show([pa, ha, qa, ka, sa], e > 0.05 ? 1 : 0);
        show([pb, hb, vb, sb], e > 0.4 ? 1 : 0);
        show(note, e > 0.8 ? 1 : 0);
      }
    };
  }
);
/* ---- Scene 4: clip the distance ---- */
step(
  "Distances are clipped to ±k: only 2k+1 distinct vectors, so the model behaves identically at any sequence length.",
  FOOT,
  function (g) {
    var axis = S("line", { x1: 80, y1: 210, x2: 880, y2: 210, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g);
    var ticks = [];
    for (var i = -6; i <= 6; i++) {
      var x = 480 + i * 60;
      ticks.push(S("line", { x1: x, y1: 204, x2: x, y2: 216, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g));
      var tx = TX(g, x - 10, 194, (i > 0 ? "+" + i : "" + i), { "font-size": 13, fill: C.sub, opacity: 0 });
      ticks.push(tx);
    }
    var hl = TX(g, 70, 160, "relative distance j − i   (k = 2)", { "font-size": 14, fill: C.sub, opacity: 0 });
    var vs = [];
    var vl = ["w₋₂", "w₋₁", "w₀", "w₁", "w₂"];
    for (var j = 0; j < 5; j++) {
      vs.push(box(g, 150 + j * 140, 330, 96, 48, vl[j], C.teal, 17));
    }
    function drop(x1, y1, x2, y2, col) {
      return S("path", { d: "M " + x1 + " " + y1 + " L " + x2 + " " + y2, stroke: col, "stroke-width": 2, fill: "none", opacity: 0 }, g);
    }
    var d1 = drop(180, 222, 198, 328, C.red);
    var d2 = drop(480, 222, 478, 328, C.dim);
    var d3 = drop(840, 222, 758, 328, C.red);
    var n1 = TX(g, 96, 274, "−5 clipped to −2", { "font-size": 14, fill: C.red, opacity: 0 });
    var n3 = TX(g, 790, 274, "+6 clipped to +2", { "font-size": 14, fill: C.red, opacity: 0 });
    var note = TX(g, 70, 428, "A pair 500 apart uses the same w₂ as one 3 apart — no unseen indices at any length.", { "font-size": 15, fill: C.sub, opacity: 0 });
    var all = [axis, hl].concat(ticks).concat(vs).concat([d1, d2, d3, n1, n3, note]);
    return {
      update: function (e) {
        show([axis, hl], e > 0.03 ? 1 : 0);
        show(ticks, e > 0.12 ? 1 : 0);
        show(vs, e > 0.35 ? 1 : 0);
        show([d1, n1], e > 0.55 ? 1 : 0);
        show(d2, e > 0.62 ? 1 : 0);
        show([d3, n3], e > 0.7 ? 1 : 0);
        show(note, e > 0.85 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 5: Table 2 — clipping ablation ---- */
step(
  "Table 2: k = 0 collapses to 12.5 BLEU — but from k = 2 upward, performance is flat.",
  FOOT,
  function (g) {
    TX(g, 70, 132, "EN-DE dev BLEU vs clipping distance k (newstest2013)", { "font-size": 15, fill: C.sub });
    var ks = ["0", "1", "2", "4", "16"];
    var vals = [12.5, 25.5, 25.8, 25.9, 25.8];
    var bars = [];
    for (var i = 0; i < 5; i++) {
      var col = i === 0 ? C.red : C.teal;
      bars.push(bar(g, 130 + i * 155, 420, 92, col, vals[i], 28, 250, String(vals[i])));
      TX(g, 160 + i * 155, 450, "k = " + ks[i], { "font-size": 14, fill: C.sub });
    }
    var note = TX(g, 70, 476, "Nearby offsets carry the signal; k ≥ 2 shows no variation (paper: Table 2).", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
    return {
      update: function (e) {
        for (var i = 0; i < bars.length; i++) { if (e > 0.1 + i * 0.13) { show([bars[i].rect, bars[i].val], 1); bars[i].set(1); } }
        show(note, e > 0.82 ? 1 : 0);
      }
    };
  }
);

/* ---- Scene 6: headline Table 1 ---- */
step(
  "Table 1: relative beats absolute everywhere — +1.3 BLEU on big EN-DE (27.9 → 29.2).",
  FOOT,
  function (g) {
    TX(g, 70, 132, "WMT 2014 newstest2014 BLEU · EN-DE (axis zoomed to start at 24)", { "font-size": 15, fill: C.sub });
    var baseY = 420;
    var bAbs = bar(g, 190, baseY, 78, C.dim, 26.5 - 24, 6, 250, "26.5");
    var bRel = bar(g, 282, baseY, 78, C.teal, 26.8 - 24, 6, 250, "26.8");
    var bAbs2 = bar(g, 560, baseY, 78, C.dim, 27.9 - 24, 6, 250, "27.9");
    var bRel2 = bar(g, 652, baseY, 78, C.teal, 29.2 - 24, 6, 250, "29.2");
    TX(g, 196, 452, "base", { "font-size": 15, fill: C.sub });
    TX(g, 566, 452, "big", { "font-size": 15, fill: C.sub });
    S("rect", { x: 130, y: 158, width: 16, height: 16, fill: C.dim, rx: 3 }, g);
    TX(g, 154, 171, "absolute PE", { "font-size": 14, fill: C.sub });
    S("rect", { x: 300, y: 158, width: 16, height: 16, fill: C.teal, rx: 3 }, g);
    TX(g, 324, 171, "relative (learned)", { "font-size": 14, fill: C.sub });
    var plus = TX(g, 768, 246, "+1.3", { "font-size": 48, "font-weight": 800, fill: C.teal, opacity: 0 });
    var plus2 = TX(g, 768, 278, "BLEU, big EN-DE", { "font-size": 15, fill: C.sub, opacity: 0 });
    var note = TX(g, 70, 476, "EN-FR gains too (+0.5 base, +0.3 big); adding absolute PE on top gives nothing more.", { "font-size": 15, fill: C.orange, "font-weight": 700, opacity: 0 });
    return {
      update: function (e) {
        var seq = [bAbs, bRel, bAbs2, bRel2];
        for (var i = 0; i < seq.length; i++) { if (e > 0.08 + i * 0.12) { show([seq[i].rect, seq[i].val], 1); seq[i].set(1); } }
        show([plus, plus2], e > 0.62 ? 1 : 0);
        show(note, e > 0.84 ? 1 : 0);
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
    TX(svg, 40, 54, "Self-Attention with Relative Position Representations", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Relative distance edges in attention · NAACL 2018 · Shaw et al.", { "font-size": 17, fill: C.sub });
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