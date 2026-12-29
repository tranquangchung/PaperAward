/* PaperAward animation — GraphCodeBERT (ICLR 2021), id: graphcodebert-iclr2021
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    attrs = attrs || {};
    var t = S("text", { x: x, y: y, fill: attrs.fill || "#9aa8b6", "font-size": attrs["font-size"] || 16, "font-weight": attrs["font-weight"] || 400, "text-anchor": attrs["text-anchor"] || "start" }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };

  var scenes = [];

  function arrow(g, x1, y1, x2, y2, col) {
    col = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bx = x2 - 10 * dx / len, by = y2 - 10 * dy / len;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col, "stroke-width": 2 }, g);
    var px = -dy / len, py = dx / len;
    S("polygon", { points: x2 + "," + y2 + " " + (bx + 5 * px) + "," + (by + 5 * py) + " " + (bx - 5 * px) + "," + (by - 5 * py), fill: col }, g);
  }

  function box(g, x, y, w, h, label, col, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: col || C.blue, "stroke-width": 1.6 }, g);
    TX(g, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label, { "text-anchor": "middle", fill: col || C.blue, "font-size": fs || 15, "font-weight": 700 });
  }

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.setAttribute("style", "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;");
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    root.appendChild(svg);
    el.appendChild(root); /* attach BEFORE building scenes: getTotalLength needs a rendered element */

    TX(svg, 40, 54, "GraphCodeBERT — attention that follows the data flow", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Guo et al., ICLR 2021 — arXiv 2009.08366 · CodeSearchNet", { "font-size": 17, fill: C.sub });

    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    scenes = [
      gcbScene1(svg), gcbScene2(svg), gcbScene3(svg), gcbScene4(svg), gcbScene5(svg), gcbScene6(svg)
    ];

    var stl = document.createElement("style");
    stl.textContent = ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;}" +
      ".pwa-ctl button:hover{filter:brightness(1.15);}.pwa-ctl button:active{transform:translateY(1px);}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px;}" +
      ".pwa-nav{background:#3b82f6;color:#ffffff;}.pwa-play{background:#2dd4bf;color:#04231c;}";
    document.head.appendChild(stl);

    var ctl = document.createElement("div");
    ctl.setAttribute("class", "pwa-ctl");
    ctl.setAttribute("style", "display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;");
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;");
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext); ctl.appendChild(capTx); ctl.appendChild(indTx);
    el.appendChild(ctl);

    var n = scenes.length;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, n - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < n; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + n;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / 2600;
        if (t >= 1 + 500 / 2600) { t = 0; idx = (idx + 1) % n; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + n) % n; t = 0; playing = false; render(); };
    bNext.onclick = function () { idx = (idx + 1) % n; t = 0; playing = false; render(); };
    bPlay.onclick = function () { playing = !playing; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
  }

  function ramp(it, t) {
    var d = it.b - it.a;
    return ease(clamp(d > 0 ? (t - it.a) / d : 1, 0, 1));
  }

  function makeUpdater(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.draw) it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
      }
    };
  }
  function staged(el, a, b) { el.setAttribute("opacity", 0); return { el: el, a: a, b: b }; }
  function grow(el, a, b, hMax, y0) {
    return { el: el, a: a, b: b, grow: true, hMax: hMax, y0: y0 };
  }
  function hgrow(el, a, b, wMax) {
    return { el: el, a: a, b: b, hgrow: true, wMax: wMax };
  }
  function makeGrower(items) {
    return function (t) {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var e = ramp(it, t);
        it.el.setAttribute("opacity", e);
        if (it.grow) {
          var h = it.hMax * e;
          it.el.setAttribute("height", Math.max(0.01, h));
          it.el.setAttribute("y", it.y0 - h);
        } else if (it.hgrow) {
          it.el.setAttribute("width", Math.max(0.01, it.wMax * e));
        } else if (it.draw) {
          it.el.setAttribute("stroke-dashoffset", (1 - e) * it.len);
        }
      }
    };
  }
  function drawLine(el, a, b) {
    var len = el.getTotalLength ? el.getTotalLength() : 600;
    el.setAttribute("stroke-dasharray", len);
    el.setAttribute("stroke-dashoffset", len);
    return { el: el, a: a, b: b, draw: true, len: len };
  }

  /* ---------------- Scene 1: the problem (Figure 5 case study) ---------------- */
  function gcbScene1(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "One flipped token — same tokens, new meaning", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    var lp = S("rect", { x: 70, y: 170, width: 400, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(lp, 0.05, 0.2));
    items.push(staged(TX(g, 270, 200, "Figure 5 case study: comment vs code", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.1, 0.25));
    items.push(staged(TX(g, 95, 238, "comment:  \"compute the sum value", { "font-size": 14.5 }), 0.2, 0.32));
    items.push(staged(TX(g, 95, 260, "of a and b\"", { "font-size": 14.5 }), 0.2, 0.32));
    items.push(staged(TX(g, 95, 300, "return a", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.32, 0.45));
    items.push(staged(TX(g, 95, 336, "return b", { "font-size": 17, "font-weight": 700, fill: C.red }), 0.45, 0.58));
    items.push(staged(TX(g, 205, 336, "← one token flipped", { "font-size": 13.5, fill: C.dim }), 0.45, 0.58));
    items.push(staged(TX(g, 95, 390, "true label: 0 — the comment no longer", { "font-size": 14, fill: C.orange }), 0.6, 0.72));
    items.push(staged(TX(g, 95, 410, "describes the code", { "font-size": 14, fill: C.orange }), 0.6, 0.72));

    var rp = S("rect", { x: 510, y: 170, width: 390, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(rp, 0.05, 0.2));
    items.push(staged(TX(g, 705, 200, "P(match) predicted by the model", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.1, 0.25));
    items.push(staged(TX(g, 535, 250, "token-only (no data flow)", { "font-size": 15, fill: C.sub }), 0.35, 0.48));
    items.push(staged(TX(g, 875, 250, "0.8608", { "text-anchor": "end", "font-size": 21, "font-weight": 800, fill: C.red }), 0.35, 0.48));
    items.push(staged(TX(g, 535, 275, "says \"match\" — wrong", { "font-size": 13.5, fill: C.red }), 0.48, 0.6));
    items.push(staged(TX(g, 535, 330, "GraphCodeBERT", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.62, 0.75));
    items.push(staged(TX(g, 875, 330, "0.4615", { "text-anchor": "end", "font-size": 21, "font-weight": 800, fill: C.teal }), 0.62, 0.75));
    items.push(staged(TX(g, 535, 355, "says \"no match\" — right", { "font-size": 13.5, fill: C.teal }), 0.75, 0.88));
    items.push(staged(TX(g, 480, 462, "Tokens do not change; what the value comes from does — and the graph sees it.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.88, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "Flip one token in the code and the meaning changes. Token-only models still predict \"match\" (0.8608); the data flow catches it (0.4615).",
      footer: "Figure 5: probability that the comment describes the code; true label 0 after the flip." };
  }

  /* ---------------- Scene 2: data flow graph (Figure 1) ---------------- */
  function gcbScene2(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Data flow: where does each value come from?", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    var cp = S("rect", { x: 60, y: 180, width: 290, height: 190, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(cp, 0.05, 0.2));
    items.push(staged(TX(g, 205, 210, "source code", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.1, 0.22));
    items.push(staged(TX(g, 85, 248, "def f(a, b):", { "font-size": 16, fill: C.ink }), 0.15, 0.28));
    items.push(staged(TX(g, 85, 276, "    s = a + b", { "font-size": 16, fill: C.ink }), 0.15, 0.28));
    items.push(staged(TX(g, 85, 304, "    return s", { "font-size": 16, fill: C.ink }), 0.15, 0.28));
    items.push(staged(TX(g, 85, 344, "variables:  a, b, s", { "font-size": 13.5, fill: C.dim }), 0.28, 0.4));

    var pth = S("path", { d: "M 365 275 L 455 275", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(pth, 0.32, 0.5));
    items.push(staged(TX(g, 410, 255, "parse", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim }), 0.4, 0.52));

    var gp = S("rect", { x: 470, y: 180, width: 430, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(gp, 0.42, 0.55));
    items.push(staged(TX(g, 685, 210, "data flow graph", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.45, 0.57));

    function node(cx, cy, label, col) {
      var c = S("circle", { cx: cx, cy: cy, r: 22, fill: "none", stroke: col, "stroke-width": 2 }, g);
      var t = TX(g, cx, cy + 6, label, { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: col });
      return [staged(c, 0.55, 0.68), staged(t, 0.55, 0.68)];
    }
    var na = node(580, 250, "a", C.purple); items.push(na[0]); items.push(na[1]);
    var nb = node(790, 250, "b", C.purple); items.push(nb[0]); items.push(nb[1]);
    var ns = node(685, 335, "s", C.purple); items.push(ns[0]); items.push(ns[1]);
    var nr = node(685, 405, "ret", C.orange); items.push(nr[0]); items.push(nr[1]);

    var e1 = S("path", { d: "M 597 266 L 668 320", stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(e1, 0.68, 0.78));
    var e2 = S("path", { d: "M 773 266 L 702 320", stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(e2, 0.68, 0.78));
    var e3 = S("path", { d: "M 685 357 L 685 381", stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(e3, 0.78, 0.88));
    arrow(g, 668, 320, 672, 323, C.teal); /* heads drawn after lines */
    arrow(g, 702, 320, 698, 323, C.teal);
    arrow(g, 685, 381, 685, 386, C.teal);
    items.push(staged(TX(g, 890, 425, "edges = \"value comes from\"", { "text-anchor": "end", "font-size": 14, fill: C.sub }), 0.88, 1.0));
    items.push(staged(TX(g, 480, 462, "The AST knows grammar; the data flow knows dependencies — pre-training runs on dependencies.", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.9, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "Parse the code, collect its variables, and connect them by \"value comes from\" edges — that is the data flow graph.",
      footer: "Figure 1: source code → AST → variables → data flow; purple = variables, teal = value dependencies." };
  }

  /* ---------------- Scene 3: graph-guided mask ---------------- */
  function gcbScene3(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "A mask turns plain attention into graph message passing", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));
    items.push(staged(TX(g, 109, 172, "one sequence: tokens, code, variable nodes  (≤ 128 nodes)", { "font-size": 14, fill: C.sub }), 0.08, 0.2));

    var toks = [
      ["[CLS]", C.dim], ["w₁", C.blue], ["w₂", C.blue], ["[SEP]", C.dim],
      ["c₁", C.teal], ["c₂", C.teal], ["c₃", C.teal], ["[SEP]", C.dim],
      ["vₐ", C.purple], ["v_b", C.purple], ["v_s", C.purple]
    ];
    for (var i = 0; i < toks.length; i++) {
      (function (i) {
        var x = 109 + i * 68;
        var r = S("rect", { x: x, y: 185, width: 62, height: 34, rx: 7, fill: "none", stroke: toks[i][1], "stroke-width": 1.6 }, g);
        var t = TX(g, x + 31, 207, toks[i][0], { "text-anchor": "middle", "font-size": 13.5, "font-weight": 700, fill: toks[i][1] });
        items.push(staged(r, 0.12 + i * 0.02, 0.24 + i * 0.02));
        items.push(staged(t, 0.12 + i * 0.02, 0.24 + i * 0.02));
      })(i);
    }

    var rules = [
      [C.teal, 0.42, "query & key both text or code — or [CLS]/[SEP]   →   M = 0"],
      [C.purple, 0.52, "query & key are variable nodes joined by a data-flow edge   →   M = 0"],
      [C.red, 0.62, "every other pair   →   M = −∞, softmax weight 0"]
    ];
    for (var j = 0; j < rules.length; j++) {
      (function (j) {
        var y = 285 + j * 42;
        var dot = S("circle", { cx: 135, cy: y - 5, r: 5, fill: rules[j][0] }, g);
        var t = TX(g, 155, y, rules[j][2], { "font-size": 15.5, fill: C.ink });
        items.push(staged(dot, rules[j][1], rules[j][1] + 0.1));
        items.push(staged(t, rules[j][1], rules[j][1] + 0.1));
      })(j);
    }

    items.push(staged(TX(g, 480, 430, "head_i = softmax( Q_i K_iᵀ / √d_k + M ) · V_i", { "text-anchor": "middle", "font-size": 19, "font-weight": 600, fill: C.ink }), 0.76, 0.9));
    items.push(staged(TX(g, 480, 462, "No new parameters — the mask alone decides who may listen to whom (Eq. 4 + Eq. 6).", { "text-anchor": "middle", "font-size": 14.5, fill: C.dim }), 0.88, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "The mask M decides who may attend: text↔text, code↔code, graph edges, and [CLS]/[SEP]. Everything else is −∞.",
      footer: "Eq. 4 + Eq. 6: the graph is baked into the attention mask — zero extra parameters, ≤128 nodes per sequence." };
  }

  /* ---------------- Scene 4: three pre-training tasks ---------------- */
  function gcbScene4(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Three pre-training tasks — the model rebuilds the graph", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    var px = [60, 350, 640], cw = 270;
    for (var p = 0; p < 3; p++) {
      var pr = S("rect", { x: px[p], y: 170, width: cw, height: 255, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g);
      items.push(staged(pr, 0.05 + p * 0.06, 0.18 + p * 0.06));
    }

    /* col 1: masked LM */
    items.push(staged(TX(g, 195, 203, "1 · Masked LM", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.teal }), 0.12, 0.25));
    items.push(staged(TX(g, 195, 248, "s = a + [MASK]", { "text-anchor": "middle", "font-size": 15, fill: C.ink }), 0.2, 0.33));
    items.push(staged(TX(g, 195, 292, "15% of code tokens masked", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub }), 0.3, 0.42));
    items.push(staged(TX(g, 195, 316, "80% [MASK], 10% random, 10% keep", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.3, 0.42));
    items.push(staged(TX(g, 195, 388, "cross-entropy on the masked", { "text-anchor": "middle", "font-size": 13, fill: C.dim }), 0.4, 0.52));
    items.push(staged(TX(g, 195, 408, "tokens (Eq. 3)", { "text-anchor": "middle", "font-size": 13, fill: C.dim }), 0.4, 0.52));

    /* col 2: edge prediction */
    items.push(staged(TX(g, 485, 203, "2 · Edge prediction", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.purple }), 0.18, 0.3));
    var n1 = S("circle", { cx: 425, cy: 258, r: 18, fill: "none", stroke: C.purple, "stroke-width": 1.8 }, g);
    var n2 = S("circle", { cx: 545, cy: 258, r: 18, fill: "none", stroke: C.purple, "stroke-width": 1.8 }, g);
    var n3 = S("circle", { cx: 485, cy: 333, r: 18, fill: "none", stroke: C.purple, "stroke-width": 1.8 }, g);
    items.push(staged(n1, 0.25, 0.37)); items.push(staged(n2, 0.25, 0.37)); items.push(staged(n3, 0.25, 0.37));
    items.push(staged(TX(g, 425, 264, "a", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.purple }), 0.25, 0.37));
    items.push(staged(TX(g, 545, 264, "b", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.purple }), 0.25, 0.37));
    items.push(staged(TX(g, 485, 339, "s", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.purple }), 0.25, 0.37));
    var a1 = S("path", { d: "M 438 272 L 472 318", stroke: C.teal, "stroke-width": 2, fill: "none" }, g);
    items.push(drawLine(a1, 0.37, 0.47));
    var a2 = S("path", { d: "M 532 272 L 498 318", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5", fill: "none" }, g);
    items.push(staged(a2, 0.45, 0.55));
    items.push(staged(TX(g, 555, 305, "hidden?", { "font-size": 13, fill: C.orange }), 0.5, 0.6));
    items.push(staged(TX(g, 485, 385, "hide edges of 20% of nodes;", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.55, 0.67));
    items.push(staged(TX(g, 485, 405, "predict real pairs (BCE, Eq. 7)", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.55, 0.67));

    /* col 3: node alignment */
    items.push(staged(TX(g, 775, 203, "3 · Node alignment", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.orange }), 0.24, 0.36));
    var cb = S("rect", { x: 700, y: 238, width: 76, height: 32, rx: 7, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g);
    var ct = TX(g, 738, 259, "a = 3", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.teal });
    items.push(staged(cb, 0.32, 0.44)); items.push(staged(ct, 0.32, 0.44));
    var vn = S("circle", { cx: 775, cy: 335, r: 20, fill: "none", stroke: C.purple, "stroke-width": 1.8 }, g);
    var vt = TX(g, 775, 341, "vₐ", { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: C.purple });
    items.push(staged(vn, 0.42, 0.54)); items.push(staged(vt, 0.42, 0.54));
    var lk = S("path", { d: "M 745 272 L 770 316", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 5", fill: "none" }, g);
    items.push(staged(lk, 0.5, 0.62));
    items.push(staged(TX(g, 775, 390, "which code token identifies", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.6, 0.72));
    items.push(staged(TX(g, 775, 410, "this variable? (BCE, Eq. 8)", { "text-anchor": "middle", "font-size": 13, fill: C.sub }), 0.6, 0.72));

    items.push(staged(TX(g, 480, 462, "Total loss = MLM + edge prediction + node alignment — structure is learned, not hard-coded.", { "text-anchor": "middle", "font-size": 15, fill: C.sub }), 0.82, 1.0));

    return { g: g, api: { update: makeUpdater(items) },
      caption: "Masked LM grounds the tokens; edge prediction and node alignment (20% of nodes each) force the model to rebuild the graph.",
      footer: "Eq. 3, 7, 8: three losses; the two structure tasks give the graph back to the model for free." };
  }

  /* ---------------- Scene 5: ablation (Table 5) ---------------- */
  function gcbScene5(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Ablation: the data flow is the biggest single win", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));
    items.push(staged(TX(g, 130, 182, "validation MRR (zoomed 0.68–0.72)", { "font-size": 13.5, fill: C.dim }), 0.05, 0.18));
    var base = S("line", { x1: 130, y1: 430, x2: 830, y2: 430, stroke: C.line, "stroke-width": 1.4 }, g);
    items.push(staged(base, 0.05, 0.18));

    var bars = [
      ["full", 0.713, 210, 168, C.teal, 0.15],
      ["− EdgePred", 0.707, 390, 132, C.blue, 0.30],
      ["− NodeAlign", 0.703, 570, 108, C.purple, 0.45],
      ["− Data Flow", 0.693, 750, 48, C.red, 0.60]
    ];
    for (var i = 0; i < bars.length; i++) {
      (function (i) {
        var name = bars[i][0], val = bars[i][1], cx = bars[i][2], h = bars[i][3], col = bars[i][4], a = bars[i][5];
        var r = S("rect", { x: cx - 45, y: 430, width: 90, height: 0.01, rx: 5, fill: col }, g);
        items.push(grow(r, a, a + 0.18, h, 430));
        items.push(staged(TX(g, cx, 430 - h - 10, val.toFixed(3), { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: col }), a + 0.12, a + 0.26));
        items.push(staged(TX(g, cx, 456, name, { "text-anchor": "middle", "font-size": 14, fill: C.sub }), a + 0.05, a + 0.18));
      })(i);
    }

    items.push(staged(TX(g, 480, 480, "Without the graph, performance collapses back to token-only CodeBERT (0.693).", { "text-anchor": "middle", "font-size": 14.5, fill: C.sub }), 0.85, 1.0));

    return { g: g, api: { update: makeGrower(items) },
      caption: "Table 5 ablation: removing data flow costs 2.0 MRR points — more than removing either auxiliary task.",
      footer: "0.713 → 0.693 without data flow; 0.707 without edge prediction; 0.703 without node alignment." };
  }

  /* ---------------- Scene 6: headline results (Tables 1 & 4) ---------------- */
  function gcbScene6(svg) {
    var g = S("g", { display: "none" }, svg);
    var items = [];
    items.push(staged(TX(g, 480, 138, "Headline: one graph lifts all four tasks", { "text-anchor": "middle", "font-size": 20, "font-weight": 700, fill: C.ink }), 0.0, 0.15));

    /* left: code search MRR */
    items.push(staged(S("rect", { x: 60, y: 170, width: 410, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g), 0.05, 0.18));
    items.push(staged(TX(g, 72, 198, "Code search — MRR (Table 1)", { "font-size": 15.5, fill: C.sub }), 0.08, 0.2));
    var L = [
      ["selfAtt", "0.419", 93, C.dim, 0.15],
      ["RoBERTa", "0.617", 137, C.blue, 0.25],
      ["CodeBERT", "0.693", 154, C.sub, 0.35],
      ["GraphCodeBERT", "0.713", 158, C.teal, 0.45]
    ];
    for (var i = 0; i < L.length; i++) {
      (function (i) {
        var name = L[i][0], val = L[i][1], w = L[i][2], col = L[i][3], a = L[i][4];
        var row = 232 + i * 40;
        items.push(staged(TX(g, 72, row, name, { "font-size": 13.5, fill: name === "GraphCodeBERT" ? C.ink : C.sub, "font-weight": name === "GraphCodeBERT" ? 700 : 400 }), a, a + 0.1));
        var bar = S("rect", { x: 218, y: row - 16, width: 0.01, height: 21, rx: 4, fill: col }, g);
        items.push(hgrow(bar, a + 0.04, a + 0.2, w));
        items.push(staged(TX(g, 218 + w + 8, row, val, { "font-size": 14.5, "font-weight": 700, fill: col }), a + 0.14, a + 0.28));
      })(i);
    }

    /* right: refinement exact-match */
    items.push(staged(S("rect", { x: 610, y: 170, width: 310, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.4 }, g), 0.05, 0.18));
    items.push(staged(TX(g, 622, 198, "Refinement — exact-match % (Table 4)", { "font-size": 15.5, fill: C.sub }), 0.08, 0.2));
    var R = [
      ["CodeBERT · small", "16.4", 90, C.blue, 0.18],
      ["GCB · small", "17.3", 95, C.teal, 0.28],
      ["CodeBERT · medium", "5.2", 29, C.blue, 0.38],
      ["GCB · medium", "9.1", 50, C.teal, 0.48]
    ];
    for (var j = 0; j < R.length; j++) {
      (function (j) {
        var name = R[j][0], val = R[j][1], w = R[j][2], col = R[j][3], a = R[j][4];
        var row = 232 + j * 40;
        items.push(staged(TX(g, 622, row, name, { "font-size": 13, fill: name.indexOf("GCB") === 0 ? C.ink : C.sub, "font-weight": name.indexOf("GCB") === 0 ? 700 : 400 }), a, a + 0.1));
        var bar = S("rect", { x: 766, y: row - 16, width: 0.01, height: 21, rx: 4, fill: col }, g);
        items.push(hgrow(bar, a + 0.04, a + 0.2, w));
        items.push(staged(TX(g, 766 + w + 8, row, val + "%", { "font-size": 13.5, "font-weight": 700, fill: col }), a + 0.14, a + 0.28));
      })(j);
    }

    items.push(staged(TX(g, 480, 462, "One idea — data flow — lifts search, clone, translation and refinement (Tables 1–4).", { "text-anchor": "middle", "font-size": 15.5, fill: C.sub }), 0.82, 1.0));

    return { g: g, api: { update: makeGrower(items) },
      caption: "Best or tied-best on search, clone detection, translation and refinement — the graph pays off everywhere.",
      footer: "Tables 1–4: MRR 0.713; clone F1 0.950; Java→C# BLEU 80.58; refinement Acc 17.3 / 9.1." };
  }

  window.PaperAnim = { mount: mount };
})();