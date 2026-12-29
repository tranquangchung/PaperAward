/* Equality of Opportunity (NIPS 2016, arXiv 1610.02413) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/equal-opp-nips2016.js"></script>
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
  /* ============ scene 1 — why the obvious fixes fail ============ */
  step("Fix 1 and fix 2 fail; the paper defines fairness on error rates within true outcomes.",
    "Setup: a source distribution over (X, A, Y) and a predictor Y-hat = f(X, A).",
    function (g) {
      box(g, 70, 140, 220, 70, C.blue, "source (X, A, Y)");
      arrow(g, 300, 175, 380, 175, C.blue);
      box(g, 390, 140, 250, 70, C.violet, "predictor Y-hat = f(X, A)");
      box(g, 70, 250, 400, 64, C.red, "fix 1: ignore A");
      TX(g, 500, 288, "features encode race anyway", { "font-size": 15, fill: C.dim });
      box(g, 70, 336, 400, 64, C.red, "fix 2: demographic parity");
      TX(g, 500, 374, "forbids the perfect predictor Y-hat = Y", { "font-size": 15, fill: C.red });
      var keep = box(g, 70, 424, 820, 56, C.teal, "criterion: error rates equal within each true outcome Y");
      return {
        update: function (t) {
          keep.setAttribute("opacity", 0.55 + 0.45 * ease(t));
          return {};
        }
      };
    });

  /* ============ scene 2 — the two criteria as group rates ============ */
  step("Equal opportunity: equal true-positive rates. Equalized odds: also equal false-positive rates.",
    "Example rates: TPRs match (0.80 = 0.80), but FPRs differ (0.20 vs 0.30).",
    function (g) {
      box(g, 90, 160, 250, 150, C.teal);
      TX(g, 215, 198, "group A = 0", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 215, 246, "FPR = 0.20", { "text-anchor": "middle", "font-size": 17, fill: C.ink });
      TX(g, 215, 278, "TPR = 0.80", { "text-anchor": "middle", "font-size": 17, fill: C.ink });
      box(g, 420, 160, 250, 150, C.orange);
      TX(g, 545, 198, "group A = 1", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.orange });
      TX(g, 545, 246, "FPR = 0.30", { "text-anchor": "middle", "font-size": 17, fill: C.ink });
      TX(g, 545, 278, "TPR = 0.80", { "text-anchor": "middle", "font-size": 17, fill: C.ink });
      arrow(g, 345, 272, 415, 272, C.teal);
      TX(g, 90, 356, "TPR equal: 0.80 = 0.80  ->  equal opportunity holds", { "font-size": 16, fill: C.teal });
      TX(g, 90, 386, "FPR differs: 0.20 vs 0.30  ->  equalized odds violated", { "font-size": 16, fill: C.red });
      TX(g, 90, 424, "Both criteria admit Y-hat = Y, and both are checkable from counts of (Y, A, Y-hat).", { "font-size": 15, fill: C.sub });
      return { update: function (t) { return { op: 0.5 + 0.5 * ease(t) }; } };
    });

  /* ============ scene 3 — the achievable-polytope geometry ============ */
  step("Geometry: each group's reachable rate pairs form a hull; fairness picks a point inside all.",
    "Derived predictors land exactly inside P_a; equalized odds is a 4-variable linear program.",
    function (g) {
      S("line", { x1: 150, y1: 400, x2: 575, y2: 400, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: 150, y1: 400, x2: 150, y2: 165, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 360, 428, "false positive rate", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(g, 138, 180, "TPR", { "text-anchor": "end", "font-size": 14, fill: C.dim });
      S("polygon", { points: "150,400 230,224 550,180 470,356", fill: C.teal, opacity: 0.14, stroke: C.teal, "stroke-width": 1.6 }, g);
      S("polygon", { points: "150,400 270,224 550,180 430,356", fill: C.orange, opacity: 0.14, stroke: C.orange, "stroke-width": 1.6 }, g);
      S("circle", { cx: 230, cy: 224, r: 5, fill: C.teal }, g);
      TX(g, 160, 210, "gamma_0 = (0.20, 0.80)", { "font-size": 13, fill: C.teal });
      S("circle", { cx: 270, cy: 224, r: 5, fill: C.orange }, g);
      TX(g, 282, 248, "gamma_1 = (0.30, 0.80)", { "font-size": 13, fill: C.orange });
      S("line", { x1: 150, y1: 224, x2: 550, y2: 224, stroke: C.teal, "stroke-dasharray": "6 5", opacity: 0.9 }, g);
      TX(g, 585, 228, "equal opportunity: one horizontal line", { "font-size": 13, fill: C.teal });
      var star = S("circle", { cx: 270, cy: 279, r: 6, fill: C.red }, g);
      TX(g, 285, 292, "equal-odds optimum gamma", { "font-size": 13, fill: C.red });
      TX(g, 600, 330, "min E l(Y-tilde, Y)", { "font-size": 14, fill: C.sub });
      TX(g, 600, 352, "s.t. gamma_a in P_a, gamma_0 = gamma_1", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          star.setAttribute("opacity", 0.5 + 0.5 * ease(t));
          return {};
        }
      };
    });  /* ============ scene 4 — scores: conditional ROC curves ============ */
  step("With a score R: each group traces an ROC curve; equalized odds rides the pointwise minimum.",
    "Equal opportunity only needs equal TPR: two thresholds, one per group.",
    function (g) {
      S("line", { x1: 170, y1: 410, x2: 600, y2: 410, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: 170, y1: 410, x2: 170, y2: 155, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: 170, y1: 410, x2: 590, y2: 160, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
      var i, u, p0 = "", p1 = "";
      for (i = 0; i <= 20; i++) {
        u = i / 20;
        p0 += (170 + 420 * u).toFixed(1) + "," + (410 - 250 * Math.pow(u, 0.45)).toFixed(1) + " ";
        p1 += (170 + 420 * u).toFixed(1) + "," + (410 - 250 * Math.pow(u, 0.62)).toFixed(1) + " ";
      }
      S("polyline", { points: p0, fill: "none", stroke: C.teal, "stroke-width": 2.2 }, g);
      S("polyline", { points: p1, fill: "none", stroke: C.orange, "stroke-width": 2.2 }, g);
      TX(g, 598, 182, "group A=0 ROC", { "font-size": 13, fill: C.teal });
      TX(g, 598, 206, "group A=1 ROC", { "font-size": 13, fill: C.orange });
      S("line", { x1: 170, y1: 210, x2: 590, y2: 210, stroke: C.teal, "stroke-dasharray": "6 5", opacity: 0.85 }, g);
      S("circle", { cx: 425, cy: 210, r: 5, fill: C.teal }, g);
      S("circle", { cx: 463, cy: 210, r: 5, fill: C.orange }, g);
      TX(g, 175, 172, "equal opportunity:", { "font-size": 13, fill: C.teal });
      TX(g, 175, 192, "same TPR, different thresholds", { "font-size": 13, fill: C.teal });
      S("circle", { cx: 380, cy: 248, r: 6, fill: C.red }, g);
      S("line", { x1: 376, y1: 254, x2: 300, y2: 382, stroke: C.red, "stroke-width": 1, opacity: 0.5 }, g);
      TX(g, 230, 396, "equalized odds: point below all curves", { "font-size": 13, fill: C.red });
      TX(g, 620, 330, "pointwise-min curve =", { "font-size": 14, fill: C.sub });
      TX(g, 620, 352, "as good as the worst group", { "font-size": 14, fill: C.sub });
      TX(g, 620, 386, "mix two thresholds per", { "font-size": 14, fill: C.dim });
      TX(g, 620, 406, "group with a coin flip", { "font-size": 14, fill: C.dim });
      return { update: function (t) { return { op: 0.5 + 0.5 * ease(t) }; } };
    });

  /* ============ scene 5 — FICO case study setup ============ */
  step("Case study: FICO credit scores, with race as the protected attribute.",
    "301,536 TransUnion TransRisk scores from 2003; default = 90+ days late on one or more accounts.",
    function (g) {
      box(g, 70, 150, 260, 80, C.blue, "TransRisk scores 300-850");
      box(g, 360, 150, 240, 80, C.orange, "4 race groups");
      box(g, 630, 150, 260, 80, C.violet, "default = 90+ days late");
      TX(g, 70, 276, "cutoff 620 keeps the non-default rate at 82%; FP:FN loss ratio set to 82:18.", { "font-size": 16, fill: C.sub });
      TX(g, 70, 306, "Five classifiers compared: max profit, race-blind, parity, opportunity, odds.", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.blue, label: "scores" },
        { x: 400, c: C.orange, label: "cutoff" },
        { x: 620, c: C.teal, label: "non-default rate" },
        { x: 830, c: C.violet, label: "FP:FN cost" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([Math.round(301536 * e).toLocaleString("en-US"), String(Math.round(620 * e)), Math.round(82 * e) + "%", "82:18"]);
          return {};
        }
      };
    });

  /* ============ scene 6 — headline: profit retained by each criterion ============ */
  step("Headline: fairness costs profit, but equal opportunity keeps 92.8% of it.",
    "Fraction of max profit at the 82% non-default threshold (paper Section 7).",
    function (g) {
      var rows = [
        { label: "race-blind threshold", pct: 99.3, c: C.blue, y: 170 },
        { label: "equal opportunity", pct: 92.8, c: C.teal, y: 232 },
        { label: "equalized odds", pct: 80.2, c: C.orange, y: 294 },
        { label: "demographic parity", pct: 69.8, c: C.red, y: 356 }
      ];
      var bars = [], txts = [];
      rows.forEach(function (r) {
        TX(g, 70, r.y + 29, r.label, { "font-size": 16, fill: C.ink });
        bars.push(S("rect", { x: 300, y: r.y, width: 0, height: 42, rx: 6, fill: r.c, opacity: 0.85 }, g));
        txts.push(TX(g, 310, r.y + 28, "", { "font-size": 16, "font-weight": 700, fill: r.c }));
      });
      TX(g, 70, 430, "Equalized odds must serve the hardest group; parity also forces unqualified accepts.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (r, i) {
            bars[i].setAttribute("width", (5.2 * r.pct * e).toFixed(1));
            txts[i].setAttribute("x", (310 + 5.2 * r.pct * e).toFixed(1));
            txts[i].textContent = (r.pct * e).toFixed(1) + "%";
          });
          return {};
        }
      };
    });  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Equal error rates = fair; repair costs little", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hardt, Price & Srebro: equalized odds and equal opportunity, with an optimal post-processing fix.",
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