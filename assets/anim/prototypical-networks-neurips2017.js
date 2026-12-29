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
  function lerp(a, b, t) { return t < a ? a : t > b ? b : a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* ---------- Scene 1: one episode ---------- */
  step(
    "Sample classes, split into support and query examples — one episode mirrors the test problem.",
    "Episodes: 60-way on Omniglot; 30-way (1-shot) / 20-way (5-shot) on miniImageNet.",
    function (g) {
      heading(g, "An episode is a tiny training problem");
      var cols = [C.teal, C.blue, C.orange];
      var cen = [[250, 250], [480, 210], [700, 260]];
      var names = ["class 1", "class 2", "class 3"];
      var dots = [];
      cen.forEach(function (c, ci) {
        TX(g, c[0], c[1] + 78, names[ci], { "font-size": 15, fill: cols[ci], "text-anchor": "middle", "font-weight": 700 });
        var offs = [[-34, -18], [26, -30], [-6, 26]];
        offs.forEach(function (o, si) {
          var d = S("circle", { cx: c[0] + o[0], cy: c[1] + o[1], r: 9, fill: cols[ci] }, g);
          d.setAttribute("opacity", 0);
          dots.push({ n: d, i: ci * 3 + si });
        });
      });
      var q = S("circle", { cx: 480, cy: 350, r: 10, fill: C.bg, stroke: C.ink, "stroke-width": 3 }, g);
      q.setAttribute("opacity", 0);
      var ql = TX(g, 500, 356, "query x", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      ql.setAttribute("opacity", 0);
      var note = TX(g, 480, 440, "episode = N-way classes × N-shot support + query examples", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          dots.forEach(function (d) { d.n.setAttribute("opacity", ease(t * 3 - d.i * 0.12)); });
          q.setAttribute("opacity", ease(t * 3 - 1.2));
          ql.setAttribute("opacity", ease(t * 3 - 1.3));
          note.setAttribute("opacity", ease(t * 2.4 - 1.6));
        }
      };
    }
  );

  /* ---------- Scene 2: prototype mean + softmax ---------- */
  step(
    "Average the support embeddings into one prototype; classify a query by softmax over −d.",
    "c_k = mean(f(x_i)); p(y = k | x) proportional to exp(−d(f(x), c_k)) with squared Euclidean d.",
    function (g) {
      heading(g, "One mean per class, nearest wins");
      var sup = [[170, 200], [215, 235], [180, 275], [230, 285]];
      sup.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 9, fill: C.teal }, g); });
      var c1 = S("circle", { cx: 199, cy: 249, r: 12, fill: C.ink }, g);
      TX(g, 199, 226, "c₁", { "font-size": 17, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 120, 340, "support dots → prototype = mean", { "font-size": 15, fill: C.sub });
      S("circle", { cx: 700, cy: 180, r: 12, fill: C.ink }, g);
      TX(g, 700, 157, "c₂", { "font-size": 17, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      S("circle", { cx: 660, cy: 150, r: 8, fill: C.orange }, g);
      S("circle", { cx: 745, cy: 160, r: 8, fill: C.orange }, g);
      var q = S("circle", { cx: 620, cy: 330, r: 10, fill: C.bg, stroke: C.ink, "stroke-width": 3 }, g);
      TX(g, 640, 336, "query x", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var l1 = S("line", { x1: 620, y1: 330, x2: 199, y2: 249, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var l2 = S("line", { x1: 620, y1: 330, x2: 700, y2: 180, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var t1 = TX(g, 380, 268, "d₁ = 0.5  →  nearest", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var t2 = TX(g, 690, 268, "d₂ = 24.5", { "font-size": 15, fill: C.red });
      var f1 = TX(g, 140, 400, "c_k = mean of support embeddings", { "font-size": 19, fill: C.ink, "font-weight": 600 });
      var f2 = TX(g, 140, 432, "p(y = k | x) ∝ exp(−d(f(x), c_k))", { "font-size": 19, fill: C.ink, "font-weight": 600 });
      [l1, l2, t1, t2].forEach(function (n) { n.setAttribute("opacity", 0); });
      return {
        update: function (t) {
          var a = ease(t * 2.2 - 0.8);
          l1.setAttribute("opacity", a); t1.setAttribute("opacity", a);
          var b = ease(t * 2.2 - 1.2);
          l2.setAttribute("opacity", b); t2.setAttribute("opacity", b);
        }
      };
    }
  );

  /* ---------- Scene 3: Euclidean vs cosine ---------- */
  step(
    "Same network, same episodes: swapping cosine for Euclidean lifts every bar.",
    "Table 5: 5-shot 44.54 → 59.84 (5-way) and 51.34 → 62.66 (20-way) when cosine becomes Euclidean.",
    function (g) {
      heading(g, "Distance metric ablation (miniImageNet, Table 5)");
      var rows = [
        ["5-way cosine · 1-shot", 38.82, C.dim],
        ["5-way Euclid. · 1-shot", 46.61, C.teal],
        ["20-way cosine · 1-shot", 43.63, C.dim],
        ["20-way Euclid. · 1-shot", 49.17, C.teal],
        ["5-way cosine · 5-shot", 44.54, C.dim],
        ["5-way Euclid. · 5-shot", 59.84, C.teal],
        ["20-way cosine · 5-shot", 51.34, C.dim],
        ["20-way Euclid. · 5-shot", 62.66, C.teal]
      ];
      var bars = rows.map(function (r, i) {
        return hbar(g, 300, 140 + i * 42, r[1] * 7, 16, r[2], r[0], r[1].toFixed(2));
      });
      var note = TX(g, 300, 478, "cosine is not a Bregman divergence, so the mean stops being the optimal representative.", { "font-size": 14, fill: C.orange });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bars.forEach(function (b, i) { b.set(ease(t * 2 - i * 0.09), ease(t * 2 - i * 0.09) > 0.9); });
          note.setAttribute("opacity", ease(t * 2 - 1.4));
        }
      };
    }
  );

  /* ---------- Scene 4: miniImageNet leaderboard ---------- */
  step(
    "On miniImageNet the mean prototype beats attention and meta-learned baselines.",
    "Table 2: 49.42 / 68.20 vs matching 43.40 / 51.09 and meta-LSTM 43.44 / 60.60.",
    function (g) {
      heading(g, "miniImageNet 5-way accuracy (Table 2)");
      S("rect", { x: 300, y: 132, width: 14, height: 14, rx: 3, fill: C.dim }, g);
      TX(g, 322, 144, "1-shot", { "font-size": 14, fill: C.sub });
      S("rect", { x: 390, y: 132, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 412, 144, "5-shot", { "font-size": 14, fill: C.sub });
      var models = [
        ["Baseline nearest neighbors", 28.86, 49.79, C.dim],
        ["Matching Networks", 43.40, 51.09, C.dim],
        ["Matching Networks + FCE", 43.56, 55.31, C.dim],
        ["Meta-Learner LSTM", 43.44, 60.60, C.dim],
        ["Prototypical Networks", 49.42, 68.20, C.teal]
      ];
      var bars = [];
      models.forEach(function (m, gi) {
        var y = 168 + gi * 62;
        TX(g, 60, y + 12, m[0], { "font-size": 15, fill: gi === 4 ? C.teal : C.sub, "font-weight": gi === 4 ? 700 : 400 });
        var b1 = hbar(g, 300, y, m[1] * 5.2, 14, C.dim, "", m[1].toFixed(2));
        var b2 = hbar(g, 300, y + 24, m[2] * 5.2, 14, gi === 4 ? C.teal : C.dim, "", m[2].toFixed(2));
        bars.push([b1, b2]);
      });
      var note = TX(g, 60, 478, "Averaged over 600 test episodes with 95% confidence intervals.", { "font-size": 14, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bars.forEach(function (pr, i) {
            var a = ease(t * 2 - i * 0.15), b = ease(t * 2 - 0.2 - i * 0.15);
            pr[0].set(a, a > 0.9); pr[1].set(b, b > 0.9);
          });
          note.setAttribute("opacity", ease(t * 2 - 1.5));
        }
      };
    }
  );

  /* ---------- Scene 5: Omniglot ---------- */
  step(
    "Omniglot is near ceiling: 98.8 / 99.7 at 5-way, 96.0 / 98.9 at 20-way.",
    "Table 1: prototypes match or beat matching networks and the neural statistician.",
    function (g) {
      heading(g, "Omniglot few-shot (Table 1)");
      var rows = [
        ["5-way 1-shot", 98.8],
        ["5-way 5-shot", 99.7],
        ["20-way 1-shot", 96.0],
        ["20-way 5-shot", 98.9]
      ];
      var bars = rows.map(function (r, i) {
        return hbar(g, 300, 160 + i * 56, (r[1] - 80) * 9, 18, C.teal, r[0], r[1].toFixed(1) + "%");
      });
      var note = TX(g, 300, 430, "Matching nets (cosine): 98.1 / 98.9 at 5-way; neural statistician: 98.1 / 99.5.", { "font-size": 14, fill: C.sub });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bars.forEach(function (b, i) { b.set(ease(t * 2 - i * 0.15), ease(t * 2 - i * 0.15) > 0.9); });
          note.setAttribute("opacity", ease(t * 2 - 1.2));
        }
      };
    }
  );

  /* ---------- Scene 6: zero-shot CUB ---------- */
  step(
    "Zero-shot: prototype from attribute metadata instead of images.",
    "Table 3: CUB-200 50-way 0-shot 54.6 vs 50.9 for DA-SJE, best attribute baseline.",
    function (g) {
      heading(g, "Zero-shot on CUB-200 (Table 3)");
      var rows = [
        ["Prototypical Nets", 54.6, C.teal],
        ["DA-SJE", 50.9, C.dim],
        ["DS-SJE", 50.4, C.dim],
        ["SJE (GoogLeNet)", 50.1, C.dim],
        ["Sample Clustering", 44.3, C.dim],
        ["SJE (AlexNet)", 40.3, C.dim],
        ["ALE", 26.9, C.dim]
      ];
      var bars = rows.map(function (r, i) {
        return hbar(g, 300, 140 + i * 44, r[1] * 5.6, 16, r[2], r[0], r[1].toFixed(1) + "%");
      });
      var note = TX(g, 300, 470, "Prototypes = unit-norm embeddings of 312-d attributes; queries from GoogLeNet features.", { "font-size": 14, fill: C.orange });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bars.forEach(function (b, i) { b.set(ease(t * 2 - i * 0.1), ease(t * 2 - i * 0.1) > 0.9); });
          note.setAttribute("opacity", ease(t * 2 - 1.3));
        }
      };
    }
  );

  /* ---------- Scene 7: headline ---------- */
  step(
    "One mean per class: state of the art on few-shot vision and zero-shot transfer.",
    "Headline: miniImageNet 49.42 / 68.20; CUB-200 zero-shot 54.6.",
    function (g) {
      heading(g, "The headline numbers");
      var stats = [
        ["miniImageNet 5-way", "49.42", "1-shot accuracy, ±0.78"],
        ["miniImageNet 5-way", "68.20", "5-shot accuracy, ±0.66"],
        ["CUB-200 zero-shot", "54.6", "50-way 0-shot accuracy"]
      ];
      var groups = stats.map(function (s, i) {
        var x = 200 + i * 280;
        var lab = TX(g, x, 190, s[0], { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        var num = TX(g, x, 268, s[1], { "font-size": 52, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        var sub = TX(g, x, 306, s[2], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        [lab, num, sub].forEach(function (n) { n.setAttribute("opacity", 0); });
        return [lab, num, sub];
      });
      var line = TX(g, 480, 400, "One mean per class beats attention, meta-learning — and travels to zero-shot.", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      line.setAttribute("opacity", 0);
      return {
        update: function (t) {
          groups.forEach(function (pr, i) {
            var a = ease(t * 2.4 - 0.4 - i * 0.3);
            pr.forEach(function (n) { n.setAttribute("opacity", a); });
          });
          line.setAttribute("opacity", ease(t * 2 - 1.6));
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Prototypical Networks in seven scenes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Snell, Swersky & Zemel, NeurIPS 2017 — one mean embedding per class, nearest prototype wins.",
      { "font-size": 17, fill: C.sub });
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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