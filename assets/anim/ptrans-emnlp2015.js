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
  step("TransE gives every relation one vector - fine for direct facts, blind for multi-hop ones.",
    "The problem · why a single translation is not enough", function (g) {
    var gs = [];
    var a = S("g", null, g); gs.push(a);
    S("rect", { x: 40, y: 120, width: 420, height: 240, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, a);
    TX(a, 62, 154, "TransE: direct facts work", { fill: C.teal, "font-size": 18, "font-weight": 800 });
    S("circle", { cx: 110, cy: 250, r: 34, fill: C.slate, stroke: C.line }, a);
    TX(a, 78, 246, "Steve", { fill: C.ink, "font-size": 13 }); TX(a, 78, 262, "Jobs", { fill: C.ink, "font-size": 13 });
    S("circle", { cx: 390, cy: 250, r: 40, fill: C.slate, stroke: C.line }, a);
    TX(a, 356, 246, "San Fran-", { fill: C.ink, "font-size": 13 }); TX(a, 356, 262, "cisco", { fill: C.ink, "font-size": 13 });
    arrow(a, 150, 250, 344, 250, C.teal);
    TX(a, 206, 236, "bornInCity", { fill: C.sub, "font-size": 13 });
    TX(a, 62, 330, "h + r  lands on t:  score is small.", { fill: C.dim, "font-size": 14.5 });
    var b = S("g", null, g); gs.push(b);
    S("rect", { x: 500, y: 120, width: 420, height: 240, rx: 12, fill: "none", stroke: C.orange, "stroke-width": 2 }, b);
    TX(b, 522, 154, "…but this fact needs a chain", { fill: C.orange, "font-size": 18, "font-weight": 800 });
    S("circle", { cx: 570, cy: 250, r: 34, fill: C.slate, stroke: C.line }, b);
    TX(b, 540, 254, "Jobs", { fill: C.ink, "font-size": 13 });
    S("circle", { cx: 710, cy: 250, r: 36, fill: C.slate, stroke: C.line }, b);
    TX(b, 676, 246, "San Fran-", { fill: C.ink, "font-size": 13 }); TX(b, 676, 262, "cisco", { fill: C.ink, "font-size": 13 });
    S("circle", { cx: 850, cy: 250, r: 38, fill: C.slate, stroke: C.line }, b);
    TX(b, 818, 254, "California", { fill: C.ink, "font-size": 12.5 });
    arrow(b, 608, 250, 668, 250, C.sub);
    arrow(b, 748, 250, 808, 250, C.sub);
    TX(b, 614, 236, "city", { fill: C.dim, "font-size": 12 }); TX(b, 754, 236, "state", { fill: C.dim, "font-size": 12 });
    TX(b, 556, 310, "which single relation links Jobs - California?", { fill: C.orange, "font-size": 13.5, "font-weight": 700 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 420, "No one relation vector explains the hops, so 1-to-N and N-to-N relations stay hard.", { fill: C.ink, "font-size": 16, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("PTransE composes the whole chain - BornInCity + CityInState + StateInCountry - into one vector.",
    "Figure 2 · path representations by semantic composition", function (g) {
    var gs = [];
    var chain = S("g", null, g); gs.push(chain);
    var xs = [110, 330, 550, 810], names = ["Steve\nJobs", "San\nFrancisco", "Californ-\nia", "United\nState"], labels = ["BornInCity", "CityInState", "StateInCountry"];
    for (var i = 0; i < 4; i++) {
      S("circle", { cx: xs[i], cy: 400, r: 42, fill: C.slate, stroke: C.line }, chain);
      var lines = names[i].split("\n");
      TX(chain, xs[i] - lines[0].length * 3.6, 396, lines[0], { fill: C.ink, "font-size": 13 });
      TX(chain, xs[i] - lines[1].length * 3.6, 412, lines[1], { fill: C.ink, "font-size": 13 });
      if (i < 3) { arrow(chain, xs[i] + 46, 400, xs[i + 1] - 48, 400, C.sub); TX(chain, xs[i] + 58, 386, labels[i], { fill: C.dim, "font-size": 12.5 }); }
    }
    var vecs = S("g", null, g); gs.push(vecs);
    var vx = [220, 440, 680];
    for (var j = 0; j < 3; j++) {
      S("rect", { x: vx[j] - 30, y: 268, width: 60, height: 24, rx: 12, fill: "none", stroke: C.red, "stroke-width": 2 }, vecs);
      S("circle", { cx: vx[j] - 15, cy: 280, r: 7, fill: "none", stroke: C.red, "stroke-width": 1.5 }, vecs);
      S("circle", { cx: vx[j], cy: 280, r: 7, fill: "none", stroke: C.red, "stroke-width": 1.5 }, vecs);
      S("circle", { cx: vx[j] + 15, cy: 280, r: 7, fill: "none", stroke: C.red, "stroke-width": 1.5 }, vecs);
      arrow(vecs, vx[j], 262, 480, 210, C.sub);
    }
    var comp = S("g", null, g); gs.push(comp);
    S("rect", { x: 410, y: 168, width: 150, height: 42, rx: 8, fill: C.slate, stroke: C.teal, "stroke-width": 2 }, comp);
    TX(comp, 434, 195, "Composition", { fill: C.teal, "font-size": 16, "font-weight": 700 });
    S("rect", { x: 620, y: 176, width: 60, height: 24, rx: 12, fill: "none", stroke: C.blue, "stroke-width": 2 }, comp);
    arrow(comp, 566, 189, 614, 189, C.blue);
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 470, "p = r1 + ... + rl (ADD)  ·  element-wise product (MUL)  ·  RNN over relations", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(n, 640, 168, "one path vector p", { fill: C.blue, "font-size": 13.5 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("PCRA weights each path by how much of the graph corroborates it - no extra parameters.",
    "Path Constrained Resource Allocation", function (g) {
    var gs = [];
    var top = S("g", null, g); gs.push(top);
    S("circle", { cx: 120, cy: 210, r: 36, fill: C.slate, stroke: C.line }, top);
    TX(top, 100, 214, "Steve", { fill: C.ink, "font-size": 13 });
    S("circle", { cx: 850, cy: 210, r: 40, fill: C.slate, stroke: C.line }, top);
    TX(top, 812, 214, "Californ-", { fill: C.ink, "font-size": 13 });
    arrow(top, 160, 200, 360, 158, C.teal, "6 5");
    arrow(top, 400, 152, 560, 152, C.teal, "6 5");
    arrow(top, 600, 158, 808, 200, C.teal, "6 5");
    S("circle", { cx: 380, cy: 152, r: 26, fill: C.slate, stroke: C.teal, "stroke-width": 2 }, top);
    TX(top, 362, 156, "city", { fill: C.ink, "font-size": 12 });
    S("circle", { cx: 580, cy: 152, r: 26, fill: C.slate, stroke: C.teal, "stroke-width": 2 }, top);
    TX(top, 558, 156, "state", { fill: C.ink, "font-size": 12 });
    TX(top, 300, 118, "thick, corroborated route: high reliability", { fill: C.teal, "font-size": 14.5, "font-weight": 700 });
    var bot = S("g", null, g); gs.push(bot);
    arrow(bot, 160, 226, 806, 236, C.dim, "3 6");
    S("circle", { cx: 480, cy: 231, r: 22, fill: C.slate, stroke: C.dim, "stroke-width": 1.5 }, bot);
    TX(bot, 462, 235, "odd", { fill: C.dim, "font-size": 12 });
    TX(bot, 296, 268, "one exotic edge with no alternatives: reliability ~ 0", { fill: C.dim, "font-size": 14.5 });
    var n = S("g", null, g); gs.push(n);
    S("rect", { x: 40, y: 320, width: 880, height: 120, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, n);
    TX(n, 62, 352, "Resource starts at 1 at the head; every step it is split by the number of alternatives.", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    TX(n, 62, 380, "R(m) = sum over incoming edges of  R(n) / #outgoing(n)   -   read the path's score at the tail.", { fill: C.sub, "font-size": 14.5 });
    TX(n, 62, 410, "Paths with reliability below 0.01 are dropped; at most 3 steps are collected.", { fill: C.dim, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Scoring adds the path term to TransE; training uses margin loss over three kinds of corruptions.",
    "One joint objective, unit-ball embeddings, SGD", function (g) {
    var gs = [];
    var f = S("g", null, g); gs.push(f);
    S("rect", { x: 40, y: 124, width: 880, height: 86, rx: 10, fill: C.slate, stroke: C.line }, f);
    TX(f, 62, 158, "G(h, r, t)  =  ||h + r - t||  +  reliability-weighted  sum over paths of  ||p - r||", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(f, 62, 188, "A path counts only if its composed vector p sits near the direct relation r.", { fill: C.sub, "font-size": 14 });
    var neg = S("g", null, g); gs.push(neg);
    var cards = [["(h', r, t)", "swap the head"], ["(h, r', t)", "swap the relation"], ["(h, r, t')", "swap the tail"]];
    for (var i = 0; i < 3; i++) {
      var x = 40 + i * 300;
      S("rect", { x: x, y: 240, width: 280, height: 84, rx: 10, fill: "none", stroke: C.red, "stroke-width": 2 }, neg);
      TX(neg, x + 20, 274, cards[i][0], { fill: C.red, "font-size": 18, "font-weight": 800 });
      TX(neg, x + 20, 300, cards[i][1] + " of a true triple", { fill: C.sub, "font-size": 14 });
    }
    var l = S("g", null, g); gs.push(l);
    TX(l, 40, 372, "L = sum over true triples and paths of  [ gamma + score(true) - score(corrupt) ]+", { fill: C.ink, "font-size": 15.5, "font-weight": 700 });
    TX(l, 40, 402, "margin gamma = 1, norms capped at 1, both terms trained jointly by SGD", { fill: C.dim, "font-size": 14 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("On FB15K entity prediction, paths lift filtered Hits@10 far above every TransE variant.",
    "Table 2 · Hits@10 filtered (%)", function (g) {
    var gs = [];
    var bars = S("g", null, g); gs.push(bars);
    var vals = [64.4, 68.7, 70.2, 77.7, 82.2, 83.4, 84.6];
    var cols = [C.dim, C.dim, C.dim, C.violet, C.blue, C.teal, C.orange];
    var names = ["TransH", "TransR", "TransE (Our)", "PTransE MUL", "PTransE RNN", "PTransE ADD 2", "PTransE ADD 3"];
    var base = 430, maxh = 270, bw = 96;
    for (var i = 0; i < 7; i++) {
      var x = 52 + i * 124, h = vals[i] / 100 * maxh;
      S("rect", { x: x, y: base - h, width: bw, height: h, rx: 4, fill: cols[i], opacity: 0.85 }, bars);
      TX(bars, x + 18, base - h - 10, String(vals[i]), { fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(bars, x + 6, base + 24, names[i], { fill: C.sub, "font-size": 12.5 });
    }
    S("line", { x1: 40, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 2 }, bars);
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 490, "ADD composition wins: 83.4 - 84.6 vs 70.2 for the authors' own TransE.", { fill: C.orange, "font-size": 16, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
  });

  step("Headline: paths cut FB15K entity-prediction errors by 41.8% - and transfer to relation extraction.",
    "Tables 2 & 4 · Figure 3", function (g) {
    var gs = [];
    var big = S("g", null, g); gs.push(big);
    TX(big, 40, 220, "-41.8%", { fill: C.orange, "font-size": 72, "font-weight": 800 });
    TX(big, 40, 252, "entity-prediction errors", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(big, 40, 280, "(Hits@10 filtered: 70.2 -> 84.6)", { fill: C.sub, "font-size": 15.5, "font-weight": 700 });
    var side = S("g", null, g); gs.push(side);
    S("rect", { x: 560, y: 140, width: 360, height: 130, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, side);
    TX(side, 582, 176, "Relation prediction", { fill: C.teal, "font-size": 16, "font-weight": 800 });
    TX(side, 582, 204, "MeanRank 1.2 and Hits@1 94.0, filtered", { fill: C.sub, "font-size": 14 });
    TX(side, 582, 230, "-17.3% errors vs TransE + inverse + paths", { fill: C.dim, "font-size": 14 });
    var re = S("g", null, g); gs.push(re);
    S("rect", { x: 560, y: 290, width: 360, height: 104, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, re);
    TX(re, 582, 324, "Beyond link prediction", { fill: C.blue, "font-size": 16, "font-weight": 800 });
    TX(re, 582, 352, "NYT relation extraction: PTransE + Sm2r curve", { fill: C.sub, "font-size": 14 });
    TX(re, 582, 376, "sits above Sm2r and TransE at every recall.", { fill: C.dim, "font-size": 14 });
    var n = S("g", null, g); gs.push(n);
    TX(n, 40, 360, "Multi-hop evidence, weighted by the graph itself,", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    TX(n, 40, 388, "beats a stronger single-vector model.", { fill: C.ink, "font-size": 17, "font-weight": 700 });
    return { update: function (t) { fade(gs, clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "PTransE: Modeling Relation Paths for Representation Learning of Knowledge Bases", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lin et al. - EMNLP 2015: score triples with composed multi-hop paths, cutting FB15K errors 41.8%", { "font-size": 16, fill: C.sub });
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
