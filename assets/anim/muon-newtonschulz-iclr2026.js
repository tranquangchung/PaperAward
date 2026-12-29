/* assets/anim/muon-newtonschulz-iclr2026.js - animated explainer for
   Convergence of Muon with Newton-Schulz (ICLR 2026, Kim & Oh)
   Shared engine lineage.
 * Usage: <script src="assets/anim/muon-newtonschulz-iclr2026.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

/* scenes for assets/anim/muon-newtonschulz-iclr2026.js - 5 scenes */

function mnCard(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a21",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function mnChip(g, x, y, w, txt, col, size) {
  S("rect", { x: x, y: y, width: w, height: 26, rx: 13, fill: col, opacity: 0.16 }, g);
  return TX(g, x + w / 2, y + 18, txt, { "font-size": size || 13, "font-weight": 700,
    fill: col, "text-anchor": "middle" });
}

/* ============ scene 1 - one Muon iteration ============ */
step(
  "Muon keeps SGD-with-momentum's skeleton and changes one thing: the update direction is orthogonalized. Each iteration averages the batch gradient, folds it into momentum Mt, scales it into the unit ball, runs q Newton-Schulz steps, and steps against the result.",
  "Gradient -> momentum -> scale -> Newton-Schulz x q -> step: every operation is a matrix multiplication",
  function (g) {
    var boxes = [
      { t: "1 - batch gradient", d: ["Gt = mean of grad f", "on a mini-batch"], c: C.sub },
      { t: "2 - momentum", d: ["Mt = b Mt-1 + Gt", "smooths the noise"], c: C.sub },
      { t: "3 - scale", d: ["X0 = Mt / at", "at = max{1, ||Mt||F}"], c: C.sub },
      { t: "4 - Newton-Schulz", d: ["X <- pk(X XT) X", "q steps, only matmuls"], c: C.teal },
      { t: "5 - step", d: ["Wt = Wt-1 - eta Ot", "Ot: near-orthogonal"], c: C.blue }
    ];
    var cards = [];
    for (var i = 0; i < 5; i++) {
      var x = 40 + i * 180;
      var b = mnCard(g, x, 140, 164, 128, C.line);
      cards.push(b);
      TX(g, x + 12, 168, boxes[i].t, { "font-size": 14, "font-weight": 800, fill: boxes[i].c });
      TX(g, x + 12, 198, boxes[i].d[0], { "font-size": 13, fill: C.ink });
      TX(g, x + 12, 222, boxes[i].d[1], { "font-size": 12, fill: C.dim });
      if (i < 4) arrow(g, x + 166, 204, x + 178, 204, C.gray);
    }
    mnChip(g, 40 + 3 * 180, 292, 220, "the only new geometry", C.teal);
    var note = TX(g, 40, 350, "orthogonalizing means: all singular directions of the update move at comparable scale", { "font-size": 15, fill: C.sub });
    return {
      update: function (t) {
        var e = t * 5.6;
        for (var i = 0; i < 5; i++) {
          var on = clamp(e - i, 0, 1);
          cards[i].setAttribute("stroke", on >= 1 ? boxes[i].c : C.line);
          cards[i].setAttribute("opacity", 0.45 + 0.55 * on);
        }
        note.setAttribute("opacity", clamp(e - 4.2, 0, 1));
      }
    };
  });

