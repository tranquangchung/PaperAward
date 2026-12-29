/* PaperAward animation — Tree-LSTM: gated recurrence over parse trees,
   id: tree-lstm-acl2015. Engine: vanilla JS + inline SVG, 5 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function field(n, x0, x1, y0, y1, seed) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.sin((i + 1) * seed) * 43758.5453;
      var b = Math.sin((i + 1) * seed * 1.7 + 3.1) * 24634.6345;
      pts.push([x0 + (a - Math.floor(a)) * (x1 - x0), y0 + (b - Math.floor(b)) * (y1 - y0)]);
    }
    return pts;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }

  step("A chain LSTM hops state one word at a time; a Tree-LSTM node pools its children, so phrase structure becomes the recursion itself.",
    "Chain: one state hop per word. Tree: every parent sums its children - branching is free.", function (g) {
    TX(g, 40, 128, "From chain to tree", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(g, 60, 170, "CHAIN", { "font-size": 14, "font-weight": 800, fill: C.teal });
    var chain = [];
    for (var i = 0; i < 4; i++) chain.push(chip(g, 60 + i * 150, 182, 110, 40, "x" + (i + 1), C.teal));
    for (var j = 0; j < 3; j++) chain.push(arrow(g, 174 + j * 150, 202, 206 + j * 150, 202, C.sub));
    TX(g, 680, 208, "state passes word by word", { "font-size": 14, fill: C.sub });
    TX(g, 60, 268, "TREE", { "font-size": 14, "font-weight": 800, fill: C.purple });
    var tree = [];
    tree.push(chip(g, 400, 282, 150, 40, "root unit", C.purple));
    tree.push(chip(g, 200, 366, 150, 40, "left child", C.purple));
    tree.push(chip(g, 560, 366, 150, 40, "right child", C.purple));
    tree.push(chip(g, 430, 366, 90, 40, "x1", C.blue));
    tree.push(chip(g, 230, 440, 90, 34, "x2", C.blue));
    tree.push(chip(g, 500, 440, 90, 34, "x4", C.blue));
    tree.push(chip(g, 610, 440, 90, 34, "x5", C.blue));
    tree.push(arrow(g, 275, 436, 275, 410, C.sub), arrow(g, 545, 436, 545, 410, C.sub), arrow(g, 655, 436, 655, 410, C.sub));
    tree.push(arrow(g, 275, 362, 420, 326, C.sub), arrow(g, 635, 362, 500, 326, C.sub), arrow(g, 475, 362, 475, 326, C.sub));
    return {
      update: function (t) {
        tree.forEach(function (e, i) { e.setAttribute("opacity", ease(clamp(t * 2 - i * 0.12, 0, 1))); });
      }
    };
  });

  step("Inside one unit: the candidate u1 reads the input and the child summary; each child's cell enters through its own forget gate; the output gate releases h1.",
    "Cell c1 = i1*u1 + f2*c2 + f3*c3; hidden h1 = o1*tanh(c1). On a chain this is the LSTM.", function (g) {
    TX(g, 40, 128, "Anatomy of one Tree-LSTM unit", { "font-size": 22, "font-weight": 800, fill: C.ink });
    S("rect", { x: 80, y: 170, width: 190, height: 76, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 105, 200, "h2", { "font-size": 16, fill: C.ink });
    TX(g, 195, 200, "c2", { "font-size": 16, fill: C.ink });
    S("rect", { x: 80, y: 320, width: 190, height: 76, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 105, 350, "h3", { "font-size": 16, fill: C.ink });
    TX(g, 195, 350, "c3", { "font-size": 16, fill: C.ink });
    var u1 = S("circle", { cx: 340, cy: 288, r: 22, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 340, 294, "u1", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
    var c1 = S("circle", { cx: 520, cy: 288, r: 22, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 520, 294, "c1", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
    var h1 = S("circle", { cx: 700, cy: 288, r: 22, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 700, 294, "h1", { "font-size": 16, fill: C.blue, "text-anchor": "middle" });
    TX(g, 300, 240, "x1", { "font-size": 16, fill: C.sub });
    var a1 = [arrow(g, 175, 250, 320, 275, C.sub), arrow(g, 175, 326, 320, 300, C.sub), arrow(g, 300, 244, 330, 268, C.sub)];
    a1.push(arrow(g, 362, 288, 494, 288, C.orange));
    var a2 = [arrow(g, 195, 246, 505, 272, C.teal), arrow(g, 195, 322, 505, 300, C.teal)];
    a2.push(arrow(g, 542, 288, 674, 288, C.blue));
    TX(g, 400, 276, "i1", { "font-size": 14, fill: C.orange });
    TX(g, 330, 232, "f2", { "font-size": 14, fill: C.teal });
    TX(g, 330, 348, "f3", { "font-size": 14, fill: C.teal });
    TX(g, 590, 276, "o1", { "font-size": 14, fill: C.blue });
    return {
      update: function (t) {
        var o = ease(clamp(t * 2.2 - 0.6, 0, 1));
        a2.forEach(function (e, i) { e.setAttribute("opacity", ease(clamp(t * 2 - i * 0.3, 0, 1))); });
        c1.setAttribute("r", 22 + 4 * o);
        u1.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
      }
    };
  });

  step("The forget gate is per child: a parent can keep almost all of a strong dependent's memory while discarding a weak one.",
    "One forget gate per child: keep 90% of the strong memory, 20% of the weak one.", function (g) {
    TX(g, 40, 128, "Per-child forget gates", { "font-size": 22, "font-weight": 800, fill: C.ink });
    chip(g, 400, 170, 160, 42, "parent j", C.purple);
    chip(g, 170, 300, 200, 44, "child k1  (f = 0.9)", C.teal);
    chip(g, 590, 300, 200, 44, "child k2  (f = 0.2)", C.red);
    var aS = arrow(g, 270, 296, 430, 216, C.teal);
    var aW = arrow(g, 690, 296, 530, 216, C.dim);
    S("line", { x1: 170, y1: 392, x2: 410, y2: 392, stroke: C.line, "stroke-width": 1 }, g);
    S("line", { x1: 590, y1: 392, x2: 830, y2: 392, stroke: C.line, "stroke-width": 1 }, g);
    var bS = S("rect", { x: 170, y: 404, width: 240, height: 22, rx: 6, fill: C.teal }, g);
    var bW = S("rect", { x: 590, y: 404, width: 240, height: 22, rx: 6, fill: C.red }, g);
    var lS = TX(g, 170, 452, "90% of c(k1) flows up", { "font-size": 15, fill: C.teal });
    var lW = TX(g, 590, 452, "20% of c(k2) flows up", { "font-size": 15, fill: C.red });
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.4, 0, 1));
        bS.setAttribute("width", 240 * e);
        bW.setAttribute("width", 240 * e * 0.2222);
        lS.setAttribute("opacity", e);
        lW.setAttribute("opacity", e);
        aS.setAttribute("opacity", e);
        aW.setAttribute("opacity", e);
      }
    };
  });

  step("Two instantiations: binary N-ary on binarized constituency trees (inputs at leaves, labels everywhere) and Child-Sum on dependency trees (arbitrary branching).",
    "Same gated cell, two topologies: constituency (binary, leaf inputs) vs dependency (Child-Sum).", function (g) {
    TX(g, 40, 128, "Two instantiations", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(g, 70, 172, "Constituency Tree-LSTM", { "font-size": 17, "font-weight": 800, fill: C.purple });
    var L = [
      TX(g, 70, 208, "- binary N-ary on binarized trees", { "font-size": 15, fill: C.sub }),
      TX(g, 70, 236, "- input vector only at leaves", { "font-size": 15, fill: C.sub }),
      TX(g, 70, 264, "- ~319K labeled nodes on SST", { "font-size": 15, fill: C.sub }),
      TX(g, 70, 292, "- wins fine-grained SST: 51.0", { "font-size": 15, fill: C.teal })
    ];
    TX(g, 520, 172, "Dependency Tree-LSTM", { "font-size": 17, "font-weight": 800, fill: C.blue });
    var R = [
      TX(g, 520, 208, "- Child-Sum on dependency trees", { "font-size": 15, fill: C.sub }),
      TX(g, 520, 236, "- arbitrary branching per node", { "font-size": 15, fill: C.sub }),
      TX(g, 520, 264, "- ~150K labeled nodes", { "font-size": 15, fill: C.sub }),
      TX(g, 520, 292, "- wins SICK relatedness: r = 0.8676", { "font-size": 15, fill: C.teal })
    ];
    var note = TX(g, 70, 380, "SST labels every phrase node; SICK labels only the root - so supervision, not just topology, drives the gap.", { "font-size": 15, fill: C.orange });
    S("line", { x1: 480, y1: 160, x2: 480, y2: 320, stroke: C.line, "stroke-width": 1 }, g);
    return {
      update: function (t) {
        L.forEach(function (e, i) { e.setAttribute("opacity", ease(clamp(t * 2 - i * 0.2, 0, 1))); });
        R.forEach(function (e, i) { e.setAttribute("opacity", ease(clamp(t * 2 - i * 0.2, 0, 1))); });
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.2, 0, 1)));
      }
    };
  });

  step("With parameter counts matched (Table 1), tree gating still wins: 51.0 vs 49.1 fine-grained SST accuracy and Pearson 0.8676 vs 0.8567 on SICK.",
    "Equal parameters: trees still win - 51.0 vs 49.1 on SST, 0.8676 vs 0.8567 Pearson on SICK.", function (g) {
    TX(g, 40, 128, "Matched-capacity wins", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(g, 120, 168, "SST fine-grained accuracy (%)", { "font-size": 14, fill: C.sub });
    var base = 430, vals = [46.4, 49.1, 51.0], labs = ["LSTM", "Bi-LSTM", "CT-LSTM"], cols = [C.dim, C.blue, C.teal];
    var bars = [];
    for (var i = 0; i < 3; i++) {
      var h = (vals[i] - 40) * 6;
      bars.push({ r: S("rect", { x: 120 + i * 110, y: base - h, width: 70, height: h, fill: cols[i] }, g), full: h });
      TX(g, 155 + i * 110, base - h - 8, vals[i].toFixed(1), { "font-size": 14, fill: cols[i], "text-anchor": "middle", "font-weight": 700 });
      TX(g, 155 + i * 110, base + 22, labs[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 100, y1: base, x2: 460, y2: base, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 560, 168, "SICK Pearson r", { "font-size": 14, fill: C.sub });
    var rv = [0.8528, 0.8567, 0.8676];
    for (var j = 0; j < 3; j++) {
      var h2 = (rv[j] - 0.845) * 2600;
      bars.push({ r: S("rect", { x: 560 + j * 110, y: base - h2, width: 70, height: h2, fill: cols[j] }, g), full: h2 });
      TX(g, 595 + j * 110, base - h2 - 8, rv[j].toFixed(4), { "font-size": 13, fill: cols[j], "text-anchor": "middle", "font-weight": 700 });
      TX(g, 595 + j * 110, base + 22, labs[j], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 540, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1 }, g);
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.5, 0, 1));
        bars.forEach(function (b) {
          b.r.setAttribute("height", b.full * e);
          b.r.setAttribute("y", base - b.full * e);
        });
      }
    };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Improved Semantic Representations From Tree-LSTMs", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Replace the chain with a parse tree: gated sums over children beat equal-size sequential LSTMs.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();