/* Improved DDPM (arXiv 2102.09672, ICML 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/improvedddpm-icml2021.js"></script>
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
  /* ============ scene 1 — the noise budget (Figures 5 + 3, Table 1) ============ */
  step("DDPM's linear schedule spends most of its budget near pure noise. The cosine schedule keeps signal alive much longer — and Table 1 shows what that is worth.",
    "Table 1 (ImageNet 64x64): schedule + objective alone move NLL 3.99 -> 3.77 -> 3.62 bits/dim",
    function (g) {
      var pL = S("g", {}, g), pR = S("g", {}, g), pC = S("g", {}, g);
      /* left: alpha-bar curves */
      box(pL, 40, 108, 430, 252, C.line, null);
      S("line", { x1: 85, y1: 330, x2: 440, y2: 330, stroke: C.dim, "stroke-width": 1.4 }, pL);
      S("line", { x1: 85, y1: 330, x2: 85, y2: 140, stroke: C.dim, "stroke-width": 1.4 }, pL);
      [[0, "0"], [0.25, "0.25"], [0.5, "0.5"], [0.75, "0.75"]].forEach(function (tk) {
        TX(pL, 85 + tk[0] * 355, 347, tk[1], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      });
      [[0, "0"], [0.5, "0.5"], [1, "1"]].forEach(function (tk) {
        TX(pL, 78, 334 - tk[0] * 180, tk[1], { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      });
      TX(pL, 434, 352, "t/T", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(pL, 60, 152, "\u0101_t", { "font-size": 13, fill: C.sub });
      var lin = "M85,150 L174,267 L263,325 L351,329 L440,330";
      var cos = "M85,150 L174,181 L263,240 L351,304 L440,330";
      var pl = S("path", { d: lin, fill: "none", stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": 700 }, pL);
      var pc = S("path", { d: cos, fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": 700 }, pL);
      S("line", { x1: 351, y1: 150, x2: 351, y2: 330, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3,4" }, pL);
      S("circle", { cx: 351, cy: 304, r: 4, fill: C.orange }, pL);
      TX(pL, 360, 300, "0.14", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      S("circle", { cx: 351, cy: 329, r: 4, fill: C.blue }, pL);
      TX(pL, 360, 322, "\u2248 0", { "font-size": 12, fill: C.blue, "font-weight": 700 });
      S("line", { x1: 300, y1: 160, x2: 322, y2: 160, stroke: C.blue, "stroke-width": 2.5 }, pL);
      TX(pL, 328, 164, "linear", { "font-size": 12.5, fill: C.sub });
      S("line", { x1: 300, y1: 180, x2: 322, y2: 180, stroke: C.orange, "stroke-width": 2.5 }, pL);
      TX(pL, 328, 184, "cosine", { "font-size": 12.5, fill: C.sub });
      /* right: latent strips (Figure 3) */
      box(pR, 500, 108, 420, 252, C.line, null);
      TX(pR, 515, 133, "Latents across t (Figure 3)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var linF = ["#3d6f9e", "#35618c", "#2d537a", "#254568", "#1d3756", "#152944", "#0d1b32", "#0a1220"];
      var cosF = ["#5b93c9", "#5289bd", "#497fb1", "#4075a5", "#376b99", "#2e618d", "#255781", "#1c4d75"];
      TX(pR, 515, 158, "linear", { "font-size": 12.5, fill: C.dim });
      TX(pR, 515, 222, "cosine", { "font-size": 12.5, fill: C.dim });
      for (var i = 0; i < 8; i++) {
        S("rect", { x: 515 + i * 44, y: 164, width: 32, height: 32, rx: 4, fill: linF[i], stroke: C.line }, pR);
        S("rect", { x: 515 + i * 44, y: 228, width: 32, height: 32, rx: 4, fill: cosF[i], stroke: C.line }, pR);
      }
      TX(pR, 515, 284, "linear: last quarter \u2248 pure noise", { "font-size": 12.5, fill: C.sub });
      TX(pR, 515, 302, "cosine: adds noise more slowly", { "font-size": 12.5, fill: C.sub });
      TX(pR, 515, 330, "t \u2192", { "font-size": 12, fill: C.dim });
      /* bottom: Table 1 chips */
      var chips = [
        { x: 55, w: 250, col: C.red, lab: "T=1K \u00B7 linear \u00B7 L_simple", val: "3.99" },
        { x: 340, w: 250, col: C.orange, lab: "T=4K \u00B7 linear \u00B7 L_simple", val: "3.77" },
        { x: 625, w: 280, col: C.teal, lab: "T=4K \u00B7 cosine \u00B7 L_hybrid", val: "3.62" }
      ];
      chips.forEach(function (cd) {
        box(pC, cd.x, 376, cd.w, 64, cd.col, null);
        TX(pC, cd.x + cd.w / 2, 400, cd.lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        TX(pC, cd.x + cd.w / 2, 430, cd.val + " bits/dim", { "font-size": 19, fill: cd.col, "font-weight": 800, "text-anchor": "middle" });
      });
      arrow(pC, 309, 408, 334, 408, C.dim);
      arrow(pC, 594, 408, 619, 408, C.dim);
      return {
        update: function (t) {
          pL.setAttribute("opacity", clamp(ease(t) * 3, 0, 1));
          pR.setAttribute("opacity", clamp(ease(t) * 3 - 0.8, 0, 1));
          pC.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
          var d = 700 * (1 - clamp(ease(t) * 1.6, 0, 1));
          pl.setAttribute("stroke-dashoffset", d);
          pc.setAttribute("stroke-dashoffset", d);
        }
      };
    });

  /* ============ scene 2 — the variance dial (eqs 13-16) ============ */
  step("DDPM fixed the variance to beta_t or betatilde_t. Improved DDPM interpolates between them in log space and learns where — one extra output vector v.",
    "Equations 13-16: eps_theta drives the mean; a learned dial sets Sigma_theta between betatilde_t and beta_t",
    function (g) {
      var gs = [];
      function grp() { var q = S("g", {}, g); gs.push(q); return q; }
      var q1 = grp(), q2 = grp(), q3 = grp(), q4 = grp();
      box(q1, 50, 190, 150, 86, C.line, null);
      TX(q1, 125, 228, "x_t , t", { "font-size": 16, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q1, 125, 252, "noisy image + step", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(q1, 204, 233, 244, 233, C.dim);
      box(q2, 250, 175, 180, 116, C.blue, null);
      TX(q2, 340, 218, "U-Net", { "font-size": 18, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(q2, 340, 242, "shared trunk", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(q2, 340, 264, "predicts both outputs", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(q2, 434, 208, 494, 170, C.violet);
      arrow(q2, 434, 254, 494, 254, C.teal);
      box(q3, 500, 130, 190, 64, C.violet, null);
      TX(q3, 595, 158, "\u03B5\u03B8 — predicted noise", { "font-size": 14.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q3, 595, 180, "feeds \u03BC\u03B8 via eq 13", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      box(q3, 500, 222, 190, 64, C.teal, null);
      TX(q3, 595, 250, "v — per-dim output", { "font-size": 14.5, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q3, 595, 272, "variance dial input", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(q3, 595, 286, 595, 316, C.teal);
      box(q4, 480, 322, 440, 96, C.line, null);
      TX(q4, 700, 350, "\u03A3\u03B8 = exp(v log \u03B2_t + (1\u2212v) log ~\u03B2_t)   (eq 15)", { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      S("line", { x1: 520, y1: 382, x2: 880, y2: 382, stroke: C.line, "stroke-width": 7, "stroke-linecap": "round" }, q4);
      S("circle", { cx: 520, cy: 382, r: 7, fill: C.teal }, q4);
      S("circle", { cx: 880, cy: 382, r: 7, fill: C.red }, q4);
      var knob = S("circle", { cx: 700, cy: 382, r: 9, fill: C.orange }, q4);
      TX(q4, 500, 406, "~\u03B2_t (lower bound)", { "font-size": 12, fill: C.teal });
      TX(q4, 884, 406, "\u03B2_t (upper bound)", { "font-size": 12, fill: C.red, "text-anchor": "end" });
      TX(q4, 700, 406, "learned v", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      box(q4, 50, 322, 390, 96, C.line, null);
      TX(q4, 66, 350, "\u03BC\u03B8 (eq 13): posterior mean", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(q4, 66, 372, "from \u03B5\u03B8 via eqs 9 & 11", { "font-size": 12.5, fill: C.sub });
      TX(q4, 66, 392, "L_simple (eq 14) trains \u03B5\u03B8 only —", { "font-size": 12.5, fill: C.sub });
      TX(q4, 66, 410, "L_vlb is what trains \u03A3\u03B8", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          gs.forEach(function (q, i) { q.setAttribute("opacity", clamp(ease(t) * 2.4 - i * 0.35, 0, 1)); });
          knob.setAttribute("cx", 520 + 360 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2)) * ease(t));
        }
      };
    });

  /* ============ scene 3 — hybrid loss + importance sampling (eq 16, 18, Figure 2) ============ */
  step("L_vlb alone gives great likelihood but terrible samples. A tiny 0.001 weight keeps it as a guide for the variance — and importance sampling aims it where the bound is informative.",
    "Equation 16 + Figure 2: lambda = 0.001 hybrid loss; the first few VLB terms dominate (eq 18 samples t there)",
    function (g) {
      var qL = S("g", {}, g), qR = S("g", {}, g);
      TX(qL, 50, 132, "Hybrid objective (eq 16)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      box(qL, 55, 150, 350, 58, C.blue, null);
      TX(qL, 230, 175, "L_simple — MSE on \u03B5 (eq 14)", { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(qL, 230, 196, "main signal for \u03BC\u03B8", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      TX(qL, 230, 234, "+", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      box(qL, 55, 244, 350, 58, C.violet, null);
      TX(qL, 230, 269, "\u03BB \u00D7 L_vlb,   \u03BB = 0.001", { "font-size": 14, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(qL, 230, 290, "stop-grad on \u03BC\u03B8 — guides \u03A3\u03B8 only", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      arrow(qL, 230, 306, 230, 328, C.dim);
      box(qL, 55, 334, 350, 58, C.teal, null);
      TX(qL, 230, 369, "L_hybrid = L_simple + \u03BB L_vlb", { "font-size": 15, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
      TX(qL, 55, 416, "L_vlb alone: FID 56.7 (Table 1) — it needs L_simple", { "font-size": 12, fill: C.dim });
      /* right: Figure 2 bars */
      box(qR, 470, 108, 450, 290, C.line, null);
      TX(qR, 488, 133, "VLB terms L_t vs step (Figure 2)", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 540, y1: 150, x2: 540, y2: 360, stroke: C.dim, "stroke-width": 1.4 }, qR);
      S("line", { x1: 540, y1: 360, x2: 900, y2: 360, stroke: C.dim, "stroke-width": 1.4 }, qR);
      [[0, "10\u2070"], [2, "10\u207B\u00B2"], [4, "10\u207B\u2074"], [6, "10\u207B\u2076"]].forEach(function (tk) {
        TX(qR, 534, 198 + tk[0] * 27, tk[1], { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
      });
      TX(qR, 492, 160, "L_t", { "font-size": 11.5, fill: C.dim });
      TX(qR, 720, 382, "diffusion step t", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(qR, 548, 376, "0", { "font-size": 11, fill: C.dim });
      TX(qR, 896, 376, "4000", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var ms = [161, 143, 122, 103, 84, 68, 54, 43, 35, 27, 22, 16];
      var bars = [];
      ms.forEach(function (m, i) {
        var h = m;
        var b = S("rect", { x: 548 + i * 30, y: 360 - h, width: 22, height: h, rx: 2, fill: i < 3 ? C.teal : "#3a4654" }, qR);
        bars.push({ el: b, h: h });
      });
      TX(qR, 640, 176, "first few terms dominate", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(qR, 640, 196, "p_t \u221D \u221AE[L_t\u00B2] (eq 18)", { "font-size": 12, fill: C.sub });
      return {
        update: function (t) {
          qL.setAttribute("opacity", clamp(ease(t) * 2.5, 0, 1));
          qR.setAttribute("opacity", clamp(ease(t) * 2.5 - 0.6, 0, 1));
          bars.forEach(function (b, i) {
            var k = clamp(ease(t) * 2.2 - i * 0.06, 0, 1);
            b.el.setAttribute("height", Math.max(0.001, k * b.h));
            b.el.setAttribute("y", 360 - k * b.h);
          });
        }
      };
    });

  /* ============ scene 4 — fast sampling (Figure 4, section 4, eq 19) ============ */
  step("The linear schedule's tail is so noisy that skipping it costs almost nothing. At sampling time you can jump to any subsequence of steps — Sigma rescales itself, no retraining.",
    "Section 4 + eq 19: sample a subsequence — minutes become seconds; 250 steps still reach FID 2.92 (Figure 9)",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g);
      /* left: Figure 4 skip curves */
      box(q1, 40, 108, 420, 264, C.line, null);
      TX(q1, 55, 132, "FID when skipping a prefix (Figure 4)", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 90, y1: 330, x2: 430, y2: 330, stroke: C.dim, "stroke-width": 1.4 }, q1);
      S("line", { x1: 90, y1: 330, x2: 90, y2: 150, stroke: C.dim, "stroke-width": 1.4 }, q1);
      [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(function (f) {
        TX(q1, 90 + f * 680, 347, f.toFixed(1), { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      });
      [[20, "20"], [30, "30"], [40, "40"]].forEach(function (tk) {
        TX(q1, 84, 334 - (tk[0] - 15) * 3.5, tk[1], { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
      });
      TX(q1, 430, 362, "fraction skipped", { "font-size": 11.5, fill: C.dim, "text-anchor": "end" });
      var linD = "M90,312 L158,310 L226,308 L294,301 L362,287 L430,266";
      var cosD = "M90,312 L158,301 L226,284 L294,256 L362,217 L430,172";
      var pl = S("path", { d: linD, fill: "none", stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": 700 }, q1);
      var pc = S("path", { d: cosD, fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": 700 }, q1);
      S("line", { x1: 110, y1: 176, x2: 132, y2: 176, stroke: C.blue, "stroke-width": 2.5 }, q1);
      TX(q1, 138, 180, "linear", { "font-size": 12, fill: C.sub });
      S("line", { x1: 110, y1: 196, x2: 132, y2: 196, stroke: C.orange, "stroke-width": 2.5 }, q1);
      TX(q1, 138, 200, "cosine", { "font-size": 12, fill: C.sub });
      S("line", { x1: 226, y1: 150, x2: 226, y2: 330, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3,4" }, q1);
      TX(q1, 234, 160, "skip 20%: linear barely moves", { "font-size": 11.5, fill: C.sub });
      /* right: subsequence sampling */
      TX(q2, 500, 132, "Subsequence sampling (section 4)", { "font-size": 15.5, fill: C.ink, "font-weight": 700 });
      TX(q2, 505, 158, "trained: t = 1...4000", { "font-size": 11.5, fill: C.dim });
      for (var i = 0; i < 24; i++) S("circle", { cx: 512 + i * 16.5, cy: 172, r: 3, fill: C.dim }, q2);
      TX(q2, 505, 206, "sample: subsequence S", { "font-size": 11.5, fill: C.dim });
      for (var j = 0; j < 12; j++) S("circle", { cx: 512 + j * 33, cy: 220, r: 4.5, fill: C.teal }, q2);
      box(q2, 495, 246, 425, 64, C.line, null);
      TX(q2, 707, 272, "\u03B2_St = 1 \u2212 \u0101_St / \u0101_{S(t-1)};  ~\u03B2_St rescaled (eq 19)", { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(q2, 707, 296, "\u03A3\u03B8 auto-rescales — no retraining", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      box(q2, 495, 326, 200, 52, C.red, null);
      TX(q2, 595, 348, "4000 steps", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(q2, 595, 370, "minutes", { "font-size": 15, fill: C.red, "font-weight": 800, "text-anchor": "middle" });
      arrow(q2, 700, 352, 716, 352, C.dim);
      box(q2, 720, 326, 200, 52, C.teal, null);
      TX(q2, 820, 348, "subsequence", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(q2, 820, 370, "seconds", { "font-size": 15, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(q2, 495, 404, "250-step samples reach FID 2.92 (Figure 9)", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.5, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.5 - 0.6, 0, 1));
          var d = 700 * (1 - clamp(ease(t) * 1.5, 0, 1));
          pl.setAttribute("stroke-dashoffset", d);
          pc.setAttribute("stroke-dashoffset", d);
        }
      };
    });

  /* ============ scene 5 — headline (Tables 1, 4; Figure 9) ============ */
  step("Cosine schedule + learned Sigma_theta + hybrid loss: diffusion models that are strong on both likelihood and sample quality.",
    "Improved DDPM (Tables 1, 4): 3.53 bits/dim and FID 2.92 on ImageNet 64x64",
    function (g) {
      var q1 = S("g", {}, g), q2 = S("g", {}, g), q3 = S("g", {}, g);
      box(q1, 55, 112, 400, 118, C.teal, null);
      TX(q1, 255, 140, "Likelihood (Table 1)", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      TX(q1, 255, 178, "3.53 bits/dim", { "font-size": 27, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      TX(q1, 255, 210, "cosine \u00B7 L_vlb \u00B7 1.5M iters — DDPM: 3.77", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      box(q1, 505, 112, 400, 118, C.blue, null);
      TX(q1, 705, 140, "Sample quality (Table 4)", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      TX(q1, 705, 178, "FID 2.92", { "font-size": 27, fill: C.blue, "font-weight": 800, "text-anchor": "middle" });
      TX(q1, 705, 210, "Prec 0.82 \u00B7 Recall 0.71 — BigGAN-deep: 4.06", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var sqF = ["#3d6f9e", "#8a5a44", "#4a86c5", "#9e7b4f", "#6b4a8a", "#3d8a6f", "#8a4a5a", "#5a7a3d"];
      var names = ["ostrich", "goldfinch", "flamingo", "redshank", "pekinese", "papillon", "drake", "salamander"];
      for (var i = 0; i < 8; i++) {
        S("rect", { x: 70 + i * 105, y: 258, width: 56, height: 56, rx: 6, fill: sqF[i], stroke: C.line }, q2);
        TX(q2, 98 + i * 105, 332, names[i], { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(q2, 70, 358, "Figure 9: 250-step class-conditional samples from L_hybrid", { "font-size": 12, fill: C.dim });
      var ctr = makeCounters(q3, [
        { x: 200, c: C.teal, label: "NLL bits/dim — DDPM 3.77" },
        { x: 480, c: C.blue, label: "FID — BigGAN-deep 4.06" },
        { x: 760, c: C.orange, label: "sampling steps of 4000" }
      ]);
      ctr.set(["3.53", "2.92", "250"]);
      return {
        update: function (t) {
          q1.setAttribute("opacity", clamp(ease(t) * 2.5, 0, 1));
          q2.setAttribute("opacity", clamp(ease(t) * 2.5 - 0.5, 0, 1));
          q3.setAttribute("opacity", clamp(ease(t) * 2.5 - 1.0, 0, 1));
          ctr.set(["3.53", "2.92", String(Math.round(250 * clamp(ease(t) * 1.4, 0, 1)))]);
        }
      };
    });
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
    TX(svg, 40, 54, "Improved DDPM: 3 fixes for likelihood", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cosine schedule, learned variance, hybrid loss: 3.53 bits/dim and FID 2.92 on ImageNet 64x64.",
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