/* ============ scene 2 - NS drives singular values to 1 ============ */
step(
  "One Newton-Schulz step multiplies X by a polynomial of XX transposed. Singular vectors never move; singular values are pulled toward 1, so XX transposed approaches the projector. In the toy case the residual delta0 = 0.5 contracts as delta to the power kappa+1 each step.",
  "Lemma 3: one step contracts the residual as delta(j+1) <= delta(j)^(kappa+1) - doubly exponential in q",
  function (g) {
    /* left: singular-value bars for toy sigma = {0.5, 0.9} */
    mnCard(g, 40, 116, 400, 276);
    TX(g, 60, 144, "toy momentum: singular values {0.5, 0.9}", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 60, 166, "pulled toward 1 - directions untouched", { "font-size": 12, fill: C.dim });
    var base = 340, scale = 140;
    var states = [
      { s: [0.5, 0.9], d: "delta = 0.5" },
      { s: [0.86, 0.99], d: "delta <= 0.5^3 = 0.125" },
      { s: [0.98, 1.0], d: "delta <= 0.125^3 ~= 0.002" },
      { s: [1.0, 1.0], d: "delta <= 0.002^3 ~= 8e-9" }
    ];
    var bars = [];
    for (var k = 0; k < 2; k++) {
      bars.push(S("rect", { x: 80 + k * 70, y: base, width: 60, height: 0, rx: 4,
        fill: k ? C.teal : C.blue }, g));
      TX(g, 80 + k * 70 + 30, base + 20, k ? "sigma2" : "sigma1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    }
    S("line", { x1: 60, y1: base - scale, x2: 360, y2: base - scale, stroke: C.orange,
      "stroke-width": 1.5, "stroke-dasharray": "6 5" }, g);
    TX(g, 364, base - scale + 5, "1", { "font-size": 12, fill: C.orange });
    var dLbl = TX(g, 60, 384, "", { "font-size": 14, "font-weight": 700, fill: C.teal });
    var qLbl = TX(g, 240, 240, "", { "font-size": 13, fill: C.sub });
    /* right: contraction ladder */
    mnCard(g, 480, 116, 440, 260, C.teal);
    TX(g, 500, 146, "residual contraction (kappa = 2)", { "font-size": 15, "font-weight": 800, fill: C.teal });
    var rows = ["step 0   delta = 0.5", "step 1   delta <= 0.5^3 = 0.125",
      "step 2   delta <= 0.125^3 ~= 0.002", "step 3   delta <= 0.002^3 ~= 8e-9"];
    var rowEls = [];
    for (var r = 0; r < 4; r++) {
      rowEls.push(TX(g, 500, 186 + r * 34, rows[r], { "font-size": 15, "font-weight": 600, fill: r === 3 ? C.teal : C.ink }));
    }
    TX(g, 500, 330, "3 matmul sweeps -> essentially orthogonal", { "font-size": 13, fill: C.sub });
    return {
      update: function (t) {
        var e = t * 3.99;
        var i0 = Math.min(3, Math.floor(e));
        var f = ease(clamp(e - i0, 0, 1));
        var a = states[i0], b = states[Math.min(3, i0 + 1)];
        for (var k = 0; k < 2; k++) {
          var v = a.s[k] + (b.s[k] - a.s[k]) * f;
          bars[k].setAttribute("height", v * scale);
          bars[k].setAttribute("y", base - v * scale);
        }
        dLbl.textContent = "residual: " + a.d;
        qLbl.textContent = "after " + i0 + " NS steps";
        for (var r = 0; r < 4; r++) rowEls[r].setAttribute("opacity", clamp(e - r + 0.4, 0, 1));
      }
    };
  });

/* ============ scene 3 - chi_q -> 1 doubly exponentially ============ */
step(
  "Theorem 2 turns the contraction into a rate penalty. The convergence bound of Theorem 1 carries a factor chi_q = 1 / (1 - eps_q), and eps_q is at most delta0 raised to (kappa+1) to the q. Plotted for delta0 = 0.5, the penalty is already within a percent of exact SVD after two or three steps.",
  "chi_q <= [1 - delta0^((kappa+1)^q)]^(-1/2): the gap to exact SVD vanishes doubly exponentially in q",
  function (g) {
    var x0 = 110, y0 = 330, w = 700, h = 190;
    S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 1.5 }, g);
    /* y: chi from 1.0 (bottom) to 1.20 (top) */
    for (var yv = 1.0; yv <= 1.201; yv += 0.05) {
      var yy = y0 - (yv - 1.0) / 0.2 * h;
      TX(g, x0 - 12, yy + 4, yv.toFixed(2), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      if (yv > 1.0) S("line", { x1: x0, y1: yy, x2: x0 + w, y2: yy, stroke: C.line,
        "stroke-width": 0.5, opacity: 0.5 }, g);
    }
    TX(g, x0 + w, y0 + 42, "number of Newton-Schulz steps  q", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
    var chi = { 1: [1.155, 1.033, 1.002], 2: [1.069, 1.001, 1.0], 3: [1.033, 1.0, 1.0] };
    var cols = { 1: C.orange, 2: C.teal, 3: C.purple };
    var curves = [];
    for (var kap = 1; kap <= 3; kap++) {
      var pts = [], dots = [];
      for (var q = 1; q <= 3; q++) {
        var px = x0 + 90 + (q - 1) * 250;
        var py = y0 - clamp(chi[kap][q - 1] - 1.0, 0, 0.2) / 0.2 * h;
        pts.push(px + "," + py);
        dots.push(dot(g, px, py, 5, cols[kap]));
        TX(g, px, py - 12 + (kap === 3 && q === 3 ? 32 : 0), chi[kap][q - 1].toFixed(3), { "font-size": 12, "font-weight": 700,
          fill: cols[kap], "text-anchor": "middle" });
      }
      var pl = S("polyline", { points: pts.join(" "), fill: "none", stroke: cols[kap],
        "stroke-width": 2.5 }, g);
      curves.push([pl, dots]);
    }
    /* legend, top-right */
    var leg = [[C.orange, "kappa = 1"], [C.teal, "kappa = 2"], [C.purple, "kappa = 3"]];
    leg.forEach(function (L, i) {
      dot(g, 660, 128 + i * 24, 5, L[0]);
      TX(g, 674, 132 + i * 24, L[1], { "font-size": 13, "font-weight": 700, fill: L[0] });
    });
    /* q tick labels */
    for (var q = 1; q <= 3; q++) {
      TX(g, x0 + 90 + (q - 1) * 250, y0 + 20, "q = " + q, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    }
    S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.red, "stroke-width": 2 }, g);
    TX(g, x0 + 12, y0 - 10, "exact SVD: chi_q = 1", { "font-size": 13, "font-weight": 700, fill: C.red });
    return {
      update: function (t) {
        var e = t * 3.4;
        curves.forEach(function (cv, i) {
          var f = clamp(e - i * 0.5, 0, 1);
          cv[0].setAttribute("opacity", f);
          cv[1].forEach(function (d, j) { d.setAttribute("opacity", clamp(f * 3 - j, 0, 1)); });
        });
      }
    };
  });

/* ============ scene 4 - wall-clock race on GPT-2 (1.3B) ============ */
step(
  "Table 7 runs a GPT-2-based 1.3B model on FineWeb and records train loss at fixed wall-clock times. At 1800 s the q = 2 variant is already at 0.5898 while SGD-M sits at 4.2812 and exact-SVD Muon has barely moved; by 3600 s it reaches 0.0349.",
  "Same iterations of quality, a fraction of the seconds: NS steps are pure GEMM, which GPUs eat for breakfast",
  function (g) {
    var methods = [
      { n: "SGD-M", c: C.blue }, { n: "Muon(SVD)", c: C.purple },
      { n: "Muon(q=1)", c: C.orange }, { n: "Muon(q=2)", c: C.teal }, { n: "Muon(q=3)", c: C.red }
    ];
    var groups = [
      { t: "train loss at 1800 s", v: [4.2812, 7.9340, 1.0781, 0.5898, 1.2188], y: 150 },
      { t: "train loss at 3600 s", v: [2.4219, 7.6400, 0.1338, 0.0349, 0.1201], y: 292 }
    ];
    var lx = 160, maxW = 640;
    function wOf(v) { return clamp((Math.log(v) / Math.LN10 + 1.6) / 2.7, 0.02, 1) * maxW; }
    TX(g, lx, 118, "log scale - shorter is better", { "font-size": 12, fill: C.dim });
    var barEls = [], labEls = [];
    groups.forEach(function (gr) {
      TX(g, 40, gr.y - 12, gr.t, { "font-size": 15, "font-weight": 800, fill: C.ink });
      gr.v.forEach(function (v, i) {
        var y = gr.y + i * 22;
        TX(g, lx - 10, y + 12, methods[i].n, { "font-size": 12, "font-weight": 700,
          fill: methods[i].c, "text-anchor": "end" });
        barEls.push(S("rect", { x: lx, y: y, width: 0, height: 15, rx: 3, fill: methods[i].c }, g));
        var tl = TX(g, lx + wOf(v) + 8, y + 12, String(v), { "font-size": 12, "font-weight": 700, fill: C.sub });
        labEls.push([tl, wOf(v)]);
      });
    });
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.4, 0, 1));
        barEls.forEach(function (b, i) {
          b.setAttribute("width", labEls[i][1] * e);
        });
        labEls.forEach(function (p, i) {
          p[0].setAttribute("x", lx + p[1] * e + 8);
          p[0].setAttribute("opacity", clamp(e * 1.6 - 0.6, 0, 1));
        });
      }
    };
  });

