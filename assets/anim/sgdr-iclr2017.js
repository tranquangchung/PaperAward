/* SGDR: Stochastic Gradient Descent with Warm Restarts (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* staggered fade for many elements (head's fade() only handles <=6 groups) */
function fadeN(gs, t) {
  var n = gs.length, i, st;
  for (i = 0; i < n; i++) {
    st = n > 1 ? (i / (n - 1)) * 0.7 : 0;
    gs[i].setAttribute("opacity", ease(clamp((t - st) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: horizon problem - step decay vs cyclic rate ---- */
step("Scene 1 - Step decay bakes in the horizon (drops x0.2 at epochs 60/120/160); SGDR's rate only depends on the batch inside its run.",
  "Loshchilov & Hutter (ICLR 2017): the problem with horizon-fixed schedules",
  function (g) {
    var i, j, pts, u, runs, e;
    /* left: default step-decay staircase */
    var lg = S("g", {}, g);
    TX(lg, 260, 128, "default step-decay (WRN)", { fill: C.ink, "font-weight": 700, "font-size": 15, "text-anchor": "middle" });
    S("rect", { x: 60, y: 140, width: 400, height: 210, rx: 8, fill: "#141b23", stroke: C.line }, lg);
    S("line", { x1: 70, y1: 330, x2: 450, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, lg);
    S("line", { x1: 70, y1: 330, x2: 70, y2: 150, stroke: C.dim, "stroke-width": 1.5 }, lg);
    var st = [[0, 1.0], [60, 0.2], [120, 0.04], [160, 0.008], [200, 0.008]];
    pts = "";
    for (i = 0; i < st.length; i++) {
      e = st[i][0]; var y = 330 - st[i][1] * 170;
      pts += (70 + e * 1.9) + "," + y + " ";
      if (i < st.length - 1) pts += (70 + st[i + 1][0] * 1.9) + "," + y + " ";
    }
    S("polyline", { points: pts, fill: "none", stroke: C.blue, "stroke-width": 3 }, lg);
    var sd = S("g", {}, lg);
    S("line", { x1: 260, y1: 330, x2: 260, y2: 155, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 5" }, sd);
    TX(sd, 268, 168, "stop at epoch 100?", { fill: C.orange, "font-size": 13 });
    TX(sd, 268, 186, "eta mid-stair, no recipe", { fill: C.orange, "font-size": 12 });
    TX(lg, 260, 366, "epochs 0 - 200", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });

    /* right: SGDR cyclic cosine, T0=10, Tmult=2 */
    var rg = S("g", {}, g);
    TX(rg, 720, 128, "SGDR  T0=10, Tmult=2", { fill: C.ink, "font-weight": 700, "font-size": 15, "text-anchor": "middle" });
    S("rect", { x: 520, y: 140, width: 400, height: 210, rx: 8, fill: "#141b23", stroke: C.line }, rg);
    S("line", { x1: 530, y1: 330, x2: 910, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, rg);
    S("line", { x1: 530, y1: 330, x2: 530, y2: 150, stroke: C.dim, "stroke-width": 1.5 }, rg);
    runs = [[0, 10], [10, 30], [30, 70], [70, 150], [150, 200]];
    for (i = 0; i < runs.length; i++) {
      var a = runs[i][0], b = runs[i][1], len = (i < 4) ? (b - a) : 160;
      var ub = (b - a) / len;
      pts = "";
      for (j = 0; j <= 24; j++) {
        u = (j / 24) * ub;
        var xx = 530 + (a + u * len) * 1.9;
        var yy = 325 - 165 * 0.5 * (1 + Math.cos(Math.PI * u));
        pts += xx + "," + yy + " ";
      }
      S("polyline", { points: pts, fill: "none", stroke: C.violet, "stroke-width": 3 }, rg);
      if (i > 0) S("line", { x1: 530 + a * 1.9, y1: 325, x2: 530 + a * 1.9, y2: 160, stroke: C.violet, "stroke-width": 2.5 }, rg);
    }
    TX(rg, 720, 366, "epochs 0 - 200, runs 10/20/40/80/...", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });

    var note = TX(g, 40, 420, "Step decay only makes sense if the epoch count is known in advance; the cyclic rate is a pure function of the batch.",
      { fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        fadeN([lg, rg], ease(clamp(t / 0.7, 0, 1)));
        sd.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 2: cosine annealing, Eq 5 ---- */
step("Scene 2 - Cosine annealing (Eq 5): eta follows a half-cosine from eta_max to eta_min across the run.",
  "One smooth decay replaces every decay step",
  function (g) {
    var i, pts, u;
    var ax = S("g", {}, g);
    S("rect", { x: 80, y: 130, width: 560, height: 220, rx: 8, fill: "#141b23", stroke: C.line }, ax);
    S("line", { x1: 100, y1: 330, x2: 620, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, ax);
    S("line", { x1: 100, y1: 330, x2: 100, y2: 145, stroke: C.dim, "stroke-width": 1.5 }, ax);
    TX(ax, 60, 155, "ηmax", { fill: C.ink, "font-size": 15, "text-anchor": "end" });
    TX(ax, 60, 335, "ηmin", { fill: C.ink, "font-size": 15, "text-anchor": "end" });
    TX(ax, 100, 352, "0", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    TX(ax, 620, 352, "T_i", { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
    TX(ax, 360, 372, "T_cur / T_i  (batches inside the run)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });

    var full = [];
    for (i = 0; i <= 60; i++) {
      u = i / 60;
      full.push((100 + u * 520) + "," + (330 - 180 * 0.5 * (1 + Math.cos(Math.PI * u))));
    }
    var cv = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 3.5 }, g);
    var dot = S("circle", { cx: 100, cy: 150, r: 6, fill: C.orange }, g);
    var eq = S("g", {}, g);
    TX(eq, 60, 412, "η_t = η_min + ½ (η_max − η_min) (1 + cos(π · T_cur / T_i))",
      { fill: C.teal, "font-size": 18, "font-weight": 700 });
    TX(eq, 60, 442, "flat top = explore, slow tail = refine: no abrupt drops", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        var k = ease(clamp(t / 0.6, 0, 1));
        var n = Math.max(2, Math.round(k * 61));
        cv.setAttribute("points", full.slice(0, n).join(" "));
        var idx = Math.min(60, n - 1);
        var p = full[idx].split(",");
        dot.setAttribute("cx", p[0]); dot.setAttribute("cy", p[1]);
        eq.setAttribute("opacity", ease(clamp((t - 0.65) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 3: warm restarts with doubling run lengths ---- */
step("Scene 3 - Warm restarts: at each run end the rate jumps back to eta_max and the next run is twice as long (T0=10, Tmult=2).",
  "Restart to explore, anneal to exploit",
  function (g) {
    var i, j, pts, u, runs = [[0, 10], [10, 30], [30, 70], [70, 150], [150, 200]];
    function X(e) { return 70 + e * 4.2; }
    function Y(u) { return 300 - 160 * 0.5 * (1 + Math.cos(Math.PI * u)); }
    var rgs = [], lens = ["10", "20", "40", "80", "160..."];
    for (i = 0; i < runs.length; i++) {
      var rg = S("g", {}, g), a = runs[i][0], b = runs[i][1];
      var len = (i < 4) ? (b - a) : 160, ub = (b - a) / len;
      pts = "";
      for (j = 0; j <= 30; j++) {
        u = (j / 30) * ub;
        pts += X(a + u * len) + "," + Y(u) + " ";
      }
      S("polyline", { points: pts, fill: "none", stroke: C.violet, "stroke-width": 3.5 }, rg);
      TX(rg, X((a + b) / 2), 330, "T=" + lens[i], { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      rgs.push(rg);
    }
    var ag = S("g", {}, g);
    S("line", { x1: 70, y1: 345, x2: 910, y2: 345, stroke: C.dim, "stroke-width": 1.5 }, ag);
    TX(ag, 490, 372, "epochs", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    for (i = 1; i < runs.length; i++) {
      var x = X(runs[i][0]);
      var wg = S("g", {}, ag);
      arrow(wg, x, 296, x, 148, C.orange);
    }
    var note = S("g", {}, g);
    TX(note, 40, 412, "Each jump escapes the basin the previous run converged to; each annealing re-converges.",
      { fill: C.sub, "font-size": 16 });
    TX(note, 40, 440, "Every run ends at eta_min, so stopping at a run end is always a valid model.",
      { fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        fadeN(rgs, ease(clamp(t / 0.75, 0, 1)));
        ag.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 4: snapshot ensembling ---- */
step("Scene 4 - Snapshot ensembling: average the M end-of-run checkpoints; 4.03% -> 3.51% on CIFAR-10 from one run's snapshots.",
  "Ensembling without extra training",
  function (g) {
    var i, j, pts, u, runs = [[0, 10], [10, 30], [30, 70], [70, 150], [150, 200]];
    function X(e) { return 70 + e * 2.45; }
    function Y(u) { return 250 - 110 * 0.5 * (1 + Math.cos(Math.PI * u)); }
    var cv = S("g", {}, g);
    S("line", { x1: 60, y1: 262, x2: 570, y2: 262, stroke: C.dim, "stroke-width": 1.5 }, cv);
    for (i = 0; i < runs.length; i++) {
      var a = runs[i][0], b = runs[i][1], len = (i < 4) ? (b - a) : 160, ub = (b - a) / len;
      pts = "";
      for (j = 0; j <= 24; j++) {
        u = (j / 24) * ub;
        pts += X(a + u * len) + "," + Y(u) + " ";
      }
      S("polyline", { points: pts, fill: "none", stroke: C.violet, "stroke-width": 3 }, cv);
    }
    TX(cv, 315, 128, "WRN-28-10, CIFAR-10, 200 epochs", { fill: C.ink, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
    var dg = S("g", {}, g);
    var snaps = [30, 70, 150];
    for (i = 0; i < 3; i++) {
      S("circle", { cx: X(snaps[i]), cy: 250, r: 7, fill: C.teal }, dg);
      TX(dg, X(snaps[i]), 285, "epoch " + snaps[i], { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
    }
    TX(dg, 315, 320, "save checkpoint at every run end (M = 3 shown)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });

    var mg = S("g", {}, g);
    for (i = 0; i < 3; i++) {
      S("rect", { x: 640, y: 160 + i * 44, width: 90, height: 34, rx: 6, fill: "#141b23", stroke: C.teal }, mg);
      TX(mg, 685, 182 + i * 44, "snap " + (i + 1), { fill: C.teal, "font-size": 14, "text-anchor": "middle" });
      var wg = S("g", {}, mg);
      arrow(wg, 735, 177 + i * 44, 800, 220, C.dim);
    }
    S("rect", { x: 805, y: 200, width: 110, height: 40, rx: 8, fill: C.teal }, mg);
    TX(mg, 860, 226, "ensemble", { fill: "#04231c", "font-size": 15, "font-weight": 800, "text-anchor": "middle" });
    TX(mg, 770, 300, "uniform average of softmax probs", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });

    var cg = S("g", {}, g);
    TX(cg, 70, 372, "CIFAR-10:   4.03% single  ->  3.51% (1 run, M=3)  ->  3.25% (3 runs, M=3)", { fill: C.ink, "font-size": 16 });
    TX(cg, 70, 402, "CIFAR-100:  19.57%  ->  17.75%  ->  16.64%   (Table 2)", { fill: C.ink, "font-size": 16 });
    var note = TX(g, 70, 442, "Naive snapshots at epochs 148/149/150 of ONE run: no gain - diversity must come from restarts.",
      { fill: C.orange, "font-size": 15 });
    var gs = [cv, dg, mg, cg, note];
    return {
      update: function (t) { fadeN(gs, ease(clamp(t / 0.8, 0, 1))); }
    };
  });/* ---- Scene 5: CIFAR scorecard, Tables 1-2 ---- */
step("Scene 5 - CIFAR scorecard: restarts beat step decay, and snapshots lower the error further (Tables 1-2).",
  "Snapshot bars reuse checkpoints from the same runs",
  function (g) {
    var cols = [
      { x: 90, title: "CIFAR-10 test error (%)", vals: [4.24, 4.03, 3.25, 3.14], src: "Table 1 -> Table 2" },
      { x: 540, title: "CIFAR-100 test error (%)", vals: [20.33, 19.58, 16.64, 16.21], src: "Table 1 -> Table 2" }
    ];
    var labs = ["default step-decay", "SGDR, 1 run", "SGDR, 3 runs x M=3", "SGDR, 16 runs x M=3"];
    var cols_ = [C.slate, C.blue, C.teal, C.violet];
    var bars = [], i, j;
    for (i = 0; i < 2; i++) {
      var cg = S("g", {}, g);
      TX(cg, cols[i].x, 130, cols[i].title, { fill: C.ink, "font-weight": 700, "font-size": 16 });
      TX(cg, cols[i].x + 380, 130, cols[i].src, { fill: C.dim, "font-size": 13, "text-anchor": "end" });
      for (j = 0; j < 4; j++) {
        var y = 155 + j * 62;
        TX(cg, cols[i].x, y - 6, labs[j], { fill: C.sub, "font-size": 13 });
        var bg = S("g", {}, cg);
        var w = cols[i].vals[j] * 13;
        S("rect", { x: cols[i].x, y: y, width: w, height: 26, rx: 5, fill: cols_[j] }, bg);
        TX(bg, cols[i].x + w + 10, y + 19, cols[i].vals[j].toFixed(2) + "%", { fill: cols_[j], "font-size": 16, "font-weight": 800 });
        bars.push({ el: bg, w: w, x: cols[i].x, i: j });
      }
    }
    var note = TX(g, 90, 440, "Same optimizer, same augmentation, same 200-epoch budget: only the eta_t sequence and the save points changed.",
      { fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        var k, i2;
        for (i2 = 0; i2 < bars.length; i2++) {
          k = ease(clamp((t - bars[i2].i * 0.09) / 0.45, 0, 1));
          bars[i2].el.setAttribute("opacity", k);
          var r = bars[i2].el.firstChild;
          r.setAttribute("width", bars[i2].w * k);
        }
        note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.25, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline scorecard ---- */
step("Scene 6 - Headline: 3.14% / 16.21% CIFAR error with 16 runs x 3 snapshots; 39.24% top-1 on 32x32 ImageNet in 40 epochs.",
  "SGDR: a schedule that is a function of the batch, not of the horizon",
  function (g) {
    var cg = S("g", {}, g);
    var cnt = makeCounters(cg, [
      { x: 200, c: C.teal, label: "CIFAR-10 test error" },
      { x: 520, c: C.blue, label: "CIFAR-100 test error" },
      { x: 800, c: C.violet, label: "top-1 @ 32x32 ImageNet" }
    ]);
    var note = TX(g, 40, 380, "WRN-28-10 - snapshots cost zero extra training; 32x32 ImageNet lands within 1.5 points of AlexNet.",
      { fill: C.sub, "font-size": 16 });
    var sub = TX(g, 40, 408, "Tables 1-2 and Figure 5; step-decay baseline (authors' median of 5): 4.24% / 20.33% CIFAR, 40.7% full-size ImageNet top-1 (AlexNet).",
      { fill: C.dim, "font-size": 14 });
    return {
      update: function (t) {
        var k = ease(clamp(t / 0.7, 0, 1));
        cnt.set([(3.14 * k).toFixed(2) + "%", (16.21 * k).toFixed(2) + "%", (39.24 * k).toFixed(2) + "%"]);
        note.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        sub.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SGDR: Stochastic Gradient Descent with Warm Restarts", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Loshchilov & Hutter (ICLR 2017): cyclic cosine restarts + free snapshot ensembles", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
