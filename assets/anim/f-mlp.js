/* MLP / fully connected layers — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-mlp.js"></script>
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

  /* ============ scene 1 — XOR: one straight cut can't do it ============ */
  step("One linear layer draws one straight cut — and XOR has no straight cut.",
    "toy XOR · (0,0) & (1,1) → 0 (teal) · (0,1) & (1,0) → 1 (orange) · best cut x₁+x₂=0.75 still misses (1,1)",
    function (g) {
      function sx(v) { return 140 + v * 220; }
      function sy(v) { return 360 - v * 220; }
      S("rect", { x: 140, y: 140, width: 220, height: 220, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 368, 382, "x₁", { "font-size": 15, fill: C.dim });
      TX(g, 130, 134, "x₂", { "font-size": 15, fill: C.dim, "text-anchor": "end" });
      var pts = [[0, 0, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1]];
      var dots = [], labs = [], i;
      for (i = 0; i < pts.length; i++) {
        dots.push(S("circle", { cx: sx(pts[i][0]), cy: sy(pts[i][1]), r: 9, fill: pts[i][2] ? C.orange : C.teal, opacity: 0 }, g));
        labs.push(TX(g, sx(pts[i][0]) + 14, sy(pts[i][1]) - 12, "(" + pts[i][0] + "," + pts[i][1] + ")", { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      /* best single cut: x1 + x2 = 0.75 */
      var cut = S("line", { x1: sx(-0.06), y1: sy(0.81), x2: sx(0.81), y2: sy(-0.06), stroke: C.blue, "stroke-width": 3.5, opacity: 0 }, g);
      var miss = TX(g, sx(1) - 4, sy(1) - 20, "✗", { "font-size": 24, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      TX(g, 480, 166, "A linear layer computes", { "font-size": 16, fill: C.sub });
      TX(g, 480, 198, "w₁·x₁ + w₂·x₂ + b = 0", { "font-size": 22, "font-weight": 700, fill: C.teal });
      TX(g, 480, 228, "a threshold on it — one straight cut.", { "font-size": 16, fill: C.sub });
      TX(g, 480, 278, "XOR puts its 1s on opposite corners:", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 480, 304, "no single cut can separate them.", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 480, 348, "try the best line — x₁ + x₂ = 0.75 —", { "font-size": 15, fill: C.dim });
      TX(g, 480, 372, "(1,1) still lands on the wrong side ✗", { "font-size": 15, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best single-line accuracy" },
        { x: 480, c: C.red, label: "points missed" },
        { x: 780, c: C.orange, label: "hidden neurons to fix it" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < pts.length; i2++) {
            dots[i2].setAttribute("opacity", clamp(e * 5 - i2 * 0.5, 0, 1));
            labs[i2].setAttribute("opacity", clamp(e * 5 - i2 * 0.5, 0, 1));
          }
          cut.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          miss.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([e > 0.7 ? "3/4" : "…", e > 0.8 ? "1" : "…", e > 0.95 ? "2" : "…"]);
        }
      };
    });

  /* ============ scene 2 — the hand-built 2-2-1 network ============ */
  step("A tiny 2-2-1 MLP solves XOR: two hidden neurons, hand-computed end to end.",
    "h₁ = ReLU(x₁ + x₂ − 0.5) · h₂ = ReLU(x₁ + x₂ − 1.5) · y = ReLU(2h₁ − 6h₂)",
    function (g) {
      TX(g, 140, 118, "input: (x₁, x₂) = (1, 0)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var NX = { x1: [170, 210], x2: [170, 310], h1: [480, 200], h2: [480, 320], y: [790, 260] };
      function edge(a, b, w, col) {
        var e = S("line", {
          x1: NX[a][0] + 28, y1: NX[a][1], x2: NX[b][0] - 28, y2: NX[b][1],
          stroke: col, "stroke-width": 2.5, opacity: 0
        }, g);
        var L = Math.hypot(NX[b][0] - NX[a][0], NX[b][1] - NX[a][1]) - 56;
        e.setAttribute("stroke-dasharray", L);
        e.setAttribute("stroke-dashoffset", L);
        e._len = L;
        return e;
      }
      var eIn = [], i;
      for (i = 0; i < 4; i++) {
        eIn.push(edge(i < 2 ? "x1" : "x2", i % 2 ? "h2" : "h1", 1, C.grey));
      }
      var eo1 = edge("h1", "y", 2, C.teal), eo2 = edge("h2", "y", 2, C.teal);
      /* weight labels */
      TX(g, 325, 188, "1", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 355, 236, "1", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 285, 278, "1", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 325, 344, "1", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 615, 212, "2", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 615, 312, "−6", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* nodes */
      function node(key, name, col, val, valCol) {
        var p = NX[key];
        S("circle", { cx: p[0], cy: p[1], r: 26, fill: C.bg, stroke: col, "stroke-width": 3 }, g);
        TX(g, p[0], p[1] + 7, name, { "font-size": 18, "font-weight": 700, fill: col, "text-anchor": "middle" });
        return TX(g, p[0], p[1] + 56, val, { "font-size": 17, "font-weight": 700, fill: valCol, "text-anchor": "middle", opacity: 0 });
      }
      var v1 = node("x1", "x₁", C.blue, "= 1", C.blue);
      var v2 = node("x2", "x₂", C.blue, "= 0", C.sub);
      var v3 = node("h1", "h₁", C.teal, "= 0.5", C.teal);
      var v4 = node("h2", "h₂", C.teal, "= 0", C.dim);
      var v5 = node("y", "y", C.orange, "= 1 ✓", C.orange);
      TX(g, 508, 168, "b = −0.5", { "font-size": 14, fill: C.dim });
      TX(g, 508, 288, "b = −1.5", { "font-size": 14, fill: C.dim });
      var math = TX(g, 140, 394, "h₁ = ReLU(1+0−0.5) = 0.5 · h₂ = ReLU(1+0−1.5) = 0 · y = ReLU(2·0.5−6·0) = 1 ✓", { "font-size": 16, fill: C.sub, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "h₁" },
        { x: 480, c: C.dim, label: "h₂" },
        { x: 780, c: C.orange, label: "y = XOR output" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var gr = clamp(e * 3 - i2 * 0.35, 0, 1);
            eIn[i2].setAttribute("opacity", gr > 0 ? 1 : 0);
            eIn[i2].setAttribute("stroke-dashoffset", eIn[i2]._len * (1 - gr));
          }
          v1.setAttribute("opacity", clamp(e * 4 - 0.6, 0, 1));
          v2.setAttribute("opacity", clamp(e * 4 - 0.8, 0, 1));
          var og = clamp(e * 2.4 - 1.2, 0, 1);
          eo1.setAttribute("opacity", og > 0 ? 1 : 0);
          eo1.setAttribute("stroke-dashoffset", eo1._len * (1 - og));
          eo2.setAttribute("opacity", og > 0 ? 1 : 0);
          eo2.setAttribute("stroke-dashoffset", eo2._len * (1 - og));
          v3.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          v4.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          v5.setAttribute("opacity", clamp(e * 2.5 - 2.2, 0, 1));
          math.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set([e > 0.6 ? "0.5" : "…", e > 0.7 ? "0" : "…", e > 0.9 ? "1" : "…"]);
        }
      };
    });
  /* ============ scene 3 — truth table: same weights, all four inputs ============ */
  step("The same handful of numbers fits all four inputs — every row lands exactly on 0 or 1.",
    "toy XOR · the 2-2-1 network from the previous step evaluated on all four inputs",
    function (g) {
      var cols = [230, 420, 530, 640, 780];
      var heads = ["input (x₁,x₂)", "h₁", "h₂", "y", "target"];
      var i, j;
      for (j = 0; j < cols.length; j++) {
        TX(g, cols[j], 168, heads[j], { "font-size": 16, "font-weight": 700, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 140, y1: 182, x2: 860, y2: 182, stroke: C.line, "stroke-width": 1.5 }, g);
      var rows = [
        ["(0,0)", "0", "0", "0", "0"],
        ["(0,1)", "0.5", "0", "1", "1"],
        ["(1,0)", "0.5", "0", "1", "1"],
        ["(1,1)", "1.5", "0.5", "0", "0"]
      ];
      var cells = [];
      for (i = 0; i < rows.length; i++) {
        var y = 222 + i * 40;
        var rowG = S("g", { opacity: 0 }, g);
        if (i % 2 === 0) S("rect", { x: 140, y: y - 24, width: 720, height: 34, rx: 6, fill: "#151b22" }, rowG);
        for (j = 0; j < cols.length; j++) {
          TX(rowG, cols[j], y, rows[i][j], {
            "font-size": 18, "font-weight": j === 3 ? 800 : 500,
            fill: j === 3 ? C.orange : j === 4 ? C.teal : C.ink,
            "text-anchor": "middle"
          });
        }
        cells.push(rowG);
      }
      TX(g, 140, 394, "8 learnable numbers in this toy network — and all four rows come out exactly right.", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "inputs tested" },
        { x: 480, c: C.teal, label: "rows correct" },
        { x: 780, c: C.red, label: "errors" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < cells.length; i2++) cells[i2].setAttribute("opacity", clamp(e * 3 - i2 * 0.5, 0, 1));
          ctr.set([e > 0.5 ? "4" : "…", e > 0.8 ? "4" : "…", e > 0.95 ? "0" : "…"]);
        }
      };
    });

  /* ============ scene 4 — the parameter bill ============ */
  step("Scale bites: on MNIST a single dense layer holds almost the whole parameter bill.",
    "MNIST-scale MLP 784→256→10 · P = d_in × d_out + d_out per layer · linear bar lengths",
    function (g) {
      var BW = 620;
      TX(g, 140, 162, "784 → 256 dense layer", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var b1 = S("rect", { x: 140, y: 174, width: 0, height: 52, rx: 8, fill: C.blue, opacity: 0.9 }, g);
      var l1 = TX(g, 140 + BW - 14, 208, "200,960 params · 98.7%", { "font-size": 17, "font-weight": 700, fill: "#06222f", "text-anchor": "end", opacity: 0 });
      TX(g, 140, 268, "256 → 10 dense layer", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var b2 = S("rect", { x: 140, y: 280, width: 0, height: 52, rx: 8, fill: C.orange, opacity: 0.9 }, g);
      var l2 = TX(g, 140 + Math.max(8, BW * 2570 / 203530) + 14, 314, "2,570 params · 1.3%", { "font-size": 17, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 140, 392, "P = d_in × d_out + d_out   →   784×256 + 256 = 200,960 · 256×10 + 10 = 2,570", { "font-size": 16, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "layer 1 parameters" },
        { x: 480, c: C.orange, label: "layer 2 parameters" },
        { x: 780, c: C.ink, label: "total" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b1.setAttribute("width", (BW * clamp(e * 1.6, 0, 1)).toFixed(1));
          b2.setAttribute("width", (Math.max(8, BW * 2570 / 203530) * clamp(e * 1.6 - 0.4, 0, 1)).toFixed(1));
          l1.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          l2.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          ctr.set([e > 0.5 ? "200,960" : "…", e > 0.7 ? "2,570" : "…", e > 0.9 ? "203,530" : "…"]);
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
    TX(svg, 40, 54, "MLPs: linear layers + one nonlinearity", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Depth builds features; the activation keeps the stack from collapsing into one linear map.", { "font-size": 17, fill: C.sub });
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
