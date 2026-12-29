/* ddim-iclr2021 — animated explainer: Denoising Diffusion Implicit Models
 * (Jiaming Song, Chenlin Meng, Stefano Ermon — ICLR 2021). PaperAward site.
 * Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/collins-pcfg-acl1997.js.
 * Usage: <script src="assets/anim/ddim-iclr2021.js"></script>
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

  /* card helper: rounded rect + title + wrapped lines */
  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }

  /* ================= Scene 1 — the sampling cost problem ================= */
  step("Step 1: DDPM samples with one network call per step - T = 1000 calls per image. DDIM asks a different question: the trained model does not care which subsequence of steps you actually run.",
    "Abstract: DDIM accelerates sampling 10-50x with no retraining - same network, fewer steps",
    function (g) {
      TX(g, 40, 124, "One image costs one network call per step", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* 1000-tick grid: 50 per row, 20 rows */
      var ticks = [], cols = 50, rows = 20, x0 = 60, y0 = 150, w = 10, h = 7, gx = 1.2, gy = 2.5;
      for (var r = 0; r < rows; r++)
        for (var c = 0; c < cols; c++)
          ticks.push(S("rect", { x: x0 + c * (w + gx), y: y0 + r * (h + gy), width: w, height: h, rx: 1.5, fill: C.grey, opacity: 0.55 }, g));
      var gw = cols * (w + gx);
      TX(g, x0 + gw + 40, 200, "T = 1000", { "font-size": 22, "font-weight": 800, fill: C.red });
      TX(g, x0 + gw + 40, 230, "sequential calls", { "font-size": 15, fill: C.sub });
      TX(g, x0 + gw + 40, 252, "per image", { "font-size": 15, fill: C.sub });
      var dRow = S("g", { opacity: 0 }, g);
      TX(g, x0, 386, "DDIM: run any subsequence tau - here S = 50 steps", { "font-size": 17, "font-weight": 700, fill: C.teal });
      for (var i2 = 0; i2 < 50; i2++)
        S("rect", { x: x0 + i2 * (gw / 50), y: 400, width: gw / 50 - 2, height: 16, rx: 3, fill: C.teal, opacity: 0.85 }, dRow);
      var punch = TX(g, 40, 462, "", { "font-size": 19, "font-weight": 800, fill: C.ink });
      punch.textContent = "";
      return { update: function (t) {
        var lit = Math.floor(sub(t, 0, 0.45) * ticks.length);
        for (var i = 0; i < ticks.length; i++)
          ticks[i].setAttribute("fill", i < lit ? C.blue : C.grey);
        dRow.setAttribute("opacity", sub(t, 0.55, 0.75));
        punch.textContent = sub(t, 0.8, 0.95) > 0 ? "Same trained epsilon-theta network - 10x-50x fewer calls" : "";
      } };
    });

  /* ================= Scene 2 — one forward process, many reverse chains ================= */
  step("Step 2: the forward noising is fixed, x_t = sqrt(alpha_t) x_0 + sqrt(1-alpha_t) eps. DDIM keeps its marginals but drops the Markov requirement: q(x_{t-1} | x_t, x_0) - so a step can jump straight from the clean image estimate.",
    "Sec. 3 + Lemma 1: every sigma > 0 keeps DDPM's marginals but changes the joint over the chain",
    function (g) {
      TX(g, 40, 124, "Forward fixed - reverse is a family", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* forward chain */
      var fx = 90, fy = 190, gap = 120;
      var lbls = ["x_0", "x_1", "...", "x_T"];
      for (var i = 0; i < 4; i++) {
        S("circle", { cx: fx + i * gap, cy: fy, r: 22, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
        TX(g, fx + i * gap - 14, fy + 6, lbls[i], { "font-size": 17, "font-weight": 700, fill: C.ink });
        if (i < 3) S("line", { x1: fx + i * gap + 24, y1: fy, x2: fx + (i + 1) * gap - 24, y2: fy, stroke: C.blue, "stroke-width": 2 }, g);
      }
      TX(g, fx, fy + 56, "forward noising (fixed):  x_t = sqrt(a_t) x_0 + sqrt(1-a_t) eps", { "font-size": 16, fill: C.sub });
      TX(g, fx, fy + 82, "Markov: each step only sees x_t  (DDPM)", { "font-size": 16, fill: C.dim });
      /* non-markov fan */
      var mx = 240, my = 380;
      var pts = { x0: [mx, my], xt: [mx + 220, my - 70], xT: [mx + 440, my], xm1: [mx + 220, my + 70] };
      var nodes = [["x_0", pts.x0, C.teal], ["x_t", pts.xt, C.blue], ["x_T", pts.xT, C.red], ["x_t-1", pts.xm1, C.orange]];
      S("line", { x1: pts.x0[0], y1: pts.x0[1], x2: pts.xt[0], y2: pts.xt[1], stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: pts.xt[0], y1: pts.xt[1], x2: pts.xT[0], y2: pts.xT[1], stroke: C.dim, "stroke-width": 1.5 }, g);
      var jump = S("line", { x1: pts.x0[0] + 18, y1: pts.x0[1] - 14, x2: pts.xm1[0] - 18, y2: pts.xm1[1] - 10, stroke: C.purple, "stroke-width": 2.5, "stroke-dasharray": "7 5", opacity: 0 }, g);
      for (var n = 0; n < nodes.length; n++) {
        S("circle", { cx: nodes[n][1][0], cy: nodes[n][1][1], r: 24, fill: "none", stroke: nodes[n][2], "stroke-width": 2 }, g);
        TX(g, nodes[n][1][0] - 16, nodes[n][1][1] + 6, nodes[n][0], { "font-size": 16, "font-weight": 700, fill: C.ink });
      }
      var note = TX(g, 805, 330, "", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      note.textContent = "";
      return { update: function (t) {
        jump.setAttribute("opacity", sub(t, 0.35, 0.6));
        note.textContent = sub(t, 0.6, 0.8) > 0 ? "new edge: q(x_t-1 | x_t, x_0) - Eq. 7" : "";
      } };
    });

  /* ================= Scene 3 — the DDIM update, three terms ================= */
  step("Step 3: every DDIM step is three added pieces: the rescaled predicted clean image, a correction pointing back toward the current noisy state, and fresh noise - and the noise size sigma_t is yours to choose.",
    "Eq. 12 + Figure 2: \"predicted x_0\", \"direction pointing to x_t\", \"random noise\"",
    function (g) {
      TX(g, 40, 124, "The DDIM update = 3 pieces (Eq. 12)", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var terms = [
        ["sqrt(a_{t-1}) x_hat_0", "predicted clean image, rescaled to level t-1", C.teal],
        ["sqrt(1-a_{t-1}-sigma_t^2)", "direction pointing back to x_t", C.blue],
        ["sigma_t eps", "random noise - sigma_t = 0 allowed!", C.orange]
      ];
      var boxes = [];
      for (var i = 0; i < 3; i++) {
        var bx = 55 + i * 295, by = 170;
        var b = S("g", { opacity: 0 }, g);
        card(b, bx, by, 270, 120, terms[i][2]);
        TX(b, bx + 135, by + 42, terms[i][0], { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        var words = terms[i][1].split(" ");
        var ln = "", yy = by + 72;
        for (var wI = 0; wI < words.length; wI++) {
          if ((ln + words[wI]).length > 26) { TX(b, bx + 135, yy, ln, { "font-size": 14, fill: C.sub, "text-anchor": "middle" }); ln = words[wI] + " "; yy += 20; }
          else ln += words[wI] + " ";
        }
        TX(b, bx + 135, yy, ln, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        boxes.push(b);
        if (i < 2) TX(g, bx + 282, by + 68, "+", { "font-size": 26, "font-weight": 800, fill: C.dim });
      }
      var out = S("g", { opacity: 0 }, g);
      S("line", { x1: 60, y1: 330, x2: 900, y2: 330, stroke: C.line, "stroke-width": 1.5 }, out);
      TX(out, 480, 372, "x_{t-1}  =  term 1  +  term 2  +  term 3", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(out, 480, 408, "sigma_t = 0  ->  fully deterministic sampler", { "font-size": 18, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(out, 480, 444, "any sigma_t > 0 -> same marginals, stochastic family (Thm. 1)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 3; i++) boxes[i].setAttribute("opacity", sub(t, 0.05 + 0.15 * i, 0.2 + 0.15 * i));
        out.setAttribute("opacity", sub(t, 0.6, 0.8));
      } };
    });

  /* ================= Scene 4 — the eta knob ================= */
  step("Step 4: eta interpolates the noise size sigma_t(eta) continuously: eta = 0 is deterministic DDIM, eta = 1 recovers the original DDPM sampler exactly. One knob, one trained model, whole family of samplers.",
    "Eq. 11: sigma_t(eta) = eta * sqrt((1-a_{t-1})/(1-a_t)) * sqrt(1 - a_t/a_{t-1})",
    function (g) {
      TX(g, 40, 124, "One knob: eta in [0, 1]", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* slider */
      var sx = 120, ex = 840, sy = 200;
      S("line", { x1: sx, y1: sy, x2: ex, y2: sy, stroke: C.grey, "stroke-width": 6, "stroke-linecap": "round" }, g);
      var fill = S("line", { x1: sx, y1: sy, x2: sx, y2: sy, stroke: C.teal, "stroke-width": 6, "stroke-linecap": "round" }, g);
      var knob = S("circle", { cx: sx, cy: sy, r: 13, fill: C.ink }, g);
      TX(g, sx - 20, sy + 44, "eta = 0", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, sx - 20, sy + 70, "DDIM (det.)", { "font-size": 14, fill: C.sub });
      TX(g, ex - 110, sy + 44, "eta = 1", { "font-size": 18, "font-weight": 700, fill: C.orange });
      TX(g, ex - 110, sy + 70, "DDPM (stoch.)", { "font-size": 14, fill: C.sub });
      TX(g, 380, sy - 26, "sigma_t(eta) = eta * sqrt((1-a_{t-1})/(1-a_t)) * sqrt(1-a_t/a_{t-1})", { "font-size": 16, fill: C.sub });
      /* two trajectories converging to same image */
      var d0 = S("path", { d: "M 150 460 C 320 380, 560 420, 780 350", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var d1 = S("path", { d: "M 150 460 C 250 425, 300 470, 400 415 C 500 360, 600 430, 780 350", fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      S("circle", { cx: 780, cy: 350, r: 16, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, 780, 312, "x_0 (same image)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 108, 450, "x_T", { "font-size": 15, fill: C.dim });
      return { update: function (t) {
        var p = ease(t);
        var kx = lerp(sx, ex, 0.5 + 0.5 * Math.sin(p * Math.PI * 2 - Math.PI / 2));
        knob.setAttribute("cx", kx);
        fill.setAttribute("x2", kx);
        d0.setAttribute("opacity", 0.4 + 0.6 * sub(t, 0.2, 0.5));
        d1.setAttribute("opacity", 0.4 + 0.6 * sub(t, 0.4, 0.7));
      } };
    });

  /* ================= Scene 5 — pick tau, skip freely ================= */
  step("Step 5: because steps are decoupled, you choose the schedule tau: DDPM's uniform 1000-step ladder becomes any subsequence - 50 steps, 20, even 10 - and (Fig. 5) the generated image barely changes.",
    "Sec. 3.3: tau spacing quadratic on CIFAR10, linear elsewhere; deterministic map is consistent across S",
    function (g) {
      TX(g, 40, 124, "Choose tau: sample a subsequence, not the ladder", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var ax = 80, bx = 880, ay = 210;
      S("line", { x1: ax, y1: ay, x2: bx, y2: ay, stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, ax - 8, ay + 30, "t = 0", { "font-size": 14, fill: C.dim });
      TX(g, bx - 46, ay + 30, "t = T = 1000", { "font-size": 14, fill: C.dim });
      /* dense uniform ticks */
      for (var i = 0; i <= 40; i++)
        S("line", { x1: ax + i * (bx - ax) / 40, y1: ay - 8, x2: ax + i * (bx - ax) / 40, y2: ay + 8, stroke: C.blue, "stroke-width": 1.4, opacity: 0.7 }, g);
      TX(g, ax, ay - 24, "DDPM: all 1000 steps", { "font-size": 15, fill: C.blue });
      /* sparse quadratic tau ticks */
      var q = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91, 105, 120, 136, 153, 171, 190, 210];
      var tg = S("g", { opacity: 0 }, g);
      for (var j = 0; j < q.length; j++) {
        var px = ax + Math.pow(q[j] / 210, 0.85) * (bx - ax);
        S("line", { x1: px, y1: ay + 46, x2: px, y2: ay + 66, stroke: C.teal, "stroke-width": 3 }, tg);
      }
      TX(g, ax, ay + 96, "DDIM tau (quadratic, CIFAR10): e.g. S = 20 visited steps", { "font-size": 15, fill: C.teal });
      /* consistency */
      var cons = S("g", { opacity: 0 }, g);
      card(cons, 120, 360, 720, 100, C.purple);
      TX(cons, 480, 396, "Fig. 5: same image for S = 10, 20, 50, 100, 1000", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(cons, 480, 428, "deterministic map -> trajectories converge to one x_0", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        tg.setAttribute("opacity", sub(t, 0.25, 0.5));
        cons.setAttribute("opacity", sub(t, 0.6, 0.85));
      } };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: the payoff (Table 1, Figure 4): the same trained model at a fraction of the cost - 20-step CelebA DDIM (FID 13.73) is on par with 100-step DDPM (13.93), and sampling is 10x-50x faster in wall-clock time.",
    "Table 1 (FID, lower better) + Fig. 4 wall-clock; sigma-hat = deterministic-analog baseline from Sec. 4.2",
    function (g) {
      TX(g, 40, 124, "CIFAR10 FID (Table 1, lower is better)", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var data = [
        { s: "S = 10",  e0: 13.36, e1: 41.07, sh: 367.43 },
        { s: "S = 50",  e0: 4.67,  e1: 8.01,  sh: 32.72 },
        { s: "S = 1000", e0: 4.04, e1: 4.73,  sh: 3.17 }
      ];
      var baseY = 400, maxH = 230, gx = 150, bw = 46;
      function hOf(v) { return maxH * Math.sqrt(v / 400); }
      var allRefs = [];
      for (var i = 0; i < 3; i++) {
        var cx = gx + i * 260;
        S("line", { x1: cx - 60, y1: baseY, x2: cx + 190, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, cx + 10, baseY + 28, data[i].s, { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
        var specs = [
          [cx - 50, data[i].e0, C.teal],
          [cx + 8, data[i].e1, C.orange],
          [cx + 66, data[i].sh, C.red]
        ];
        var refs = [];
        for (var b = 0; b < 3; b++) {
          var bb = S("rect", { x: specs[b][0], y: baseY, width: bw, height: 0, fill: specs[b][2], opacity: 0.9, rx: 3 }, g);
          var lb = TX(g, specs[b][0] + bw / 2, baseY - 8, String(specs[b][1]), { "font-size": 13, "font-weight": 700, fill: specs[b][2], "text-anchor": "middle", opacity: 0 });
          refs.push({ rect: bb, lab: lb, val: specs[b][1] });
        }
        allRefs.push(refs);
      }
      TX(g, gx - 60, 158, "eta=0 (DDIM)", { "font-size": 14, fill: C.teal });
      TX(g, gx + 40, 158, "eta=1 (DDPM)", { "font-size": 14, fill: C.orange });
      TX(g, gx + 150, 158, "sigma-hat", { "font-size": 14, fill: C.red });
      var note = TX(g, 40, 468, "", { "font-size": 17, "font-weight": 800, fill: C.ink });
      note.textContent = "";
      return { update: function (t) {
        for (var i = 0; i < 3; i++) {
          for (var b = 0; b < 3; b++) {
            var ref = allRefs[i][b];
            var p = sub(t, 0.1 + 0.12 * i + 0.04 * b, 0.3 + 0.12 * i + 0.04 * b);
            var hh = hOf(ref.val) * p;
            ref.rect.setAttribute("height", hh);
            ref.rect.setAttribute("y", baseY - hh);
            ref.lab.setAttribute("y", baseY - hh - 8);
            ref.lab.setAttribute("opacity", p);
          }
        }
        note.textContent = sub(t, 0.75, 0.92) > 0 ? "CelebA FID: 20-step DDIM 13.73  vs  100-step DDPM 13.93  -  10-50x faster overall" : "";
      } };
    });

  /* ================= mount ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Denoising Diffusion Implicit Models", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Song, Meng, Ermon - ICLR 2021 - faster diffusion sampling by skipping steps", { "font-size": 17, fill: C.sub });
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