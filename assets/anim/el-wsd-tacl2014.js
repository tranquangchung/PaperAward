/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* el-wsd-tacl2014 scenes */
step("Two tasks, one graph", "WSD and EL were solved by separate pipelines", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 130, width: 250, height: 90, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  S("rect", { x: 60, y: 300, width: 250, height: 90, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 185, 165, "Word sense disambiguation", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 185, 192, "which sense of 'strikers'?", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 185, 335, "Entity linking", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 185, 362, "which Mario plays in Munich?", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  var nodes = [[620, 200], [740, 260], [660, 340], [560, 280], [790, 170]];
  var edges = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4]];
  for (var e = 0; e < edges.length; e++) {
    S("line", { x1: nodes[edges[e][0]][0], y1: nodes[edges[e][0]][1], x2: nodes[edges[e][1]][0], y2: nodes[edges[e][1]][1], stroke: C.line, "stroke-width": 1.5 }, g1);
  }
  for (var n = 0; n < nodes.length; n++) S("circle", { cx: nodes[n][0], cy: nodes[n][1], r: 8, fill: C.teal }, g1);
  TX(g1, 665, 400, "BabelNet 1.1.1: senses + entity pages", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  arrow(g2, 316, 175, 545, 235, C.orange);
  arrow(g2, 316, 345, 545, 300, C.orange);
  TX(g2, 480, 452, "same search: pick interpretations that agree with each other", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Semantic signatures, precomputed once", "Triangle-weighted random walks on the graph", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var v = [300, 240], a = [450, 170], b = [450, 310], c = [600, 240], d = [720, 180];
  S("line", { x1: v[0], y1: v[1], x2: a[0], y2: a[1], stroke: C.teal, "stroke-width": 3 }, g0);
  S("line", { x1: v[0], y1: v[1], x2: b[0], y2: b[1], stroke: C.teal, "stroke-width": 3 }, g0);
  S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.teal, "stroke-width": 3 }, g0);
  S("line", { x1: v[0], y1: v[1], x2: c[0], y2: c[1], stroke: C.line, "stroke-width": 1.5 }, g0);
  S("line", { x1: c[0], y1: c[1], x2: d[0], y2: d[1], stroke: C.line, "stroke-width": 1.5 }, g0);
  S("circle", { cx: v[0], cy: v[1], r: 10, fill: C.blue }, g1);
  S("circle", { cx: a[0], cy: a[1], r: 8, fill: C.teal }, g1);
  S("circle", { cx: b[0], cy: b[1], r: 8, fill: C.teal }, g1);
  S("circle", { cx: c[0], cy: c[1], r: 7, fill: C.slate }, g1);
  S("circle", { cx: d[0], cy: d[1], r: 7, fill: C.slate }, g1);
  TX(g1, 285, 275, "v", { "font-size": 15, "font-style": "italic", fill: C.ink });
  TX(g1, 455, 148, "v'", { "font-size": 14, "font-style": "italic", fill: C.sub });
  TX(g1, 455, 338, "v''", { "font-size": 14, "font-style": "italic", fill: C.sub });
  TX(g2, 480, 122, "weight(v,v') = directed triangles closing on the edge, + 1", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 398, "walk jumps to neighbours proportional to weight, restarts at v with prob. α", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 432, "after n steps, nodes hit at least η times = v's semantic signature", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Coherence: the Mario example", "Candidates endorse each other in the interpretation graph", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg), g3 = S("g", {}, svg);
  TX(g1, 480, 122, "'Thomas and Mario are strikers playing in Munich'", { "font-size": 15, "font-style": "italic", fill: C.ink, "text-anchor": "middle" });
  var rows = [["(Mario Gomez, Mario)", "3/3 · 5 = 5", C.teal], ["(Mario Adorf, Mario)", "2/3 · 2 = 1.3", C.sub], ["(Mario Basler, Mario)", "1/3 · 1 = 0.3", C.red]];
  for (var i = 0; i < 3; i++) {
    S("rect", { x: 250, y: 155 + i * 62, width: 460, height: 48, rx: 8, fill: C.bg, stroke: i === 0 ? C.teal : C.line, "stroke-width": i === 0 ? 2.5 : 1.2 }, g1);
    TX(g1, 275, 186 + i * 62, rows[i][0], { "font-size": 15, fill: C.ink });
    TX(g1, 690, 186 + i * 62, rows[i][1], { "font-size": 15, "font-weight": 800, fill: rows[i][2], "text-anchor": "end" });
  }
  S("line", { x1: 262, y1: 340, x2: 470, y2: 340, stroke: C.red, "stroke-width": 2 }, g2);
  TX(g2, 480, 372, "w(v,f) = share of other candidates connected to (v,f)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g3, 480, 410, "lowest coherence pruned first: Basler goes, Gomez + FC Bayern stay", { "font-size": 14.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2, g3], clamp(t * 1.6, 0, 1)); } };
});

step("Densest reading wins", "Greedy prune, then keep the densest graph", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var pn = [[200, 180], [300, 240], [180, 300], [320, 330], [250, 150]];
  var pe = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 1], [4, 2], [1, 3]];
  for (var e = 0; e < pe.length; e++) S("line", { x1: pn[pe[e][0]][0], y1: pn[pe[e][0]][1], x2: pn[pe[e][1]][0], y2: pn[pe[e][1]][1], stroke: C.teal, "stroke-width": 2 }, g0);
  for (var n = 0; n < pn.length; n++) S("circle", { cx: pn[n][0], cy: pn[n][1], r: 8, fill: C.teal }, g0);
  var qn = [[640, 180], [760, 240], [620, 320], [780, 330]];
  var qe = [[0, 1], [2, 3]];
  for (var q = 0; q < qe.length; q++) S("line", { x1: qn[qe[q][0]][0], y1: qn[qe[q][0]][1], x2: qn[qe[q][1]][0], y2: qn[qe[q][1]][1], stroke: C.dim, "stroke-width": 1.5 }, g0);
  for (var m = 0; m < qn.length; m++) S("circle", { cx: qn[m][0], cy: qn[m][1], r: 7, fill: C.slate }, g0);
  TX(g1, 250, 400, "dense: high average degree", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 700, 400, "sparse: candidates disagree", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 122, "greedily drop least-coherent candidates until at most μ per fragment", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 445, "keep the graph with maximum average degree = the reading that agrees with itself", { "font-size": 14, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Wikipedia WSD versus most-frequent sense", "Babelfy leads in four of five languages (Table 1)", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["EN", 87.4, 80.3], ["FR", 71.6, 69.4], ["DE", 81.6, 83.1], ["IT", 84.3, 82.3], ["ES", 83.8, 82.4]];
  for (var i = 0; i < 5; i++) {
    var y = 140 + i * 62;
    TX(g0, 105, y + 16, rows[i][0], { "font-size": 15, "font-weight": 800, fill: C.ink });
    S("rect", { x: 140, y: y, width: rows[i][1] * 5.2, height: 20, rx: 4, fill: C.teal }, g0);
    S("rect", { x: 140, y: y + 24, width: rows[i][2] * 5.2, height: 20, rx: 4, fill: i === 2 ? C.red : C.slate }, g0);
    TX(g0, 140 + rows[i][1] * 5.2 + 10, y + 16, String(rows[i][1]), { "font-size": 13, fill: C.teal });
    TX(g0, 140 + rows[i][2] * 5.2 + 10, y + 40, String(rows[i][2]), { "font-size": 13, fill: C.sub });
  }
  TX(g1, 205, 452, "teal = Babelfy", { "font-size": 13, fill: C.teal });
  TX(g1, 360, 452, "grey = MFS", { "font-size": 13, fill: C.sub });
  TX(g2, 640, 452, "only loss: German Wikipedia", { "font-size": 13.5, "font-weight": 700, fill: C.red });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: one system, both tasks", "Six gold-standard datasets, no task-specific tuning", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var tiles = [["87.4", "EN Wikipedia WSD F1"], ["71.5", "KORE50 EL accuracy"], ["82.1", "AIDA-CoNLL EL acc."], ["84.6", "SemEval-2007 F1"]];
  var xs = [60, 290, 520, 750];
  for (var i = 0; i < 4; i++) {
    S("rect", { x: xs[i], y: 160, width: 200, height: 150, rx: 12, fill: C.bg, stroke: i === 0 ? C.teal : C.line, "stroke-width": i === 0 ? 2.5 : 1.5 }, g1);
    TX(g1, xs[i] + 100, 225, tiles[i][0], { "font-size": 40, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g1, xs[i] + 100, 268, tiles[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g2, 480, 122, "Babelfy: triangle-weighted walks + densest coherent graph", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 380, "random walks precompute signatures once; coherence picks the reading", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 420, "WSD and entity linking stop being separate problems", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Babelfy: Entity Linking meets Word Sense Disambiguation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Moro, Raganato, Navigli - TACL 2014: triangle-weighted walks + densest coherent graph", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
