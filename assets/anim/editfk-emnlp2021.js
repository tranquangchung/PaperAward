/* Editing Factual Knowledge in Language Models (EMNLP 2021) - animated explainer.
   Test page: .cache/anim-test-editfk-emnlp2021.html
<script src="assets/anim/editfk-emnlp2021.js"></script> */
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

/* ---------- Scene 1: the editing task ---------- */
step("Scene 1 — the task: flip one stored fact, keep every other prediction",
  "Editing Factual Knowledge in Language Models (EMNLP 2021)", function (g) {
  var b1 = box(g, 60, 150, 240, 44, "x:  capital of Australia?", C.blue);
  var b2 = box(g, 60, 204, 240, 44, "y:  Sydney  (stored)", C.red);
  var b3 = box(g, 60, 258, 240, 44, "a:  Canberra  (wanted)", C.teal);
  var mb = box(g, 350, 175, 130, 94, "Model\ntheta", C.orange);
  var a1 = arrow(g, 300, 222, 350, 222, C.dim);
  var pb = box(g, 560, 150, 340, 144, "predict for x:\nbefore:  Sydney\nafter:   Canberra", C.teal, 14);
  var a2 = arrow(g, 480, 222, 560, 222, C.teal);
  var rb = box(g, 560, 330, 340, 130, "but every other input\nmust keep its prediction\nfine-tune all layers:\nretain 67.55 on QA", C.red, 13);
  var gb = box(g, 60, 340, 240, 120, "goal:\nsuccess on x\nAND retain\non everything else", C.sub, 13);
  return { update: function (e) {
    show([b1, b2, b3, mb, a1], clamp(e * 3, 0, 1));
    show([pb, a2], clamp(e * 3 - 0.6, 0, 1));
    show([gb], clamp(e * 3 - 1.1, 0, 1));
    show([rb], clamp(e * 3 - 1.6, 0, 1));
  } };
});

/* ---------- Scene 2: the hyper-network ---------- */
step("Scene 2 — a hyper-network reads the request and outputs a weight shift",
  "Trained once; predicts edits for NEW facts in one forward pass", function (g) {
  var rq = box(g, 70, 165, 150, 54, "x, y, a\nedit request", C.blue);
  var bl = box(g, 280, 165, 160, 54, "BiLSTM\n+ separators", C.blue);
  var hh = box(g, 500, 165, 90, 54, "h", C.orange, 16);
  var ff = box(g, 650, 145, 240, 94, "5 FFNNs\nalpha  beta\n gamma delta  eta", C.teal, 13);
  var a1 = arrow(g, 220, 192, 280, 192, C.dim);
  var a2 = arrow(g, 440, 192, 500, 192, C.dim);
  var a3 = arrow(g, 590, 192, 650, 192, C.dim);
  var sw = box(g, 400, 330, 250, 64, "shift:  dW\ngated  mask*grad + bias", C.orange, 13);
  var th = box(g, 90, 330, 220, 64, "theta' = theta + dW", C.teal, 14);
  var a4 = arrow(g, 700, 240, 620, 330, C.dim);
  var a5 = arrow(g, 400, 362, 310, 362, C.teal);
  var note = TX(g, 70, 445, "Hyper-network size grows LINEARLY with the edited model's size", { "font-size": 14, fill: C.sub, opacity: 0 });
  return { update: function (e) {
    show([rq, a1, bl, a2, hh, a3, ff], clamp(e * 3, 0, 1));
    show([a4, sw], clamp(e * 3 - 0.7, 0, 1));
    show([a5, th], clamp(e * 3 - 1.3, 0, 1));
    show([note], clamp(e * 3 - 1.9, 0, 1));
  } };
});

/* ---------- Scene 3: gated shift + KL constraint ---------- */
step("Scene 3 — the shift is a gated gradient plus a bias; KL keeps the rest intact",
  "Function space, not parameter space", function (g) {
  var gb = box(g, 80, 150, 250, 64, "alpha-hat (x) grad L\nloss gradient, masked", C.blue, 13);
  var bb = box(g, 80, 234, 250, 64, "beta-hat\nlearned bias direction", C.blue, 13);
  var sm = box(g, 420, 190, 150, 64, "sum", C.orange, 15);
  var gt = box(g, 420, 300, 150, 56, "x  sigmoid(eta)\nglobal gate", C.orange, 12.5);
  var rs = box(g, 660, 190, 230, 64, "dW added to theta\ntheta' = theta + dW", C.teal, 13);
  var a1 = arrow(g, 330, 182, 420, 210, C.dim);
  var a2 = arrow(g, 330, 266, 420, 234, C.dim);
  var a3 = arrow(g, 570, 222, 660, 222, C.teal);
  var a4 = arrow(g, 570, 328, 700, 254, C.dim);
  var kl = box(g, 80, 386, 810, 46, "constraint:  KL between old and new outputs on untouched inputs  <=  m", C.teal, 14);
  var cl = box(g, 80, 440, 810, 40, "parameter-space variant (CL2):  retain < 50%  -  it forgets", C.red, 13.5);
  return { update: function (e) {
    show([gb, bb, a1, a2, sm], clamp(e * 3, 0, 1));
    show([gt, a3, a4, rs], clamp(e * 3 - 0.7, 0, 1));
    show([kl], clamp(e * 3 - 1.3, 0, 1));
    show([cl], clamp(e * 3 - 1.8, 0, 1));
  } };
});

