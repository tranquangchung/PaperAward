/* StVB (arXiv 1206.6430, ICML 2012) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/stvb-icml2012.js"></script>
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
  /* ============ scene 1 — the conjugacy wall ============ */
  step("Mean-field variational Bayes updates in closed form only inside conjugate families. The moment a model term has no tractable expectation - the logistic link, the HDP log-gamma - every update rule dies.",
    "mean-field q = product of factors \u00B7 ELBO = E_Q[ln P(X,Theta|Upsilon)] + H[Q] \u00B7 ICML 2012 \u00B7 Paisley, Blei, Jordan",
    function (g) {
      TX(g, 60, 126, "conjugate case: algebra works", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var cBox = S("rect", { x: 60, y: 142, width: 430, height: 88, rx: 8, fill: "#12201b", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      var c1 = TX(g, 76, 166, "Dirichlet prior x conjugate likelihood", { "font-size": 13.5, fill: C.teal, "font-weight": 700, opacity: 0 });
      var c2 = TX(g, 76, 188, "every expectation has a closed form:", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var c3 = TX(g, 76, 210, "updates are just plug-in formulas", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var nBox = S("rect", { x: 60, y: 250, width: 430, height: 118, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
      var n1 = TX(g, 76, 274, "the ELBO is only an objective:", { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 });
      var n2 = TX(g, 76, 298, "L(X, Psi) = E_Q[ ln P(X, Theta | Upsilon) ] + H[ Q(Theta | Psi) ]", { "font-size": 11.5, fill: C.orange, "font-weight": 700, opacity: 0 });
      var n3 = TX(g, 76, 322, "nothing forces its gradient to be closed-form", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var n4 = TX(g, 76, 344, "mean-field factorization splits L into E_Q[f_j] + H[q_i]", { "font-size": 12, fill: C.dim, opacity: 0 });

      TX(g, 530, 126, "when conjugacy dies", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var r1 = S("rect", { x: 530, y: 142, width: 370, height: 74, rx: 8, fill: "#1a1416", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g);
      var r1a = TX(g, 546, 166, "logistic regression", { "font-size": 13.5, fill: C.red, "font-weight": 700, opacity: 0 });
      var r1b = TX(g, 546, 188, "E_q[ ln sigma( y x^T theta ) ] - no closed form", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var r2 = S("rect", { x: 530, y: 230, width: 370, height: 74, rx: 8, fill: "#1a1416", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g);
      var r2a = TX(g, 546, 254, "HDP topic model", { "font-size": 13.5, fill: C.red, "font-weight": 700, opacity: 0 });
      var r2b = TX(g, 546, 276, "E_q[ ln Gamma( beta theta_k ) ] diverges at 0", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var note = TX(g, 530, 336, "practitioner's choice: point estimates + sampling, or no Bayes", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var note2 = TX(g, 60, 400, "this paper: optimize the ELBO by stochastic search instead of algebra", { "font-size": 13.5, fill: C.teal, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var o1 = clamp(e * 2.4 - 0.3, 0, 1);
          [cBox, c1, c2, c3].forEach(function (n) { n.setAttribute("opacity", o1); });
          var o2 = clamp(e * 2.2 - 0.8, 0, 1);
          [nBox, n1, n2, n3, n4].forEach(function (n) { n.setAttribute("opacity", o2); });
          var o3 = clamp(e * 2.2 - 0.6, 0, 1);
          [r1, r1a, r1b].forEach(function (n) { n.setAttribute("opacity", o3); });
          var o4 = clamp(e * 2.2 - 1.1, 0, 1);
          [r2, r2a, r2b].forEach(function (n) { n.setAttribute("opacity", o4); });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.5, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2.2 - 1.9, 0, 1));
        }
      };
    });

  /* ============ scene 2 — score-function trick + sampling loop ============ */
  step("The score-function identity moves the derivative inside the expectation, so the gradient of E_q[f] becomes an average over samples of q. One batch per iteration, one Robbins-Monro step.",
    "score-function trick (Eq. 5) \u00B7 Monte Carlo gradient (Eq. 6) \u00B7 Robbins-Monro update (Eq. 7)",
    function (g) {
      TX(g, 60, 126, "move the derivative inside", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var e1 = S("rect", { x: 60, y: 142, width: 440, height: 62, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6, opacity: 0 }, g);
      var e1t = TX(g, 76, 168, "grad_psi E_q[ f(theta) ] = E_q[ f(theta) grad_psi ln q ]", { "font-size": 13.5, fill: C.violet, "font-weight": 700, opacity: 0 });
      var e1s = TX(g, 76, 190, "Eq. 5 - the gradient is again an expectation under q", { "font-size": 12, fill: C.dim, opacity: 0 });
      var e2 = S("rect", { x: 60, y: 218, width: 440, height: 62, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g);
      var e2t = TX(g, 76, 244, "zeta = (1/S) sum_s  f(theta(s)) grad_psi ln q(theta(s))", { "font-size": 13.5, fill: C.blue, "font-weight": 700, opacity: 0 });
      var e2s = TX(g, 76, 266, "Eq. 6 - average S weighted scores: the stochastic gradient", { "font-size": 12, fill: C.dim, opacity: 0 });
      var e3 = S("rect", { x: 60, y: 294, width: 440, height: 76, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      var e3t = TX(g, 76, 320, "psi(t+1) = psi(t) + rho_t grad h(X,Psi) + rho_t zeta_t", { "font-size": 13.5, fill: C.teal, "font-weight": 700, opacity: 0 });
      var e3s = TX(g, 76, 342, "Eq. 7 - Robbins-Monro: rho_t = (w+t)^-eta, eta in (0.5, 1]", { "font-size": 12, fill: C.sub, opacity: 0 });
      var e3n = TX(g, 76, 360, "sum rho_t = inf, sum rho_t^2 < inf", { "font-size": 11.5, fill: C.dim, opacity: 0 });

      TX(g, 540, 126, "one iteration", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var loop = [
        ["draw theta(s) ~ q( . | psi )", C.blue],
        ["evaluate factor values f_j", C.violet],
        ["weight by scores, average -> zeta", C.teal],
        ["one Robbins-Monro step -> psi(t+1)", C.orange]
      ];
      var lrows = [];
      loop.forEach(function (d, i) {
        var y = 146 + i * 62;
        var r = S("rect", { x: 540, y: y, width: 360, height: 44, rx: 8, fill: "#141b23", stroke: d[1], "stroke-width": 1.5, opacity: 0 }, g);
        var t = TX(g, 556, y + 27, d[0], { "font-size": 13, fill: C.ink, "font-weight": 600, opacity: 0 });
        lrows.push([r, t]);
        if (i < 3) arrow(g, 720, y + 44, 720, y + 60, C.dim);
      });
      arrow(g, 540, 330, 522, 330, C.dim);
      var note = TX(g, 540, 396, "cost per iteration scales with S, not with model size", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var o1 = clamp(e * 2.4 - 0.2, 0, 1);
          [e1, e1t, e1s].forEach(function (n) { n.setAttribute("opacity", o1); });
          var o2 = clamp(e * 2.4 - 0.7, 0, 1);
          [e2, e2t, e2s].forEach(function (n) { n.setAttribute("opacity", o2); });
          var o3 = clamp(e * 2.4 - 1.2, 0, 1);
          [e3, e3t, e3s, e3n].forEach(function (n) { n.setAttribute("opacity", o3); });
          lrows.forEach(function (c, j) {
            var o = clamp(e * 2.4 - 0.4 - j * 0.22, 0, 1);
            c.forEach(function (n) { n.setAttribute("opacity", o); });
          });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.6, 0, 1));
        }
      };
    });
  /* ============ scene 3 — control variates ============ */
  step("Subtract a term with known expectation - a lower bound, or a second-order Taylor expansion - and the gradient stays unbiased while its variance collapses by a factor of 1 - Corr(f, g)^2.",
    "control variate (Eq. 8) \u00B7 optimal scale a* (Eq. 10) \u00B7 variance ratio (Eq. 11)",
    function (g) {
      TX(g, 60, 126, "subtract something known", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var e1 = S("rect", { x: 60, y: 142, width: 430, height: 66, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6, opacity: 0 }, g);
      var e1t = TX(g, 76, 168, "f_hat = f(theta) - a ( g(theta) - E_q[ g ] )", { "font-size": 13.5, fill: C.violet, "font-weight": 700, opacity: 0 });
      var e1s = TX(g, 76, 190, "Eq. 8 - unbiased for ANY a (mean-zero term)", { "font-size": 12, fill: C.dim, opacity: 0 });
      var e2 = S("rect", { x: 60, y: 222, width: 430, height: 66, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
      var e2t = TX(g, 76, 248, "a* = Cov( f, g ) / Var( g )", { "font-size": 13.5, fill: C.orange, "font-weight": 700, opacity: 0 });
      var e2s = TX(g, 76, 270, "Eq. 10 - least-squares-optimal scale, estimated online", { "font-size": 12, fill: C.dim, opacity: 0 });
      var e3 = S("rect", { x: 60, y: 302, width: 430, height: 66, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      var e3t = TX(g, 76, 328, "Var(f_hat) / Var(f) = 1 - Corr(f, g)^2", { "font-size": 13.5, fill: C.teal, "font-weight": 700, opacity: 0 });
      var e3s = TX(g, 76, 350, "Eq. 11 - the payoff; measured live in Figure 3", { "font-size": 12, fill: C.dim, opacity: 0 });

      TX(g, 530, 126, "variance, before and after", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var b1 = S("rect", { x: 530, y: 150, width: 360, height: 44, rx: 6, fill: C.red, opacity: 0 }, g);
      var b1t = TX(g, 538, 177, "Var(f)  - raw score-function noise", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
      var b2 = S("rect", { x: 530, y: 214, width: 360, height: 44, rx: 6, fill: C.teal, opacity: 0 }, g);
      var b2t = TX(g, 640, 241, "Var(f_hat) = (1 - Corr^2) Var(f)", { "font-size": 13, fill: C.ink, "font-weight": 700, opacity: 0 });
      var b2n = TX(g, 530, 284, "Corr = 0.9  ->  19% of the original variance", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var b3 = TX(g, 530, 320, "two control variates studied:", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var b4 = TX(g, 530, 342, "- Jaakkola-Jordan lower bound on sigma", { "font-size": 12.5, fill: C.blue, opacity: 0 });
      var b5 = TX(g, 530, 362, "- 2nd-order Taylor expansion (delta method)", { "font-size": 12.5, fill: C.blue, opacity: 0 });
      var note = TX(g, 60, 402, "Taylor CV needs far fewer samples than the bound CV (Figure 3, top)", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var o1 = clamp(e * 2.4 - 0.2, 0, 1);
          [e1, e1t, e1s].forEach(function (n) { n.setAttribute("opacity", o1); });
          var o2 = clamp(e * 2.4 - 0.7, 0, 1);
          [e2, e2t, e2s].forEach(function (n) { n.setAttribute("opacity", o2); });
          var o3 = clamp(e * 2.4 - 1.2, 0, 1);
          [e3, e3t, e3s].forEach(function (n) { n.setAttribute("opacity", o3); });
          var w = 360 * clamp(e * 2 - 0.6, 0, 1);
          b1.setAttribute("width", w); b1.setAttribute("opacity", clamp(e * 2.2 - 0.5, 0, 1));
          b1t.setAttribute("opacity", clamp(e * 2.2 - 0.7, 0, 1));
          var w2 = 360 * (1 - 0.81) * clamp(e * 2 - 1.1, 0, 1) + 26 * clamp(e * 2 - 1.1, 0, 1);
          b2.setAttribute("width", Math.max(w2, 2));
          b2.setAttribute("opacity", clamp(e * 2.2 - 1.0, 0, 1));
          b2t.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          b2n.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          [b3, b4, b5].forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 2.2 - 1.5 - i * 0.1, 0, 1)); });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.9, 0, 1));
        }
      };
    });

  /* ============ scene 4 — results: true objective + runtime ============ */
  step("On five data sets the stochastic search with control variates reaches a much better true ELBO (Eq. 14) than Laplace or bound-based VB - and with Taylor CV the pima run drops from over two years to 1.7 minutes.",
    "Table 1 - true lower bound Eq. (14), higher is better \u00B7 Table 2 - running time per data set",
    function (g) {
      TX(g, 60, 124, "wdbc: true objective, Eq. (14)", { "font-size": 16, fill: C.ink, "font-weight": 800 });
      var rows = [
        ["Taylor CV", -74.6, C.teal],
        ["J&J CV", -74.8, C.blue],
        ["Laplace", -80.0, C.dim],
        ["J&J bnd", -86.2, C.violet]
      ];
      var scale = 3.3;
      rows.forEach(function (r, i) {
        var y = 146 + i * 46;
        TX(g, 60, y + 16, r[0], { "font-size": 13, fill: C.sub, "font-weight": 600 });
        var w = Math.abs(r[1]) * scale;
        var bar = S("rect", { x: 176, y: y, width: w, height: 26, rx: 5, fill: r[2], opacity: 0 }, g);
        var vt = TX(g, 176 + w + 10, y + 18, r[1].toFixed(1), { "font-size": 13.5, fill: C.ink, "font-weight": 800, opacity: 0 });
        r.bar = bar; r.vt = vt;
      });
      TX(g, 60, 342, "values are negative: higher is better,", { "font-size": 12.5, fill: C.dim });
      TX(g, 60, 362, "so shorter bars win - CV takes all 5.", { "font-size": 12.5, fill: C.dim });

      TX(g, 530, 124, "pima: running time (Table 2)", { "font-size": 16, fill: C.ink, "font-weight": 800 });
      var t2 = [
        ["SS, no CV", "> 2 yr", 230, C.red],
        ["J&J CV", "18 m", 60, C.blue],
        ["Taylor CV", "1.7 m", 10, C.teal]
      ];
      t2.forEach(function (r, i) {
        var y = 146 + i * 46;
        TX(g, 530, y + 16, r[0], { "font-size": 13, fill: C.sub, "font-weight": 600 });
        var bar = S("rect", { x: 630, y: y, width: r[2], height: 26, rx: 5, fill: r[3], opacity: 0 }, g);
        var vt = TX(g, 630 + r[2] + 8, y + 18, r[1], { "font-size": 13.5, fill: C.ink, "font-weight": 800, opacity: 0 });
        r.bar = bar; r.vt = vt;
      });
      TX(g, 530, 296, "bar lengths schematic; the numbers are Table 2", { "font-size": 12, fill: C.dim });
      TX(g, 530, 316, "Laplace runs in 29 ms but scores -3985 on pima.", { "font-size": 12.5, fill: C.dim });
      TX(g, 530, 336, "Taylor CV: 1.7 m at -3974 - near-optimal and cheap.", { "font-size": 12.5, fill: C.dim });
      var note = TX(g, 60, 408, "control variates turn sampling VB from a curiosity into a usable method", { "font-size": 13, fill: C.teal, "font-weight": 700, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (r, i) {
            var o = clamp(e * 2.4 - 0.2 - i * 0.18, 0, 1);
            r.bar.setAttribute("opacity", o);
            r.vt.setAttribute("opacity", o);
          });
          t2.forEach(function (r, i) {
            var o = clamp(e * 2.4 - 0.4 - i * 0.18, 0, 1);
            r.bar.setAttribute("opacity", o);
            r.vt.setAttribute("opacity", o);
          });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
        }
      };
    });
  /* ============ scene 5 — headline ============ */
  step("Control variates make variational Bayes by stochastic search competitive: near-optimal posteriors, minutes instead of years, and the best average rank on the HDP across 32 configurations.",
    "Tables 1-3 \u00B7 ICML 2012 \u00B7 Paisley, Blei, Jordan \u00B7 arXiv 1206.6430",
    function (g) {
      var cards = [
        { x: 60, t: "> 2 yr  ->  1.7 min", s: "pima, Taylor CV vs plain\nsampling VB (Table 2)", c: C.teal },
        { x: 370, t: "1 - Corr(f,g)^2", s: "variance removed by one\ncontrol variate (Eq. 11)", c: C.blue },
        { x: 680, t: "66% ranked 1st", s: "HDP-stochastic over 32\nparameter/data pairs (T3)", c: C.orange }
      ];
      var cs = [];
      cards.forEach(function (cd) {
        var r = S("rect", { x: cd.x, y: 150, width: 280, height: 150, rx: 10, fill: "#141b23", stroke: cd.c, "stroke-width": 2, opacity: 0 }, g);
        var tt = TX(g, cd.x + 140, 196, cd.t, { "font-size": 21, fill: cd.c, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
        var ss = TX(g, cd.x + 140, 232, cd.s.split("\n")[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var ss2 = TX(g, cd.x + 140, 252, cd.s.split("\n")[1], { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        cs.push([r, tt, ss, ss2]);
      });
      TX(g, 480, 344, "stochastic search + control variates = scalable, unbiased variational Bayes", { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(g, 480, 372, "the ELBO is an optimization problem - solve it like one", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "pima with Taylor CV" },
        { x: 480, c: C.blue, label: "best avg rank, HDP" },
        { x: 760, c: C.orange, label: "wdbc true objective" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cs.forEach(function (row, i) {
            var o = clamp(e * 2.4 - 0.3 - i * 0.3, 0, 1);
            row.forEach(function (n) { n.setAttribute("opacity", o); });
          });
          ctr.set(["1.7 min", "0.66", "-74.6"]);
          ctr.hide(clamp(e * 2 - 1.2, 0, 1));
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
    TX(svg, 40, 54, "Stochastic search variational Bayes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Control variates make sampling VB viable: pima 1.7 min vs 2+ yr, best ELBO on 5 data sets.",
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
