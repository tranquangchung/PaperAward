/* Accuracy, precision, recall, F1 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-classification-metrics.js"></script>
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
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  var MONO = "ui-monospace,SFMono-Regular,Menlo,monospace";

  /* ---------- scene 1 — the confusion matrix ---------- */
  step("Scene 1 — 20 spam emails, one classifier: TP = 8 caught, FP = 2 wrong alarms, FN = 3 missed, TN = 7 cleared. Every metric below is a fraction of these four counts.",
    "Count first, divide later — the four cells are the whole story.",
    function (g) {
      TX(g, 40, 128, "one classifier, four outcomes (spam detector)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var CW = 160, CH = 80, X0 = 360, Y0 = 170;
      TX(g, X0 + CW / 2, Y0 - 16, "actual: spam", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
      TX(g, X0 + CW + CW / 2 + 20, Y0 - 16, "actual: ham", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
      TX(g, X0 - 16, Y0 + CH / 2 + 6, "predicted spam", { "font-size": 14, fill: C.sub, "text-anchor": "end", "font-family": MONO });
      TX(g, X0 - 16, Y0 + CH + CH / 2 + 6, "predicted ham", { "font-size": 14, fill: C.sub, "text-anchor": "end", "font-family": MONO });
      var cells = [
        { x: X0, y: Y0, n: "8", name: "TP — caught spam", col: C.teal, fill: "#12241f" },
        { x: X0 + CW + 20, y: Y0, n: "2", name: "FP — false alarms", col: C.red, fill: "#2a1520" },
        { x: X0, y: Y0 + CH + 20, n: "3", name: "FN — missed spam", col: C.orange, fill: "#2a2013" },
        { x: X0 + CW + 20, y: Y0 + CH + 20, n: "7", name: "TN — cleared ham", col: C.blue, fill: "#13202e" }
      ];
      var gCells = S("g", { opacity: 0 }, g), i;
      for (i = 0; i < cells.length; i++) {
        var c = cells[i];
        S("rect", { x: c.x, y: c.y, width: CW, height: CH, rx: 10, fill: c.fill, stroke: c.col, "stroke-width": 2 }, gCells);
        TX(gCells, c.x + CW / 2, c.y + 40, c.n, { "font-size": 34, "font-weight": 800, fill: c.col, "text-anchor": "middle" });
        TX(gCells, c.x + CW / 2, c.y + 64, c.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
      }
      var gNote = S("g", { opacity: 0 }, g);
      TX(gNote, 60, 384, "20 emails total — the diagonal (TP + TN) is what accuracy loves.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(gNote, [
        { x: 180, label: "examples", c: C.ink },
        { x: 480, label: "caught (TP)", c: C.teal },
        { x: 780, label: "missed (FN)", c: C.orange }
      ]);
      cnt.set(["20", "8", "3"]);
      return {
        update: function (t) {
          var p = ease(t);
          gCells.setAttribute("opacity", clamp(p * 1.6, 0, 1));
          gNote.setAttribute("opacity", clamp(p * 1.6 - 0.7, 0, 1));
        }
      };
    });

  /* ---------- scene 2 — four fractions, four report cards ---------- */
  step("Scene 2 — divide the same counts four ways: accuracy (8+7)/20 = 0.75, precision 8/(8+2) = 0.80, recall 8/(8+3) = 0.727, and F1 = 2PR/(P+R) = 0.762.",
    "Each metric answers a different question — pick by what hurts more: false alarms or misses.",
    function (g) {
      TX(g, 40, 128, "the same four counts, four questions", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var rows = [
        { name: "accuracy", q: "how often right overall?", frac: "(8 + 7) / 20", v: 0.75, col: C.blue },
        { name: "precision", q: "trust in positive calls?", frac: "8 / (8 + 2)", v: 0.80, col: C.teal },
        { name: "recall", q: "positives found?", frac: "8 / (8 + 3)", v: 0.727, col: C.orange },
        { name: "F1", q: "balance of the two?", frac: "2PR/(P+R)", v: 0.762, col: C.purple }
      ];
      var gBars = S("g", { opacity: 0 }, g), i;
      for (i = 0; i < rows.length; i++) {
        var y = 156 + i * 52, r = rows[i];
        TX(gBars, 60, y + 14, r.name, { "font-size": 16, fill: r.col, "font-weight": 700, "font-family": MONO });
        TX(gBars, 60, y + 34, r.q, { "font-size": 13, fill: C.dim });
        S("rect", { x: 300, y: y, width: 420, height: 30, rx: 6, fill: "#161d26" }, gBars);
        S("rect", { x: 300, y: y, width: 420 * r.v, height: 30, rx: 6, fill: r.col, opacity: 0.85 }, gBars);
        TX(gBars, 736, y + 21, r.frac + " = " + r.v, { "font-size": 15, fill: C.ink, "font-family": MONO });
      }
      var cnt = makeCounters(gBars, [
        { x: 180, label: "accuracy (TP+TN)/all", c: C.blue },
        { x: 480, label: "precision TP/(TP+FP)", c: C.teal },
        { x: 780, label: "F1 = 2PR/(P+R)", c: C.purple }
      ]);
      cnt.set(["0.75", "0.80", "0.762"]);
      return {
        update: function (t) { gBars.setAttribute("opacity", clamp(ease(t) * 1.6, 0, 1)); }
      };
    });
  /* ---------- scene 3 — the threshold trade-off ---------- */
  step("Scene 3 — the threshold is a dial, not a fact. Raise it: fewer false alarms, precision climbs, recall falls. Lower it: the opposite. You are always choosing where on this trade-off to stand.",
    "P and R are not two facts about the model — they are one dial, read twice.",
    function (g) {
      TX(g, 40, 128, "move the threshold: precision climbs as recall falls", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      function xv(th) { return 150 + th * 620; }
      function yv(v) { return 330 - v * 170; }
      S("line", { x1: 150, y1: 330, x2: 800, y2: 330, stroke: C.grey, "stroke-width": 2 }, g);
      S("line", { x1: 150, y1: 330, x2: 150, y2: 140, stroke: C.grey, "stroke-width": 2 }, g);
      var tv = [0, 0.25, 0.5, 0.75, 1], i;
      for (i = 0; i < tv.length; i++) {
        TX(g, xv(tv[i]), 352, tv[i].toFixed(2), { "font-size": 13, fill: C.dim, "text-anchor": "middle", "font-family": MONO });
      }
      TX(g, 475, 380, "threshold", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": MONO });
      /* precision and recall curves built to pass through the toy numbers
         P(0.5) = 0.80, R(0.5) = 0.727 */
      var sig = function (x) { return 1 / (1 + Math.exp(-8 * x)); };
      function pAt(th) { return 0.30 + 0.65 * sig(th - 0.35); }
      function rAt(th) { return 0.97 - 0.87 * sig(th - 0.6185); }
      var pr = [], rc = [], th;
      for (th = 0; th <= 1.001; th += 0.02) {
        pr.push(xv(th).toFixed(1) + "," + yv(pAt(th)).toFixed(1));
        rc.push(xv(th).toFixed(1) + "," + yv(rAt(th)).toFixed(1));
      }
      var gCur = S("g", { opacity: 0 }, g);
      S("polyline", { points: pr.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, gCur);
      S("polyline", { points: rc.join(" "), fill: "none", stroke: C.orange, "stroke-width": 3 }, gCur);
      TX(gCur, 810, yv(0.95), "precision", { "font-size": 14, fill: C.teal, "font-family": MONO });
      TX(gCur, 810, yv(0.14), "recall", { "font-size": 14, fill: C.orange, "font-family": MONO });
      /* marker at threshold 0.5, on the curves */
      var gMk = S("g", { opacity: 0 }, g);
      S("line", { x1: xv(0.5), y1: 184, x2: xv(0.5), y2: 330, stroke: C.ink, "stroke-width": 2, "stroke-dasharray": "5 4" }, gMk);
      TX(gMk, xv(0.5), 168, "our toy model at t = 0.50", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-family": MONO });
      S("circle", { cx: xv(0.5), cy: yv(0.80), r: 7, fill: C.teal }, gMk);
      S("circle", { cx: xv(0.5), cy: yv(0.727), r: 7, fill: C.orange }, gMk);
      TX(gMk, xv(0.5) + 16, yv(0.80) + 5, "P = 0.80", { "font-size": 14, fill: C.teal, "font-family": MONO, "font-weight": 700 });
      TX(gMk, xv(0.5) - 16, yv(0.727) + 20, "R = 0.727", { "font-size": 14, fill: C.orange, "text-anchor": "end", "font-family": MONO, "font-weight": 700 });
      var cnt = makeCounters(g, [
        { x: 180, label: "raise threshold →", c: C.teal },
        { x: 480, label: "precision ↑ recall ↓", c: C.ink },
        { x: 780, label: "← lower threshold", c: C.orange }
      ]);
      cnt.set(["P ↑", "trade-off", "R ↑"]);
      return {
        update: function (t) {
          var p = ease(t);
          gCur.setAttribute("opacity", clamp(p * 1.8, 0, 1));
          gMk.setAttribute("opacity", clamp(p * 1.8 - 0.8, 0, 1));
        }
      };
    });

  /* ---------- scene 4 — the imbalance trap ---------- */
  step("Scene 4 — 200 emails, 195 ham. A model that always says 'not spam' scores accuracy 0.975 — and recall 0. The grid shows it: all five spams (red) sail through.",
    "On imbalanced data accuracy is a vanity metric — report precision and recall per class.",
    function (g) {
      TX(g, 40, 128, "the imbalance trap: 97.5% ham", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var gDots = S("g", { opacity: 0 }, g), i, x, y;
      /* 20x10 grid of 200 dots; 5 spams in red at fixed spots */
      var spamIdx = { "3": 1, "47": 1, "96": 1, "145": 1, "178": 1 };
      for (i = 0; i < 200; i++) {
        x = 120 + (i % 20) * 26; y = 148 + Math.floor(i / 20) * 22;
        var isSpam = spamIdx[String(i)] === 1;
        S("circle", { cx: x, cy: y, r: isSpam ? 8 : 6, fill: isSpam ? C.red : C.grey, opacity: isSpam ? 1 : 0.8 }, gDots);
      }
      var gLeg = S("g", { opacity: 0 }, g);
      S("circle", { cx: 130, cy: 372, r: 7, fill: C.red }, gLeg);
      TX(gLeg, 146, 377, "5 spam — model calls them 'ham': all 5 missed", { "font-size": 14, fill: C.sub, "font-family": MONO });
      S("circle", { cx: 620, cy: 372, r: 6, fill: C.grey }, gLeg);
      TX(gLeg, 634, 377, "195 ham — all cleared", { "font-size": 14, fill: C.sub, "font-family": MONO });
      var cnt = makeCounters(gLeg, [
        { x: 180, label: "accuracy of 'always ham'", c: C.blue },
        { x: 480, label: "recall on spam", c: C.red },
        { x: 780, label: "ham emails", c: C.grey }
      ]);
      cnt.set(["0.975", "0", "195"]);
      return {
        update: function (t) {
          var p = ease(t);
          gDots.setAttribute("opacity", clamp(p * 1.8, 0, 1));
          gLeg.setAttribute("opacity", clamp(p * 1.8 - 0.8, 0, 1));
        }
      };
    });

  /* ---------- timing + mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Classification metrics: counts to report cards", { "font-size": 30, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Four counts answer four questions; move the threshold and precision trades with recall.", { "font-size": 17, fill: C.sub });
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