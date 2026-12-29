/* N-BEATS: Neural basis expansion analysis for interpretable time series forecasting
   (ICLR 2020) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: one block, two questions ---------- */
  step("One block: dense trunk forks into backcast and forecast coefficients",
    "Coefficients times a basis matrix give the block's two waveform outputs",
    function (g) {
      var win = "70,240 92,214 114,232 136,204 158,224 180,198 202,218 224,196 246,214 268,192 290,210 312,190";
      S("polyline", { points: win, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 70, 268, "input window x (nH points)", { "font-size": 13, fill: C.dim });
      S("line", { x1: 320, y1: 215, x2: 366, y2: 215, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "366,215 354,209 354,221", fill: C.sub }, g);
      S("rect", { x: 370, y: 165, width: 130, height: 100, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 435, 205, "FC trunk", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 435, 230, "4 layers + ReLU", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 500, y1: 190, x2: 556, y2: 150, stroke: C.red, "stroke-width": 1.8 }, g);
      S("polygon", { points: "556,150 543,152 549,162", fill: C.red }, g);
      S("line", { x1: 500, y1: 240, x2: 556, y2: 280, stroke: C.teal, "stroke-width": 1.8 }, g);
      S("polygon", { points: "556,280 544,272 549,284", fill: C.teal }, g);
      TX(g, 560, 100, "theta_b  (backcast)", { "font-size": 14, fill: C.red });
      TX(g, 520, 316, "theta_f  (forecast)", { "font-size": 14, fill: C.teal });
      S("rect", { x: 560, y: 108, width: 90, height: 40, rx: 6, fill: "#182029", stroke: C.red, "stroke-width": 1.2 }, g);
      TX(g, 605, 133, "basis B", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      S("rect", { x: 560, y: 260, width: 90, height: 40, rx: 6, fill: "#182029", stroke: C.teal, "stroke-width": 1.2 }, g);
      TX(g, 605, 285, "basis F", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 650, y1: 128, x2: 690, y2: 128, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("line", { x1: 650, y1: 280, x2: 690, y2: 280, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polyline", { points: "694,128 716,112 738,132 760,110 782,130 804,112 826,128", fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 694, 156, "backcast x-hat", { "font-size": 13, fill: C.red });
      S("polyline", { points: "694,280 726,266 758,272 790,252 822,244 854,236", fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      TX(g, 694, 308, "forecast y-hat (H pts)", { "font-size": 13, fill: C.teal });
      var ct = makeCounters(g, [
        { x: 260, c: C.blue, label: "FC layers per block" },
        { x: 640, c: C.teal, label: "heads per block: backcast + forecast" }
      ]);
      ct.set(["4", "2"]);
      return { update: function () {} };
    });

  /* ---------- scene 2: DRESS ---------- */
  step("DRESS: each block subtracts its backcast; forecasts just add up",
    "Residual inputs keep 30 stacks trainable; summed forecasts let blocks specialize",
    function (g) {
      var xs = [150, 260, 370];
      var amp = [52, 26, 10];
      var names = ["x", "x - bx1", "x - bx1 - bx2"];
      for (var i = 0; i < 3; i++) {
        var y0 = 140 + i * 80;
        S("rect", { x: 70, y: y0, width: 120, height: 52, rx: 8, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, g);
        TX(g, 130, y0 + 31, "block " + (i + 1), { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        var pts = [];
        for (var t = 0; t <= 24; t += 2) {
          pts.push((210 + t * 6) + "," + (y0 + 26 - amp[i] * Math.sin(t / 3.2) * (1 - i * 0.15)));
        }
        S("polyline", { points: pts.join(" "), fill: "none", stroke: i === 0 ? C.sub : C.blue, "stroke-width": 1.8 }, g);
        TX(g, 366, y0 + 6, names[i], { "font-size": 13, fill: C.dim });
        if (i < 2) {
          S("line", { x1: 130, y1: y0 + 52, x2: 130, y2: y0 + 78, stroke: C.sub, "stroke-width": 1.6 }, g);
          S("polygon", { points: "130," + (y0 + 78) + " 124," + (y0 + 66) + " 136," + (y0 + 66), fill: C.sub }, g);
          TX(g, 142, y0 + 70, "- bx" + (i + 1), { "font-size": 13, fill: C.red });
        }
      }
      S("rect", { x: 560, y: 140, width: 330, height: 200, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 580, 172, "Forecast side", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var cols = [C.teal, C.orange, C.blue];
      var lab = ["by1", "by2", "by3"];
      for (var k = 0; k < 3; k++) {
        var yy = 200 + k * 34;
        S("rect", { x: 580, y: yy - 12, width: 150, height: 18, rx: 4, fill: cols[k], opacity: 0.75 }, g);
        TX(g, 742, yy + 3, lab[k], { "font-size": 14, fill: cols[k] });
      }
      TX(g, 580, 320, "stack forecast  y-hat = by1 + by2 + by3", { "font-size": 15, fill: C.teal });
      var ct = makeCounters(g, [
        { x: 260, c: C.teal, label: "DRESS sMAPE, M4 ens-18 (G)" },
        { x: 640, c: C.red, label: "no-residual, no-sum variant" }
      ]);
      ct.set(["11.251", "13.931"]);
      return { update: function () {} };
    });

  /* ---------- scene 3: interpretable bases ---------- */
  step("Fixed bases: polynomial trend stack, Fourier seasonality stack",
    "Coefficients are readable: trend curvature and harmonic amplitude / phase",
    function (g) {
      S("line", { x1: 90, y1: 360, x2: 560, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 90, y1: 360, x2: 90, y2: 120, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 566, 382, "t", { "font-size": 13, fill: C.dim });
      TX(g, 62, 116, "level", { "font-size": 13, fill: C.dim });
      var trend = [], seas = [], sum = [];
      for (var i = 0; i <= 40; i++) {
        var t = i / 40, x = 90 + t * 470;
        var tr = 330 - t * 60 - t * t * 50;
        var se = 18 * Math.sin(2 * Math.PI * 2 * t) + 8 * Math.cos(2 * Math.PI * 3 * t);
        trend.push(x + "," + tr);
        seas.push(x + "," + (160 - se));
        sum.push(x + "," + (tr - se));
      }
      S("polyline", { points: trend.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      S("polyline", { points: seas.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("polyline", { points: sum.join(" "), fill: "none", stroke: C.ink, "stroke-width": 2.6, "stroke-dasharray": "1 0" }, g);
      legend(g, [{ c: C.teal, label: "trend stack: polynomial" }, { c: C.orange, label: "seasonality stack: cos / sin" }, { c: C.ink, label: "sum = trend + seasonality" }], 396, 90);
      var ct = makeCounters(g, [
        { x: 600, c: C.teal, label: "polynomial degree p" },
        { x: 820, c: C.orange, label: "stacks: trend + seasonality" }
      ]);
      ct.set(["2", "2"]);
      return { update: function () {} };
    });

  /* ---------- scene 4: basis synergy ablation ---------- */
  step("Mixing trend and seasonality stacks beats either alone (val sMAPE)",
    "Table 6: 3+3 blocks best; single-basis stacks lose 0.2 to 0.6 points",
    function (g) {
      var bars = [["0T / 2S", 11.189, C.blue, 0.5], ["2T / 0S", 11.572, C.blue, 0.5], ["1T / 1S", 11.040, C.blue, 0.7], ["3T / 3S", 10.986, C.teal, 1]];
      for (var i = 0; i < 4; i++) {
        var x = 150 + i * 190, h = (bars[i][1] - 10.9) * 300;
        S("rect", { x: x, y: 340 - h, width: 92, height: h, fill: bars[i][2], opacity: bars[i][3] }, g);
        TX(g, x + 46, 328 - h, String(bars[i][1]), { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 46, 362, bars[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 110, y1: 340, x2: 900, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 900, 122, "T = trend-stack blocks, S = seasonality-stack blocks", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "best: 3T + 3S val sMAPE" },
        { x: 660, c: C.red, label: "worst: 2T + 0S val sMAPE" }
      ]);
      ct.set(["10.986", "11.572"]);
      return { update: function () {} };
    });

  /* ---------- scene 5: stack depth ablation ---------- */
  step("More stacks keep helping: validation sMAPE keeps falling (Table 5)",
    "Generic model, one residual block per stack; 1 to 30 stacks",
    function (g) {
      var st = [1, 3, 9, 18, 30];
      var val = [11.154, 11.061, 10.998, 10.950, 10.937];
      var pts = [];
      for (var i = 0; i < 5; i++) {
        var x = 160 + i * 160, y = 170 + (11.154 - val[i]) / 0.217 * 150;
        pts.push(x + "," + y);
        S("circle", { cx: x, cy: y, r: 5, fill: C.teal }, g);
        TX(g, x, y - 14, val[i].toFixed(3), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        TX(g, x, 372, String(st[i]), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      S("line", { x1: 110, y1: 384, x2: 860, y2: 384, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 110, 124, "number of stacks (one block each)", { "font-size": 14, fill: C.dim });
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "val sMAPE at 30 stacks" },
        { x: 660, c: C.blue, label: "val sMAPE at 1 stack" }
      ]);
      ct.set(["10.937", "11.154"]);
      return { update: function () {} };
    });

  /* ---------- scene 6: headline ---------- */
  step("Headline: N-BEATS wins M4, M3 and TOURISM against every family",
    "Table 1: ensembles of 180 members; one architecture for all six M4 frequencies",
    function (g) {
      var bars = [["Pure ML", 12.894, C.blue, 0.35], ["Statistical", 11.986, C.blue, 0.5], ["DL/TS hybrid", 11.374, C.blue, 0.7], ["N-BEATS-I+G", 11.135, C.teal, 1]];
      for (var i = 0; i < 4; i++) {
        var x = 110 + i * 130, h = (bars[i][1] - 10.5) / 2.5 * 195;
        S("rect", { x: x, y: 380 - h, width: 82, height: h, fill: bars[i][2], opacity: bars[i][3] }, g);
        TX(g, x + 41, 368 - h, String(bars[i][1]), { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + 41, 400, bars[i][0], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 80, y1: 380, x2: 620, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 80, 128, "M4 test sMAPE (lower better)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var panel = [
        "M4 OWA:  naive 1.000",
        "M4 OWA:  DL/TS hybrid 0.821",
        "M4 OWA:  N-BEATS-I+G 0.795",
        "M3 sMAPE:  12.37  (best lit. 12.71)",
        "TOURISM MAPE:  18.52  (best lit. 19.35)"
      ];
      for (var k = 0; k < panel.length; k++) {
        TX(g, 650, 170 + k * 34, panel[k], { "font-size": 15, fill: k === 2 ? C.teal : C.sub });
      }
      var ct = makeCounters(g, [
        { x: 200, c: C.teal, label: "M4 OWA, N-BEATS-I+G" },
        { x: 480, c: C.teal, label: "M4 sMAPE" },
        { x: 760, c: C.blue, label: "benchmarks won: M4, M3, TOURISM" }
      ]);
      ct.set(["0.795", "11.135", "3"]);
      return { update: function () {} };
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
TX(svg, 40, 54, "N-BEATS: Forecasting by Subtraction", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Oreshkin, Carpov, Chapados & Bengio · ICLR 2020 · neural basis expansion for forecasting",
      { "font-size": 16, fill: C.sub });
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