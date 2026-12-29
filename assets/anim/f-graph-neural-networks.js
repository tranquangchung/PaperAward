/* Graph neural networks — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-graph-neural-networks.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* shared graph layout for scenes 1–3: path 1—2—3—4 at y=250 */
  var GX = [210, 400, 590, 780], GY = 250;
  function drawGraph(g, opts) {
    var i, edges = [];
    for (i = 0; i < 3; i++) {
      edges.push(S("line", {
        x1: GX[i] + 30, y1: GY, x2: GX[i + 1] - 30, y2: GY,
        stroke: C.grey, "stroke-width": 3
      }, g));
    }
    var nodes = [], vals = [];
    for (i = 0; i < 4; i++) {
      var col = (opts && opts.hi && opts.hi.indexOf(i) >= 0) ? C.orange : C.teal;
      nodes.push(S("circle", { cx: GX[i], cy: GY, r: 30, fill: C.bg, stroke: col, "stroke-width": 3 }, g));
      TX(g, GX[i], GY - 46, "node " + (i + 1), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      vals.push(TX(g, GX[i], GY + 8, String((opts && opts.x) ? opts.x[i] : i + 1), {
        "font-size": 20, "font-weight": 800, fill: col, "text-anchor": "middle"
      }));
    }
    return { nodes: nodes, vals: vals, edges: edges };
  }

  /* ============ scene 1 — the graph and its node features ============ */
  step("A graph is just nodes with vectors plus edges saying who talks to whom.",
    "toy path graph 1—2—3—4 · scalar features x = [1, 2, 3, 4] · node 2's neighbours: {1, 3}",
    function (g) {
      var gr = drawGraph(g, { x: [1, 2, 3, 4], hi: [0, 2] });
      TX(g, 480, 150, "each node carries a feature vector", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 178, "each edge is an instruction: neighbours exchange messages", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var ring = S("circle", { cx: GX[1], cy: GY, r: 42, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 6", opacity: 0 }, g);
      var hl = TX(g, 480, 340, "watch node 2: it will hear from nodes 1 and 3 — and only those", { "font-size": 16, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 372, "a grid CNN would need a fixed 2-D layout; a graph has none", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "nodes" },
        { x: 480, c: C.grey, label: "edges" },
        { x: 780, c: C.orange, label: "neighbours of node 2" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ring.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          hl.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          ctr.set([e > 0.3 ? "4" : "…", e > 0.5 ? "3" : "…", e > 0.8 ? "2" : "…"]);
        }
      };
    });

  /* ============ scene 2 — round 1: aggregate, then combine ============ */
  step("Round 1: every node averages its neighbours; max() keeps the strongest signal.",
    "m = neighbour means = [2, 2, 3, 3] · update x = max(x, m) → [2, 2, 3, 4] · node 2: (1+3)/2 = 2",
    function (g) {
      var gr = drawGraph(g, { x: [2, 2, 3, 4], hi: [0, 1, 2] });
      /* message arrows into node 2 */
      var a1 = S("line", { x1: GX[0] + 32, y1: GY - 12, x2: GX[1] - 34, y2: GY - 12, stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var a2 = S("line", { x1: GX[2] - 32, y1: GY + 12, x2: GX[1] + 34, y2: GY + 12, stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var f2 = TX(g, GX[1], GY - 66, "m₂ = (1 + 3)/2 = 2", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      /* table */
      var cols = [240, 400, 560, 720], heads = ["node 1", "node 2", "node 3", "node 4"];
      var rows = [
        ["old x", "1", "2", "3", "4"],
        ["mean m", "2", "2", "3", "3"],
        ["x = max(x, m)", "2", "2", "3", "4"]
      ];
      var i, j, rowG = [];
      for (j = 0; j < 4; j++) TX(g, cols[j], 312, heads[j], { "font-size": 15, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < rows.length; i++) {
        var rg = S("g", { opacity: 0 }, g);
        var yy = 338 + i * 26;
        TX(rg, 205, yy, rows[i][0], { "font-size": 15, fill: i === 2 ? C.teal : C.sub, "text-anchor": "end" });
        for (j = 0; j < 4; j++) {
          TX(rg, cols[j], yy, rows[i][j + 1], {
            "font-size": 16, "font-weight": i === 2 ? 800 : 500,
            fill: i === 2 ? C.teal : C.ink, "text-anchor": "middle"
          });
        }
        rowG.push(rg);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "node 2 heard (1+3)/2" },
        { x: 480, c: C.teal, label: "node 2 after max-combine" },
        { x: 780, c: C.ink, label: "rounds so far" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          a1.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          a2.setAttribute("opacity", clamp(e * 3 - 0.7, 0, 1));
          f2.setAttribute("opacity", clamp(e * 2.4 - 1.0, 0, 1));
          for (var i = 0; i < rowG.length; i++) rowG[i].setAttribute("opacity", clamp(e * 3 - 1.2 - i * 0.4, 0, 1));
          ctr.set([e > 0.5 ? "2" : "…", e > 0.8 ? "2" : "…", e > 0.95 ? "1" : "…"]);
        }
      };
    });

  /* ============ scene 3 — round 2: the neighbourhood grows ============ */
  step("Round 2: node 2 now averages the UPDATED node 3 — its world is two hops wide.",
    "m = [2, 2.5, 3, 3] · x = max(x, m) → [2, 2.5, 3, 4] · node 2 holds a trace of node 3's value",
    function (g) {
      var gr = drawGraph(g, { x: [2, 2.5, 3, 4], hi: [1, 2] });
      var a = S("line", { x1: GX[2] - 32, y1: GY + 12, x2: GX[1] + 34, y2: GY + 12, stroke: C.purple, "stroke-width": 3, opacity: 0 }, g);
      var f = TX(g, GX[1], GY - 66, "m₂ = (2 + 3)/2 = 2.5", { "font-size": 16, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 });
      var hop1 = S("line", { x1: GX[0] + 32, y1: GY + 48, x2: GX[3] - 32, y2: GY + 48, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, g);
      TX(g, 480, 158, "after 2 rounds, node 2's vector summarises nodes 1–4 partly", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 186, "L rounds of message passing → L-hop neighbourhood per node", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 480, 372, "more rounds = wider view, but too many over-smooth: everyone converges to one vector", { "font-size": 15, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "node 2 heard (2+3)/2" },
        { x: 480, c: C.teal, label: "node 2 final" },
        { x: 780, c: C.ink, label: "rounds done" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          a.setAttribute("opacity", clamp(e * 3 - 0.4, 0, 1));
          f.setAttribute("opacity", clamp(e * 2.4 - 0.9, 0, 1));
          hop1.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 0.9));
          note.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([e > 0.5 ? "2.5" : "…", e > 0.8 ? "2.5" : "…", e > 0.95 ? "2" : "…"]);
        }
      };
    });

  /* ============ scene 4 — readout: nodes become one graph ============ */
  step("The readout pools every node vector into ONE graph vector — that is what gets predicted.",
    "h_G = mean of final node vectors = (2 + 2.5 + 3 + 4)/4 = 2.875 · sum = 11.5",
    function (g) {
      var vals = ["2", "2.5", "3", "4"], xs = [180, 340, 500, 660], i;
      TX(g, 420, 150, "final node vectors after 2 rounds", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      var chips = [];
      for (i = 0; i < 4; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: xs[i] - 55, y: 170, width: 110, height: 56, rx: 10, fill: "#151b22", stroke: C.teal, "stroke-width": 2 }, cg);
        TX(cg, xs[i], 205, "h" + (i + 1) + " = " + vals[i], { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        chips.push(cg);
      }
      var pool = S("rect", { x: 330, y: 270, width: 180, height: 60, rx: 12, fill: C.bg, stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var plab = TX(g, 420, 308, "h_G", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var arrows = [];
      for (i = 0; i < 4; i++) {
        arrows.push(S("line", {
          x1: xs[i], y1: 230, x2: 420 + (i - 1.5) * 30, y2: 266,
          stroke: C.grey, "stroke-width": 2, opacity: 0
        }, g));
      }
      var eq = TX(g, 420, 362, "h_G = (1/N) Σ h_v = (2 + 2.5 + 3 + 4) / 4 = 2.875", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var cap4 = TX(g, 420, 390, "a molecule, a user graph, a protein — all become one vector to classify", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "node vectors pooled" },
        { x: 480, c: C.orange, label: "graph vector h_G" },
        { x: 780, c: C.ink, label: "sum (other readout)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            chips[i2].setAttribute("opacity", clamp(e * 4 - i2 * 0.5, 0, 1));
            arrows[i2].setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          }
          pool.setAttribute("opacity", clamp(e * 2.4 - 1.3, 0, 1));
          plab.setAttribute("opacity", clamp(e * 2.4 - 1.5, 0, 1));
          eq.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          cap4.setAttribute("opacity", clamp(e * 2 - 1.8, 0, 1));
          ctr.set([e > 0.5 ? "4" : "…", e > 0.8 ? "2.875" : "…", e > 0.95 ? "11.5" : "…"]);
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GNNs: message passing on a graph", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nodes aggregate their neighbours, update, repeat — structure becomes representation.", { "font-size": 17, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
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