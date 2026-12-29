/* DANN (arXiv 1409.7495, ICML 2014) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dann-icml2014.js"></script>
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
  /* ============ scene 1 — the problem: domain shift ============ */
  step("Problem: the same digit classifier fails on a shifted target domain - MNIST digits vs MNIST-M blended with photo backgrounds.",
    "Source is labeled, target is unlabeled; labels and label sets are unchanged (covariate shift).",
    function (g) {
      TX(g, 60, 122, "The problem: same labels, different images", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      S("rect", { x: 60, y: 140, width: 260, height: 200, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 190, 168, "source: MNIST (labeled)", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 118, 268, "7", { "font-size": 64, fill: C.ink, "font-weight": 700 });
      TX(g, 186, 292, "3", { "font-size": 64, fill: C.ink, "font-weight": 700 });
      TX(g, 252, 262, "5", { "font-size": 64, fill: C.ink, "font-weight": 700 });
      TX(g, 190, 326, "clean black background", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      S("rect", { x: 640, y: 140, width: 260, height: 200, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.6 }, g);
      TX(g, 770, 168, "target: MNIST-M (unlabeled)", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var dots = S("g", { opacity: 0 }, g);
      var cols = [C.teal, C.orange, C.violet, C.blue];
      var i, a, r;
      for (i = 0; i < 46; i++) {
        a = i * 2.399963; r = 14 + ((i * 37) % 96);
        S("circle", {
          cx: 770 + r * Math.cos(a) * 1.15, cy: 252 + r * Math.sin(a) * 0.62,
          r: 1.6 + (i % 3) * 0.9, fill: cols[i % 4], opacity: 0.55
        }, dots);
      }
      TX(g, 718, 268, "7", { "font-size": 64, fill: C.ink, "font-weight": 700 });
      TX(g, 786, 292, "3", { "font-size": 64, fill: C.ink, "font-weight": 700 });
      TX(g, 852, 262, "5", { "font-size": 64, fill: C.ink, "font-weight": 700 });
      TX(g, 770, 326, "photo patches blended in (BSDS500)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      arrow(g, 345, 240, 615, 240, C.dim);
      TX(g, 480, 224, "domain shift", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
      var noteTx = TX(g, 480, 274, "train on source labels only;", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var note2 = TX(g, 480, 296, "predict on target images", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

      TX(g, 60, 384, "Covariate shift: the input distribution moves, the label set does not.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 410, "Goal: features that work on the target - without a single target label.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        var e = ease(t);
        dots.setAttribute("opacity", e);
        var o2 = clamp((e - 0.4) / 0.4, 0, 1);
        noteTx.setAttribute("opacity", o2);
        note2.setAttribute("opacity", o2);
      } };
    });

  /* ============ scene 2 — architecture + gradient reversal layer ============ */
  step("Fix: a gradient reversal layer (GRL) between features and a domain classifier - identity forward, gradients x (-lambda) backward.",
    "Ordinary SGD on the summed losses then runs the min-max updates of Eqs. (4)-(6).",
    function (g) {
      TX(g, 60, 122, "The fix: one extra layer, plain SGD", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      var pulse = S("circle", { cx: 800, cy: 358, r: 5.5, fill: C.orange }, g); /* behind the boxes: reads as passing through */

      TX(g, 62, 268, "x", { "font-size": 24, fill: C.ink, "font-weight": 800 });
      TX(g, 62, 292, "source or target", { "font-size": 12, fill: C.dim });
      arrow(g, 96, 270, 172, 270, C.dim);

      box(g, 176, 234, 190, 72, C.teal, "G_f  feature extractor", 14);
      box(g, 560, 140, 180, 60, C.blue, "G_y  label predictor", 14);
      arrow(g, 344, 240, 556, 176, C.dim);
      TX(g, 792, 168, "L_y", { "font-size": 22, fill: C.ink, "font-weight": 800 });
      TX(g, 768, 192, "source only", { "font-size": 12, fill: C.dim });
      arrow(g, 742, 170, 780, 170, C.dim);

      box(g, 420, 330, 130, 56, C.violet, "GRL", 16);
      arrow(g, 330, 306, 442, 330, C.dim);
      box(g, 600, 330, 170, 56, C.red, "G_d  domain classifier", 12.5);
      arrow(g, 552, 358, 596, 358, C.dim);
      TX(g, 812, 362, "L_d", { "font-size": 22, fill: C.ink, "font-weight": 800 });
      TX(g, 782, 386, "all samples", { "font-size": 12, fill: C.dim });
      arrow(g, 772, 358, 800, 358, C.dim);

      var eqTx = TX(g, 240, 424, "forward:  R(x) = x          backward:  grad x (-lambda)", { "font-size": 14.5, fill: C.sub });
      var flipTx = TX(g, 485, 318, "grad x (-lambda)", { "font-size": 13, fill: C.red, "text-anchor": "middle", "font-weight": 700 });

      return { update: function (t) {
        var e = ease(t);
        eqTx.setAttribute("opacity", clamp((e - 0.5) / 0.4, 0, 1));
        var u = (t * 1.6) % 1;
        var x, y;
        if (u < 0.33) { x = lerp(800, 690, u / 0.33); y = 358; }
        else if (u < 0.62) { x = lerp(690, 485, (u - 0.33) / 0.29); y = 358; }
        else { x = lerp(485, 275, (u - 0.62) / 0.38); y = lerp(358, 272, (u - 0.62) / 0.38); }
        pulse.setAttribute("cx", x); pulse.setAttribute("cy", y);
        pulse.setAttribute("fill", u < 0.62 ? C.orange : C.red);
        var inBox = (x > 176 && x < 366 && y > 234 && y < 306) ||
                    (x > 420 && x < 550 && y > 330 && y < 386) ||
                    (x > 600 && x < 770 && y > 330 && y < 386);
        pulse.setAttribute("opacity", inBox ? 0 : 1);
        flipTx.setAttribute("opacity", (u >= 0.55 && u <= 0.85) ? 1 : 0);
      } };
    });
  /* ============ scene 3 — without vs with reversal: feature clouds ============ */
  step("Without reversal SGD sharpens the domain gap; with the GRL the same backward pass pulls the two feature clouds together.",
    "Eq. (4): theta_f steps by grad(L_y) - lambda * grad(L_d). Only the sign of the second term differs.",
    function (g) {
      TX(g, 60, 122, "Same backward pass, opposite push on the features", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      S("rect", { x: 60, y: 140, width: 400, height: 240, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.6 }, g);
      TX(g, 260, 168, "plain SGD: domain loss goes DOWN", { "font-size": 14.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 260, 190, "features drift APART", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });

      var bL = [], rL = [], bR = [], rR = [], i, a, rr, mx, my, sx, sy;
      for (i = 0; i < 12; i++) {
        a = i * 2.399963; rr = 16 + ((i * 41) % 44);
        mx = 250 + rr * Math.cos(a); my = 272 + rr * Math.sin(a) * 0.72;
        sx = 158 + ((i * 53) % 64) - 32; sy = 272 + ((i * 29) % 66) - 33;
        bL.push({ el: S("circle", { cx: mx, cy: my, r: 5, fill: C.blue, opacity: 0.85 }, g), mx: mx, my: my, sx: sx, sy: sy });
        mx = 272 + rr * Math.cos(a);
        sx = 362 + ((i * 53) % 64) - 32;
        rL.push({ el: S("circle", { cx: mx, cy: my, r: 5, fill: C.red, opacity: 0.85 }, g), mx: mx, my: my, sx: sx, sy: sy });
      }

      S("rect", { x: 500, y: 140, width: 400, height: 240, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.6 }, g);
      TX(g, 700, 168, "with GRL: domain loss goes UP (for theta_f)", { "font-size": 14.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 700, 190, "features are pulled TOGETHER", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < 12; i++) {
        a = i * 2.399963; rr = 16 + ((i * 41) % 44);
        mx = 688 + rr * Math.cos(a); my = 272 + rr * Math.sin(a) * 0.72;
        sx = 598 + ((i * 53) % 64) - 32; sy = 272 + ((i * 29) % 66) - 33;
        bR.push({ el: S("circle", { cx: sx, cy: sy, r: 5, fill: C.blue, opacity: 0.85 }, g), mx: mx, my: my, sx: sx, sy: sy });
        mx = 712 + rr * Math.cos(a);
        sx = 802 + ((i * 53) % 64) - 32;
        rR.push({ el: S("circle", { cx: sx, cy: sy, r: 5, fill: C.red, opacity: 0.85 }, g), mx: mx, my: my, sx: sx, sy: sy });
      }

      var lNote = TX(g, 260, 362, "the classifier spots the domain better", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var rNote = TX(g, 700, 362, "domains become indistinguishable", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 412, "Only the sign of the domain-gradient term in Eq. (4) differs - and that sign is what the GRL flips.", { "font-size": 14, fill: C.sub });

      return { update: function (t) {
        var e = ease(t), j, d;
        for (j = 0; j < 12; j++) {
          d = bL[j]; d.el.setAttribute("cx", lerp(d.mx, d.sx, e)); d.el.setAttribute("cy", lerp(d.my, d.sy, e));
          d = rL[j]; d.el.setAttribute("cx", lerp(d.mx, d.sx, e)); d.el.setAttribute("cy", lerp(d.my, d.sy, e));
          d = bR[j]; d.el.setAttribute("cx", lerp(d.sx, d.mx, e)); d.el.setAttribute("cy", lerp(d.sy, d.my, e));
          d = rR[j]; d.el.setAttribute("cx", lerp(d.sx, d.mx, e)); d.el.setAttribute("cy", lerp(d.sy, d.my, e));
        }
        var o = clamp((e - 0.55) / 0.35, 0, 1);
        lNote.setAttribute("opacity", o);
        rNote.setAttribute("opacity", o);
      } };
    });

  /* ============ scene 4 — lambda schedule + H-Delta-H bound ============ */
  step("Lambda warms up from 0 to 1 (Eq. 14), and the H-Delta-H bound says aligned features tighten the target-error guarantee.",
    "alpha(G_d) -> 1 means the domain classifier is at chance: the two feature distributions are indistinguishable.",
    function (g) {
      TX(g, 60, 122, "Warm-up schedule and the theory behind it", { "font-size": 19, fill: C.ink, "font-weight": 800 });

      S("line", { x1: 100, y1: 380, x2: 450, y2: 380, stroke: C.line, "stroke-width": 1.4 }, g);
      S("line", { x1: 100, y1: 380, x2: 100, y2: 156, stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 275, 406, "training progress p", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 74, 150, "lambda", { "font-size": 13, fill: C.dim });
      TX(g, 92, 398, "0", { "font-size": 12, fill: C.dim });
      TX(g, 442, 398, "1", { "font-size": 12, fill: C.dim });
      TX(g, 84, 384, "0", { "font-size": 12, fill: C.dim });
      TX(g, 84, 165, "1", { "font-size": 12, fill: C.dim });

      var curve = S("path", { d: "M 100 380", fill: "none", stroke: C.teal, "stroke-width": 2.4 }, g);
      var dot = S("circle", { cx: 100, cy: 380, r: 5, fill: C.teal }, g);
      var eqTx = TX(g, 116, 138, "lambda_p = 2 / (1 + exp(-10 p)) - 1    (Eq. 14)", { "font-size": 14, fill: C.sub });
      var earlyTx = TX(g, 140, 336, "early: ignore the domain", { "font-size": 12.5, fill: C.dim });
      var lateTx = TX(g, 300, 196, "late: align hard", { "font-size": 12.5, fill: C.dim });

      S("rect", { x: 520, y: 140, width: 380, height: 260, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.6 }, g);
      TX(g, 710, 168, "why alignment helps: Eq. (13)", { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 544, 200, "target err  <=  source err  +  1/2 * d(S,T)  +  C", { "font-size": 13.5, fill: C.sub });
      TX(g, 544, 224, "and the gap d(S,T) is bounded by", { "font-size": 13, fill: C.dim });
      TX(g, 544, 250, "2 * sup | 1 - alpha(h) |", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      S("line", { x1: 560, y1: 320, x2: 860, y2: 320, stroke: C.dim, "stroke-width": 1.4 }, g);
      S("line", { x1: 560, y1: 314, x2: 560, y2: 326, stroke: C.dim, "stroke-width": 1.4 }, g);
      S("line", { x1: 710, y1: 314, x2: 710, y2: 326, stroke: C.dim, "stroke-width": 1.4 }, g);
      S("line", { x1: 860, y1: 314, x2: 860, y2: 326, stroke: C.dim, "stroke-width": 1.4 }, g);
      TX(g, 560, 346, "0", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 710, 346, "1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 860, 346, "2", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 710, 296, "alpha(G_d):  2 = perfect spotter,  1 = at chance", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var marker = S("circle", { cx: 860, cy: 320, r: 7, fill: C.orange }, g);
      var okTx = TX(g, 710, 378, "aligned features  ->  alpha -> 1  ->  gap -> 0", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });

      return { update: function (t) {
        var e = ease(t), n = 60, k, dstr = "M 100 380", px, py, lam;
        var upto = Math.max(1, Math.floor(e * n));
        for (k = 1; k <= upto; k++) {
          px = 100 + (k / n) * 340;
          lam = 2 / (1 + Math.exp(-10 * k / n)) - 1;
          py = 380 - lam * 218;
          dstr += " L " + px.toFixed(1) + " " + py.toFixed(1);
        }
        curve.setAttribute("d", dstr);
        dot.setAttribute("cx", 100 + (upto / n) * 340);
        dot.setAttribute("cy", 380 - (2 / (1 + Math.exp(-10 * upto / n)) - 1) * 218);
        marker.setAttribute("cx", lerp(860, 710, e));
        var o = clamp((e - 0.5) / 0.4, 0, 1);
        earlyTx.setAttribute("opacity", o);
        lateTx.setAttribute("opacity", o);
        okTx.setAttribute("opacity", o);
      } };
    });

  /* ============ scene 5 — headline results ============ */
  step("Headline: best reported accuracy on the seven transfer tasks in Tables 1-2 (as the paper reports); on MNIST-M the method covers 57.9% of the source-to-target gap.",
    "Bars: digit transfers, source-only vs proposed. Counters: headline accuracies (OFFICE tasks from Table 2).",
    function (g) {
      TX(g, 60, 118, "Results: source-only vs the proposed method", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      S("rect", { x: 622, y: 106, width: 14, height: 11, fill: C.dim }, g);
      TX(g, 642, 116, "source only", { "font-size": 12.5, fill: C.dim });
      S("rect", { x: 756, y: 106, width: 14, height: 11, fill: C.teal }, g);
      TX(g, 776, 116, "proposed", { "font-size": 12.5, fill: C.sub });

      var tasks = [
        ["MNIST -> MNIST-M", 0.5749, 0.8149],
        ["SYN NUMBERS -> SVHN", 0.8665, 0.9048],
        ["SVHN -> MNIST", 0.5919, 0.7107],
        ["SYN SIGNS -> GTSRB", 0.7400, 0.8866]
      ];
      var bars = [], labs = [], i, row, y0, s, p;
      for (i = 0; i < 4; i++) {
        row = tasks[i]; y0 = 142 + i * 66;
        TX(g, 56, y0 + 30, row[0], { "font-size": 13, fill: C.sub });
        s = row[1] * 460; p = row[2] * 460;
        bars.push(S("rect", { x: 250, y: y0, width: 0.1, height: 20, rx: 3, fill: C.dim }, g));
        bars.push(S("rect", { x: 250, y: y0 + 24, width: 0.1, height: 20, rx: 3, fill: C.teal }, g));
        labs.push(TX(g, 250 + s + 8, y0 + 15, row[1].toFixed(4).replace("0.", "."), { "font-size": 12, fill: C.dim }));
        labs.push(TX(g, 250 + p + 8, y0 + 39, row[2].toFixed(4).replace("0.", "."), { "font-size": 12, fill: C.teal }));
      }
      S("line", { x1: 250, y1: 402, x2: 714, y2: 402, stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 250, 420, "0", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 420, "0.5", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 710, 420, "1.0", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

      var ctr = makeCounters(g, [
        { x: 140, c: C.teal, label: "MNIST-M (57.9% of gap)" },
        { x: 380, c: C.teal, label: "Amazon -> Webcam" },
        { x: 620, c: C.teal, label: "DSLR -> Webcam" },
        { x: 856, c: C.teal, label: "Webcam -> DSLR" }
      ]);

      return { update: function (t) {
        var e = ease(t), j, target;
        for (j = 0; j < 8; j++) {
          target = (j % 2 === 0) ? tasks[j >> 1][1] * 460 : tasks[j >> 1][2] * 460;
          bars[j].setAttribute("width", Math.max(0.1, target * e));
        }
        var o = clamp((e - 0.7) / 0.3, 0, 1);
        for (j = 0; j < labs.length; j++) labs[j].setAttribute("opacity", o);
        ctr.set([".8149", ".673", ".940", ".937"]);
        ctr.hide(clamp((e - 0.55) / 0.35, 0, 1));
      } };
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
    TX(svg, 40, 54, "DANN: adversarial features by backprop", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gradient reversal makes features domain-invariant: 57.9% of the MNIST-M gap covered.",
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
