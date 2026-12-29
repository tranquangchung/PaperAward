/* Alignment & Uniformity (ICML 2020) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/alignuniform-icml2020.js"></script>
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
    var lines = String(str).split("\n");
    if (lines.length === 1) {
      n.textContent = str;
    } else {
      for (var i = 0; i < lines.length; i++) {
        var ts = S("tspan", { x: x, dy: i === 0 ? 0 : "1.3em" }, n);
        ts.textContent = lines[i];
      }
    }
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label + value, returns update(e) */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(2, w * frac));
        val.setAttribute("opacity", showVal ? 1 : 0);
      }
    };
  }

  /* unit-circle point helper: angle a (rad), radius r */
  function pt(cx, cy, r, a) { return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }; }

  /* ============ scene 1 — alignment pulls positive pairs together ============ */
  step("Contrastive training starts by pulling each positive pair (two augmentations of one image) toward the same point: that is alignment.",
    "L_align = E ||f(x) - f(y)||^2 — every pair distance shrinks toward zero.",
    function (g) {
      heading(g, "Alignment: positive pairs merge on the circle");
      var cx = 290, cy = 320, R = 130;
      S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, cx, cy - R - 14, "unit circle  S^1 : all features have norm 1", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* 6 positive pairs: start scattered in 2 clusters, merge pairwise */
      var pairs = [];
      var startAngles = [-2.6, -2.45, 0.5, 0.68, 1.9, 2.05]; /* clustered: 2 blobs */
      var targetAngles = [-2.5, -2.5, -0.6, -0.6, 1.35, 1.35]; /* pairs coincide */
      var cols = [C.teal, C.blue, C.orange, C.red, C.teal, C.blue];
      for (var i = 0; i < 6; i++) {
        var dot = S("circle", { r: 7, fill: cols[i], opacity: 0.95 }, g);
        pairs.push({ dot: dot, a0: startAngles[i], a1: targetAngles[i] });
      }
      var link = S("line", { stroke: C.sub, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      /* right panel: the loss */
      TX(g, 560, 180, "The alignment loss", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(g, 560, 215, "L_align = E ||f(x) - f(y)||^2", { "font-size": 20, "font-weight": 700, fill: C.teal });
      TX(g, 560, 245, "(x, y) = two augmentations of the same image", { "font-size": 14, fill: C.dim });
      var bar = hbar(g, 560, 285, 300, 20, C.red, "pair distance ||f(x)-f(y)||", "");
      var good = TX(g, 560, 350, "dashed links = positive pairs being pulled together", { "font-size": 14, fill: C.sub, opacity: 0 });
      var note = TX(g, 560, 385, "Alignment alone is trivial: the encoder can\noutput one constant vector for every input.\nIt needs a partner that keeps features apart.", { "font-size": 14, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 6; i++) {
            var a = lerp(pairs[i].a0, pairs[i].a1, e);
            var p = pt(cx, cy, R, a);
            pairs[i].dot.setAttribute("cx", p.x);
            pairs[i].dot.setAttribute("cy", p.y);
            pairs[i].dot.setAttribute("opacity", clamp(e * 3, 0, 1));
          }
          var p0 = pt(cx, cy, R, pairs[0].dot ? lerp(pairs[0].a0, pairs[0].a1, e) : 0);
          var p1 = pt(cx, cy, R, lerp(pairs[1].a0, pairs[1].a1, e));
          link.setAttribute("x1", p0.x); link.setAttribute("y1", p0.y);
          link.setAttribute("x2", p1.x); link.setAttribute("y2", p1.y);
          link.setAttribute("opacity", clamp(e * 2, 0, 0.9));
          bar.set(1 - e, true);
          good.setAttribute("opacity", e > 0.4 ? 1 : 0);
          note.setAttribute("opacity", e > 0.65 ? 1 : 0);
        }
      };
    });

  /* ============ scene 2 — uniformity spreads features apart ============ */
  step("Uniformity is the counter-force: a Gaussian-kernel potential pushes every pair of features apart, so the whole distribution covers the sphere.",
    "L_uniform = log E e^{-t||u-v||^2} — small kernel value = far apart = low loss.",
    function (g) {
      heading(g, "Uniformity: repel every pair, cover the sphere");
      var cx = 290, cy = 320, R = 130;
      S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      /* start clumped in one arc, end evenly spread */
      var n = 22, dots = [], links = [];
      for (var i = 0; i < n; i++) {
        var a0 = -1.2 + i * 0.035, a1 = -Math.PI + i * (2 * Math.PI / n);
        var dot = S("circle", { r: 6, fill: i % 3 === 0 ? C.teal : C.blue, opacity: 0.9 }, g);
        dots.push({ dot: dot, a0: a0, a1: a1 });
        if (i < 8) {
          var j = (i + 7) % n;
          var ln = S("line", { stroke: C.red, "stroke-width": 1, opacity: 0 }, g);
          links.push({ el: ln, i: i, j: j });
        }
      }
      var uLab = TX(g, cx, cy - R - 14, "even coverage = low uniformity loss", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      TX(g, 560, 180, "The uniformity loss", { "font-size": 18, "font-weight": 800, fill: C.ink });
      TX(g, 560, 215, "L_uniform = log E[ e^{-t ||u - v||^2} ]", { "font-size": 19, "font-weight": 700, fill: C.blue });
      TX(g, 560, 245, "u, v i.i.d. features;  t sets the spread scale", { "font-size": 14, fill: C.dim });
      var bar = hbar(g, 560, 285, 300, 20, C.blue, "expected pairwise potential", "");
      var why = TX(g, 560, 350, "Red links = pairwise repulsion. As features spread,\neach Gaussian kernel value drops toward 0 — the loss drops.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var why2 = TX(g, 560, 400, "Uniformity alone is trivial too: any uniform\ndistribution minimizes it. Data enters only\nthrough the contrastive pairing.", { "font-size": 14, fill: C.orange, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < n; i++) {
            var a = lerp(dots[i].a0, dots[i].a1, e);
            var p = pt(cx, cy, R, a);
            dots[i].dot.setAttribute("cx", p.x);
            dots[i].dot.setAttribute("cy", p.y);
          }
          for (var k = 0; k < links.length; k++) {
            var L = links[k];
            var pa = pt(cx, cy, R, lerp(dots[L.i].a0, dots[L.i].a1, e));
            var pb = pt(cx, cy, R, lerp(dots[L.j].a0, dots[L.j].a1, e));
            L.el.setAttribute("x1", pa.x); L.el.setAttribute("y1", pa.y);
            L.el.setAttribute("x2", pb.x); L.el.setAttribute("y2", pb.y);
            L.el.setAttribute("opacity", e < 0.7 ? 0.6 * (1 - e) : 0);
          }
          uLab.setAttribute("opacity", e > 0.85 ? 1 : 0);
          bar.set(1 - 0.9 * e, true);
          why.setAttribute("opacity", e > 0.4 ? 1 : 0);
          why2.setAttribute("opacity", e > 0.65 ? 1 : 0);
        }
      };
    });

  /* ============ scene 3 — Theorem 1: the decomposition ============ */
  step("Theorem 1: as negatives M grow, the InfoNCE contrastive loss becomes exactly alignment + uniformity + a constant log M.",
    "The softmax-over-negatives machinery is optional — two ten-line losses replace it.",
    function (g) {
      heading(g, "Theorem 1: contrastive loss = align + uniform + log M");
      TX(g, 480, 175, "L_contrastive (M -> infinity)  -  log M", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      /* three boxes */
      function box(x, w, col, title, sub1, sub2) {
        var r = S("rect", { x: x, y: 215, width: w, height: 110, rx: 10, fill: col, opacity: 0, stroke: col, "stroke-width": 2 }, g);
        var t1 = TX(g, x + w / 2, 252, title, { "font-size": 17, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
        var t2 = TX(g, x + w / 2, 280, sub1, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var t3 = TX(g, x + w / 2, 302, sub2, { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        return { r: r, ts: [t1, t2, t3] };
      }
      var bA = box(70, 230, C.teal, "L_align  (a = 2)", "pull positive pairs", "weight 1/tau");
      var p1 = TX(g, 320, 275, "+", { "font-size": 26, "font-weight": 800, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bU = box(340, 250, C.blue, "L_uniform  (t = 2/tau)", "spread features apart", "Gaussian potential");
      var p2 = TX(g, 610, 275, "+", { "font-size": 26, "font-weight": 800, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var bC = box(630, 250, C.orange, "log M", "constant in theta", "drops out of gradients");
      var note1 = TX(g, 480, 370, "Perfect alignment + perfect uniformity is only REACHABLE with infinite data and n >= m-1 dimensions.",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 395, "Theorem 2: even with ONE negative (M = 1), the perfectly aligned, uniform encoder exactly minimizes the loss.",
        { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note3 = TX(g, 480, 435, "On CIFAR-10 projected to S^1: random init is clustered (57.19% nearest-neighbor error),\ncontrastive features spread out (12.71%); supervised features spread widest.",
        { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          bA.r.setAttribute("opacity", 0.12 * clamp(e * 3, 0, 1));
          bU.r.setAttribute("opacity", 0.12 * clamp(e * 3 - 0.3, 0, 1));
          bC.r.setAttribute("opacity", 0.12 * clamp(e * 3 - 0.6, 0, 1));
          for (var i = 0; i < 3; i++) {
            bA.ts[i].setAttribute("opacity", clamp(e * 3 - 0.1 * i, 0, 1));
            bU.ts[i].setAttribute("opacity", clamp(e * 3 - 0.4 - 0.1 * i, 0, 1));
            bC.ts[i].setAttribute("opacity", clamp(e * 3 - 0.7 - 0.1 * i, 0, 1));
          }
          p1.setAttribute("opacity", e > 0.35 ? 1 : 0);
          p2.setAttribute("opacity", e > 0.65 ? 1 : 0);
          note1.setAttribute("opacity", e > 0.55 ? 1 : 0);
          note2.setAttribute("opacity", e > 0.7 ? 1 : 0);
          note3.setAttribute("opacity", e > 0.85 ? 1 : 0);
        }
      };
    });

  /* ============ scene 4 — temperature tau controls what gets pushed ============ */
  step("Temperature tau decides WHICH negatives are pushed: small tau attacks only the hardest (closest) ones; large tau spreads everything evenly.",
    "tau = 0.07 vs tau = 2.5: same objective family, very different feature geometry.",
    function (g) {
      heading(g, "Temperature: hardness-weighted repulsion");
      function panel(px, tau, col, lab) {
        var cx = px, cy = 300, R = 100;
        S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, cx, cy - R - 30, lab, { "font-size": 16, "font-weight": 800, fill: col, "text-anchor": "middle" });
        /* anchor + negatives at fixed angles */
        var angs = [0.35, 1.05, 1.75, 2.6, -2.9, 3.6]; /* anchor near 0 */
        var dists = [0.3, 0.7, 1.1, 1.7, 2.4, 2.9]; /* angular distance from anchor 0.35 */
        var anchor = pt(cx, cy, R, 0.35);
        S("circle", { cx: anchor.x, cy: anchor.y, r: 9, fill: C.teal }, g);
        var arrows = [];
        for (var i = 0; i < angs.length; i++) {
          var d = Math.abs(angs[i] - 0.35);
          if (d < 0.01) d = 0.01;
          var wgt = Math.exp(-d / (tau * 4)); /* softmax-ish weight */
          var neg = pt(cx, cy, R, angs[i]);
          var ar = S("line", {
            x1: anchor.x, y1: anchor.y, x2: neg.x, y2: neg.y,
            stroke: col, "stroke-width": 1 + 7 * wgt, "stroke-linecap": "round", opacity: 0
          }, g);
          S("circle", { cx: neg.x, cy: neg.y, r: 6, fill: C.dim }, g);
          arrows.push({ el: ar, w: wgt });
        }
        return { arrows: arrows };
      }
      var pL = panel(250, 0.07, C.red, "tau = 0.07  (hard negatives only)");
      var pR = panel(700, 2.0, C.blue, "tau = 2.0  (uniform repulsion)");
      var n1 = TX(g, 250, 445, "thick arrow = strong repulsion; only the two closest\nnegatives get pushed", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 700, 445, "all negatives pushed about equally — gentler, spreads\nthe whole distribution", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var mid = TX(g, 475, 300, "vs", { "font-size": 18, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var e = ease(t);
          var show = clamp(e * 2.5 - 0.2, 0, 1);
          for (var i = 0; i < pL.arrows.length; i++) pL.arrows[i].el.setAttribute("opacity", 0.85 * show);
          for (var j = 0; j < pR.arrows.length; j++) pR.arrows[j].el.setAttribute("opacity", 0.85 * show);
          n1.setAttribute("opacity", e > 0.6 ? 1 : 0);
          n2.setAttribute("opacity", e > 0.75 ? 1 : 0);
        }
      };
    });

  /* ============ scene 5 — finetuning trade-off (inverted U) ============ */
  step("Finetuning from a badly tuned encoder (tau = 2.5): aligning alone wrecks uniformity and vice versa — accuracy traces an inverted-U in the loss weight.",
    "Both properties must hold at once: each alone is trivial, together they are exactly what supervision buys.",
    function (g) {
      heading(g, "Both at once — or the encoder degrades");
      /* axes */
      var ox = 150, oy = 420, w = 560, h = 240;
      S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.sub, "stroke-width": 1.5 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, ox + w, oy + 26, "weight on the alignment loss", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      TX(g, ox + 10, oy - h + 6, "accuracy", { "font-size": 14, fill: C.sub });
      /* inverted-U accuracy curve (teal) */
      var dU = "M";
      for (var i = 0; i <= 40; i++) {
        var u = i / 40;
        var v = 0.15 + 0.75 * Math.exp(-Math.pow((u - 0.55) / 0.32, 2));
        dU += (ox + u * w).toFixed(1) + "," + (oy - v * h).toFixed(1) + (i < 40 ? " L" : "");
      }
      var curveU = S("path", { d: dU, fill: "none", stroke: C.teal, "stroke-width": 3.5, "stroke-linecap": "round" }, g);
      curveU.setAttribute("stroke-dasharray", 900);
      /* alignment error falling (red), uniformity error rising (orange) */
      var dA = "M", dU2 = "M";
      for (var j = 0; j <= 40; j++) {
        var u2 = j / 40;
        var a1 = 0.85 * Math.exp(-2.2 * u2) + 0.08;
        var a2 = 0.1 + 0.6 * (1 - Math.exp(-2.2 * u2));
        dA += (ox + u2 * w).toFixed(1) + "," + (oy - a1 * h).toFixed(1) + (j < 40 ? " L" : "");
        dU2 += (ox + u2 * w).toFixed(1) + "," + (oy - a2 * h).toFixed(1) + (j < 40 ? " L" : "");
      }
      var curveA = S("path", { d: dA, fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      var curveU2 = S("path", { d: dU2, fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      var lAcc = TX(g, ox + 0.62 * w, oy - 0.95 * h, "accuracy: inverted U", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      var lAl = TX(g, ox + 0.06 * w, oy - 0.88 * h, "alignment error falls", { "font-size": 13, fill: C.red, opacity: 0 });
      var lUn = TX(g, ox + 0.68 * w, oy - 0.5 * h, "uniformity error grows", { "font-size": 13, fill: C.orange, opacity: 0 });
      /* right panel text */
      TX(g, 740, 180, "Why the U?", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var r1 = TX(g, 740, 215, "Too little alignment: features\nstay misaligned with semantics.", { "font-size": 13, fill: C.sub, opacity: 0 });
      var r2 = TX(g, 740, 260, "Too much: everything collapses\ntoward one point (dimensional\ncollapse) — accuracy craters.", { "font-size": 13, fill: C.sub, opacity: 0 });
      var r3 = TX(g, 740, 330, "Peak accuracy sits between:\nboth properties alive at once.", { "font-size": 13, fill: C.teal, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          curveU.setAttribute("stroke-dashoffset", 900 * (1 - clamp(e * 1.6, 0, 1)));
          curveA.setAttribute("opacity", clamp(e * 2 - 0.3, 0, 0.9));
          curveU2.setAttribute("opacity", clamp(e * 2 - 0.45, 0, 0.9));
          lAcc.setAttribute("opacity", e > 0.55 ? 1 : 0);
          lAl.setAttribute("opacity", e > 0.65 ? 1 : 0);
          lUn.setAttribute("opacity", e > 0.75 ? 1 : 0);
          r1.setAttribute("opacity", e > 0.5 ? 1 : 0);
          r2.setAttribute("opacity", e > 0.65 ? 1 : 0);
          r3.setAttribute("opacity", e > 0.8 ? 1 : 0);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("The payoff: two direct losses match or beat the full contrastive recipe across vision and depth benchmarks.",
    "STL-10 81.15 vs 80.46; ImageNet-100 74.60 vs 72.80; MoCo v2 ImageNet 67.69 vs 67.5 (linear-eval top-1 %).",
    function (g) {
      heading(g, "Align + uniform  vs  contrastive (linear-eval, %)");
      S("rect", { x: 90, y: 132, width: 12, height: 12, rx: 3, fill: C.red }, g);
      TX(g, 108, 143, "contrastive (InfoNCE)", { "font-size": 14, fill: C.sub });
      S("rect", { x: 280, y: 132, width: 12, height: 12, rx: 3, fill: C.teal }, g);
      TX(g, 298, 143, "align + uniform (two direct losses)", { "font-size": 14, fill: C.sub });
      function group(y, name, vA, vB, colA, colB, delta) {
        TX(g, 90, y - 6, name, { "font-size": 15, "font-weight": 700, fill: C.ink });
        var b1 = hbar(g, 90, y + 2, 360, 16, colA, "", vA.toFixed(2));
        var b2 = hbar(g, 90, y + 48, 360, 16, colB, "align + uniform", vB.toFixed(2));
        var d = TX(g, 640, y + 42, delta, { "font-size": 17, "font-weight": 800, fill: C.teal, opacity: 0 });
        return { b1: b1, b2: b2, d: d, vA: vA, vB: vB };
      }
      var gA = group(175, "STL-10  (304 encoders)", 80.46, 81.15, C.red, C.teal, "+0.69");
      var gB = group(300, "ImageNet-100  (45 encoders)", 72.80, 74.60, C.red, C.teal, "+1.80");
      var gC = group(425, "MoCo v2, ImageNet  (5 runs)", 67.50, 67.69, C.red, C.teal, "+0.19");
      var note = TX(g, 700, 200, "NYU depth (regression):\nconv5 MSE 0.7014 vs 0.7024 —\nthe direct losses win there too.\n\nBookCorpus sentences are the one\nplace contrastive keeps an edge.", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var gs = [gA, gB, gC];
          for (var i = 0; i < 3; i++) {
            var st = clamp(e * 2.2 - 0.25 * i, 0, 1);
            gs[i].b1.set((gs[i].vA / 100) * st, st > 0.5);
            gs[i].b2.set((gs[i].vB / 100) * st, st > 0.7);
            gs[i].d.setAttribute("opacity", st > 0.9 ? 1 : 0);
          }
          note.setAttribute("opacity", e > 0.85 ? 1 : 0);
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
    TX(svg, 40, 54, "Contrastive learning: align + uniform", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang & Isola, ICML 2020 - contrastive loss = pull positives together + spread features apart on the sphere.",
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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