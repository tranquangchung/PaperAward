/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
step("The periodic assumption: circular shifts tile the crop, so every sample re-uses the same background.",
  "Step 1 of 5: standard DCF trains on circular shifts of one crop",
  function (g) {
    var tiles = [];
    box(g, 70, 150, 240, 240, "#22303e", "", 14);
    S("rect", { x: 150, y: 230, width: 74, height: 74, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    TX(g, 70, 130, "training crop", { fill: C.sub, "font-size": 16 });
    TX(g, 150, 330, "target", { fill: C.teal, "font-size": 14 });
    var aG = S("g", {}, g);
    arrow(aG, 330, 270, 420, 270, C.orange);
    TX(g, 330, 252, "circular shifts", { fill: C.orange, "font-size": 15 });
    TX(g, 440, 120, "periodic assumption: 3x3 tiling", { fill: C.sub, "font-size": 16 });
    for (var i = 0; i < 3; i++) {
      for (var j = 0; j < 3; j++) {
        var tg = S("g", {}, g);
        var tx = 440 + j * 86, ty = 140 + i * 86;
        box(tg, tx, ty, 80, 80, "#22303e", "", 0);
        S("rect", { x: tx, y: ty + 58, width: 80, height: 22, fill: "#5a2733" }, tg);
        S("rect", { x: tx + 28, y: ty + 22, width: 24, height: 24, fill: "none", stroke: C.teal, "stroke-width": 2 }, tg);
        tiles.push(tg);
      }
    }
    TX(g, 70, 430, "red band = background repeated in every shift", { fill: C.red, "font-size": 16 });
    TX(g, 70, 456, "fake negatives: the crop's own border becomes \"target-like\"", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        aG.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        for (var k = 0; k < tiles.length; k++) {
          tiles[k].setAttribute("opacity", ease(clamp(t * 2.4 - k * 0.09, 0, 1)));
        }
      }
    };
  });

step("Spatial regularization: a weight bowl w makes background-facing filter coefficients expensive.",
  "Step 2 of 5: penalty is no longer uniform (lambda) but spatial",
  function (g) {
    TX(g, 70, 122, "w(m,n) = mu + eta*(m/P)^2 + eta*(n/Q)^2     mu = 0.1,  eta = 3", { fill: C.ink, "font-size": 18 });
    var curveG = S("g", {}, g);
    S("path", { d: "M 90 170 Q 300 380 510 170", fill: "none", stroke: C.teal, "stroke-width": 3 }, curveG);
    S("line", { x1: 90, y1: 400, x2: 510, y2: 400, stroke: C.line, "stroke-width": 2 }, curveG);
    TX(g, 100, 160, "w high at border", { fill: C.red, "font-size": 14 });
    TX(g, 250, 300, "w low at center", { fill: C.teal, "font-size": 14 });
    box(g, 90, 412, 140, 34, "#3f1220", "border", 14);
    box(g, 230, 412, 140, 34, "#123f33", "center", 14);
    box(g, 370, 412, 140, 34, "#3f1220", "border", 14);
    TX(g, 600, 150, "filter energy over position", { fill: C.sub, "font-size": 16 });
    var eG = S("g", {}, g);
    S("path", { d: "M 600 420 C 660 420 690 320 750 320 C 810 320 840 420 900 420", fill: "none", stroke: C.red, "stroke-width": 3 }, eG);
    S("path", { d: "M 600 420 L 720 420 L 750 220 L 780 420 L 900 420", fill: "none", stroke: C.teal, "stroke-width": 3 }, eG);
    TX(g, 600, 452, "standard DCF: energy leaks into background", { fill: C.red, "font-size": 14 });
    TX(g, 600, 476, "SRDCF: energy stays in the target box", { fill: C.teal, "font-size": 14 });
    return {
      update: function (t) {
        curveG.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        eG.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
      }
    };
  });

step("Online solve: one moving average of the normal equations, then four warm-started Gauss-Seidel sweeps.",
  "Step 3 of 5: convex quadratic, symmetric positive definite, solved per frame",
  function (g) {
    TX(g, 70, 150, "frame t: new weighted sample (D_t, y_t)", { fill: C.sub, "font-size": 16 });
    TX(g, 70, 190, "A_t = (1-g) A_(t-1) + g (D_t^T D_t + W^T W)", { fill: C.ink, "font-size": 18 });
    TX(g, 70, 224, "b_t = (1-g) b_(t-1) + g D_t^T y_t", { fill: C.ink, "font-size": 18 });
    TX(g, 70, 264, "g = 0.025 : online moving average", { fill: C.orange, "font-size": 16 });
    TX(g, 70, 304, "A_t symmetric positive definite", { fill: C.sub, "font-size": 16 });
    TX(g, 70, 338, "-> short sweeps converge from a warm start", { fill: C.sub, "font-size": 16 });
    var aG = S("g", {}, g);
    arrow(aG, 470, 240, 560, 240, C.teal);
    TX(g, 470, 222, "solve", { fill: C.teal, "font-size": 15 });
    TX(g, 600, 150, "residual error per sweep", { fill: C.sub, "font-size": 16 });
    TX(g, 600, 180, "warm start = previous filter", { fill: C.sub, "font-size": 15 });
    var hs = [200, 110, 55, 28];
    var bars = [];
    for (var k = 0; k < 4; k++) {
      var bg = S("g", {}, g);
      S("rect", { x: 610 + k * 72, y: 420 - hs[k], width: 52, height: hs[k], fill: C.teal, opacity: 0.75 }, bg);
      TX(bg, 622 + k * 72, 444, String(k + 1), { fill: C.ink, "font-size": 15 });
      bars.push(bg);
    }
    TX(g, 600, 476, "NGS = 4 sweeps per frame", { fill: C.ink, "font-size": 15 });
    return {
      update: function (t) {
        aG.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        for (var k = 0; k < bars.length; k++) {
          bars[k].setAttribute("opacity", ease(clamp(t * 2.2 - k * 0.18, 0, 1)));
        }
      }
    };
  });
step("Detection: correlate the learned filter with the image by FFT, then refine the peak between pixels.",
  "Step 4 of 5: one inverse FFT per scale + sub-grid Newton refinement",
  function (g) {
    var cells = [];
    for (var i = 0; i < 6; i++) {
      for (var j = 0; j < 10; j++) {
        var v = ((i * 7 + j * 13) % 10) / 10;
        var cg = S("g", {}, g);
        S("rect", { x: 70 + j * 34, y: 150 + i * 34, width: 32, height: 32, fill: C.teal, opacity: 0.12 + v * 0.7 }, cg);
        cells.push([cg, j + i * 0.4]);
      }
    }
    S("rect", { x: 70 + 6 * 34, y: 150 + 2 * 34, width: 32, height: 32, fill: "none", stroke: C.ink, "stroke-width": 3 }, g);
    var nG = S("g", {}, g);
    S("circle", { cx: 70 + 6 * 34 + 16, cy: 150 + 2 * 34 + 16, r: 4, fill: C.ink }, nG);
    S("line", { x1: 70 + 6 * 34 + 16, y1: 150 + 2 * 34 - 4, x2: 70 + 6 * 34 + 16, y2: 150 + 2 * 34 + 36, stroke: C.ink, "stroke-width": 1.5 }, nG);
    S("line", { x1: 70 + 6 * 34 - 4, y1: 150 + 2 * 34 + 16, x2: 70 + 6 * 34 + 36, y2: 150 + 2 * 34 + 16, stroke: C.ink, "stroke-width": 1.5 }, nG);
    TX(g, 70, 130, "response map (inverse FFT of conj(Z) * F)", { fill: C.sub, "font-size": 15 });
    TX(g, 70, 400, "peak refined to a sub-grid position by one Newton step", { fill: C.ink, "font-size": 15 });
    TX(g, 70, 428, "trig interpolation of the periodic response", { fill: C.sub, "font-size": 14 });
    var pG = S("g", {}, g);
    box(pG, 620, 160, 180, 120, "#22303e", "", 0);
    box(pG, 650, 190, 120, 80, "#2a3d50", "", 0);
    box(pG, 675, 215, 70, 50, "#33495e", "", 0);
    TX(pG, 620, 300, "scale pyramid", { fill: C.sub, "font-size": 15 });
    TX(g, 620, 140, "search over scales", { fill: C.ink, "font-size": 16 });
    TX(g, 620, 360, "one correlation per scale", { fill: C.sub, "font-size": 14 });
    TX(g, 620, 384, "about 5 FPS in MATLAB", { fill: C.orange, "font-size": 15 });
    var aG = S("g", {}, g);
    arrow(aG, 560, 220, 600, 220, C.orange);
    return {
      update: function (t) {
        for (var k = 0; k < cells.length; k++) {
          cells[k][0].setAttribute("opacity", ease(clamp(t * 2.4 - cells[k][1] * 0.06, 0, 1)));
        }
        nG.setAttribute("opacity", ease(clamp(t * 2 - 0.5, 0, 1)));
        pG.setAttribute("opacity", ease(clamp(t * 2 - 0.3, 0, 1)));
        aG.setAttribute("opacity", ease(clamp(t * 2 - 0.2, 0, 1)));
      }
    };
  });

step("Headline result: SRDCF wins OTB-2013, OTB-2015 and ALOV++, and ranks best on VOT2014 among 24 trackers.",
  "Step 5 of 5: mean overlap precision (OP) and survival curves",
  function (g) {
    TX(g, 90, 128, "OTB-2013 mean OP", { fill: C.ink, "font-size": 16 });
    var rows = [
      ["SRDCF", 78.1, C.teal], ["MEEM", 70.1, C.blue], ["SAMF", 69.7, C.violet], ["DSST", 67.0, C.orange],
      ["SRDCF", 72.9, C.teal], ["SAMF", 64.7, C.blue], ["MEEM", 63.4, C.violet], ["DSST", 60.6, C.orange]
    ];
    TX(g, 90, 268, "OTB-2015 mean OP", { fill: C.ink, "font-size": 16 });
    var bars = [];
    for (var k = 0; k < rows.length; k++) {
      var y = k < 4 ? 140 + k * 28 : 280 + (k - 4) * 28;
      TX(g, 90, y + 16, rows[k][0], { fill: rows[k][2], "font-size": 14 });
      var bg = S("g", {}, g);
      S("rect", { x: 180, y: y, width: rows[k][1] * 5, height: 20, fill: rows[k][2], opacity: 0.8 }, bg);
      TX(bg, 188 + rows[k][1] * 5, y + 15, rows[k][1].toFixed(1), { fill: C.ink, "font-size": 13 });
      bars.push(bg);
    }
    var ctr = makeCounters(g, [
      { x: 120, c: C.teal, label: "OTB-2013 OP" },
      { x: 330, c: C.teal, label: "OTB-2015 OP" },
      { x: 540, c: C.blue, label: "ALOV++ F-score" },
      { x: 760, c: C.orange, label: "VOT2014 final rank" }
    ]);
    return {
      update: function (t) {
        for (var k = 0; k < bars.length; k++) {
          bars[k].setAttribute("opacity", ease(clamp(t * 2.2 - k * 0.07, 0, 1)));
        }
        ctr.hide(ease(clamp(t * 2.6 - 1.2, 0, 1)));
        var e = ease(clamp(t * 1.4, 0, 1));
        if (e > 0.95) {
          ctr.set(["78.1", "72.9", "0.787", "8.26"]);
        }
      }
    };
  });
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
    TX(svg, 40, 54, "Spatially Regularized Correlation Filters (SRDCF)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICCV 2015: a spatial weight bowl kills the boundary effect in correlation filters", { "font-size": 17, fill: C.sub });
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