/* predicting-parameters-neurips2013 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/predicting-parameters-neurips2013.js"></script>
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
  function fade(node, t, t0, t1) {
    var o = ease(clamp((t - t0) / (t1 - t0), 0, 1));
    node.setAttribute("opacity", o);
    return o;
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- Scene 1: the full weight matrix must be learned ---------- */
  step(
    "A 2013 layer's weights are a wall of free parameters: 784×500 = 392,000 in one MNIST layer alone.",
    "Every cell is learned by SGD and must be stored and synchronized.",
    function (g) {
      var cols = 40, rows = 20, cw = 12, ch = 12, x0 = 80, y0 = 120;
      TX(g, 80, 108, "W — one layer of an MNIST MLP", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      var rnd = 1;
      function pr() { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; }
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var v = pr();
          var fill = v > 0.5 ? C.blue : C.red;
          var cell = S("rect", {
            x: x0 + c * cw, y: y0 + r * ch, width: cw - 2, height: ch - 2, rx: 2,
            fill: fill, opacity: 0
          }, g);
          cell._d = (r * cols + c) / (rows * cols);
        }
      }
      var n = TX(g, 80, 400, "392,000 numbers to learn per layer — and deep stacks reach hundreds of millions.", { "font-size": 17, fill: C.sub });
      var n2 = TX(g, 80, 430, "Distributed training makes it worse: copies drift and must be synchronized.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var kids = g.querySelectorAll("rect");
          for (var i = 0; i < kids.length; i++) {
            fade(kids[i], t, kids[i]._d * 0.7, kids[i]._d * 0.7 + 0.15);
          }
          fade(n, t, 0.75, 0.9); fade(n2, t, 0.85, 1);
        }
      };
    }
  );

  /* ---------- Scene 2: factor W = UV ---------- */
  step(
    "Factor W = UV: freeze a small dictionary U (nv×nα) and learn only V (nα×nh). Training burden drops 70%.",
    "Toy layer: nv=100, nh=50, nα=10 → 5,000 params become 1,500 learned+fixed.",
    function (g) {
      TX(g, 80, 110, "W (100×50)  =  U (100×10)  ×  V (10×50)", { "font-size": 22, fill: C.ink, "font-weight": 700 });
      /* U grid */
      var uw = 10, uh = 10, ucw = 9, uch = 9, ux = 110, uy = 150;
      for (var r = 0; r < uh; r++) for (var c = 0; c < uw; c++) {
        S("rect", { x: ux + c * ucw, y: uy + r * uch, width: ucw - 2, height: uch - 2, rx: 2, fill: C.teal, opacity: 0.85 }, g);
      }
      TX(g, ux, uy + uh * uch + 28, "U — fixed dictionary (static)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, ux + 140, uy - 14, "×", { "font-size": 22, fill: C.sub });
      /* V grid */
      var vx = 280;
      for (var r2 = 0; r2 < uh; r2++) for (var c2 = 0; c2 < 50 / 5; c2++) {
        S("rect", { x: vx + c2 * 9, y: uy + r2 * uch, width: 7, height: uch - 2, rx: 2, fill: C.orange, opacity: 0 }, g);
      }
      TX(g, vx, uy + uh * uch + 28, "V — learned (dynamic)", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      var warn = TX(g, 80, 340, "Do NOT learn both: W = (UQ)(Q⁻¹V) — infinitely equivalent factorizations, worse fits.", { "font-size": 16, fill: C.red });
      var save = TX(g, 80, 380, "5,000 → 1,500 parameters to train: a 70.0% reduction.", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      var vRects = g.querySelectorAll("rect");
      return {
        update: function (t) {
          var kids = g.querySelectorAll("rect");
          for (var i = 0; i < kids.length; i++) {
            var k = kids[i];
            if (k.getAttribute("fill") === C.orange) fade(k, t, 0.15, 0.55);
          }
          fade(warn, t, 0.45, 0.65); fade(save, t, 0.65, 0.85);
        }
      };
    }
  );

  /* ---------- Scene 3: predict missing weights from neighbours ---------- */
  step(
    "A missing weight is predicted from its neighbours: kernel ridge over observed rows, SE kernel with σ=1.0 over pixels.",
    "Smooth row [1.0, 1.5, 2.0, 2.5, 3.0]: observing 1.0, 2.0, 3.0 predicts the gaps exactly.",
    function (g) {
      var x0 = 140, x1 = 820, yb = 240, ys = 90;
      S("line", { x1: x0 - 30, y1: yb, x2: x1 + 30, y2: yb, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: x0 - 30, y1: yb, x2: x0 - 30, y2: yb - ys - 40, stroke: C.line, "stroke-width": 2 }, g);
      var vals = [1.0, 1.5, 2.0, 2.5, 3.0], obs = [0, 2, 4];
      var pts = [];
      for (var i = 0; i < 5; i++) {
        pts.push([x0 + i * (x1 - x0) / 4, yb - (vals[i] - 1.0) / 2.0 * ys]);
      }
      /* smooth curve */
      var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
      var curve = S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 3, opacity: 0 }, g);
      for (var j = 0; j < 5; j++) {
        var isObs = obs.indexOf(j) >= 0;
        var dot = S("circle", { cx: pts[j][0], cy: pts[j][1], r: 9, fill: isObs ? C.teal : C.orange, opacity: 0 }, g);
        var lab = TX(g, pts[j][0] - 14, pts[j][1] - 18, vals[j].toFixed(1), { "font-size": 16, fill: isObs ? C.teal : C.orange, "font-weight": 700, opacity: 0 });
        dot._o = isObs; lab._o = isObs;
      }
      var t1 = TX(g, 140, 320, "Observed rows α (teal) feed the kernel-ridge predictor  w = kαᵀ(Kα+λI)⁻¹wα", { "font-size": 16, fill: C.sub });
      var t2 = TX(g, 140, 352, "Missing values (orange) are interpolated from neighbours — predicted, never learned.", { "font-size": 16, fill: C.sub });
      var t3 = TX(g, 140, 396, "Filters vary smoothly over pixels, so the same trick fills in image-space weights.", { "font-size": 16, fill: C.dim });
      var all = g.querySelectorAll("circle, text");
      return {
        update: function (t) {
          fade(curve, t, 0.05, 0.3);
          for (var i = 0; i < all.length; i++) {
            var nd = all[i];
            var base = nd._o === false ? 0.3 : 0;
            fade(nd, t, 0.3 + base, 0.55 + base);
          }
          fade(t1, t, 0.55, 0.7); fade(t2, t, 0.65, 0.8); fade(t3, t, 0.8, 0.95);
        }
      };
    }
  );

  /* ---------- Scene 4: columnar architecture on real models ---------- */
  step(
    "Scale up: split each layer into independent columns with their own dictionaries — no shared parameters.",
    "MNIST MLP: 10 columns × 50 units. CIFAR-10 ConvNet: only 25% of parameters learned, accuracy unchanged.",
    function (g) {
      /* 10 columns of 50 units */
      var cx = 100, cy = 130, colw = 44, gap = 12;
      for (var c = 0; c < 10; c++) {
        var x = cx + c * (colw + gap);
        S("rect", { x: x, y: cy, width: colw, height: 150, rx: 6, fill: C.teal, opacity: 0 }, g);
        TX(g, x + 6, cy + 172, "col " + (c + 1), { "font-size": 12, fill: C.dim, opacity: 0 }).classList ? null : null;
      }
      TX(g, 100, 116, "MNIST 500-unit layer → 10 columns × 50 units", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var n1 = TX(g, 100, 340, "Each column picks its own observed rows α and gets its own kernel-ridge dictionary.", { "font-size": 16, fill: C.sub });
      var n2 = TX(g, 100, 372, "Blocks share nothing — conv layers and fully connected layers use the same recipe.", { "font-size": 16, fill: C.sub });
      var cif = S("g", { opacity: 0 }, g);
      S("rect", { x: 100, y: 396, width: 760, height: 64, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, cif);
      TX(cif, 120, 424, "CIFAR-10 ConvNet: learning only 25% of the parameters", { "font-size": 17, fill: C.orange, "font-weight": 700 });
      TX(cif, 120, 448, "has a negligible effect on predictive accuracy.", { "font-size": 17, fill: C.orange, "font-weight": 700 });
      var rects = g.querySelectorAll("rect");
      var texts = g.querySelectorAll("text");
      return {
        update: function (t) {
          for (var i = 0; i < rects.length; i++) {
            var r = rects[i];
            if (r.getAttribute("fill") === C.teal) fade(r, t, i * 0.05, i * 0.05 + 0.25);
          }
          for (var k = 0; k < texts.length; k++) fade(texts[k], t, 0.3, 0.5);
          fade(n1, t, 0.4, 0.6); fade(n2, t, 0.5, 0.7); fade(cif, t, 0.7, 0.9);
        }
      };
    }
  );

  /* ---------- Scene 5: headline result ---------- */
  step(
    "Headline: on MNIST, over 95% of weights are predicted — and test accuracy does not drop at all.",
    "RICA pushes further: >50% of dynamic parameters predicted; RICA-50% doubles features at the same cost.",
    function (g) {
      TX(g, 100, 120, "Fraction of weights predicted (MNIST MLP, best case)", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      /* bar */
      var bx = 100, by = 150, bw = 760, bh = 46;
      S("rect", { x: bx, y: by, width: bw, height: bh, rx: 8, fill: C.line }, g);
      var bar = S("rect", { x: bx, y: by, width: 0, height: bh, rx: 8, fill: C.teal }, g);
      var pct = TX(g, bx + bw / 2 - 60, by + 31, "", { "font-size": 22, fill: C.bg, "font-weight": 800 });
      var acc = TX(g, 100, 250, "Accuracy: unchanged.", { "font-size": 20, fill: C.ink, "font-weight": 700, opacity: 0 });
      var dic = TX(g, 100, 286, "Best dictionaries: SE-Emp and SE-Emp2 (smoothness + empirical covariance),", { "font-size": 16, fill: C.sub, opacity: 0 });
      var dic2 = TX(g, 100, 312, "well ahead of no-kernel, LowRank, RandCon and random rules.", { "font-size": 16, fill: C.sub, opacity: 0 });
      var rica = TX(g, 100, 360, "RICA-50%: predict 50% of each feature → twice as many features", { "font-size": 17, fill: C.purple, "font-weight": 700, opacity: 0 });
      var rica2 = TX(g, 100, 386, "at the same dynamic parameter count, with a substantial accuracy gain.", { "font-size": 17, fill: C.purple, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var w = ease(clamp(t / 0.5, 0, 1)) * bw * 0.95;
          bar.setAttribute("width", w);
          pct.textContent = Math.round(ease(clamp(t / 0.5, 0, 1)) * 95) + "%+";
          fade(acc, t, 0.5, 0.65); fade(dic, t, 0.6, 0.72); fade(dic2, t, 0.68, 0.8);
          fade(rica, t, 0.8, 0.9); fade(rica2, t, 0.86, 0.96);
        }
      };
    }
  );

  /* ---------- engine ---------- */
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
    TX(svg, 40, 54, "Predicting Parameters in Deep Learning", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Denil, Shakibi, Dinh, Ranzato & de Freitas — NIPS 2013 — most weights are generated, not learned", { "font-size": 16, fill: C.sub });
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