/* ---------- Scene 4: train once ---------- */
step("Scene 4 — train the hyper-network once, annealing the margin",
  "Only phi is trained; the model itself is frozen", function (g) {
  var s1 = box(g, 70, 150, 250, 70, "1. apply shift\ntheta' = theta + dW", C.blue, 13);
  var s2 = box(g, 370, 150, 250, 70, "2. loss on Px\nbackprop into phi only", C.blue, 13);
  var s3 = box(g, 670, 150, 220, 70, "3. KL on Ox\npenalty if > m", C.blue, 13);
  var a1 = arrow(g, 320, 185, 370, 185, C.dim);
  var a2 = arrow(g, 620, 185, 670, 185, C.dim);
  var q1 = TX(g, 70, 290, "while the edit changes > 90% of predictions:", { "font-size": 14.5, fill: C.ink, opacity: 0 });
  var m0 = box(g, 90, 320, 130, 46, "m", C.orange, 14);
  var m1 = box(g, 280, 320, 130, 46, "m x 0.8", C.orange, 13);
  var m2 = box(g, 470, 320, 130, 46, "m x 0.64", C.orange, 13);
  var m3 = box(g, 660, 320, 150, 46, "stop: edit works", C.teal, 12.5);
  var a3 = arrow(g, 220, 343, 280, 343, C.dim);
  var a4 = arrow(g, 410, 343, 470, 343, C.dim);
  var a5 = arrow(g, 600, 343, 660, 343, C.dim);
  var nt = TX(g, 70, 420, "Annealing finds the tightest margin that still allows successful edits", { "font-size": 13.5, fill: C.sub, opacity: 0 });
  return { update: function (e) {
    show([s1, a1, s2, a2, s3], clamp(e * 3, 0, 1));
    show([q1, m0, a3, m1], clamp(e * 3 - 0.6, 0, 1));
    show([a4, m2], clamp(e * 3 - 1.2, 0, 1));
    show([a5, m3], clamp(e * 3 - 1.7, 0, 1));
    show([nt], clamp(e * 3 - 2.2, 0, 1));
  } };
});

/* ---------- Scene 5: Table 1 retention bars ---------- */
step("Scene 5 — QA retention: the editor keeps 98.73 where fine-tuning collapses",
  "Table 1: question answering (zsRE, BART base)", function (g) {
  var baseY = 420, maxH = 210, maxV = 100;
  var title = TX(g, 70, 140, "Retain accuracy on QA (%) - higher is better", { "font-size": 15, fill: C.ink, opacity: 0 });
  var base = S("line", { x1: 90, y1: baseY, x2: 790, y2: baseY, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
  var b1 = bar(g, 150, baseY, 110, C.red, 67.55, maxV, maxH, "67.55");
  var b2 = bar(g, 380, baseY, 110, C.red, 46.66, maxV, maxH, "46.66");
  var b3 = bar(g, 610, baseY, 110, C.teal, 98.73, maxV, maxH, "98.73");
  var l1 = TX(g, 205, 445, "fine-tune all layers", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var l2 = TX(g, 435, 445, "Ours CL2", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var l3 = TX(g, 665, 445, "KNOWLEDGEEDITOR", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
  var s1 = TX(g, 205, 465, "success 100.0", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var s2 = TX(g, 435, 465, "success 99.10", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var s3 = TX(g, 665, 465, "success 94.65", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (e) {
    show([title, base], clamp(e * 4, 0, 1));
    var o = clamp(e * 3, 0, 1);
    var g1 = clamp(e * 2.2, 0, 1), g2 = clamp(e * 2.2 - 0.35, 0, 1), g3 = clamp(e * 2.2 - 0.7, 0, 1);
    show([b1.rect, b1.val, l1, s1], o); b1.set(g1);
    show([b2.rect, b2.val, l2, s2], clamp(e * 3 - 0.4, 0, 1)); b2.set(g2);
    show([b3.rect, b3.val, l3, s3], clamp(e * 3 - 0.8, 0, 1)); b3.set(g3);
  } };
});

/* ---------- Scene 6: headline results ---------- */
step("Scene 6 — near-perfect edits on both tasks, in a single forward pass",
  "Success / retain / deterioration, Table 1", function (g) {
  var fc = box(g, 80, 145, 380, 150, "Fact-checking (FEVER)\nsuccess  98.80\nretain   98.14\ndetr      0.10", C.teal, 15);
  var qa = box(g, 500, 145, 380, 150, "QA (zsRE)\nsuccess  94.65\nretain   98.73\ndetr      0.11", C.teal, 15);
  var dc = box(g, 80, 325, 800, 70, "random-weight control (1,000 Dirichlet draws):\nfull method beats all baselines  >97% FC,  >88% QA", C.orange, 14);
  var fin = TX(g, 80, 440, "One trained hyper-network, one forward pass per edit - no retraining.", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
  return { update: function (e) {
    show([fc], clamp(e * 3, 0, 1));
    show([qa], clamp(e * 3 - 0.7, 0, 1));
    show([dc], clamp(e * 3 - 1.3, 0, 1));
    show([fin], clamp(e * 3 - 1.9, 0, 1));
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
    TX(svg, 40, 54, "Editing Factual Knowledge in Language Models", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A hyper-network edits one fact, preserving everything else · EMNLP 2021 · De Cao, Aziz, Titov", { "font-size": 17, fill: C.sub });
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