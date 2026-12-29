/* Adaptive Federated Optimization (FedAdam / FedYogi / FedAdagrad, ICLR 2021, arXiv 2003.00295)
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/fedadam-iclr2021.js"></script>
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
    blue: "#5aa7f0"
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

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - y2 + (y2 - y1));
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }

  /* ============ scene 1 — one FedOpt round ============ */
  step("FedOpt: clients run plain SGD and return deltas; the server applies the adaptive optimizer.",
    "Algorithm 1 — FedAvg is the special case where both optimizers are SGD with η = 1.",
    function (g) {
      TX(g, 60, 116, "One FedOpt round", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var srv = box(g, 390, 138, 180, 54, "server · x_t", C.teal, 15);
      var cxs = [170, 390, 610, 830], i;
      var cl = [], sub = [], down = [], up = [];
      for (i = 0; i < 4; i++) {
        cl.push(box(g, cxs[i] - 60, 370, 120, 70, "client " + (i + 1), C.blue, 13));
        sub.push(TX(g, cxs[i], 424, "SGD · E epochs", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      for (i = 0; i < 4; i++) {
        down.push(arrow(g, 455, 194, cxs[i] - 16, 362, C.blue));
        up.push(arrow(g, cxs[i] + 16, 362, 505, 194, C.orange));
      }
      var bl = TX(g, 240, 228, "broadcast x_t", { "font-size": 13.5, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var ul = TX(g, 716, 228, "Δ_i = x_i − x_t", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 468, "Clients keep no optimizer state — payload and memory exactly FedAvg's.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(srv, ease(clamp(t / 0.18, 0, 1)));
          for (i = 0; i < 4; i++) show(cl[i], ease(clamp((t - 0.12 - i * 0.05) / 0.16, 0, 1)));
          show(sub, ease(clamp((t - 0.3) / 0.2, 0, 1)));
          for (i = 0; i < 4; i++) show(down[i], ease(clamp((t - 0.3 - i * 0.06) / 0.14, 0, 1)));
          show(bl, ease(clamp((t - 0.32) / 0.2, 0, 1)));
          for (i = 0; i < 4; i++) show(up[i], ease(clamp((t - 0.56 - i * 0.06) / 0.14, 0, 1)));
          show(ul, ease(clamp((t - 0.58) / 0.2, 0, 1)));
          show(note, ease(clamp((t - 0.84) / 0.16, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — three second-moment rules ============ */
  step("The three methods differ only in the server-side second-moment rule; momentum and step are shared.",
    "Algorithm 2 — β₁ = 0.9, β₂ = 0.99; FedYogi's sign keeps v robust to outlier deltas.",
    function (g) {
      TX(g, 60, 116, "Three second-moment rules, one server", { "font-size": 17, "font-weight": 700, fill: C.ink });
      function card(x, col, head, fmla, l1, l2) {
        var b = box(g, x, 150, 230, 200, "", col);
        var h = TX(g, x + 115, 195, head, { "font-size": 16, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
        var f = TX(g, x + 115, 248, fmla, { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var a = TX(g, x + 115, 288, l1, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var c = TX(g, x + 115, 310, l2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        return [b, h, f, a, c];
      }
      var k1 = card(90, C.blue, "FedAdagrad", "v ← v + Δ²", "accumulates every", "squared delta, never forgets");
      var k2 = card(365, C.teal, "FedYogi", "v ← v − (1−β₂)Δ²·sign(v−Δ²)", "sign bounds each nudge —", "robust to outlier deltas");
      var k3 = card(640, C.orange, "FedAdam", "v ← β₂·v + (1−β₂)·Δ²", "exponential moving", "average of squared deltas");
      var sh = TX(g, 480, 400, "Shared:  m ← β₁m + (1−β₁)Δ_t    and    x ← x + η·m/(√v + τ)", { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 432, "β₁ = 0.9 · β₂ = 0.99 in experiments; clients only run plain SGD.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(k1, ease(clamp(t / 0.26, 0, 1)));
          show(k2, ease(clamp((t - 0.24) / 0.26, 0, 1)));
          show(k3, ease(clamp((t - 0.48) / 0.26, 0, 1)));
          show(sh, ease(clamp((t - 0.72) / 0.18, 0, 1)));
          show(note, ease(clamp((t - 0.86) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — the adaptive server step ============ */
  step("Per-coordinate scaling by √v lets rare coordinates take big steps when they finally move.",
    "Adaptivity τ: smaller means more aggressive; initialize v ≥ τ².",
    function (g) {
      TX(g, 60, 116, "One adaptive server step", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var fmla = TX(g, 480, 178, "x_{t+1}  =  x_t  +  η · m_t / (√v_t + τ)", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var rows = [
        { lab: "coordinate that moves often", col: C.blue, frac: 0.16, val: "small step", y: 262 },
        { lab: "rare coordinate, e.g. rare tag", col: C.teal, frac: 0.92, val: "big step", y: 322 }
      ];
      var bars = [], labs = [], vals = [], i;
      for (i = 0; i < 2; i++) {
        labs.push(TX(g, 320, rows[i].y + 6, rows[i].lab, { "font-size": 13.5, fill: rows[i].col, "text-anchor": "end", opacity: 0 }));
        vals.push(TX(g, 660, rows[i].y + 6, rows[i].val, { "font-size": 13.5, "font-weight": 700, fill: rows[i].col, "text-anchor": "start", opacity: 0 }));
        bars.push(S("rect", { x: 336, y: rows[i].y - 4, width: 0, height: 20, rx: 5, fill: rows[i].col, opacity: 0 }, g));
      }
      var note = TX(g, 480, 408, "τ floors the denominator: v near zero can't explode the step.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 436, "Smaller τ = more adaptive; τ = 10⁻³ works nearly everywhere (Fig 3).", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(fmla, ease(clamp(t / 0.3, 0, 1)));
          for (i = 0; i < 2; i++) {
            var e = ease(clamp((t - 0.34 - i * 0.18) / 0.2, 0, 1));
            show([labs[i], vals[i]], e);
            bars[i].setAttribute("opacity", e);
            bars[i].setAttribute("width", rows[i].frac * 300 * e);
          }
          show([note, note2], ease(clamp((t - 0.78) / 0.22, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — what the theory buys ============ */
  step("Convergence matches the best known nonconvex federated rate, with heterogeneity only in constants.",
    "Theorems 1–2, Corollaries 1–2 — σ² = σ_l² + 6Kσ_g²; η_l must decay, η stays fixed.",
    function (g) {
      TX(g, 60, 116, "What the theory buys you", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rb = box(g, 180, 148, 600, 62, "", C.teal);
      var rt = TX(g, 480, 186, "min ||∇f(x_t)||²  =  O(1/√(mKT))  +  variance terms", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      function tbox(x, head, col, l1, l2) {
        var b = box(g, x, 250, 300, 96, "", col);
        var h = TX(g, x + 150, 284, head, { "font-size": 14.5, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
        var a = TX(g, x + 150, 312, l1, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var c = TX(g, x + 150, 332, l2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        return [b, h, a, c];
      }
      var b1 = tbox(140, "More local steps K", C.blue, "purchase fewer communication rounds —", "useful until K ≈ O(T·σ_l²/σ_g²)");
      var b2 = tbox(520, "Decay η_l like 1/√T", C.orange, "client drift then vanishes;", "the server rate η stays fixed");
      var note = TX(g, 480, 396, "The dominant rate matches the best known nonconvex federated bound.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 424, "Heterogeneity σ_g enters only through the variance constant σ² = σ_l² + 6Kσ_g².", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([rb, rt], ease(clamp(t / 0.3, 0, 1)));
          show(b1, ease(clamp((t - 0.3) / 0.24, 0, 1)));
          show(b2, ease(clamp((t - 0.54) / 0.24, 0, 1)));
          show([note, note2], ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — ease of tuning ============ */
  step("Adaptive methods tolerate a wide range of client learning rates — far less tuning pain.",
    "Figure 2 heatmaps; Figure 12: best server η stays stable as η_l varies for adaptive methods.",
    function (g) {
      TX(g, 60, 116, "Ease of tuning: client η_l vs server η", { "font-size": 17, "font-weight": 700, fill: C.ink });
      function heat(x0, col, lab, sub, good) {
        var L = TX(g, x0 + 91, 152, lab, { "font-size": 14.5, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
        var dim = [], on = [], i, j;
        for (i = 0; i < 4; i++) {
          for (j = 0; j < 6; j++) {
            var hit = good[i][j] === 1;
            var r = S("rect", { x: x0 + j * 31, y: 170 + i * 31, width: 27, height: 27, rx: 4, fill: hit ? col : "#1a222c", stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
            if (hit) on.push(r); else dim.push(r);
          }
        }
        var axl = TX(g, x0 + 91, 320, "η_l →", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        var ayl = TX(g, x0 - 14, 240, "η", { "font-size": 12.5, fill: C.dim, "text-anchor": "end", opacity: 0 });
        var st = TX(g, x0 + 91, 346, sub, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        return { rest: [L, axl, ayl, st], dim: dim, on: on };
      }
      var hA = heat(170, C.blue, "FedAvgM — narrow ridge", "every η_l needs its own η", [
        [0, 0, 0, 0, 0, 0],
        [0, 0, 1, 1, 0, 0],
        [0, 0, 1, 1, 0, 0],
        [0, 0, 0, 0, 0, 0]
      ]);
      var hB = heat(590, C.teal, "FedAdam · FedYogi — wide plateau", "η barely matters", [
        [0, 1, 1, 1, 1, 0],
        [1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1],
        [0, 1, 1, 1, 1, 0]
      ]);
      var note = TX(g, 480, 400, "Wide good region = forgiving tuning (Fig 2); τ = 10⁻³ is near-optimal everywhere (Fig 3).", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 428, "Cross-device FL has no validation data: tuning used training loss on the last 100 rounds.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      function showHeat(h, t, d0) {
        show(h.rest, ease(clamp((t - d0) / 0.15, 0, 1)));
        show(h.dim, ease(clamp((t - d0 - 0.08) / 0.2, 0, 1)));
        show(h.on, ease(clamp((t - d0 - 0.3) / 0.25, 0, 1)));
      }
      return {
        update: function (t) {
          showHeat(hA, t, 0.04);
          showHeat(hB, t, 0.34);
          show([note, note2], ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Stack Overflow tag prediction: FedAdagrad 67.1 vs FedAvg 30.0 Recall@5 (×100).",
    "Table 1 — average validation over the last 100 rounds with tuned learning rates.",
    function (g) {
      TX(g, 60, 116, "Sparse gradients: adaptivity wins big", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 130, 150, "SO LR · Recall@5 ×100 (Table 1)", { "font-size": 13.5, fill: C.dim });
      var base = 400;
      var bars = [
        { x: 220, v: 67.1, c: C.teal, lab: "FedAdagrad", txt: "67.1" },
        { x: 350, v: 65.8, c: C.blue, lab: "FedAdam", txt: "65.8" },
        { x: 480, v: 30.0, c: C.orange, lab: "FedAvg", txt: "30.0" }
      ];
      var rects = [], vts = [], lbs = [], i;
      for (i = 0; i < bars.length; i++) {
        var b = bars[i];
        rects.push(S("rect", { x: b.x, y: base, width: 76, height: 0, rx: 4, fill: b.c, opacity: 0 }, g));
        vts.push(TX(g, b.x + 38, base - 10, "", { "font-size": 18, "font-weight": 800, fill: b.c, "text-anchor": "middle", opacity: 0 }));
        lbs.push(TX(g, b.x + 38, base + 26, b.lab, { "font-size": 14, "font-weight": 700, fill: b.c, "text-anchor": "middle", opacity: 0 }));
      }
      var ax = S("line", { x1: 150, y1: base, x2: 620, y2: base, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var cnt = makeCounters(g, [
        { x: 730, c: C.teal, label: "FedAdagrad" },
        { x: 870, c: C.orange, label: "FedAvg" }
      ]);
      var note = TX(g, 385, 470, "CIFAR-100: 52.5 vs 44.7 · EMNIST AE MSE×1000: 0.98 vs 6.47", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(ax, ease(clamp(t / 0.2, 0, 1)));
          for (i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - 0.15 - i * 0.14) / 0.25, 0, 1));
            var h = (bars[i].v / 70) * 230 * e;
            rects[i].setAttribute("opacity", e);
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", base - h);
            vts[i].setAttribute("opacity", e);
            vts[i].textContent = bars[i].txt;
            vts[i].setAttribute("y", base - h - 10);
            show(lbs[i], e);
          }
          var v = ease(clamp((t - 0.7) / 0.2, 0, 1));
          cnt.hide(v);
          if (v > 0) cnt.set([
            (67.1 * ease(clamp((t - 0.7) / 0.25, 0, 1))).toFixed(1),
            (30.0 * ease(clamp((t - 0.78) / 0.22, 0, 1))).toFixed(1)
          ]);
          show(note, ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var W = 960, H = 540;
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img",
      "aria-label": "FedAdam animated explainer" });
    el.innerHTML = "";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);

    var title = TX(svg, 40, 54, "FedAdam: adaptive federated optimization", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Server-side adaptive optimizers on averaged client deltas — same communication as FedAvg.", { "font-size": 17 });

    var groups = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: i === 0 ? "inline" : "none" }, svg);
      groups.push(g);
    }
    var insts = STEPS.map(function (s, i) { return s.build(groups[i]); });

    S("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    /* control bar (HTML) */
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px/1.4 sans-serif;color:#9aa8b6;";
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPause = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:#eef3f8;";
    var stepTx = document.createElement("span");
    stepTx.style.cssText = "color:#66737f;white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(stepTx);
    el.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = parseInt(new URLSearchParams(location.search).get("step"), 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    } catch (e) { /* no location */ }
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { /* no matchMedia */ }
    if (reduced) { playing = false; t = 1; }

    function renderScene() {
      for (var i = 0; i < groups.length; i++) groups[i].setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPause.textContent = playing ? "Pause" : "Play";
      insts[idx].update(clamp(t, 0, 1));
    }
    function frame(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx === STEPS.length - 1) { t = 1; playing = false; renderScene(); bPause.textContent = "Replay"; return; }
          idx++; t = 0;
        }
        insts[idx].update(clamp(t, 0, 1));
        footerTx.textContent = STEPS[idx].footer;
        capTx.textContent = STEPS[idx].caption;
        stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    function goto(i2) {
      idx = clamp(i2, 0, STEPS.length - 1);
      t = 0; last = 0; playing = true;
      if (reduced) { playing = false; t = 1; }
      renderScene();
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPause.addEventListener("click", function () {
      if (bPause.textContent === "Replay") { idx = 0; }
      playing = !playing; last = 0;
      if (!playing && t >= 1) t = 1;
      renderScene();
    });
    renderScene();
    return { destroy: function () { cancelAnimationFrame(raf); el.innerHTML = ""; } };
  }

  window.PaperAnim = { mount: mount };
})();