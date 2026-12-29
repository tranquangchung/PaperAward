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
  /* ===== scene 1: three masses of a confusion matrix ===== */
  step("One matrix, three masses",
    "bias = row sum, prevalence = column sum, correct = diagonal. Every metric is a ratio of these.", function (g) {
      var names = ["pos", "neg", "neu"];
      var m = [[40, 8, 2], [12, 35, 3], [5, 4, 21]];
      var cw = 78, x0 = 300, y0 = 140;
      var grp = S("g", { opacity: 0 }, g);
      for (var r = 0; r < 3; r++) {
        TX(grp, x0 - 14, y0 + r * cw + 48, names[r], { fill: C.sub, "font-size": 15, "text-anchor": "end", "font-weight": 700 });
        TX(grp, x0 + r * cw + cw / 2, y0 - 12, names[r], { fill: C.sub, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
        var rs = 0, cs = 0;
        for (var c = 0; c < 3; c++) {
          rs += m[r][c]; cs += m[c][r];
          var isDiag = (r === c);
          box(grp, x0 + c * cw + 2, y0 + r * cw + 2, cw - 4, cw - 4, isDiag ? C.teal : C.line, "", 0);
          TX(grp, x0 + c * cw + cw / 2, y0 + r * cw + cw / 2 + 8, String(m[r][c]), { fill: isDiag ? C.teal : C.ink, "font-size": 22, "text-anchor": "middle", "font-weight": 800 });
        }
        TX(grp, x0 + 3 * cw + 26, y0 + r * cw + cw / 2 + 7, String(rs), { fill: C.orange, "font-size": 20, "text-anchor": "middle", "font-weight": 800 });
        TX(grp, x0 + r * cw + cw / 2, y0 + 3 * cw + 30, String(cs), { fill: C.blue, "font-size": 20, "text-anchor": "middle", "font-weight": 800 });
      }
      TX(grp, x0 + 3 * cw + 26, y0 - 12, "bias", { fill: C.orange, "font-size": 14, "text-anchor": "middle", "font-weight": 800 });
      TX(grp, x0 - 14, y0 + 3 * cw + 30, "prev.", { fill: C.blue, "font-size": 14, "text-anchor": "end", "font-weight": 800 });
      var st = S("g", { opacity: 0 }, g);
      TX(st, 40, 425, "bias(i) = sum_x m[i,x]      prevalence(i) = sum_x m[x,i]      correct(i) = m[i,i]", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(st, 40, 452, "teal = correct mass on the diagonal; orange = predicted-as-i mass; blue = true-i mass", { fill: C.dim, "font-size": 13 });
      return { update: function (t) {
        grp.setAttribute("opacity", ease(clamp(t * 3.4, 0, 1)));
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 1.0, 0, 1)));
      } };
    });

  /* ===== scene 2: precision vs recall ===== */
  step("Two questions, two denominators",
    "Precision trusts the prediction side; recall covers the true side. Same diagonal, different divisor.", function (g) {
      box(g, 40, 120, 410, 250, C.orange, "", 0);
      TX(g, 245, 152, "precision of class i", { fill: C.orange, "font-size": 17, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 245, 196, "P_i = correct(i) / bias(i)", { fill: C.ink, "font-size": 20, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 245, 232, "of everything predicted i,", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 245, 254, "how much really was i?  =  P(c=i | f->i)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 245, 300, "pos row: 40 / 50 = 0.80", { fill: C.orange, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 245, 330, "\"when I say pos, trust 80%\"", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      box(g, 510, 120, 410, 250, C.blue, "", 0);
      TX(g, 715, 152, "recall of class i", { fill: C.blue, "font-size": 17, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 715, 196, "R_i = correct(i) / prevalence(i)", { fill: C.ink, "font-size": 20, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 715, 232, "of all true i items,", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 715, 254, "how many did I catch?  =  P(f->i | c=i)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(g, 715, 300, "pos col: 40 / 57 = 0.70", { fill: C.blue, "font-size": 16, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 715, 330, "\"I catch 70% of true pos\"", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      var st = TX(g, 40, 425, "bias moves when OTHER classes change prevalence - recall does not; that asymmetry breaks macro F1 (Eq. 10)", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      st.setAttribute("opacity", 0);
      return { update: function (t) { st.setAttribute("opacity", ease(clamp(t * 3.2 - 1.2, 0, 1))); } };
    });

  /* ===== scene 3: five properties ===== */
  step("Five properties, one survivor",
    "Grade two metrics against the checklist: accuracy passes 1 of 5, macro recall passes all 5.", function (g) {
      var props = [["I", "monotonicity: extra correct never lowers score"],
                   ["II", "class sensitivity: classes get different weights"],
                   ["III", "decomposability: mean of per-class scores"],
                   ["IV", "prevalence invariance: stable under column rescaling"],
                   ["V", "chance correction: random baseline at a known bound"]];
      var y = 126;
      for (var i = 0; i < 5; i++) {
        var row = S("g", { opacity: 0 }, g);
        TX(row, 40, y + i * 42 + 20, props[i][0], { fill: C.violet, "font-size": 17, "font-weight": 800 });
        TX(row, 80, y + i * 42 + 20, props[i][1], { fill: C.sub, "font-size": 14 });
        TX(row, 700, y + i * 42 + 20, i === 0 ? "PASS" : "fail", { fill: i === 0 ? C.teal : C.red, "font-size": 15, "text-anchor": "middle", "font-weight": 800 });
        TX(row, 860, y + i * 42 + 20, "PASS", { fill: C.teal, "font-size": 15, "text-anchor": "middle", "font-weight": 800 });
        row.__t = i;
      }
      TX(g, 700, 108, "acc.", { fill: C.dim, "font-size": 13, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 860, 108, "macR", { fill: C.teal, "font-size": 13, "text-anchor": "middle", "font-weight": 800 });
      var st = TX(g, 40, 348, "macR = (1/n) sum_i R_i  -  chance bound exactly 1/n, so property V is strict", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      var st2 = TX(g, 40, 375, "readings: random-class probability, bookmaker net win |S|(n*macR - 1), calibrated accuracy", { fill: C.dim, "font-size": 13 });
      st.setAttribute("opacity", 0); st2.setAttribute("opacity", 0);
      return { update: function (t) {
        var kids = g.childNodes;
        for (var i = 0; i < kids.length; i++) {
          var k = kids[i];
          if (k.__t !== undefined) k.setAttribute("opacity", ease(clamp(t * 3 - k.__t * 0.3, 0, 1)));
        }
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 1.8, 0, 1)));
        st2.setAttribute("opacity", ease(clamp(t * 3.2 - 2.0, 0, 1)));
      } };
    });

  /* ===== scene 4: properties passed per metric ===== */
  step("Eight metrics, uncalibrated",
    "How many of the five properties each metric satisfies on its own (Table 5).", function (g) {
      var data = [["macR (G/H variants)", 5, C.teal], ["macro precision", 4, C.blue], ["macro F1", 4, C.blue],
                  ["macro F1'", 3, C.violet], ["kappa", 2, C.orange], ["MCC", 2, C.orange],
                  ["accuracy", 1, C.red], ["weighted F1", 1, C.red]];
      var x0 = 300, bwMax = 560, y = 120, bh = 30, gap = 12;
      for (var i = 0; i < data.length; i++) {
        var row = S("g", { opacity: 0 }, g);
        TX(row, x0 - 12, y + i * (bh + gap) + 20, data[i][0], { fill: C.ink, "font-size": 14, "text-anchor": "end", "font-weight": 700 });
        box(row, x0, y + i * (bh + gap), bwMax * data[i][1] / 5, bh, data[i][2], "", 0);
        TX(row, x0 + bwMax * data[i][1] / 5 + 12, y + i * (bh + gap) + 20, String(data[i][1]) + "/5", { fill: data[i][2], "font-size": 14, "font-weight": 800 });
        row.__t = i;
      }
      var st = TX(g, 40, 460, "kappa and MCC are non-monotonic: subtracting chance can REWARD extra errors", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      st.setAttribute("opacity", 0);
      return { update: function (t) {
        var kids = g.childNodes;
        for (var i = 0; i < kids.length; i++) {
          var k = kids[i];
          if (k.__t !== undefined) k.setAttribute("opacity", ease(clamp(t * 3 - k.__t * 0.16, 0, 1)));
        }
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 1.9, 0, 1)));
      } };
    });

  /* ===== scene 5: SemEval-2017 reranking ===== */
  step("Metric choice decides the winner",
    "SemEval-2017 tweet sentiment: 37 systems; official rank came from macro recall (Table 6).", function (g) {
      box(g, 40, 120, 410, 290, C.line, "", 0);
      TX(g, 245, 150, "citations of the two rank-1 systems", { fill: C.sub, "font-size": 14, "text-anchor": "middle", "font-weight": 700 });
      box(g, 120, 180, 110, 190, C.red, "", 0);
      box(g, 290, 277, 55, 93, C.dim, "", 0);
      TX(g, 175, 172, "A", { fill: C.red, "font-size": 17, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 317, 172, "B", { fill: C.dim, "font-size": 17, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 175, 395, "555", { fill: C.red, "font-size": 20, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 317, 395, "271", { fill: C.dim, "font-size": 20, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 245, 432, "B is better on most metrics;", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      TX(g, 245, 450, "first-listed A still doubles citations", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      box(g, 510, 120, 410, 290, C.line, "", 0);
      TX(g, 715, 150, "class-recall balance (gap max-min)", { fill: C.sub, "font-size": 14, "text-anchor": "middle", "font-weight": 700 });
      var rr = [["E", [69.8, 64.0, 66.8], "5.8", C.teal], ["B", [87.8, 51.4, 65.2], "36.4", C.red]];
      for (var i = 0; i < 2; i++) {
        var yy = 185 + i * 110;
        TX(g, 545, yy + 20, rr[i][0], { fill: rr[i][3], "font-size": 17, "font-weight": 800 });
        for (var c = 0; c < 3; c++) {
          var hgt = rr[i][1][c] * 0.9;
          box(g, 590 + c * 80, yy + 80 - hgt, 60, hgt, rr[i][3], "", 0);
          TX(g, 620 + c * 80, yy + 96, String(rr[i][1][c]), { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
        }
        TX(g, 850, yy + 40, "gap " + rr[i][2], { fill: rr[i][3], "font-size": 15, "font-weight": 800 });
      }
      var st = TX(g, 40, 472, "only 4 of the metric pairs reach Spearman rho=100 across the 37 rankings (Fig. 1)", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      st.setAttribute("opacity", 0);
      return { update: function (t) { st.setAttribute("opacity", ease(clamp(t * 3.2 - 1.4, 0, 1))); } };
    });

  /* ===== scene 6: the survey + counters ===== */
  step("What 42 shared-task papers actually do",
    "Annotation of recent classification shared-task overview papers: formulas are rare, tropes are not.", function (g) {
      var bar = S("g", { opacity: 0 }, g);
      TX(bar, 480, 140, "how the 42 papers justify their metric", { fill: C.sub, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
      var segs = [[0.738, C.red, "no argument / trope", "73.8%"], [0.143, C.orange, "weak", "14.3%"], [0.109, C.teal, "sensible", "10.9%"]];
      var xx = 140;
      for (var i = 0; i < segs.length; i++) {
        var wseg = 680 * segs[i][0];
        box(bar, xx, 160, wseg, 46, segs[i][1], "", 0);
        TX(bar, xx + wseg / 2, 190, segs[i][3], { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 800 });
        TX(bar, xx + wseg / 2, 232, segs[i][2], { fill: segs[i][1], "font-size": 13, "text-anchor": "middle" });
        xx += wseg;
      }
      TX(bar, 140, 262, "most frequent metric: macro F1 - the name with two incompatible definitions", { fill: C.dim, "font-size": 13 });
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "papers audited (5 yrs)" },
        { x: 480, c: C.orange, label: "state a formula" },
        { x: 760, c: C.red, label: "argue sensibly" }
      ]);
      cnt.set([42, 23.8, 10.9]);
      var st = TX(g, 480, 360, "73.8% give no argument or the trope \"As is standard, ...\"  -  and 'macro F1'", { fill: C.ink, "font-size": 15, "text-anchor": "middle", "font-weight": 700 });
      var st2 = TX(g, 480, 386, "has two incompatible definitions, so the paper demands: state the formula.", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
      st.setAttribute("opacity", 0); st2.setAttribute("opacity", 0); bar.setAttribute("opacity", 0);
      return { update: function (t) {
        bar.setAttribute("opacity", ease(clamp(t * 3 - 0.2, 0, 1)));
        st.setAttribute("opacity", ease(clamp(t * 3.2 - 1.0, 0, 1)));
        st2.setAttribute("opacity", ease(clamp(t * 3.2 - 1.3, 0, 1)));
      } };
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
    TX(svg, 40, 54, "Metric audit: five properties, one winner", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bias, prevalence, correct: eight metrics graded on five properties - macro recall passes all five.",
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