/* HOGWILD!: A Lock-Free Approach to Parallelizing SGD (NIPS 2011) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/hogwild-nips2011.js"></script>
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

  /* ============ scene 1 — the tax of locks ============ */
  step("The 2011 tax: locks let only one core update at a time — on fast gradients, round-robin is slower than a single core.",
    "RR is slower than serial: Netflix 0.62x at 10 threads",
    function (g) {
      TX(g, 60, 128, "round-robin: one lock, one updater", { "font-size": 16, fill: C.sub });
      var chips = [], i;
      for (i = 0; i < 10; i++) {
        var cx = 70 + (i % 5) * 66, cy = 142 + Math.floor(i / 5) * 36;
        var hot = i === 2;
        chips.push(S("rect", { x: cx, y: cy, width: 54, height: 26, rx: 6, fill: hot ? "#12251f" : "#1a222c", stroke: hot ? C.teal : C.line, "stroke-width": 1.5 }, g));
        TX(g, cx + 27, cy + 18, "C" + i, { "font-size": 13, fill: hot ? C.teal : C.dim, "text-anchor": "middle", "font-weight": hot ? 700 : 400 });
      }
      S("path", { d: "M228 214 L228 240", stroke: C.red, "stroke-width": 2.5, fill: "none" }, g);
      S("path", { d: "M222 234 L228 242 L234 234 Z", fill: C.red }, g);
      S("rect", { x: 168, y: 244, width: 120, height: 38, rx: 8, fill: "#2a1620", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 228, 268, "MUTEX", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 60, 316, "the other 9 wait on spinlocks —", { "font-size": 14, fill: C.dim });
      TX(g, 60, 336, "the update itself is cheap.", { "font-size": 14, fill: C.dim });

      var P = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 120, width: 390, height: 230, rx: 12, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, P);
      TX(P, 545, 150, "Netflix Prize, 10 threads", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 560, y1: 300, x2: 880, y2: 300, stroke: C.line, "stroke-width": 1.5 }, P);
      var b1 = S("rect", { x: 580, y: 300, width: 90, height: 0, fill: C.slate }, P);
      var b2 = S("rect", { x: 720, y: 300, width: 90, height: 0, fill: C.red }, P);
      TX(P, 625, 322, "serial 1.0×", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var v2 = TX(P, 765, 322, "", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(P, 545, 180, "speedup vs one core", { "font-size": 13, fill: C.dim });
      var note = TX(P, 545, 210, "", { "font-size": 15, fill: C.red, "font-weight": 700, opacity: 0 });
      note.textContent = "locking costs more than the parallelism buys";

      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "Netflix RR speedup, 10 threads" },
        { x: 480, c: C.slate, label: "cores updating at once" },
        { x: 780, c: C.orange, label: "RCV1: RR as threads grow" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.2) / 0.5, 0, 1));
          P.setAttribute("opacity", e);
          b1.setAttribute("height", 120 * e);
          b1.setAttribute("y", 300 - 120 * e);
          b2.setAttribute("height", 74 * e);
          b2.setAttribute("y", 300 - 74 * e);
          v2.setAttribute("opacity", e > 0.8 ? 1 : 0);
          v2.textContent = "0.62×";
          note.setAttribute("opacity", clamp(e * 4 - 3, 0, 1));
          ctr.set([e > 0.5 ? "0.62×" : "—", "1", e > 0.8 ? "worse" : "—"]);
        }
      };
    });

  /* ============ scene 2 — the structure that makes it safe ============ */
  step("The structure that makes it safe: every example touches only a handful of the n weights.",
    "f(x) = sum of sparse terms; RCV1 rho=0.44 is the bad case",
    function (g) {
      var pts = [], r, c;
      for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) pts.push({ x: 100 + c * 80, y: 150 + r * 62 });
      var e1 = [0, 1, 5], e2 = [6, 7, 10, 11], e3 = [12, 13];
      var blobs = [
        { idx: e1, cx: 140, cy: 181, rx: 72, ry: 64, col: C.teal, on: 1 },
        { idx: e2, cx: 300, cy: 274, rx: 80, ry: 86, col: C.violet, on: 0 },
        { idx: e3, cx: 140, cy: 336, rx: 72, ry: 38, col: C.orange, on: 0 }
      ];
      var els = [], i;
      for (i = 0; i < blobs.length; i++) {
        els.push(S("ellipse", { cx: blobs[i].cx, cy: blobs[i].cy, rx: blobs[i].rx, ry: blobs[i].ry, fill: "none", stroke: blobs[i].col, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g));
      }
      var dots = [];
      for (i = 0; i < pts.length; i++) {
        var inE1 = e1.indexOf(i) >= 0;
        dots.push(S("circle", { cx: pts[i].x, cy: pts[i].y, r: 8, fill: inE1 ? C.teal : C.slate }, g));
      }
      TX(g, 100, 400, "weights x (hypergraph nodes)", { "font-size": 13, fill: C.dim });
      var tag = TX(g, 415, 306, "", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });
      tag.textContent = "x_e = (x0, x1, x5)";

      var R = S("g", { opacity: 0 }, g);
      TX(R, 560, 150, "f(x) = Σ f_e(x_e)", { "font-size": 24, fill: C.teal, "font-weight": 800 });
      TX(R, 560, 186, "each term f_e lives on", { "font-size": 15, fill: C.sub });
      TX(R, 560, 208, "one small slice of x", { "font-size": 15, fill: C.sub });
      TX(R, 560, 244, "RCV1: n = 47,236 weights", { "font-size": 15, fill: C.ink });
      TX(R, 560, 266, "rho = 0.44 — the bad case,", { "font-size": 15, fill: C.orange });
      TX(R, 560, 288, "and it still speeds up 3×", { "font-size": 15, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "weights, RCV1 features" },
        { x: 480, c: C.teal, label: "coordinates per update" },
        { x: 780, c: C.orange, label: "overlap rho, RCV1" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 3; i2++) els[i2].setAttribute("opacity", clamp(e * 4 - i2, 0, 1) * (blobs[i2].on ? 0.9 : 0.55));
          tag.setAttribute("opacity", clamp(e * 4 - 1.5, 0, 1));
          R.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          ctr.set([e > 0.4 ? "47,236" : "—", e > 0.6 ? "Ω, small" : "—", e > 0.8 ? "0.44" : "—"]);
        }
      };
    });

  /* ============ scene 3 — the lock-free loop ============ */
  step("The loop: sample, read stale, gradient, atomic add — collisions lose a few updates instead of corrupting memory.",
    "sample, stale read, atomic add - collisions lose updates",
    function (g) {
      S("rect", { x: 330, y: 108, width: 300, height: 36, rx: 6, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, g);
      var i;
      for (i = 1; i < 10; i++) S("line", { x1: 330 + i * 30, y1: 108, x2: 330 + i * 30, y2: 144, stroke: C.line, "stroke-width": 1 }, g);
      S("rect", { x: 540, y: 108, width: 30, height: 36, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 330, 102, "shared weights x", { "font-size": 13, fill: C.dim });
      var lanes = [
        { y: 200, name: "core 1", cell: 405, c: C.blue },
        { y: 270, name: "core 2", cell: 555, c: C.teal },
        { y: 340, name: "core 3", cell: 555, c: C.violet }
      ];
      var grps = [], k;
      for (k = 0; k < 3; k++) {
        var L = lanes[k];
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: L.y, width: 90, height: 30, rx: 6, fill: "#1a222c", stroke: L.c, "stroke-width": 1.5 }, grp);
        TX(grp, 105, L.y + 20, L.name, { "font-size": 13, fill: L.c, "text-anchor": "middle", "font-weight": 700 });
        S("path", { d: "M150 " + (L.y + 15) + " C 250 " + (L.y + 15) + " 300 140 " + (L.cell - 4) + " 126", fill: "none", stroke: L.c, "stroke-width": 2 }, grp);
        S("path", { d: "M" + (L.cell - 10) + " 130 L" + (L.cell - 2) + " 125 L" + (L.cell - 8) + " 121 Z", fill: L.c }, grp);
        grps.push(grp);
      }
      var col = S("g", { opacity: 0 }, g);
      S("circle", { cx: 555, cy: 126, r: 11, fill: "none", stroke: C.red, "stroke-width": 2.5 }, col);
      TX(col, 650, 131, "cores 2+3 hit x7: one write lost — harmless", { "font-size": 13, fill: C.red });
      TX(g, 60, 400, "Randomness replaces the schedule: no turn-taking, no lock, no waiting.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "locks needed" },
        { x: 480, c: C.blue, label: "coords written per update" },
        { x: 780, c: C.red, label: "collisions produce" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k2;
          for (k2 = 0; k2 < 3; k2++) grps[k2].setAttribute("opacity", clamp(e * 4 - k2, 0, 1));
          col.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
          ctr.set([e > 0.3 ? "0" : "—", e > 0.55 ? "|e| = Ω" : "—", e > 0.8 ? "noise" : "—"]);
        }
      };
    });

  /* ============ scene 4 — the theory: delay tau ============ */
  step("The theory: a core may read weights that are a few updates old - a delay tau. The analysis folds tau into the step size, and the convergence keeps the serial 1/k shape. But practice beats theory: even RCV1's bad-case overlap still speeds up 3x.",
    "delay tau enters the rate polynomially - still 1/k",
    function (g) {
      var i;
      TX(g, 60, 128, "the analysis: staleness = delay tau", { "font-size": 16, fill: C.sub });
      S("rect", { x: 60, y: 146, width: 480, height: 96, rx: 10, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 80, 174, "gamma = vartheta·eps·c / [2·L·M^2·Omega", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 80, 196, "· (1 + 6ρ·tau + 4·tau^2·Omega·sqrt(Delta))]", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 80, 222, "c: curvature · L: smoothness · M: grad bound · Omega/Delta/rho: sparsity", { "font-size": 11, fill: C.dim });
      TX(g, 60, 274, "E[f(x^k) - f*] <= eps once k passes a tau-dependent bound -", { "font-size": 14, fill: C.sub });
      TX(g, 60, 296, "the same 1/k shape as the serial run, constant bigger.", { "font-size": 14, fill: C.sub });
      TX(g, 60, 330, "tau stays small: a gradient is only a few updates old,", { "font-size": 14, fill: C.dim });
      TX(g, 60, 350, "because each term touches few coordinates.", { "font-size": 14, fill: C.dim });
      TX(g, 60, 388, "practice beats theory: RCV1 (rho=0.44, Delta=1.0) still gets 3x", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      S("line", { x1: 560, y1: 310, x2: 905, y2: 310, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 560, y1: 140, x2: 560, y2: 310, stroke: C.line, "stroke-width": 1.5 }, g);
      var ser = [], del = [];
      for (i = 0; i <= 24; i++) {
        var px = 562 + i * 14;
        ser.push(px + "," + (308 - 158 * (1 - Math.exp(-i * 0.22))));
        del.push(px + "," + (308 - 112 * (1 - Math.exp(-i * 0.10))));
      }
      S("polyline", { points: ser.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      S("polyline", { points: del.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.4, "stroke-dasharray": "6 4" }, g);
      TX(g, 575, 140, "- serial", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 575, 160, "-- delayed (tau)", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(g, 640, 336, "error vs iterations: same shape, slower constant", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "rate shape kept" },
        { x: 480, c: C.orange, label: "tau effect" },
        { x: 780, c: C.orange, label: "RCV1 speedup anyway" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "1/k" : "—", e > 0.55 ? "polynomial" : "—", e > 0.8 ? "3x" : "—"]);
        }
      };
    });
  /* ============ scene 5 — wall-clock, Figure 2 ============ */
  step("The scoreboard: 20 epochs on 10 cores. Hogwild! (teal) finishes RCV1 in 9.5 s where round-robin needs 61.8 s; on Netflix, 301.0 s vs 2569.1 s. On the 30 GB Jumbo matrix, Hogwild! runs under three hours - RR could not finish at all.",
    "Fig. 2 wall-clock: Hogwild! vs round-robin, 10 cores",
    function (g) {
      var i;
      TX(g, 60, 128, "seconds for 20 epochs, 10 cores - log scale", { "font-size": 16, fill: C.sub });
      var rows = [
        { name: "RCV1 SVM", hw: 9.5, rr: 61.8 },
        { name: "Netflix MC", hw: 301.0, rr: 2569.1 },
        { name: "KDD Cup MC", hw: 877.5, rr: 7139.0 },
        { name: "Abdomen cut", hw: 1181.4, rr: 7467.25 }
      ];
      var X = 250, SC = 430 / 4.0;
      var bH = [], bR = [], vH = [], vR = [];
      for (i = 0; i < 4; i++) {
        var y = 150 + i * 56;
        TX(g, 60, y + 12, rows[i].name, { "font-size": 14, fill: C.sub, "font-weight": 700 });
        bH.push(S("rect", { x: X, y: y, width: 0, height: 14, rx: 4, fill: C.teal, "fill-opacity": 0.85 }, g));
        bR.push(S("rect", { x: X, y: y + 20, width: 0, height: 14, rx: 4, fill: C.slate }, g));
        vH.push(TX(g, X + 8, y + 12, "", { "font-size": 12, fill: C.teal, "font-weight": 700 }));
        vR.push(TX(g, X + 8, y + 32, "", { "font-size": 12, fill: C.dim }));
      }
      TX(g, 60, 378, "Jumbo (30 GB synthetic, 2e9 entries): Hogwild! 9453.5 s - under three hours;", { "font-size": 14, fill: C.sub });
      TX(g, 60, 398, "RR could not finish. Train/test errors within a few percent everywhere.", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "RCV1: Hogwild! vs RR" },
        { x: 480, c: C.teal, label: "Netflix: Hogwild! vs RR" },
        { x: 780, c: C.orange, label: "Jumbo wall-clock" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.1) / 0.6, 0, 1)), i2;
          for (i2 = 0; i2 < 4; i2++) {
            var wH = Math.log10(rows[i2].hw) * SC * e;
            var wR = Math.log10(rows[i2].rr) * SC * e;
            bH[i2].setAttribute("width", Math.max(0, wH));
            bR[i2].setAttribute("width", Math.max(0, wR));
            vH[i2].setAttribute("x", X + wH + 8);
            vR[i2].setAttribute("x", X + wR + 8);
            vH[i2].textContent = e > 0.5 ? rows[i2].hw + " s" : "";
            vR[i2].textContent = e > 0.7 ? rows[i2].rr + " s" : "";
          }
          ctr.set([e > 0.6 ? "6.5x" : "—", e > 0.75 ? "8.5x" : "—", e > 0.9 ? "<3 h" : "—"]);
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Headline: lock-free parallelism delivers 3x even in the theory's worst case, over 4x on graph cuts where RR is twice as slow as one core, and 9x on DBLife - with zero locks and errors within a few percent of the locked baselines.",
    "3-9x on 10 cores, 0 locks - errors unchanged",
    function (g) {
      var i;
      TX(g, 60, 128, "speedup over the serial run, 10 cores", { "font-size": 16, fill: C.sub });
      var cards = [
        { x: 60, big: "3x", col: C.teal, name: "RCV1 SVM", note: "rho=0.44, Delta=1.0:", note2: "theory's bad case - still 3x" },
        { x: 360, big: ">4x", col: C.orange, name: "Abdomen cut", note: "RR is 2x slower", note2: "than a single core" },
        { x: 660, big: "9x", col: C.violet, name: "DBLife cut", note: "RR reaches 5x -", note2: "still behind Hogwild!" }
      ];
      for (i = 0; i < 3; i++) {
        var cd = cards[i];
        S("rect", { x: cd.x, y: 150, width: 250, height: 150, rx: 12, fill: "#141a21", stroke: cd.col, "stroke-width": 1.6 }, g);
        TX(g, cd.x + 125, 216, cd.big, { "font-size": 52, fill: cd.col, "text-anchor": "middle", "font-weight": 800 });
        TX(g, cd.x + 125, 248, cd.name, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, cd.x + 125, 272, cd.note, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        TX(g, cd.x + 125, 290, cd.note2, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 348, "matrix completion: near-linear - Netflix 301.0 s vs RR 2569.1 s; KDD Cup 877.5 s vs 7139.0 s", { "font-size": 14, fill: C.sub });
      TX(g, 60, 376, "with artificial delays, RR only catches up past ~1 ms per gradient (~1e6/hour)", { "font-size": 14, fill: C.dim });
      TX(g, 60, 404, "and never beats Hogwild! - locking pays only when gradients are extremely slow", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "speedup range" },
        { x: 480, c: C.blue, label: "cores (24 GB RAM)" },
        { x: 780, c: C.orange, label: "locks needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.3 ? "3-9x" : "—", e > 0.55 ? "10" : "—", e > 0.8 ? "0" : "—"]);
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
    TX(svg, 40, 54, "Hogwild!: SGD without locks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ten cores share one weight array and collide freely - sparse problems still speed up 3-9x", { "font-size": 17, fill: C.sub });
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