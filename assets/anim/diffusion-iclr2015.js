/* diffusion-icml2015 — animated explainer: Deep Unsupervised Learning using
 * Nonequilibrium Thermodynamics (Sohl-Dickstein, Weiss, Maheswaranathan,
 * Ganguli — ICML 2015). PaperAward site. Vanilla JS + inline SVG, no
 * libraries. Same engine/style as assets/anim/ddim-iclr2021.js.
 * Usage: <script src="assets/anim/diffusion-icml2015.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }

  /* seeded PRNG so every snapshot shows identical frames */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* shared 2-d point sets: swiss roll <-> identity-covariance Gaussian */
  var NP = 130, ROLL = [], GAUSS = [];
  (function () {
    var R = rng(1234), i, mx = 0;
    for (i = 0; i < NP; i++) {
      var th = 1.5 * Math.PI + R() * 2 * Math.PI;
      ROLL.push([th * Math.cos(th), th * Math.sin(th)]);
    }
    for (i = 0; i < NP; i++) mx = Math.max(mx, Math.abs(ROLL[i][0]), Math.abs(ROLL[i][1]));
    for (i = 0; i < NP; i++) { ROLL[i][0] = ROLL[i][0] / mx * 150; ROLL[i][1] = ROLL[i][1] / mx * 150; }
    for (i = 0; i < NP; i++) {
      var u1 = Math.max(R(), 1e-9), u2 = R();
      var rad = Math.sqrt(-2 * Math.log(u1)) * 60;
      GAUSS.push([rad * Math.cos(2 * Math.PI * u2), rad * Math.sin(2 * Math.PI * u2)]);
    }
  })();

  /* ================= Scene 1 — forward diffusion: data -> noise ================= */
  step("Step 1: The forward process is fixed - no learning. Each step shrinks the state by sqrt(1-beta_t) and adds small Gaussian noise, so the swiss roll (Fig. 1, top row) flows into the identity-covariance Gaussian pi.",
    "Fig. 1 top row: forward trajectory q(x^0...x^T) - every transition is analytic, giving closed-form training targets",
    function (g) {
      TX(g, 40, 124, "Forward diffusion: destroy structure one small step at a time", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var cx = 480, cy = 292, pts = [];
      for (var i = 0; i < NP; i++)
        pts.push(S("circle", { cx: cx, cy: cy, r: 3, fill: C.teal, opacity: 0.85 }, g));
      /* progress track */
      S("line", { x1: 140, y1: 458, x2: 820, y2: 458, stroke: C.line, "stroke-width": 3 }, g);
      var mark = S("circle", { cx: 140, cy: 458, r: 7, fill: C.teal }, g);
      TX(g, 140, 440, "t = 0: data  q(x^0)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 820, 440, "t = T: noise  pi = N(0, I)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var tTx = TX(g, 480, 486, "", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var s = sub(t, 0.05, 0.85);
        for (var i = 0; i < NP; i++) {
          pts[i].setAttribute("cx", cx + lerp(ROLL[i][0], GAUSS[i][0], s));
          pts[i].setAttribute("cy", cy + lerp(ROLL[i][1], GAUSS[i][1], s));
          pts[i].setAttribute("fill", s > 0.55 ? C.blue : C.teal);
        }
        mark.setAttribute("cx", lerp(140, 820, s));
        tTx.textContent = "step t = " + Math.round(s * 40) + " of 40 (swiss-roll experiment uses T = 40)";
      } };
    });

  /* ================= Scene 2 — learned reverse: noise -> data ================= */
  step("Step 2: The generative model runs the same chain backwards. Starting from pi, learned transitions p(x^(t-1)|x^t) = N(f_mu(x^t,t), f_Sigma(x^t,t)) pull noise back into the data distribution (Fig. 1, middle row); the red arrows are the drift f_mu - x.",
    "Fig. 1 middle+bottom rows: trained reverse trajectory and its drift term - one simple learned step at a time",
    function (g) {
      TX(g, 40, 124, "Reverse process: learned steps pull noise back into data", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var cx = 480, cy = 282, pts = [], arrows = [];
      for (var i = 0; i < NP; i++)
        pts.push(S("circle", { cx: cx, cy: cy, r: 3, fill: C.red, opacity: 0.85 }, g));
      var IDX = [3, 17, 31, 45, 59, 73, 87, 101, 115];
      for (var k = 0; k < IDX.length; k++) {
        arrows.push({
          ln: S("line", { stroke: C.orange, "stroke-width": 2, opacity: 0 }, g),
          hd: S("polygon", { fill: C.orange, opacity: 0 }, g)
        });
      }
      TX(g, 40, 172, "p(x^(t-1)|x^t) = N( f_mu(x^t, t), f_Sigma(x^t, t) )", { "font-size": 17, "font-weight": 700, fill: C.red });
      TX(g, 40, 198, "f_mu, f_Sigma: learned functions of state and time (Eq. 5)", { "font-size": 14, fill: C.sub });
      return { update: function (t) {
        var s = sub(t, 0.05, 0.85);
        for (var i = 0; i < NP; i++) {
          pts[i].setAttribute("cx", cx + lerp(GAUSS[i][0], ROLL[i][0], s));
          pts[i].setAttribute("cy", cy + lerp(GAUSS[i][1], ROLL[i][1], s));
        }
        for (var k = 0; k < IDX.length; k++) {
          var p = pts[IDX[k]], px = +p.getAttribute("cx"), py = +p.getAttribute("cy");
          var dx = cx + ROLL[IDX[k]][0] - px, dy = cy + ROLL[IDX[k]][1] - py;
          var L = Math.sqrt(dx * dx + dy * dy) || 1;
          var len = Math.min(34, L * 0.4);
          var ux = dx / L, uy = dy / L, ex = px + ux * len, ey = py + uy * len;
          var a = arrows[k], vis = s < 0.92 ? 0.9 : 0;
          a.ln.setAttribute("x1", px); a.ln.setAttribute("y1", py);
          a.ln.setAttribute("x2", ex); a.ln.setAttribute("y2", ey);
          a.ln.setAttribute("opacity", vis);
          a.hd.setAttribute("points",
            ex + "," + ey + " " + (ex - ux * 8 - uy * 4) + "," + (ey - uy * 8 + ux * 4) + " " +
            (ex - ux * 8 + uy * 4) + "," + (ey - uy * 8 - ux * 4));
          a.hd.setAttribute("opacity", vis);
        }
      } };
    });

  /* ================= Scene 3 — training: maximize the bound K ================= */
  step("Step 3: Training has no intractable integrals. Forward trajectories are sampled for free, and conditioning on x^0 gives the true reverse transition in closed form; the network regresses onto it, maximizing the bound K = -sum of per-step KL divergences plus parameter-free entropies (Eqs. 13-15).",
    "Eqs. 10-15: Jensen bound over the AIS trajectory ratio simplifies to per-step KL regression - 'frozen noise' keeps gradients on the learned functions only",
    function (g) {
      TX(g, 40, 124, "Training: match each learned step to its closed-form posterior", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* card A - forward, free targets */
      card(g, 50, 150, 270, 300, C.teal);
      TX(g, 70, 180, "1  Forward chain (fixed)", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var chainY = 216, chain = [];
      for (var i = 0; i < 6; i++)
        chain.push(S("circle", { cx: 90 + i * 40, cy: chainY, r: 6 - i * 0.6, fill: i === 0 ? C.teal : C.grey, opacity: 0.9 }, g));
      TX(g, 70, 258, "x^0 -> x^T sampled exactly;", { "font-size": 14, fill: C.sub });
      TX(g, 70, 278, "q(x^(t-1)|x^t, x^0) in", { "font-size": 14, fill: C.sub });
      TX(g, 70, 298, "closed form by conditioning", { "font-size": 14, fill: C.sub });
      TX(g, 70, 330, "Gaussian kernel:", { "font-size": 13, fill: C.dim });
      TX(g, 70, 350, "N(sqrt(1-b_t) x^(t-1), b_t I)", { "font-size": 13, fill: C.dim });
      TX(g, 70, 402, "targets = physics, not learning", { "font-size": 14, "font-weight": 700, fill: C.teal });
      /* card B - learned reverse */
      card(g, 345, 150, 270, 300, C.red);
      TX(g, 365, 180, "2  Learned reverse step", { "font-size": 16, "font-weight": 800, fill: C.red });
      card(g, 385, 210, 190, 52, C.sub);
      TX(g, 400, 232, "MLP / multi-scale conv", { "font-size": 14, fill: C.ink });
      TX(g, 400, 252, "-> f_mu, f_Sigma (x^t, t)", { "font-size": 14, fill: C.ink });
      S("line", { x1: 480, y1: 262, x2: 480, y2: 300, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "480,308 474,296 486,296", fill: C.sub }, g);
      TX(g, 365, 336, "p(x^(t-1)|x^t) =", { "font-size": 14, fill: C.sub });
      TX(g, 365, 356, "N(f_mu, f_Sigma)", { "font-size": 14, fill: C.sub });
      TX(g, 365, 402, "one tiny step, T of them", { "font-size": 14, "font-weight": 700, fill: C.red });
      /* card C - objective */
      card(g, 640, 150, 270, 300, C.orange);
      TX(g, 660, 180, "3  Objective: maximize K", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(g, 660, 210, "K = -SUM_t KL(q || p)", { "font-size": 14, fill: C.ink });
      TX(g, 660, 230, "+ entropies (no params)", { "font-size": 14, fill: C.ink });
      var bars = [];
      for (var b = 0; b < 5; b++)
        bars.push(S("rect", { x: 668 + b * 44, y: 380, width: 30, height: 4, rx: 2, fill: C.red, opacity: 0.85 }, g));
      var klTx = TX(g, 660, 408, "", { "font-size": 14, "font-weight": 700, fill: C.red });
      var kTx = TX(g, 660, 288, "", { "font-size": 22, "font-weight": 800, fill: C.orange });
      TX(g, 660, 312, "lower bound on log likelihood", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        var s = sub(t, 0.15, 0.9);
        for (var b = 0; b < 5; b++) {
          var h = lerp(120, 12 + b * 3, s);
          bars[b].setAttribute("y", 380 - h);
          bars[b].setAttribute("height", h);
        }
        klTx.textContent = "per-step KL  " + lerp(1.9, 0.15, s).toFixed(2) + "  ->  shrinking";
        kTx.textContent = "K = " + lerp(0.2, 2.35, s).toFixed(2) + " bits";
        for (var i = 0; i < chain.length; i++)
          chain[i].setAttribute("opacity", 0.35 + 0.6 * sub(t, 0.02 * i, 0.02 * i + 0.12));
      } };
    });

  /* ================= Scene 4 — posterior multiplication: inpainting ================= */
  step("Step 4: Conditioning needs no retraining (Sec. 2.5, Eq. 22). Multiply an evidence factor r(x^t) into every reverse step and renormalize: with r a delta function at known pixels (Fig. 5), the conditioned chain inpaints the hole - the crack even continues across the filled region.",
    "Fig. 5: bark inpainting - the noisy 100x100 block is the initialization; r = delta at known data, constant for missing data",
    function (g) {
      TX(g, 40, 124, "Inpainting by posterior multiplication - same trained model", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 40, 158, "p~(x^t|x^(t+1)) = ( 1 / Z~_t ) * p(x^t|x^(t+1)) * r(x^t)", { "font-size": 16, "font-weight": 700, fill: C.purple });
      /* bark grid 16 x 9 */
      var R = rng(77), GX = 100, GY = 186, CW = 26, CH = 26, COLS = 16, ROWS = 9;
      var PAL = ["#5b4636", "#6b543f", "#4e3b2c", "#77603f", "#61493a"];
      var CRACK = [1, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8]; /* row per col - dark crack path */
      var cells = [], hole = [], i, j;
      var refs = [];
      for (j = 0; j < ROWS; j++) {
        for (i = 0; i < COLS; i++) {
          var isHole = (i >= 5 && i <= 10 && j >= 3 && j <= 5);
          var isCrack = !isHole && CRACK[i] === j;
          var trueCol = isCrack ? "#2a1e14" : PAL[Math.floor(R() * PAL.length)];
          var base = S("rect", { x: GX + i * CW, y: GY + j * CH, width: CW - 2, height: CH - 2, rx: 2, fill: trueCol }, g);
          var ov = null, th = 0;
          if (isHole) {
            ov = S("rect", { x: GX + i * CW, y: GY + j * CH, width: CW - 2, height: CH - 2, rx: 2, fill: C.grey, opacity: 0 }, g);
            var crackCol = (i === 6 || i === 7) ? "#2a1e14" : null;
            if (crackCol) ov.setAttribute("fill", crackCol);
            else ov.setAttribute("fill", PAL[Math.floor(R() * PAL.length)]);
            hole.push({ ov: ov, th: 0.25 + R() * 0.6 });
          }
          refs.push({ base: base, isHole: isHole });
        }
      }
      var badge = TX(g, GX, GY + ROWS * CH + 30, "", { "font-size": 16, "font-weight": 800, fill: C.orange });
      TX(g, 560, 250, "gray block = isotropic", { "font-size": 15, fill: C.sub });
      TX(g, 560, 272, "Gaussian noise hole:", { "font-size": 15, fill: C.sub });
      TX(g, 560, 294, "the initialization", { "font-size": 15, fill: C.sub });
      TX(g, 560, 316, "p~(x^T) for the reverse", { "font-size": 15, fill: C.sub });
      TX(g, 560, 338, "trajectory over missing", { "font-size": 15, fill: C.sub });
      TX(g, 560, 360, "region (Fig. 5b).", { "font-size": 15, fill: C.sub });
      var note = TX(g, 560, 400, "", { "font-size": 15, "font-weight": 700, fill: C.teal });
      return { update: function (t) {
        var s1 = sub(t, 0.02, 0.25);   /* hole appears */
        var s2 = sub(t, 0.35, 0.9);    /* conditioned filling */
        for (var h = 0; h < hole.length; h++) {
          var e = hole[h];
          var fillAmt = clamp((s2 - e.th) * 3.2, 0, 1);
          e.ov.setAttribute("opacity", fillAmt);
        }
        var anyHole = s1 > 0.5 && s2 < 0.15;
        badge.textContent = anyHole ? "known pixels: r = delta  ->  locked every reverse step"
          : s2 > 0.15 ? "missing pixels: r = const  ->  resampled toward coherent bark"
          : s1 > 0 ? "hole punched: central 100x100 -> Gaussian noise" : "";
        note.textContent = s2 > 0.9 ? "long-range structure recovered: the dark crack continues across the filled region" : "";
      } };
    });

  /* ================= Scene 5 — two kernels, one derivation ================= */
  step("Step 5: One derivation, two kernels (Table App. 1). Gaussian for continuous data: shrink by sqrt(1-beta_t), add N(0, b_t I). Binomial for binary data: flip bits toward 0.5 with schedule beta_t = (T-t+1)^-1 (T = 2000 for the heartbeat task).",
    "Table App.1: forward q and learned reverse kernels for both data types - heartbeat samples reproduce training data exactly (Fig. 2)",
    function (g) {
      TX(g, 40, 124, "Two kernels, one framework", { "font-size": 20, "font-weight": 800, fill: C.ink });
      S("line", { x1: 480, y1: 150, x2: 480, y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      /* left: Gaussian */
      TX(g, 60, 172, "Gaussian (continuous: images)", { "font-size": 16, "font-weight": 800, fill: C.teal });
      S("line", { x1: 70, y1: 300, x2: 430, y2: 300, stroke: C.line, "stroke-width": 2 }, g);
      var sig = S("line", { x1: 130, y1: 300, x2: 370, y2: 300, stroke: C.teal, "stroke-width": 5, opacity: 0.9 }, g);
      var RG = rng(9), dots = [];
      for (var i = 0; i < 46; i++)
        dots.push({ n: S("circle", { cx: 100 + RG() * 300, cy: 300, r: 2.4, fill: C.blue, opacity: 0 }, g),
                    ox: RG() * 2 - 1, oy: RG() * 2 - 1 });
      TX(g, 60, 350, "q(x^t|x^(t-1)) = N( sqrt(1-b_t) x^(t-1), b_t I )", { "font-size": 15, fill: C.sub });
      TX(g, 60, 374, "signal shrinks, noise grows -> pi = N(0, I)", { "font-size": 14, fill: C.dim });
      var gl = TX(g, 60, 410, "", { "font-size": 14, "font-weight": 700, fill: C.teal });
      /* right: binomial */
      TX(g, 510, 172, "Binomial (binary: sequences)", { "font-size": 16, "font-weight": 800, fill: C.orange });
      var RB = rng(21), bits = [];
      for (var b = 0; b < 14; b++) {
        bits.push({ r: S("rect", { x: 512 + b * 28, y: 220, width: 22, height: 96, rx: 3, fill: "#eef3f8" }, g),
                    th: 0.2 + RB() * 0.65 });
      }
      TX(g, 510, 350, "q(x^t|x^(t-1)) = B( x^(t-1)(1-b_t) + 0.5 b_t )", { "font-size": 15, fill: C.sub });
      TX(g, 510, 374, "schedule  b_t = (T - t + 1)^-1 ,  T = 2000", { "font-size": 14, fill: C.dim });
      var bl = TX(g, 510, 410, "", { "font-size": 14, "font-weight": 700, fill: C.orange });
      return { update: function (t) {
        var s = sub(t, 0.05, 0.9);
        sig.setAttribute("x1", 250 - lerp(120, 14, s));
        sig.setAttribute("x2", 250 + lerp(120, 14, s));
        var spread = lerp(4, 70, s);
        for (var i = 0; i < dots.length; i++) {
          dots[i].n.setAttribute("cy", 300 + dots[i].oy * spread);
          dots[i].n.setAttribute("opacity", 0.15 + 0.5 * s);
        }
        gl.textContent = s < 0.1 ? "clean signal, no noise yet" : s > 0.92 ? "pure N(0, I): structure gone" : "diffusing...";
        for (var b = 0; b < bits.length; b++) {
          var f = clamp((s - bits[b].th) * 4, 0, 1);
          bits[b].r.setAttribute("fill", f < 0.5 ? "#eef3f8" : C.grey);
          bits[b].r.setAttribute("opacity", 1 - 0.25 * f);
        }
        bl.textContent = s < 0.15 ? "all bits = 1 (heartbeat pattern)" : s > 0.9 ? "independent 50/50 noise" : "flipping bits...";
      } };
    });

  /* ================= Scene 6 — headline results (Table 2) ================= */
  step("Step 6: Headline result (Table 2). On dead-leaf images the diffusion model reached the highest log likelihood - 1.489 vs 1.244 bits/pixel for the previous state of the art (MCGSM). On MNIST it scored 317 +/- 2.7 bits, competitive with Deep GSN (309) and adversarial nets (325) against a 'perfect model' reference of 349.",
    "Table 2: new SOTA on natural-image likelihood; one algorithm for swiss roll, heartbeat, bark, dead leaves, CIFAR-10 and MNIST",
    function (g) {
      TX(g, 40, 124, "Likelihood: best of its time on dead leaves, competitive on MNIST", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* MNIST group */
      TX(g, 90, 168, "MNIST  (bits, Parzen-window estimate)", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var BASE = 430, SC = 0.72;
      var MN = [
        { lab: "Deep GSN", v: 309, e: 1.6, col: C.grey },
        { lab: "Diffusion", v: 317, e: 2.7, col: C.teal },
        { lab: "Adversarial", v: 325, e: 2.9, col: C.grey },
        { lab: "Perfect model", v: 349, e: 3.3, col: C.blue }
      ];
      var mnRefs = [];
      for (var i = 0; i < MN.length; i++) {
        var x = 90 + i * 100;
        mnRefs.push({
          bar: S("rect", { x: x, y: BASE, width: 64, height: 0, rx: 3, fill: MN[i].col, opacity: 0.9 }, g),
          wh: S("line", { stroke: C.ink, "stroke-width": 2, opacity: 0 }, g),
          lab: TX(g, x + 32, BASE + 22, MN[i].lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle" }),
          val: TX(g, x + 32, BASE - 8, "", { "font-size": 14, "font-weight": 800, fill: MN[i].col, "text-anchor": "middle" })
        });
      }
      S("line", { x1: 70, y1: BASE, x2: 500, y2: BASE, stroke: C.line, "stroke-width": 2 }, g);
      /* dead leaves group */
      TX(g, 560, 168, "Dead leaves  (bits/pixel)", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var DL = [
        { lab: "MCGSM (prev SOTA)", v: 1.244, col: C.grey },
        { lab: "Diffusion", v: 1.489, col: C.teal }
      ];
      var dlRefs = [];
      for (var k = 0; k < DL.length; k++) {
        var x2 = 590 + k * 150;
        dlRefs.push({
          bar: S("rect", { x: x2, y: BASE, width: 90, height: 0, rx: 3, fill: DL[k].col, opacity: 0.9 }, g),
          lab: TX(g, x2 + 45, BASE + 22, DL[k].lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle" }),
          val: TX(g, x2 + 45, BASE - 8, "", { "font-size": 15, "font-weight": 800, fill: DL[k].col, "text-anchor": "middle" })
        });
      }
      S("line", { x1: 560, y1: BASE, x2: 900, y2: BASE, stroke: C.line, "stroke-width": 2 }, g);
      var head = TX(g, 560, 250, "", { "font-size": 17, "font-weight": 800, fill: C.orange });
      var head2 = TX(g, 560, 280, "", { "font-size": 14, fill: C.sub });
      var head3 = TX(g, 560, 304, "", { "font-size": 14, fill: C.sub });
      return { update: function (t) {
        for (var i = 0; i < MN.length; i++) {
          var s = sub(t, 0.05 + 0.07 * i, 0.3 + 0.07 * i);
          var h = MN[i].v * SC * s, R = mnRefs[i];
          R.bar.setAttribute("y", BASE - h);
          R.bar.setAttribute("height", h);
          R.wh.setAttribute("x1", 90 + i * 100 + 32); R.wh.setAttribute("x2", 90 + i * 100 + 32);
          R.wh.setAttribute("y1", BASE - h - MN[i].e * SC); R.wh.setAttribute("y2", BASE - h + MN[i].e * SC);
          R.wh.setAttribute("opacity", s > 0.95 ? 0.9 : 0);
          R.val.textContent = s > 0.6 ? MN[i].v + " +/- " + MN[i].e : "";
        }
        for (var k = 0; k < DL.length; k++) {
          var s2 = sub(t, 0.1 + 0.12 * k, 0.4 + 0.12 * k);
          var h2 = DL[k].v * 120 * s2, D = dlRefs[k];
          D.bar.setAttribute("y", BASE - h2);
          D.bar.setAttribute("height", h2);
          D.val.textContent = s2 > 0.6 ? DL[k].v.toFixed(3) : "";
        }
        var f = sub(t, 0.6, 0.85);
        head.textContent = f > 0 ? "1.489 > 1.244 bits/pixel" : "";
        head2.textContent = f > 0.3 ? "highest log likelihood on dead leaves -" : "";
        head3.textContent = f > 0.6 ? "new state of the art (Table 2)" : "";
      } };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep Unsupervised Learning using Nonequilibrium Thermodynamics", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sohl-Dickstein, Weiss, Maheswaranathan, Ganguli - ICML 2015 - the founding diffusion paper", { "font-size": 17, fill: C.sub });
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