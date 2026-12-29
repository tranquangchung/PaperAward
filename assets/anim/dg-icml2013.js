/* Domain Generalization via Invariant Feature Representation (ICML 2013, arXiv 1301.2115) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dg-icml2013.js"></script>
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function node(g, x, y, r, label, col) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x, y + 5, label, { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    return [c, t];
  }
  function edge(g, x1, y1, x2, y2, col, w, dash) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 1.5, "stroke-dasharray": dash || "none", opacity: 0 }, g);
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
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

  /* ============ scene 1 — the problem: domains drift ============ */
  step("Each training domain is a different distribution — different clinics, different scanners. The learner must also work on domains it never saw.",
    "Section 1: domain generalization — train on P_1..P_N, be tested on unseen P'.",
    function (g) {
      TX(g, 60, 116, "Same disease, different distributions", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* training domains: three clusters */
      var labs = [["P1", 210, 200, C.blue], ["P2", 140, 320, C.orange], ["P3", 280, 330, C.teal]];
      var clusters = [], i, j;
      for (i = 0; i < 3; i++) {
        var pts = [];
        for (j = 0; j < 7; j++) {
          var ang = j / 7 * Math.PI * 2;
          pts.push(node(g, labs[i][1] + Math.cos(ang) * 30, labs[i][2] + Math.sin(ang) * 24, 6, "", labs[i][3]));
        }
        var lt = TX(g, labs[i][1], labs[i][2] - 44, labs[i][0], { "font-size": 14, "font-weight": 700, fill: labs[i][3], "text-anchor": "middle", opacity: 0 });
        clusters.push([pts, lt]);
      }
      var trl = TX(g, 220, 420, "training domains (labelled)", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* unseen test domain */
      var tst = [];
      for (j = 0; j < 7; j++) {
        var a2 = j / 7 * Math.PI * 2;
        tst.push(node(g, 700 + Math.cos(a2) * 32, 270 + Math.sin(a2) * 26, 6, "", C.red));
      }
      var tlt = TX(g, 700, 200, "unseen domain P′", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var tstl = TX(g, 700, 380, "test time — no labels here", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var gap = edge(g, 360, 270, 610, 270, C.line, 1.5, "5 5");
      var note = TX(g, 480, 442, "A model fitted to P1–P3 must predict on P′ without ever seeing it.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.4, 0, 1));
          show([clusters, trl], e1);
          var e2 = ease(clamp((t - 0.45) / 0.3, 0, 1));
          show([tst, tlt, tstl, gap], e2);
          show(note, ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — distributional variance ============ */
  step("Measure how far the domains sit apart with a kernel: embed every domain into feature space and average the embedding distances — the distributional variance tr(KQ).",
    "Equations 1–4: kernel mean embeddings μ_P; distributional variance = tr(Σ)/N; from samples: tr(KQ).",
    function (g) {
      TX(g, 60, 116, "One number for \u201chow different are these domains?\u201d", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* RKHS plane with three embedding points */
      var m1 = node(g, 250, 180, 10, "", C.blue), m2 = node(g, 150, 330, 10, "", C.orange), m3 = node(g, 350, 350, 10, "", C.teal);
      var lb1 = TX(g, 250, 156, "μ_P1", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var lb2 = TX(g, 118, 342, "μ_P2", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var lb3 = TX(g, 382, 362, "μ_P3", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var d1 = edge(g, 250, 180, 150, 330, C.red, 1.4), d2 = edge(g, 250, 180, 350, 350, C.red, 1.4), d3 = edge(g, 150, 330, 350, 350, C.red, 1.4);
      var dlab = TX(g, 210, 420, "distances between embeddings", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var frame = S("rect", { x: 90, y: 130, width: 320, height: 300, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
      TX(g, 250, 122, "RKHS ℋ", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* right: formula card */
      var card = box(g, 480, 170, 400, 130, "", C.orange, 12);
      var f1 = TX(g, 680, 214, "V_H(P¹,…,Pᴺ) = (1/N) tr Σ", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var f2 = TX(g, 680, 248, "= (1/N) Σᵢ ‖μ_Pi − μ̄‖²   spread about barycenter (Eq. 3)", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var f3 = TX(g, 680, 280, "empirically:  tr(KQ)   (Eq. 4)", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 680, 350, "Q encodes domain membership: positive inside a domain,", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 680, 372, "negative across domains — so tr(KQ) counts cross-domain", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note3 = TX(g, 680, 394, "spread. Small tr(KQ) ⇒ domains look alike.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.35, 0, 1));
          show([m1, m2, m3, lb1, lb2, lb3, frame], s1);
          show([d1, d2, d3, dlab], ease(clamp((t - 0.3) / 0.25, 0, 1)));
          var s3 = ease(clamp((t - 0.55) / 0.25, 0, 1));
          show([card, f1, f2, f3], s3);
          show([note, note2, note3], ease(clamp((t - 0.82) / 0.18, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — the objective: one ratio ============ */
  step("One ratio drives everything: maximize label-explained variance, minimize across-domain variance. The leading generalized eigenvector wins the tradeoff automatically.",
    "Equation 9 (DICA objective): maximize label alignment over across-domain variance, over projections B.",
    function (g) {
      TX(g, 60, 116, "Two opposing goals, one ratio", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* numerator card */
      var num = box(g, 80, 150, 380, 100, "", C.teal, 12);
      var n1 = TX(g, 270, 190, "label-explained variance", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 270, 222, "βᵀ L(L+nεI)⁻¹K² β  (Eq. 8)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* denominator card */
      var den = box(g, 500, 150, 380, 100, "", C.orange, 12);
      var d1 = TX(g, 690, 190, "across-domain variance", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var d2 = TX(g, 690, 222, "tr(BᵀKQKB + BKB) — projected spread", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var frac = edge(g, 470, 200, 490, 200, C.line, 1.5);
      /* ratio card */
      var ratio = box(g, 240, 290, 480, 90, "", C.blue, 12);
      var r1 = TX(g, 480, 328, "maximize   label variance / domain variance", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var r2 = TX(g, 480, 358, "shrink spread while keeping what labels need", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var a1 = arrow(g, 270, 260, 400, 285, C.teal);
      var a2 = arrow(g, 690, 260, 560, 285, C.orange);
      var note = TX(g, 480, 430, "The eigenvalue solution trades them off automatically — the leading eigenvector wins the compromise.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.3, 0, 1));
          show([num, n1, n2, frac], e1);
          var e2 = ease(clamp((t - 0.25) / 0.3, 0, 1));
          show([den, d1, d2], e2);
          var e3 = ease(clamp((t - 0.55) / 0.25, 0, 1));
          show([ratio, r1, r2, a1, a2], e3);
          show(note, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — Algorithm 1: everything is Gram matrices ============ */
  step("Nothing touches feature space. Gram matrices K and L feed one generalized eigenproblem; its top eigenvectors are the invariant directions.",
    "Equation 11 and Algorithm 1: (1/n)L(L+nεI)⁻¹K²B = (KQK+K+λI)BΓ.",
    function (g) {
      TX(g, 60, 116, "Algorithm 1 — solve once, read off the directions", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* inputs */
      var kbox = box(g, 70, 140, 170, 56, "K  (input Gram)", C.blue, 13);
      var lbox = box(g, 70, 220, 170, 56, "L  (output Gram)", C.red, 13);
      var qbox = box(g, 70, 300, 170, 56, "Q  (domain weights)", C.orange, 13);
      /* middle: eigenproblem */
      var eig = box(g, 330, 180, 300, 120, "", C.teal, 12);
      var e1 = TX(g, 480, 222, "generalized eigenproblem", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var e2 = TX(g, 480, 252, "(1/n)L(L+nεI)⁻¹K² B", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var e3 = TX(g, 480, 276, "= (KQK + K + λI) B Γ", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      /* output */
      var bout = box(g, 720, 180, 170, 120, "", C.blue, 12);
      var b1 = TX(g, 805, 228, "B", { "font-size": 26, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var b2 = TX(g, 805, 258, "top m eigenvectors", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var b3 = TX(g, 805, 278, "= invariant directions", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* arrows */
      var ka = arrow(g, 245, 168, 325, 210, C.blue);
      var la = arrow(g, 245, 248, 325, 240, C.red);
      var qa = arrow(g, 245, 328, 325, 270, C.orange);
      var oa = arrow(g, 635, 240, 715, 240, C.teal);
      var note = TX(g, 480, 400, "Samples enter only through kernel values — no explicit feature maps, no integrals.", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 424, "Γ holds the Lagrange multipliers fixing each direction's ratio.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.3, 0, 1));
          show([kbox, lbox, qbox], s1);
          var s2 = ease(clamp((t - 0.3) / 0.25, 0, 1));
          show([eig, e1, e2, e3], s2);
          var s3 = ease(clamp((t - 0.55) / 0.2, 0, 1));
          show([ka, la, qa], s3);
          var s4 = ease(clamp((t - 0.72) / 0.15, 0, 1));
          show([oa, bout, b1, b2, b3], s4);
          show([note, note2], ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — test time on an unseen domain ============ */
  step("A new point from an unseen domain is described only by its kernel values to the training data. Projected on B, the same directions keep working — no retraining, no test labels.",
    "Algorithm 1, Step 5: coords = k_t·B for a new point x_t; hand them to any downstream kernel learner.",
    function (g) {
      TX(g, 60, 116, "Test time on an unseen domain", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* stage 1: training cluster + one test point */
      var cn1 = node(g, 140, 240, 7, "", C.blue), cn2 = node(g, 166, 228, 7, "", C.blue), cn3 = node(g, 118, 224, 7, "", C.blue), cn4 = node(g, 154, 262, 7, "", C.blue), cn5 = node(g, 124, 258, 7, "", C.blue);
      var trl = TX(g, 140, 320, "train samples x₁,…,x_n", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var tp = node(g, 140, 160, 8, "", C.red);
      var tpl = TX(g, 160, 148, "x_t from unseen domain", { "font-size": 13, fill: C.red, opacity: 0 });
      var ka = arrow(g, 190, 220, 320, 240, C.orange);
      /* stage 2: kernel row card */
      var kcard = box(g, 330, 180, 250, 110, "", C.orange, 12);
      var k1 = TX(g, 455, 218, "k_t = [k(x₁,x_t), …, k(x_n,x_t)]", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var k2 = TX(g, 455, 248, "kernel values to all training points", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var k3 = TX(g, 455, 270, "one row of the projected kernel K̃ = KBBᵀK", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var kb = arrow(g, 590, 235, 660, 235, C.teal);
      /* stage 3: coordinates card */
      var ccard = box(g, 670, 180, 230, 110, "", C.teal, 12);
      var c1 = TX(g, 785, 218, "coords = k_t B", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var c2 = TX(g, 785, 248, "one coordinate per invariant", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var c3 = TX(g, 785, 268, "direction b_k = Kβ_k", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 380, "Coordinates live in the invariant subspace: domain shift perturbs kernel values mildly,", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 404, "so any downstream kernel learner (SVM, KRR) trained on B stays reliable.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var s1 = ease(clamp(t / 0.3, 0, 1));
          show([cn1, cn2, cn3, cn4, cn5, trl, tp, tpl], s1);
          var s2 = ease(clamp((t - 0.3) / 0.25, 0, 1));
          show([ka, kcard, k1, k2, k3], s2);
          var s3 = ease(clamp((t - 0.55) / 0.2, 0, 1));
          show([kb, ccard, c1, c2, c3], s3);
          show([note, note2], ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Held-out subjects: on GvHD (Table 2), DICA scores 94.80% accuracy with the tightest spread (±3.81 vs ±7.20); on Parkinson's (Table 3), RMSE drops to 10.02 vs 11.50 for pooled input.",
    "Tables 2–3: leave-one-subject-out results — DICA's win is stability, not just averages.",
    function (g) {
      var y0 = 400, y1 = 180;
      var mkbar = function (cx, val, vmin, vmax, col, w, lab) {
        var k = (y0 - y1) / (vmax - vmin);
        var yv = y0 - (val - vmin) * k;
        var h = y0 - yv;
        var es = 0;
        var r = S("rect", { x: cx - w / 2, y: y0, width: w, height: 0, fill: col, "fill-opacity": 0.22, stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
        return { r: r, yv: yv, h: h, k: k, lab: lab };
      };
      /* left panel: GvHD accuracy (Table 2) */
      var tL = TX(g, 240, 152, "GvHD accuracy — Table 2", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var tL2 = TX(g, 240, 170, "percent, leave-one-subject-out", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bL0 = edge(g, 70, 400, 410, 400, C.line, 1.2);
      var xl1 = TX(g, 130, 420, "input", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var xl2 = TX(g, 240, 420, "KPCA", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var xl3 = TX(g, 350, 420, "DICA", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* right panel: Parkinson's RMSE (Table 3) */
      var tR = TX(g, 710, 152, "Parkinson's RMSE — Table 3", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var tR2 = TX(g, 710, 170, "lower is better", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bR0 = edge(g, 520, 400, 900, 400, C.line, 1.2);
      var xl4 = TX(g, 620, 420, "pooled input", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var xl5 = TX(g, 800, 420, "DICA", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var n6 = TX(g, 480, 452, "Grey bars: pooled-input and KPCA baselines — same training data, wider spread across subjects.", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var bars = [
        { m: mkbar(130, 93.19, 85, 105, C.sub, 56), e: 7.20, lab: "93.19 ± 7.20" },
        { m: mkbar(240, 93.11, 85, 105, C.sub, 56), e: 6.83, lab: "93.11 ± 6.83" },
        { m: mkbar(350, 94.80, 85, 105, C.teal, 56), e: 3.81, lab: "94.80 ± 3.81" },
        { m: mkbar(620, 11.50, 0, 16, C.sub, 64), e: 1.56, lab: "11.50 ± 1.56" },
        { m: mkbar(800, 10.02, 0, 16, C.teal, 64), e: 1.01, lab: "10.02 ± 1.01" }
      ];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i], m = b.m;
        var cx = m.r.getAttribute("x") * 1 + (m.r.getAttribute("width") * 1) / 2;
        var es = b.e * m.k;
        m.eb = [
          S("line", { x1: cx, y1: m.yv - es, x2: cx, y2: m.yv + es, stroke: C.sub, "stroke-width": 1.4, opacity: 0 }, g),
          S("line", { x1: cx - 7, y1: m.yv - es, x2: cx + 7, y2: m.yv - es, stroke: C.sub, "stroke-width": 1.4, opacity: 0 }, g),
          S("line", { x1: cx - 7, y1: m.yv + es, x2: cx + 7, y2: m.yv + es, stroke: C.sub, "stroke-width": 1.4, opacity: 0 }, g)
        ];
        m.lb = TX(g, cx, m.yv - es - 8, b.lab, { "font-size": 12.5, "font-weight": 700, fill: m.r.getAttribute("stroke"), "text-anchor": "middle", opacity: 0 });
      }
      return {
        update: function (t) {
          show([tL, tL2, tR, tR2, bL0, bR0, xl1, xl2, xl3, xl4, xl5], ease(clamp(t / 0.2, 0, 1)));
          for (var i = 0; i < bars.length; i++) {
            var m = bars[i].m;
            var gr = ease(clamp((t - 0.2 - i * 0.07) / 0.25, 0, 1));
            m.r.setAttribute("height", m.h * gr);
            m.r.setAttribute("y", y0 - m.h * gr);
            m.r.setAttribute("opacity", gr > 0 ? 1 : 0);
            var ev = ease(clamp((t - 0.6 - i * 0.05) / 0.15, 0, 1));
            show(m.eb, ev);
            show(m.lb, ev);
          }
          show(n6, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ---------- engine boilerplate ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Domain Generalization via Invariant Feature Representation", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Muandet, Balduzzi & Schölkopf · ICML 2013 · arXiv 1301.2115", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();

