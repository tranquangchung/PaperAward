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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa", grey: "#3d4956"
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
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  function node(g, x, y, r, label, fill, col) {
    var gg = S("g", {}, g);
    S("circle", { cx: x, cy: y, r: r, fill: fill || C.bg, stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x, y + 5, label, { "font-size": 14, "font-weight": 700, fill: col || C.sub, "text-anchor": "middle" });
    return gg;
  }
  function edge(g, x1, y1, x2, y2, col, wdt) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.line, "stroke-width": wdt || 2 }, g);
  }
  step("A node's neighborhood can mean two things: nodes you are directly next to (homophily, as in a community) or nodes that play the same role (structural equivalence, like hubs).", "One embedding cannot obviously encode both — that tension is the paper's starting point.", function (g) {
    head(g, "Two Kinds of 'Neighbor'");
    var cl = [
      ["u", 200, 300, 24, C.grey, C.ink], ["s1", 120, 210, 20, C.bg, C.teal],
      ["s2", 300, 215, 20, C.bg, C.teal], ["s3", 130, 385, 20, C.bg, C.teal], ["s4", 295, 380, 20, C.bg, C.teal]
    ];
    for (var i = 0; i < cl.length; i++) if (i > 0) edge(g, 200, 300, cl[i][1], cl[i][2]);
    edge(g, 120, 210, 300, 215); edge(g, 130, 385, 295, 380);
    for (var j = 0; j < cl.length; j++) node(g, cl[j][1], cl[j][2], cl[j][3], cl[j][0], cl[j][4], cl[j][5]);
    TX(g, 210, 450, "a tight community", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var dfs = S("g", { opacity: 0 }, g);
    arrow(dfs, 214, 282, 285, 232, C.red);
    TX(dfs, 258, 178, "DFS stays local", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
    edge(g, 620, 230, 760, 230, C.line, 2);
    edge(g, 760, 230, 700, 350, C.line, 2);
    node(g, 620, 230, 20, "h1", C.bg, C.blue);
    node(g, 760, 230, 26, "h2", C.bg, C.blue);
    node(g, 700, 350, 20, "h3", C.bg, C.blue);
    TX(g, 690, 420, "far away, but same role", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var bfs = S("g", { opacity: 0 }, g);
    arrow(bfs, 480, 290, 598, 240, C.blue);
    TX(bfs, 545, 178, "BFS jumps out", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
    chip(g, 40, 452, 880, 40, "HOMOPHILY = WHO YOU ARE NEXT TO   ·   STRUCTURAL EQUIVALENCE = WHAT ROLE YOU FILL", C.orange);
    return { update: function (tt) {
      dfs.setAttribute("opacity", tt > 0.2 ? 1 : 0);
      bfs.setAttribute("opacity", tt > 0.55 ? 1 : 0);
    } };
  });
  step("node2vec interpolates with a second-order biased walk: after arriving at v from t, the step to x is weighted by 1/p (return), 1 (new neighbor), or 1/q (neighbor of a neighbor).", "p is the return parameter, q the in-out parameter; the bias only depends on distances {0, 1, 2} from t.", function (g) {
    head(g, "One Walk, Two Dials: p and q");
    edge(g, 210, 210, 430, 300);
    node(g, 210, 210, 22, "t", C.grey, C.ink);
    node(g, 430, 300, 26, "v", C.grey, C.ink);
    var eR = S("g", {}, g);
    var eN = S("g", {}, g);
    var eO = S("g", {}, g);
    edge(eR, 415, 288, 232, 222, C.red, 3);
    TX(eR, 230, 330, "α = 1/p  (back to t)", { "font-size": 14, fill: C.red });
    node(g, 700, 190, 22, "x1", C.bg, C.teal);
    node(g, 730, 300, 22, "x2", C.bg, C.orange);
    node(g, 700, 400, 22, "x3", C.bg, C.blue);
    edge(eN, 452, 288, 682, 200, C.teal, 3);
    TX(eN, 470, 218, "α = 1  (new neighbor)", { "font-size": 14, fill: C.teal });
    edge(eO, 455, 315, 680, 390, C.blue, 3);
    TX(eO, 500, 322, "α = 1/q  (2-hop from t)", { "font-size": 14, fill: C.blue });
    var notes = [
      ["p = q = 1", "uniform walk — exactly DeepWalk", C.sub],
      ["p small, q large", "keeps returning — DFS-like, homophily", C.red],
      ["p large, q small", "drifts outward — BFS-like, structural roles", C.blue]
    ];
    for (var i = 0; i < notes.length; i++) {
      TX(g, 70, 366 + i * 28, notes[i][0] + ":  ", { "font-size": 15, "font-weight": 700, fill: notes[i][2] });
      TX(g, 250, 366 + i * 28, notes[i][1], { "font-size": 15, fill: C.sub });
    }
    chip(g, 40, 452, 880, 40, "ALIAS TABLES MAKE EVERY BIASED STEP O(1) — TUNING COSTS NOTHING AT RUN TIME", C.teal);
    return { update: function (tt) {
      var k = tt * 3;
      eR.setAttribute("opacity", k > 0 && k < 1 ? 1 : 0.35);
      eN.setAttribute("opacity", k >= 1 && k < 2 ? 1 : 0.35);
      eO.setAttribute("opacity", k >= 2 ? 1 : 0.35);
    } };
  });
  step("Exact neighborhoods are intractable, so r = 10 random walks of l = 80 steps start from every node; the walks play the role of sentences and the nodes the role of words.", "Each node gets 10 'sentences' of 80 'words' describing where it sits in the network.", function (g) {
    head(g, "Walks Become Sentences");
    var pts = [[120, 200], [250, 170], [200, 320], [330, 290], [150, 430], [320, 420]];
    var ed = [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [3, 5], [4, 5]];
    for (var i = 0; i < ed.length; i++) edge(g, pts[ed[i][0]][0], pts[ed[i][0]][1], pts[ed[i][1]][0], pts[ed[i][1]][1]);
    var labs = ["a", "b", "c", "d", "e", "f"];
    var circ = [];
    for (var j = 0; j < pts.length; j++) circ.push(node(g, pts[j][0], pts[j][1], 18, labs[j], C.bg, C.sub));
    var walk = [0, 2, 3, 5, 4, 2];
    var order = S("g", { opacity: 0 }, g);
    for (var m = 0; m < walk.length - 1; m++) arrow(order, pts[walk[m]][0] + 14, pts[walk[m]][1] - 14, pts[walk[m + 1]][0] - 14, pts[walk[m + 1]][1] - 14, C.teal);
    TX(g, 70, 150, "one biased walk", { "font-size": 14, fill: C.dim });
    TX(g, 480, 165, "…as a corpus:", { "font-size": 15, fill: C.sub });
    var toks = ["a", "c", "d", "f", "e", "c", "…"];
    var sq = [];
    var x = 480;
    for (var n = 0; n < toks.length; n++) {
      var gg = S("g", { opacity: 0 }, g);
      S("rect", { x: x, y: 185, width: 44, height: 36, rx: 6, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, gg);
      TX(gg, x + 22, 209, toks[n], { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      sq.push(gg);
      x += 54;
    }
    TX(g, 480, 260, "r = 10 walks per node   ·   l = 80 steps each   ·   every node is a 'word'", { "font-size": 15, fill: C.sub });
    TX(g, 480, 288, "Nodes that keep appearing together in walks become training pairs.", { "font-size": 14, fill: C.dim });
    chip(g, 40, 452, 880, 40, "SAMPLING A NEIGHBORHOOD = GENERATING A SENTENCE — THE GRAPH TURNS INTO TEXT", C.orange);
    return { update: function (tt) {
      order.setAttribute("opacity", tt > 0.15 ? 1 : 0);
      for (var i = 0; i < sq.length; i++) sq[i].setAttribute("opacity", tt > 0.3 + i * 0.08 ? 1 : 0);
    } };
  });
  step("The walk corpus feeds word2vec's skip-gram with negative sampling: for each center node, push up the probability of true context nodes and push down random negatives.", "Training: d = 128, one pass, 10 random seeds — only the embedding table is learned.", function (g) {
    head(g, "Train Embeddings, Not the Graph");
    var toks = [];
    for (var i = 0; i < 12; i++) toks.push(i);
    var x = 60;
    for (var j = 0; j < toks.length; j++) {
      S("rect", { x: x, y: 170, width: 40, height: 34, rx: 6, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, x + 20, 192, String.fromCharCode(97 + j), { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      x += 48;
    }
    var win = S("rect", { x: 56, y: 162, width: 220, height: 50, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    TX(g, 165, 240, "context window slides along each walk", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 282, "maximize   Σ log Pr(context | center)", { "font-size": 15, fill: C.ink });
    TX(g, 60, 308, "Pr(n | f(u)) = exp(f(n)·f(u)) / Σ exp(f(v)·f(u))", { "font-size": 15, fill: C.ink });
    var pos = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 330, width: 380, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, pos);
    TX(pos, 76, 358, "true context pairs  →  probability up", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    var neg = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 386, width: 380, height: 44, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, neg);
    TX(neg, 76, 414, "random negatives  →  probability down", { "font-size": 15, fill: C.red, "font-weight": 700 });
    node(g, 620, 360, 30, "u", C.grey, C.ink);
    var vec = [];
    for (var k = 0; k < 6; k++) vec.push(S("rect", { x: 680 + k * 34, y: 340, width: 28, height: 40, rx: 4, fill: C.teal, opacity: 0 }, g));
    TX(g, 780, 412, "f(u) ∈ R^d ,  d = 128", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    chip(g, 40, 452, 880, 40, "THE NETWORK NEVER ENTERS THE MODEL — ONLY THE WALK SENTENCES DO", C.orange);
    return { update: function (tt) {
      win.setAttribute("x", 56 + 240 * ease(clamp(tt / 0.6, 0, 1)));
      pos.setAttribute("opacity", tt > 0.3 ? 1 : 0);
      neg.setAttribute("opacity", tt > 0.5 ? 1 : 0);
      for (var i = 0; i < vec.length; i++) vec[i].setAttribute("opacity", tt > 0.65 + i * 0.05 ? 0.85 : 0);
    } };
  });
  step("Downstream, the embeddings simply feed a classifier or a link scorer — the graph never touches the model, so p and q can be tuned per dataset with a grid search over {0.25, 0.5, 1, 2, 4}.", "Best (p, q) really differs per dataset: (0.25, 0.25) BlogCatalog, (4, 1) PPI, (4, 0.5) Wikipedia.", function (g) {
    head(g, "One Pipeline, Cheap Tuning");
    var stages = ["graph", "biased walks", "word2vec", "embeddings", "task model"];
    var xx = 60;
    for (var i = 0; i < stages.length; i++) {
      var w = stages[i].length * 10 + 44;
      S("rect", { x: xx, y: 170, width: w, height: 48, rx: 10, fill: i === 3 ? "#12301f" : C.bg, stroke: i === 3 ? C.teal : C.line, "stroke-width": 2 }, g);
      TX(g, xx + w / 2, 200, stages[i], { "font-size": 15, "font-weight": 700, fill: i === 3 ? C.teal : C.sub, "text-anchor": "middle" });
      if (i < stages.length - 1) arrow(g, xx + w + 4, 194, xx + w + 26, 194, C.sub);
      xx += w + 30;
    }
    TX(g, 60, 265, "Only the walk step is dataset-sensitive — so tune only there:", { "font-size": 15, fill: C.sub });
    var grid = [0.25, 0.5, 1, 2, 4];
    for (var j = 0; j < grid.length; j++) {
      for (var k = 0; k < grid.length; k++) {
        var bx = 120 + j * 90, by = 290 + k * 30;
        var hot = (j === 0 && k === 0) || (j === 4 && k === 1) || (j === 4 && k === 2);
        S("rect", { x: bx, y: by, width: 80, height: 24, rx: 5, fill: hot ? "#12301f" : C.bg, stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1 }, g);
        TX(g, bx + 40, by + 17, "p=" + grid[j] + " q=" + grid[k], { "font-size": 11, fill: hot ? C.teal : C.dim, "text-anchor": "middle" });
      }
    }
    TX(g, 620, 305, "p →", { "font-size": 15, fill: C.dim });
    TX(g, 620, 335, "q ↓", { "font-size": 15, fill: C.dim });
    TX(g, 60, 470, "10-fold cross-validation on a small labeled set picks the cell; green cells are the winners in Table 2.", { "font-size": 14, fill: C.dim });
    return { update: function (tt) {
      var cells = g.querySelectorAll("rect");
      for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", tt > 0.1 + i * 0.012 ? 1 : 0);
    } };
  });
  step("Tuned walks beat every fixed strategy: +22.3% Macro-F1 over DeepWalk on BlogCatalog, +21.8% on Wikipedia, and near-linear scaling to 1M-node graphs in under 4 hours.", "Table 2: multi-label classification Macro-F1 with 50% labeled nodes. Bar lengths proportional to score.", function (g) {
    head(g, "Headline: Tuned Walks Win");
    var rows = [
      ["BlogCatalog", 0.2110, 0.2581, "+22.3%"],
      ["Wikipedia", 0.1274, 0.1552, "+21.8%"],
      ["PPI", 0.1768, 0.1791, "+1.3%"]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y0 = 180 + i * 90;
      TX(g, 60, y0 + 20, rows[i][0], { "font-size": 16, "font-weight": 700, fill: C.ink });
      var wDeep = rows[i][1] * 1800, wN2v = rows[i][2] * 1800;
      var r1 = S("rect", { x: 220, y: y0, width: wDeep, height: 24, rx: 4, fill: C.grey }, g);
      var t1 = TX(g, 230 + wDeep, y0 + 17, "DeepWalk " + rows[i][1].toFixed(4), { "font-size": 14, fill: C.sub });
      var r2 = S("rect", { x: 220, y: y0 + 30, width: wN2v, height: 24, rx: 4, fill: C.teal }, g);
      var t2 = TX(g, 230 + wN2v, y0 + 47, "node2vec " + rows[i][2].toFixed(4), { "font-size": 14, "font-weight": 700, fill: C.teal });
      var gt = TX(g, 920, y0 + 30, rows[i][3], { "font-size": 18, "font-weight": 800, fill: i === 2 ? C.dim : C.orange, "text-anchor": "end", opacity: 0 });
      bars.push({ r2: r2, t2: t2, w: wN2v, gt: gt });
    }
    chip(g, 40, 452, 880, 40, "ALSO SCALES: UNDER 4 HOURS END-TO-END ON A GRAPH WITH 1M NODES", C.blue);
    return { update: function (tt) {
      var k = ease(clamp(tt / 0.8, 0, 1));
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i], w = b.w * k;
        b.r2.setAttribute("width", Math.max(3, w));
        b.t2.setAttribute("x", 230 + w);
        b.gt.setAttribute("opacity", tt > 0.75 ? 1 : 0);
      }
    } };
  });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "node2vec: Scalable Feature Learning for Networks", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Biased random walks + word2vec: one embedding that captures both homophily and structural roles.", { "font-size": 15, fill: C.sub });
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