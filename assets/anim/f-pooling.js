/* Attention — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-pooling.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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

  /* ============ scene 1 — slide the window ============ */
  var X = [[1, 3, 2, 0], [4, 2, 1, 5], [0, 1, 6, 3], [2, 2, 1, 4]];
  var WIN = [[[1, 3, 4, 2], [2, 0, 1, 5]], [[0, 1, 2, 2], [6, 3, 1, 4]]];

  function grid(g, x0, y0, cell, data, col) {
    var cells = [];
    for (var i = 0; i < data.length; i++) {
      for (var j = 0; j < data[i].length; j++) {
        var cx = x0 + j * cell, cy = y0 + i * cell;
        S("rect", { x: cx + 2, y: cy + 2, width: cell - 4, height: cell - 4, rx: 6, fill: "#141b22", stroke: C.line, "stroke-width": 1 }, g);
        cells.push({
          rect: g.lastChild,
          tx: TX(g, cx + cell / 2, cy + cell / 2 + 6, String(data[i][j]), { "font-size": 17, "text-anchor": "middle", fill: col || C.ink })
        });
      }
    }
    return cells;
  }

  step("A 2×2 window slides with stride 2 — four cells become one.",
    "4×4 map → 2×2 output;  n_out = (4 − 2)/2 + 1 = 2", function (g) {
    TX(g, 40, 120, "Each output cell summarizes one window; stride 2 makes windows non-overlapping.", { "font-size": 16 });
    var cells = grid(g, 140, 150, 52, X, C.ink);
    var winRect = S("rect", { x: 140, y: 150, width: 104, height: 104, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
    var outT = TX(g, 420, 210, "→", { "font-size": 30, fill: C.dim });
    var outCells = grid(g, 480, 150, 52, [[0, 0], [0, 0]], C.teal);
    TX(g, 532, 284, "pooled (max)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    var cnt = makeCounters(g, [
      { label: "window 1 → cell", c: C.teal, x: 260 },
      { label: "window 2 → cell", c: C.teal, x: 500 },
      { label: "shrink factor", c: C.ink, x: 740 }
    ]);
    var res = [[4, 5], [2, 6]];
    return {
      update: function (t) {
        var w = Math.min(1, Math.floor(t * 2.4));
        var wx = 140 + (w % 2) * 104, wy = 150 + Math.floor(w / 2) * 104;
        if (t < 0.95) { winRect.setAttribute("x", wx); winRect.setAttribute("y", wy); }
        for (var i = 0; i < 4; i++) {
          var done = t > 0.28 + i * 0.22;
          outCells[i].tx.textContent = done ? String(res[Math.floor(i / 2)][i % 2]) : "·";
          outCells[i].rect.setAttribute("stroke", done ? C.teal : C.line);
        }
        cnt.set([
          t > 0.28 ? "4" : "·",
          t > 0.5 ? "5" : "·",
          "4×"
        ]);
      }
    };
  });

  /* ============ scene 2 — max vs average ============ */
  step("Same window, two questions: max keeps the spike, average dilutes it.",
    "window {6,3,1,4}:  max = 6  but  average = 3.5", function (g) {
    TX(g, 40, 120, "The bottom-right window holds the strongest activation of the map: the 6.", { "font-size": 16 });
    var cells = grid(g, 120, 150, 46, X, C.ink);
    cells[15].rect.setAttribute("stroke", C.red);
    cells[15].rect.setAttribute("stroke-width", 3);
    var wRect = S("rect", { x: 120 + 2 * 46, y: 150 + 2 * 46, width: 92, height: 92, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
    function outGrid(x0, title, vals, col) {
      TX(g, x0 + 52, 140, title, { "font-size": 16, "text-anchor": "middle", fill: col, "font-weight": 700 });
      grid(g, x0, 155, 52, vals, col);
    }
    outGrid(420, "max", [[4, 5], [2, 6]], C.teal);
    outGrid(680, "average", [["2.5", "2.0"], ["1.25", "3.5"]], C.blue);
    TX(g, 550, 330, "6 survives", { "font-size": 17, "font-weight": 700, fill: C.teal });
    TX(g, 550, 356, "(6+3+1+4)/4 = 3.5", { "font-size": 15, fill: C.sub });
    TX(g, 810, 330, "6 becomes", { "font-size": 17, "font-weight": 700, fill: C.blue });
    TX(g, 810, 356, "¼ of its weight", { "font-size": 15, fill: C.sub });
    var cnt = makeCounters(g, [
      { label: "max of {6,3,1,4}", c: C.teal, x: 280 },
      { label: "average of {6,3,1,4}", c: C.blue, x: 560 },
      { label: "cells kept", c: C.ink, x: 780 }
    ]);
    return {
      update: function (t) {
        var f = ease(clamp(t / 0.5, 0, 1));
        wRect.setAttribute("opacity", 0.4 + 0.6 * Math.abs(Math.sin(t * 6)));
        cnt.set([String(Math.round(6 * f)), (3.5 * f).toFixed(1), "16 → 4"]);
      }
    };
  });

  /* ============ scene 3 — global average pooling ============ */
  step("Global average pooling: the whole channel collapses to a single number.",
    "GAP = 37 / 16 = 2.31  —  one value per channel feeds the classifier", function (g) {
    TX(g, 40, 120, "No windows, no stride — average every cell of the final map.", { "font-size": 16 });
    var cells = grid(g, 120, 150, 46, X, C.ink);
    TX(g, 400, 240, "sum = 37", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(g, 400, 270, "16 cells", { "font-size": 16, fill: C.sub });
    TX(g, 560, 255, "→", { "font-size": 30, fill: C.dim });
    S("rect", { x: 620, y: 200, width: 180, height: 80, rx: 12, fill: "#141b22", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 710, 235, "y = 2.31", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.purple });
    TX(g, 710, 262, "channel summary", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g, 40, 380, "This is why modern CNNs end with GAP + a small linear layer instead of millions of FC weights.", { "font-size": 15, fill: C.dim });
    var cnt = makeCounters(g, [
      { label: "cells averaged", c: C.ink, x: 300 },
      { label: "sum", c: C.ink, x: 520 },
      { label: "GAP result", c: C.purple, x: 740 }
    ]);
    return {
      update: function (t) {
        for (var i = 0; i < 16; i++) {
          var on = t > 0.05 + i * 0.03;
          cells[i].rect.setAttribute("stroke", on ? C.purple : C.line);
        }
        var f = ease(clamp((t - 0.55) / 0.35, 0, 1));
        cnt.set([String(Math.min(16, Math.floor(t * 20))), String(Math.round(37 * f)), (2.31 * f).toFixed(2)]);
      }
    };
  });

  /* ============ scene 4 — translation slack ============ */
  step("Bonus: pooled outputs barely move when the input shifts — translation slack.",
    "spike at (0,0) vs at (1,1): the same pooled cell says 4", function (g) {
    TX(g, 40, 120, "A small shift stays inside the same window, so the pooled cell is unchanged.", { "font-size": 16 });
    var A = [[4, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    var B = [[0, 0, 0, 0], [0, 4, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    TX(g, 210, 150, "input A", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    TX(g, 550, 150, "input B (shifted)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
    grid(g, 120, 165, 40, A, C.ink);
    grid(g, 460, 165, 40, B, C.ink);
    S("rect", { x: 120, y: 165, width: 80, height: 80, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
    S("rect", { x: 460, y: 165, width: 80, height: 80, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
    TX(g, 385, 250, "→", { "font-size": 26, fill: C.dim });
    TX(g, 640, 250, "→", { "font-size": 26, fill: C.dim });
    grid(g, 700, 205, 40, [[4, 0], [0, 0]], C.teal);
    TX(g, 740, 190, "same output", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
    TX(g, 40, 380, "Max pooling is only shift-tolerant within one window — exact positions are still lost.", { "font-size": 15, fill: C.dim });
    var cnt = makeCounters(g, [
      { label: "pooled A", c: C.teal, x: 300 },
      { label: "pooled B", c: C.teal, x: 540 },
      { label: "difference", c: C.ink, x: 760 }
    ]);
    return {
      update: function (t) {
        var f = ease(clamp(t / 0.6, 0, 1));
        cnt.set([String(Math.round(4 * f)), String(Math.round(4 * f)), "0"]);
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
    TX(svg, 40, 54, "Pooling: shrink a map, keep the signal", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A 2×2 window slides over a 4×4 map — max keeps the spike, average smooths it, GAP ends the stack.", { "font-size": 17, fill: C.sub });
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