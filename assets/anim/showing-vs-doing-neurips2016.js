/* Showing versus Doing (NeurIPS 2016) — animated explainer.
   Derived from the mean-teacher engine; test with:
   <script src="assets/anim/showing-vs-doing-neurips2016.js"></script> */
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

/* ===== Scene 1: the problem — doing vs showing paths ===== */
step("One grid, three goals", "Show picks the path that disambiguates the goal, not the fastest one.", function (g) {
  var gx = 70, gy = 170, cs = 58, cols = 4, rows = 3;
  var grid = S("g", { opacity: 0 }, g);
  var i;
  for (i = 0; i <= cols; i++) S("path", { d: "M" + (gx + i * cs) + " " + gy + " L" + (gx + i * cs) + " " + (gy + rows * cs), stroke: C.line, "stroke-width": 1.2 }, grid);
  for (i = 0; i <= rows; i++) S("path", { d: "M" + gx + " " + (gy + i * cs) + " L" + (gx + cols * cs) + " " + (gy + i * cs), stroke: C.line, "stroke-width": 1.2 }, grid);
  function ctr(col, row) { return [gx + cs / 2 + col * cs, gy + cs / 2 + row * cs]; }
  var s0 = ctr(0, 2), gAmp = ctr(0, 0), gPct = ctr(3, 0), gHash = ctr(3, 2);
  var gs = S("g", { opacity: 0 }, g);
  TX(gs, s0[0], s0[1] + 6, "S", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(gs, gAmp[0], gAmp[1] + 6, "&", { "font-size": 20, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
  TX(gs, gPct[0], gPct[1] + 6, "%", { "font-size": 20, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
  TX(gs, gHash[0], gHash[1] + 6, "#", { "font-size": 20, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(gs, gHash[0] - 4, gHash[1] + 26, "true goal", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  var doPath = S("path", { d: "M" + s0[0] + " " + s0[1] + " L" + gHash[0] + " " + gHash[1], stroke: C.red, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, g);
  var shPath = S("path", { d: "M" + s0[0] + " " + s0[1] + " L" + gAmp[0] + " " + gAmp[1] + " L" + gPct[0] + " " + gPct[1] + " L" + gHash[0] + " " + gHash[1], stroke: C.teal, "stroke-width": 3, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
  doPath.setAttribute("pathLength", 1); doPath.setAttribute("stroke-dasharray", "1 1");
  shPath.setAttribute("pathLength", 1); shPath.setAttribute("stroke-dasharray", "1 1");
  var lg = S("g", { opacity: 0 }, g);
  S("path", { d: "M78 388 L108 388", stroke: C.red, "stroke-width": 3 }, lg);
  TX(lg, 116, 393, "Doing — fastest to #", { "font-size": 13, fill: C.sub });
  S("path", { d: "M78 412 L108 412", stroke: C.teal, "stroke-width": 3 }, lg);
  TX(lg, 116, 417, "Showing — passes by & and %", { "font-size": 13, fill: C.sub });
  var panel = S("g", { opacity: 0 }, g);
  var lines = [
    "One MDP with three possible goals: &, %, #.",
    "Doing: head straight to the true goal #.",
    "Showing: take the detour that visits states",
    "making # unmistakable — even if longer.",
    " ",
    "Exp 1: humans showed exactly this way",
    "(1.82 vs 1.05 disambiguating entries, p<.001)."
  ];
  for (i = 0; i < lines.length; i++) TX(panel, 380, 200 + i * 28, lines[i], { "font-size": 16, fill: i < 4 ? C.ink : C.sub });
  return { update: function (e) {
    show([grid, gs], 1);
    show(lg, ease(clamp(e * 3 - 0.6, 0, 1)));
    show(panel, ease(clamp(e * 3 - 1.2, 0, 1)));
    doPath.setAttribute("stroke-dashoffset", 1 - ease(clamp(e * 3, 0, 1)));
    shPath.setAttribute("stroke-dashoffset", 1 - ease(clamp(e * 3 - 1, 0, 1)));
  } };
});

/* ===== Scene 2: the model pipeline ===== */
step("How the model teaches", "Pedagogical IRL: inference about the observer's inference.", function (g) {
  var labels = [
    ["True reward", "R", C.blue],
    ["Doing expert", "softmax(Q, λ)", C.blue],
    ["Trajectories j", ["≤ 4 steps,", "p > 10⁻⁶"], C.orange],
    ["Observer", ["Bayes: P(R | j)"], C.blue],
    ["Teacher", ["α-softmax:", "P_Showing(j | R)"], C.teal]
  ];
  var w = 156, h = 84, sp = 32, x0 = 26, y0 = 190, i;
  var boxes = [], arrows = [];
  for (i = 0; i < labels.length; i++) {
    boxes.push(box(g, x0 + i * (w + sp), y0, w, h, labels[i][0], labels[i][2], 15));
    var sub = labels[i][1];
    var subLines = Array.isArray(sub) ? sub : [sub];
    for (var k = 0; k < subLines.length; k++) {
      boxes[i][1].push(TX(g, x0 + i * (w + sp) + w / 2, y0 + h + 20 + k * 18, subLines[k], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    if (i > 0) arrows.push(arrow(g, x0 + i * (w + sp) - sp + 2, y0 + h / 2, x0 + i * (w + sp) - 4, y0 + h / 2, C.dim));
  }
  var note = S("g", { opacity: 0 }, g);
  TX(note, 480, 360, "λ → 0: optimal expert · λ → ∞: random flailing", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  TX(note, 480, 388, "α = 1: probability matching · α → ∞: maximum disambiguation", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  var core = S("g", { opacity: 0 }, g);
  TX(core, 480, 440, "Core move: score each candidate path by what it would make", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  TX(core, 480, 464, "the observer infer, then softmax over paths with α.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  return { update: function (e) {
    for (var j = 0; j < boxes.length; j++) {
      var on = ease(clamp(e * 6 - j, 0, 1));
      show(boxes[j], on);
      if (arrows[j - 1]) show(arrows[j - 1], on);
    }
    show(note, ease(clamp(e * 4 - 3, 0, 1)));
    show(core, ease(clamp(e * 4 - 3.4, 0, 1)));
  } };
});

/* ===== Scene 3: Experiment 1 bars ===== */
step("Experiment 1: goal entries per trial", "Show produced disambiguating trajectories far more often.", function (g) {
  var baseY = 430, maxH = 230, maxV = 2;
  var gBars = S("g", {}, g);
  var defs = [
    { x: 200, cond: "Show", v: 1.82, col: C.teal, lab: "Show" },
    { x: 288, cond: "Do", v: 1.05, col: C.red, lab: "Do" },
    { x: 560, cond: "Show", v: 0.83, col: C.teal, lab: "Show" },
    { x: 648, cond: "Do", v: 0.26, col: C.red, lab: "Do" }
  ];
  var bs = [];
  for (var i = 0; i < defs.length; i++) {
    bs.push(bar(gBars, defs[i].x, baseY, 64, defs[i].col, defs[i].v, maxV, maxH, defs[i].v.toFixed(2)));
  }
  S("path", { d: "M150 " + baseY + " L810 " + baseY, stroke: C.line, "stroke-width": 1.5 }, gBars);
  var labs = S("g", { opacity: 0 }, g);
  TX(labs, 276, baseY + 28, "Goal entries per trial (of 3)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(labs, 636, baseY + 28, "Swerving trials to # goal", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var ann = S("g", { opacity: 0 }, g);
  TX(ann, 480, 160, "F(1,57) = 16.17, p < .001 on entries · t(44.2) = 2.18, p = .03 on swerves", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  var lgd = S("g", { opacity: 0 }, g);
  S("rect", { x: 700, y: 188, width: 14, height: 14, fill: C.teal }, lgd);
  TX(lgd, 722, 200, "Show (paid to teach)", { "font-size": 13, fill: C.sub });
  S("rect", { x: 700, y: 212, width: 14, height: 14, fill: C.red }, lgd);
  TX(lgd, 722, 224, "Do (paid to perform)", { "font-size": 13, fill: C.sub });
  return { update: function (e) {
    show([lgd, labs], 1);
    show(ann, ease(clamp(e * 3 - 1.4, 0, 1)));
    for (var j = 0; j < bs.length; j++) {
      var e2 = clamp(e * 3 - j * 0.35, 0, 1);
      show([bs[j].rect, bs[j].val], e2 > 0 ? 1 : 0);
      bs[j].set(e2);
    }
  } };
});

/* ===== Scene 4: Experiment 2 signatures ===== */
step("Experiment 2: three signatures of showing", "Variety, lingering, looping — at no cost in rewards.", function (g) {
  var baseY = 420, maxH = 200, maxV = 1.5;
  var defs = [
    { x: 240, v: 0.50, lab: "0.50" }, { x: 296, v: 0.39, lab: "0.39" },
    { x: 440, v: 0.87, lab: "0.87" }, { x: 496, v: 0.82, lab: "0.82" },
    { x: 640, v: 1.38, lab: "1.38" }, { x: 696, v: 0.10, lab: "0.10" }
  ];
  var bs = [];
  for (var i = 0; i < defs.length; i++) {
    var isShow = i % 2 === 0;
    bs.push(bar(g, defs[i].x, baseY, 46, isShow ? C.teal : C.red, defs[i].v, maxV, maxH, defs[i].lab));
  }
  S("path", { d: "M200 " + baseY + " L780 " + baseY, stroke: C.line, "stroke-width": 1.5 }, g);
  var labs = S("g", { opacity: 0 }, g);
  var names = ["Colored-tile entropy ↑", "Time on colored tiles ↑", "State revisits ↑"];
  for (var m = 0; m < 3; m++) TX(labs, [268, 468, 668][m], baseY + 28, names[m], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var lgd = S("g", { opacity: 0 }, g);
  S("rect", { x: 690, y: 148, width: 14, height: 14, fill: C.teal }, lgd);
  TX(lgd, 712, 160, "Show", { "font-size": 13, fill: C.sub });
  S("rect", { x: 690, y: 172, width: 14, height: 14, fill: C.red }, lgd);
  TX(lgd, 712, 184, "Do", { "font-size": 13, fill: C.sub });
  var ann = S("g", { opacity: 0 }, g);
  TX(ann, 480, 490, "All p < .01 — yet rewards won: no difference, t(46.2) = 0.026, p = 0.80", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  return { update: function (e) {
    show([lgd, labs], 1);
    show(ann, ease(clamp(e * 3 - 1.6, 0, 1)));
    for (var j = 0; j < bs.length; j++) {
      var e2 = clamp(e * 3 - j * 0.3, 0, 1);
      show([bs[j].rect, bs[j].val], e2 > 0 ? 1 : 0);
      bs[j].set(e2);
    }
  } };
});

/* ===== Scene 5: headline — MLIRL learns better from showing ===== */
step("The machine-learning payoff", "An estimator with no pedagogy still learns better from showing.", function (g) {
  var axY = 330;
  var ax = S("g", { opacity: 0 }, g);
  S("path", { d: "M150 " + axY + " L830 " + axY, stroke: C.line, "stroke-width": 2 }, ax);
  S("path", { d: "M822 " + (axY - 6) + " L834 " + axY + " L822 " + (axY + 6), stroke: C.dim, "stroke-width": 2, fill: "none" }, ax);
  TX(ax, 490, axY + 32, "distance from learned reward weights to the true weights (Figure 2b)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var mk = S("g", { opacity: 0 }, g);
  S("circle", { cx: 170, cy: axY, r: 7, fill: C.ink }, mk);
  TX(mk, 170, axY + 24, "0 = exact match", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  S("circle", { cx: 360, cy: axY, r: 9, fill: C.teal }, mk);
  TX(mk, 360, axY - 22, "trained on SHOW · closer to truth", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  S("circle", { cx: 700, cy: axY, r: 9, fill: C.red }, mk);
  TX(mk, 700, axY - 22, "trained on DO · farther from truth", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  var txt = S("g", { opacity: 0 }, g);
  TX(txt, 480, 190, "MLIRL — maximum-likelihood IRL, no teaching assumptions —", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
  TX(txt, 480, 218, "recovered the true reward better from showing than from doing,", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
  TX(txt, 480, 246, "for both human and model trajectories.", { "font-size": 17, fill: C.ink, "text-anchor": "middle" });
  var head = S("g", { opacity: 0 }, g);
  TX(head, 480, 440, "Showing teaches machines better than doing.", { "font-size": 26, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(head, 480, 474, "Disambiguating data is more informative for any estimator.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  return { update: function (e) {
    show(ax, ease(clamp(e * 4, 0, 1)));
    show(mk, ease(clamp(e * 4 - 1, 0, 1)));
    show(txt, ease(clamp(e * 4 - 1.5, 0, 1)));
    show(head, ease(clamp(e * 4 - 2.4, 0, 1)));
  } };
});

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Showing versus Doing", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Teachers pick trajectories that disambiguate the reward — and machines learn better from them", { "font-size": 17, fill: C.sub });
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