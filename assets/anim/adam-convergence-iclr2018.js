/* adam-convergence-iclr2018.js — animation for "On the Convergence of Adam and Beyond"
   Reddi, Kale, Kumar — ICLR 2018 (arXiv 1904.09237)
   5 scenes: EMA forgets -> hidden Gamma_t assumption -> 3-step counterexample
   -> AMSGrad max-fix + regret bound -> headline results. Engine from perceptual-losses. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — an optimizer that forgets ================= */
  step("Step 1: Adam scales every coordinate by 1/√v_t, where v_t is an exponential moving average of squared gradients. The EMA is what fixed Adagrad's vanishing learning rate — but it also FORGETS: gradients older than ~1/(1−β2) steps barely count.",
    "The EMA gives Adam a short memory: only recent gradients set the scale",
    function (g) {
      TX(g, 40, 124, "Adam = SGD + two exponential moving averages", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left: gradient sequence with rare big gradients */
      S("rect", { x: 46, y: 148, width: 400, height: 260, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 62, 176, "gradients g_t (one toy sequence)", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      var base = 380, vals = [10, 3, 3, 10, 3, 3, 10, 3, 3, 10, 3, 3];
      for (var i = 0; i < 12; i++) {
        var bx = 70 + i * 30, h = vals[i] * 14;
        S("rect", { x: bx, y: base - h, width: 18, height: h, rx: 3, fill: vals[i] === 10 ? C.orange : C.grey, opacity: vals[i] === 10 ? 0.95 : 0.8 }, g);
        TX(g, bx + 9, base + 16, String(i + 1), { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      }
            TX(g, 205, 216, "big, informative", { "font-size": 12, fill: C.orange, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 205, 232, "(only 1 in 3 steps)", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      /* right: sawtooth EMA */
      S("rect", { x: 470, y: 148, width: 444, height: 260, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 486, 176, "v_t = β₂·v_{t−1} + (1−β₂)·g_t²   (Eq. 1)", { "font-size": 13, "font-weight": 700, fill: C.sub });
      var path = [], vy = 360;
      for (var j = 0; j <= 120; j++) {
        var tt = j / 10, big = (Math.round(tt * 3) === 0 && j % 30 < 2);
        if (j % 30 === 0) vy = 210; else vy = Math.min(vy + 1.6, 360);
        path.push((j === 0 ? "M" : "L") + (490 + j * 3.4).toFixed(1) + " " + vy.toFixed(1));
      }
      S("path", { d: path.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 490, 432, "old big gradients fade → √v_t shrinks →", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      TX(g, 490, 452, "the next big g is divided by a smaller number", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    });

  /* ================= Scene 2 — the hidden assumption ================= */
  step("Step 2: Define Γ_t = √V_{t+1}/α_{t+1} − √V_t/α_t — the change in the inverse learning rate. For SGD and Adagrad Γ_t ⪰ 0 always. Adam's EMA can make it NEGATIVE: its learning rate can increase. Kingma & Ba's 2015 convergence proof silently assumed Γ_t ⪰ 0.",
    "The load-bearing assumption: Γ_t ⪰ 0 — Adam can violate it",
    function (g) {
      TX(g, 40, 124, "Two curves: non-increasing vs. growing learning rate", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* axes */
      var x0 = 80, y0 = 400, w = 560, h = 210;
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, x0 + w - 6, y0 + 20, "t", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, x0, y0 - h - 10, "learning rate", { "font-size": 12, fill: C.dim });
      /* Adagrad/SGD: monotone decreasing */
      var p1 = "";
      for (var i = 0; i <= 60; i++) { var x = x0 + i * (w / 60), y = y0 - h * 0.12 - (h * 0.75) / (1 + i * 0.22); p1 += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1); }
      S("path", { d: p1, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, x0 + 20, 170, "SGD / ADAGRAD: Γ_t ⪰ 0, never grows", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      /* Adam: decreasing overall but with upward spikes */
      var p2 = "";
      for (var j = 0; j <= 60; j++) {
        var x2 = x0 + j * (w / 60), base2 = y0 - h * 0.10 - (h * 0.62) / (1 + j * 0.16);
        var spike = (j % 20 > 14 && j % 20 < 19) ? h * 0.10 * Math.sin((j % 20 - 14) / 5 * Math.PI) : 0;
        p2 += (j === 0 ? "M" : "L") + x2.toFixed(1) + " " + (base2 - spike).toFixed(1);
      }
      S("path", { d: p2, fill: "none", stroke: C.red, "stroke-width": 3, "stroke-dasharray": "7 5" }, g);
      TX(g, x0 + 320, 170, "ADAM: Γ_t can go NEGATIVE", { "font-size": 13, fill: C.red, "font-weight": 700 });
      /* right: struck assumption card */
      S("rect", { x: 676, y: 150, width: 240, height: 250, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 692, 182, "Original proof (2015)", { "font-size": 14, "font-weight": 800, fill: C.ink });
      TX(g, 692, 212, "assumes Γ_t ⪰ 0", { "font-size": 14, fill: C.sub });
      S("line", { x1: 692, y1: 207, x2: 848, y2: 207, stroke: C.red, "stroke-width": 2.5 }, g);
      TX(g, 692, 244, "Theorem 2:", { "font-size": 13.5, "font-weight": 700, fill: C.orange });
      TX(g, 692, 266, "for ANY β₁ < √β₂", { "font-size": 13, fill: C.sub });
      TX(g, 692, 286, "(e.g. 0.9 < √0.999): a convex", { "font-size": 13, fill: C.sub });
      TX(g, 692, 306, "problem defeats Adam —", { "font-size": 13, fill: C.sub });
      TX(g, 692, 326, "ε does not help (Thm 6).", { "font-size": 13, fill: C.sub });
      TX(g, 80, 452, "Momentum, constant β₁, or an ε term cannot repair it — the condition β₁ < √β₂ is benign and always true in practice.", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    });

  /* ================= Scene 3 — the 3-step counterexample ================= */
  step("Step 3: On F = [−1,1] take f_t(x) = Cx when t mod 3 = 1, else −x, with C > 2 and β₂ = 1/(1+C²). The optimum is x = −1. The rare gradient C gets divided by a √v inflated by itself and cancelled; the two small −1 gradients push ADAM to x = +1 — the WORST point. Theorem 1: its average regret never vanishes.",
    "ADAM provably converges to the worst point; the regret bound R_T/T ↛ 0",
    function (g) {
      TX(g, 40, 124, "A one-dimensional problem that defeats Adam", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* gradient train */
      var gx = 70, gy = 190;
      for (var i = 0; i < 9; i++) {
        var big = i % 3 === 0;
        S("circle", { cx: gx + i * 46, cy: gy, r: big ? 13 : 7, fill: big ? C.orange : C.grey }, g);
        TX(g, gx + i * 46, gy + 4.5, big ? "C" : "−1", { "font-size": big ? 12 : 10.5, fill: big ? C.bg : C.sub, "font-weight": 700, "text-anchor": "middle" });
        if (i < 8) { S("line", { x1: gx + i * 46 + (big ? 15 : 9), y1: gy, x2: gx + (i + 1) * 46 - (big || (i + 1) % 3 === 0 ? 15 : 9), y2: gy, stroke: C.dim, "stroke-width": 1.5 }, g); }
      }
      TX(g, 450, 148, "f_t(x) = Cx  (t mod 3 = 1)   else  −x        C > 2", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(g, 450, 170, "big C arrives once per 3 steps, cancelled by √v ≈ C", { "font-size": 12.5, fill: C.orange });
      /* number line */
      var y = 300, xa = 130, xb = 830;
      S("line", { x1: xa, y1: y, x2: xb, y2: y, stroke: C.dim, "stroke-width": 2 }, g);
      arrowHead(xa, y, "l", C.dim, g); arrowHead(xb, y, "r", C.dim, g);
      TX(g, xa, y + 26, "−1  (optimum)", { "font-size": 13.5, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      TX(g, xb, y + 26, "+1  (worst point)", { "font-size": 13.5, fill: C.red, "font-weight": 700, "text-anchor": "middle" });
      TX(g, (xa + xb) / 2, y - 12, "x ∈ [−1, 1]", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      /* AMSGrad track: marches left */
      S("path", { d: "M " + (xb - 20) + " " + (y - 42) + " C " + (xb - 200) + " " + (y - 92) + ", " + (xa + 200) + " " + (y - 92) + ", " + (xa + 24) + " " + (y - 42), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      arrowHead(xa + 24, y - 42, "l", C.teal, g);
      TX(g, 150, 282, "AMSGRAD: regret → 0, iterate → −1", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      /* ADAM track: stuck at +1 with two small rightward pushes */
      S("path", { d: "M " + (xb - 60) + " " + (y - 104) + " L " + (xb - 8) + " " + (y - 104), fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      arrowHead(xb - 8, y - 104, "r", C.red, g);
      TX(g, 560, 358, "ADAM: two small −1 gradients win → stuck at +1", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
      TX(g, 130, 400, "Induction in the appendix: x_t > 0 for all t and x_{3t+1} = 1 — Adam never even approaches the optimum.", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 130, 424, "Theorem 3: the same failure happens in the stochastic setting (large gradient with small probability).", { "font-size": 13, fill: C.sub });
    });

  /* ================= Scene 4 — the one-line fix ================= */
  step("Step 4: AMSGrad changes ONE line: keep v̂_t = max(v̂_{t−1}, v_t) and normalize by √v̂_t. The step size can never increase, so Γ_t ⪰ 0 returns for any constant β₂. Theorem 4: data-dependent regret O(√T) that beats SGD's O(√dT) when per-coordinate gradients are small — same time and space as Adam.",
    "v̂_t = max(v̂_{t−1}, v_t): long-term memory for free",
    function (g) {
      TX(g, 40, 124, "The fix: freeze the denominator at its peak", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* code card */
      S("rect", { x: 46, y: 148, width: 380, height: 190, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 64, 178, "v_t  = β₂·v_{t−1} + (1−β₂)·g_t²      (as Adam)", { "font-size": 13, fill: C.sub });
      TX(g, 64, 208, "v̂_t = max(v̂_{t−1}, v_t)             ← the fix", { "font-size": 14, fill: C.teal, "font-weight": 800 });
      TX(g, 64, 238, "x_{t+1} = Π( x_t − α_t·m_t / √v̂_t )", { "font-size": 13.5, fill: C.ink });
      TX(g, 64, 274, "vs. Adam: rate grows when v_t shrinks (bad)", { "font-size": 12.5, fill: C.red });
      TX(g, 64, 296, "vs. Adagrad: rate always shrinks (slow)", { "font-size": 12.5, fill: C.orange });
      TX(g, 64, 318, "AMSGrad: rate holds; a big future g raises v̂", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      /* chart: v_t sawtooth vs v̂_t staircase */
      S("rect", { x: 452, y: 148, width: 462, height: 190, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var x0 = 476, yb = 300, w = 410;
      S("line", { x1: x0, y1: yb, x2: x0 + w, y2: yb, stroke: C.dim, "stroke-width": 1.5 }, g);
      var pv = "", ph = "", vt = 190, vhat = 190;
      for (var j = 0; j <= 100; j++) {
        var x = x0 + j * (w / 100);
        if (j % 25 === 0) { vt = 190 + (j / 25) * 14; vhat = Math.min(vhat, vt); }
        else { vt = Math.min(vt + 1.5, 278); }
        pv += (j === 0 ? "M" : "L") + x.toFixed(1) + " " + vt.toFixed(1);
        ph += (j === 0 ? "M" : "L") + x.toFixed(1) + " " + vhat.toFixed(1);
      }
      S("path", { d: pv, fill: "none", stroke: C.blue, "stroke-width": 2.2, "stroke-dasharray": "5 4" }, g);
      S("path", { d: ph, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 620, 208, "v̂_t (running max)", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 620, 250, "v_t (Adam, decays)", { "font-size": 12.5, fill: C.blue });
      TX(g, 476, 320, "t →", { "font-size": 11.5, fill: C.dim });
      /* theorem strip */
      S("rect", { x: 46, y: 356, width: 868, height: 74, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 64, 384, "Theorem 4:  R_T ≤ data-dependent bound = O(√T) — beats SGD's O(√dT) when per-coordinate gradients are small.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(g, 64, 410, "Alternative ADAMNC (Thm 5): keep Adam, schedule β₂ₜ upward — with β₂ₜ = 1 − 1/t it becomes momentum-Adagrad.", { "font-size": 13, fill: C.sub });
    });

  /* ================= Scene 5 — headline results ================= */
  step("Step 5: On the synthetic problem Adam's average regret stalls and its iterate locks at +1 while AMSGrad's regret vanishes and reaches −1 (Fig. 1). On MNIST logistic regression, a 1-hidden-layer ReLU net, and CIFAR-10 with CIFARNET, AMSGrad wins train AND test loss and is more robust to hyperparameters (Fig. 2).",
    "Provably converges — and in practice matches or beats Adam",
    function (g) {
      TX(g, 40, 124, "Results: theory confirmed on synthetic + real problems", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* mini Fig1: regret curves */
      S("rect", { x: 46, y: 146, width: 420, height: 180, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 62, 172, "Fig. 1 — average regret R_t/t (synthetic)", { "font-size": 13, "font-weight": 700, fill: C.sub });
      var x0 = 80, yb = 296;
      S("line", { x1: x0, y1: yb, x2: x0 + 360, y2: yb, stroke: C.dim, "stroke-width": 1.2 }, g);
      var pa = "", pm = "";
      for (var i = 0; i <= 60; i++) {
        var x = x0 + i * 6;
        pa += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + (196 + 58 / (1 + i * 0.12)).toFixed(1);
        pm += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + (yb - 6 - 84 / (1 + i * 0.28)).toFixed(1);
      }
      S("path", { d: pa, fill: "none", stroke: C.blue, "stroke-width": 2.4, "stroke-dasharray": "6 4" }, g);
      S("path", { d: pm, fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      TX(g, 330, 240, "ADAM: stalls ↛ 0", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(g, 330, 268, "AMSGRAD → 0", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 80, 316, "iterate: ADAM → +1 (worst)  ·  AMSGRAD → −1 (optimum)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      /* mini Fig2: loss curves */
      S("rect", { x: 490, y: 146, width: 424, height: 180, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 506, 172, "Fig. 2 — train/test loss (MNIST + CIFAR-10)", { "font-size": 13, "font-weight": 700, fill: C.sub });
      var x1 = 524;
      S("line", { x1: x1, y1: yb, x2: x1 + 366, y2: yb, stroke: C.dim, "stroke-width": 1.2 }, g);
      var qa = "", qm = "";
      for (var j = 0; j <= 60; j++) {
        var x2 = x1 + j * 6.1;
        qa += (j === 0 ? "M" : "L") + x2.toFixed(1) + " " + (198 + 66 / (1 + j * 0.16)).toFixed(1);
        qm += (j === 0 ? "M" : "L") + x2.toFixed(1) + " " + (yb - 8 - 70 / (1 + j * 0.15)).toFixed(1);
      }
      S("path", { d: qa, fill: "none", stroke: C.blue, "stroke-width": 2.4, "stroke-dasharray": "6 4" }, g);
      S("path", { d: qm, fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      TX(g, 760, 244, "ADAM", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(g, 760, 224, "AMSGRAD", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 524, 316, "lower train AND test loss · robust to α, β₂", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      /* headline tiles */
      var tiles = [
        ["Convergence", "Adam provably fails; AMSGrad provably converges (Thm 1-4)"],
        ["One line", "v̂ = max(v̂_prev, v) — zero extra time or memory"],
        ["In practice", "matches or beats Adam on MNIST + CIFAR-10"]
      ];
      for (var k = 0; k < 3; k++) {
        var tx = 46 + k * 296;
        S("rect", { x: tx, y: 348, width: 280, height: 84, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
        TX(g, tx + 16, 376, tiles[k][0], { "font-size": 14.5, "font-weight": 800, fill: C.teal });
        TX(g, tx + 16, 400, tiles[k][1].slice(0, 38), { "font-size": 12, fill: C.sub });
        if (tiles[k][1].length > 38) TX(g, tx + 16, 418, tiles[k][1].slice(38), { "font-size": 12, fill: C.sub });
      }
    });

  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "On the Convergence of Adam and Beyond", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Reddi, Kale, Kumar — ICLR 2018 — Adam forgets; AMSGrad remembers the peak of v", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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