/* ============ scene 5 - rank dependence ============ */
step(
  "The last ablation varies a monitored layer's effective rank r from 16 to 216 and tracks the epoch-averaged nuclear norm of the gradient. SGD-momentum grows with rank - slope omega about 0.29 - while Muon variants stay nearly flat, and after dividing by the square root of r, Muon(NS) falls fastest.",
  "The sqrt(r) penalty in the theorems is real: orthogonalizing momentum removes it",
  function (g) {
    var x0 = 120, y0 = 330, w = 520, h = 190;
    S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, x0, y0 - h - 12, "log-log: nuclear norm of the gradient vs rank r", { "font-size": 12, fill: C.dim });
    var ranks = [16, 32, 64, 128, 216];
    ranks.forEach(function (rk, i) {
      var px = x0 + 40 + i * (w - 80) / 4;
      TX(g, px, y0 + 20, String(rk), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    });
    TX(g, x0 + w + 6, y0 + 5, "r", { "font-size": 12, fill: C.dim });
    /* schematic log-log lines with the measured raw slopes; y grows upward */
    var lines = [
      { ys: [300, 276, 252, 228, 210], c: C.blue, n: "SGD-M  +0.29" },
      { ys: [262, 259, 256, 253, 250], c: C.orange, n: "Muon(SVD)  +0.10" },
      { ys: [212, 232, 252, 272, 292], c: C.teal, n: "Muon(NS)  -0.11" }
    ];
    var pls = [];
    lines.forEach(function (ln) {
      var pts = ln.ys.map(function (yy, i) {
        return (x0 + 40 + i * (w - 80) / 4) + "," + yy;
      });
      pls.push(S("polyline", { points: pts.join(" "), fill: "none", stroke: ln.c, "stroke-width": 2.5 }, g));
    });
    /* legend row under the axis */
    lines.forEach(function (ln, i) {
      TX(g, 140 + i * 185, 372, ln.n, { "font-size": 12, "font-weight": 700, fill: ln.c });
    });
    mnCard(g, 700, 140, 220, 150, C.line);
    TX(g, 716, 168, "after / sqrt(r)", { "font-size": 14, "font-weight": 800, fill: C.ink });
    TX(g, 716, 196, "SGD-M     -0.21", { "font-size": 12, fill: C.blue });
    TX(g, 716, 218, "Muon(SVD)  -0.40", { "font-size": 12, fill: C.orange });
    TX(g, 716, 240, "Muon(NS)   -0.61", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 716, 268, "normalized log-log slopes", { "font-size": 11, fill: C.dim });
    var take = TX(g, 40, 392, "Muon flattens the growth with rank - the deterministic sqrt(r) factor is gone", { "font-size": 15, "font-weight": 700, fill: C.ink });
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.6, 0, 1));
        pls.forEach(function (p, i) {
          p.setAttribute("opacity", clamp(e * 2 - i * 0.4, 0, 1));
        });
        take.setAttribute("opacity", clamp(e * 1.5 - 0.7, 0, 1));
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
    TX(svg, 40, 54, "MUON, PROVEN: WHY NEWTON-SCHULZ STEPS CONVERGE", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Why q matmul sweeps orthogonalize momentum - and why that beats SVD in wall-clock", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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