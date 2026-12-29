/* gce-loss-neurips2018 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/gce-loss-neurips2018.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: noisy labels, CCE memorizes, MAE crawls ============ */
  step("Deep networks memorise noisy labels: cross-entropy's unbounded −log f penalty drags the model toward every wrong label. MAE is noise-robust, but its flat gradient makes DNN training painfully slow.",
    "Zhang & Sabuncu, NeurIPS 2018 · learning with noisy labels", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left panel: noisy training set */
      a.push(S("rect", { x: 55, y: 115, width: 390, height: 300, rx: 12, fill: C.line, "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
      TX(g, 250, 145, "a training set with noisy labels", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var lbl = [["cat", 0], ["dog", 0], ["automobile", 1], ["car", 0], ["airplane", 1],
                 ["ship", 0], ["truck", 0], ["horse", 0], ["dog", 1], ["bird", 0]];
      var i, x, y;
      for (i = 0; i < 10; i++) {
        x = 92 + (i % 5) * 64; y = 168 + Math.floor(i / 5) * 78;
        a.push(S("rect", { x: x, y: y, width: 58, height: 40, rx: 6, fill: C.blue, "fill-opacity": 0.22, stroke: lbl[i][1] ? C.red : C.line, "stroke-dasharray": lbl[i][1] ? "4 3" : "none", opacity: 0 }, g));
        TX(g, x + 29, y + 56, lbl[i][0] + (lbl[i][1] ? " ✗" : ""), { "font-size": 10.5, "text-anchor": "middle", fill: lbl[i][1] ? C.red : C.sub, opacity: 0 });
      }
      TX(g, 250, 330, "red ✗ = wrong label (e.g. a truck tagged 'automobile')", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 250, 352, "noise rate η = 20–80% of labels flipped", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 85, y: 366, width: 330, height: 34, rx: 8, fill: C.red, "fill-opacity": 0.1, stroke: C.red, "stroke-opacity": 0.45, opacity: 0 }, g));
      TX(g, 250, 388, "CCE: −log f_y unbounded ⇒ memorises the noise", { "font-size": 12.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      /* right panel: MAE slow on clean data (Fig 1b) */
      a.push(S("rect", { x: 515, y: 115, width: 390, height: 300, rx: 12, fill: C.line, "fill-opacity": 0.35, stroke: C.line, opacity: 0 }, g));
      TX(g, 710, 145, "clean CIFAR-100: MAE trains too slowly (Fig. 1b)", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 560, y1: 370, x2: 880, y2: 370, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 560, y1: 370, x2: 560, y2: 165, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("polyline", { points: "560,362 590,300 620,240 660,212 720,200 800,194 870,192", fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("polyline", { points: "560,368 640,364 720,358 800,353 870,350", fill: "none", stroke: C.blue, "stroke-width": 2.5, opacity: 0 }, g));
      TX(g, 700, 184, "CCE 39.9% after 7 epochs", { "font-size": 12, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 700, 340, "MAE 38.3% after 2000 epochs", { "font-size": 12, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 720, 392, "test accuracy →", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 150, y: 440, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 460, "Goal: a loss that is symmetric (noise-tolerant) AND fast to train", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 2 - symmetry criterion + implicit weighting ============ */
  step("Ghosh's criterion: symmetric losses (constant sum over classes) are noise-tolerant. CCE fails it; MAE passes it but weights every sample equally — the fix re-weights by confidence.",
    "Eqs. 2–5 · symmetric criterion and implicit sample weighting", function (g) {
      var a = [], arrow = arrowFn(a);
      /* two loss cards */
      a.push(S("rect", { x: 70, y: 112, width: 380, height: 86, rx: 10, fill: C.red, "fill-opacity": 0.08, stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 260, 138, "CCE (Eq. 2) — fails symmetry", { "font-size": 14, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 260, 162, "R = −(1/n) Σ Σ y_ij · log f_j(x_i)", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 260, 186, "unbounded: mislabel ⇒ f_y→0 ⇒ huge gradient", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 510, y: 112, width: 380, height: 86, rx: 10, fill: C.teal, "fill-opacity": 0.08, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 700, 138, "MAE (Eq. 4) — symmetric & bounded", { "font-size": 14, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 700, 162, "L = ‖e_j − f(x)‖₁ = 2 − 2 f_j(x)", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 700, 186, "Σ over classes is constant ⇒ noise-tolerant (Ghosh)", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* weighting plot */
      a.push(S("rect", { x: 70, y: 214, width: 820, height: 190, rx: 10, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 480, 240, "gradient weight per sample (Eq. 5)", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 150, y1: 370, x2: 850, y2: 370, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 150, y1: 370, x2: 150, y2: 258, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      var pts1 = [], pts3 = [], f, w, x;
      for (f = 0.05; f <= 1.001; f += 0.05) {
        x = 150 + f * 700;
        w = clamp(1 / f, 0, 4); pts1.push(x + "," + (370 - w * 27.5));
        w = Math.pow(f, 0.7); pts3.push(x + "," + (370 - w * 27.5));
      }
      a.push(S("polyline", { points: pts1.join(" "), fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("line", { x1: 150, y1: 342.5, x2: 850, y2: 342.5, stroke: C.dim, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("polyline", { points: pts3.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      TX(g, 430, 278, "CCE: 1/f — explodes on mislabels", { "font-size": 12.5, fill: C.red, opacity: 0 });
      TX(g, 430, 336, "MAE: 1 — flat, no emphasis", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 640, 322, "Lq: f_y^0.7", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      TX(g, 150, 390, "f_y = 0", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 500, 390, "0.5", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 850, 390, "1", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 118, 268, "weight", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 130, y: 424, width: 700, height: 44, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 444, "∂L_q/∂θ = −f_y^(q−1) · ∇θ f_y — down-weight mislabels, still learn hard samples", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 462, "q = 0.7 sits between CCE's 1/f and MAE's flat 1", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 3 - the Lq family + truncation ============ */
  step("Lq = ((1 − f^q)/q)^q slides between the two extremes: q → 0 gives cross-entropy, q = 1 gives MAE. Truncation at k = 0.5 caps the loss so rejected samples get zero gradient.",
    "Eqs. 6, 9 · the Lq family and truncated Lq", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left: Lq formula card */
      a.push(S("rect", { x: 70, y: 120, width: 380, height: 172, rx: 10, fill: C.line, "fill-opacity": 0.4, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 260, 148, "Lq loss (Eq. 6)", { "font-size": 14.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 260, 178, "L_q(f(x), e_j) = ( (1 − f_j(x)^q) / q )^q", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 260, 210, "q → 0   ⇒   cross-entropy", { "font-size": 13, "text-anchor": "middle", fill: C.red, opacity: 0 });
      TX(g, 260, 234, "q = 1   ⇒   MAE / unhinged", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 260, 262, "q = 0.7   ⇒   used everywhere", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700, opacity: 0 });
      /* left: truncation card */
      a.push(S("rect", { x: 70, y: 308, width: 380, height: 112, rx: 10, fill: C.line, "fill-opacity": 0.4, stroke: C.orange, "stroke-opacity": 0.5, opacity: 0 }, g));
      TX(g, 260, 334, "truncated Lq (Eq. 9)", { "font-size": 14.5, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 260, 360, "f_y ≤ k  ⇒  loss = L_q(k) = (1 − k^q)/q", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 260, 384, "flat ⇒ zero gradient: mislabels drop out", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 260, 406, "k = 0.5 · tighter bound ⇒ stronger tolerance", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* right: loss curves plot */
      a.push(S("rect", { x: 490, y: 120, width: 400, height: 300, rx: 10, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      a.push(S("line", { x1: 560, y1: 380, x2: 870, y2: 380, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 560, y1: 380, x2: 560, y2: 140, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      var p2 = [], f2;
      for (f2 = 0.05; f2 <= 1.001; f2 += 0.05) {
        var xx = 560 + f2 * 300;
        p2.push(xx + "," + (380 - clamp(-Math.log(f2), 0, 3.2) * 78));
      }
      a.push(S("polyline", { points: p2.join(" "), fill: "none", stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("line", { x1: 560, y1: 224, x2: 860, y2: 380, stroke: C.grey, "stroke-width": 2.5, opacity: 0 }, g));
      var p4 = [];
      for (f2 = 0; f2 <= 1.001; f2 += 0.05) {
        var v = Math.pow((1 - Math.pow(f2, 0.7)) / 0.7, 0.7);
        p4.push((560 + f2 * 300) + "," + (380 - v * 78));
      }
      a.push(S("polyline", { points: p4.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("line", { x1: 710, y1: 150, x2: 710, y2: 380, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(S("line", { x1: 560, y1: 329, x2: 710, y2: 329, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g));
      TX(g, 710, 142, "k = 0.5", { "font-size": 12, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 632, 322, "L_q(k)", { "font-size": 11.5, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 858, 160, "CCE", { "font-size": 12, "text-anchor": "end", fill: C.red, opacity: 0 });
      TX(g, 858, 180, "MAE", { "font-size": 12, "text-anchor": "end", fill: C.sub, opacity: 0 });
      TX(g, 858, 200, "Lq (q=0.7)", { "font-size": 12, "text-anchor": "end", fill: C.teal, opacity: 0 });
      TX(g, 560, 398, "0", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 860, 398, "f_y = 1", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 615, 398, "f_y →", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 540, 150, "loss", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 150, y: 445, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 465, "one knob q between the extremes; truncation adds a confidence floor", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ scene 4 - ACS pruning loop (Algorithm 1) ============ */
  step("ACS training (Algorithm 1): warm up on all data, then every 10 epochs keep only samples with f_y ≥ k. Pruned samples re-enter once the network trusts them again.",
    "Eqs. 12–13 · adaptive sample conflict pruning ≈ self-paced learning", function (g) {
      var a = [], arrow = arrowFn(a);
      /* flow boxes */
      a.push(S("rect", { x: 60, y: 138, width: 200, height: 56, rx: 10, fill: C.blue, "fill-opacity": 0.15, stroke: C.blue, "stroke-opacity": 0.6, opacity: 0 }, g));
      TX(g, 160, 162, "noisy dataset D_η", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 160, 182, "all labels, some wrong", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 320, y: 138, width: 220, height: 56, rx: 10, fill: C.grey, "fill-opacity": 0.4, stroke: C.dim, opacity: 0 }, g));
      TX(g, 430, 162, "train θ on ALL samples", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 430, 182, "warm-up 40 / 80 epochs", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      a.push(S("rect", { x: 600, y: 128, width: 170, height: 78, rx: 10, fill: C.orange, "fill-opacity": 0.12, stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g));
      TX(g, 685, 158, "pruning step", { "font-size": 14, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 685, 180, "keep if f_y ≥ k = 0.5", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(260, 166, 316, 166, C.dim, g);
      arrow(540, 166, 596, 166, C.dim, g);
      arrow(685, 206, 685, 256, C.teal, g);
      TX(g, 700, 236, "yes", { "font-size": 12, fill: C.teal, opacity: 0 });
      a.push(S("rect", { x: 520, y: 258, width: 330, height: 52, rx: 10, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g));
      TX(g, 685, 280, "update θ on kept samples only", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 685, 300, "every 10 epochs · re-check confidence", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(540, 256, 626, 210, C.teal, g);
      TX(g, 660, 336, "pruned samples re-enter training only once", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 660, 354, "the network becomes confident on them again", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* left panel: pruning histogram */
      a.push(S("rect", { x: 60, y: 236, width: 420, height: 156, rx: 10, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 270, 262, "each sample's f_y at a pruning step", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var fs_ = [0.9, 0.7, 0.15, 0.85, 0.6, 0.3, 0.95, 0.55, 0.2, 0.75, 0.65, 0.1], j, hgt;
      for (j = 0; j < 12; j++) {
        hgt = fs_[j] * 82;
        a.push(S("rect", { x: 82 + j * 30, y: 372 - hgt, width: 22, height: hgt, rx: 3, fill: fs_[j] >= 0.5 ? C.teal : C.red, "fill-opacity": fs_[j] >= 0.5 ? 0.75 : 0.5, opacity: 0 }, g));
      }
      a.push(S("line", { x1: 70, y1: 372, x2: 450, y2: 372, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 70, y1: 331, x2: 450, y2: 331, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g));
      TX(g, 452, 326, "k = 0.5", { "font-size": 11.5, fill: C.orange, opacity: 0 });
      TX(g, 260, 390, "teal: kept · red: pruned", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 130, y: 424, width: 700, height: 44, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 444, "biconvex: alternate θ and sample weights w — ≈ self-paced learning", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 462, "validation split picks the best epoch · pruning cost negligible", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 5 - training dynamics + no memorisation ============ */
  step("Larger q resists noise longer but converges slower; q = 1 (MAE) barely trains at all. And unlike CCE, Lq never drives mislabeled samples to zero — no memorisation.",
    "Figs. 1(c), 2 · q-sweep on CIFAR-10, uniform noise", function (g) {
      var a = [], arrow = arrowFn(a);
      /* left: accuracy vs epochs */
      a.push(S("rect", { x: 55, y: 112, width: 420, height: 316, rx: 12, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 265, 140, "test accuracy vs epochs (η = 0.6)", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 110, y1: 380, x2: 445, y2: 380, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 110, y1: 380, x2: 110, y2: 165, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("polyline", { points: "110,375 160,300 210,240 260,215 310,235 360,265 410,300 440,315", fill: "none", stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("polyline", { points: "110,378 170,330 230,285 290,255 350,240 410,232 440,230", fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(S("polyline", { points: "110,382 180,370 250,358 320,348 390,342 440,340", fill: "none", stroke: C.blue, "stroke-width": 2.5, opacity: 0 }, g));
      TX(g, 435, 175, "q = 0.4 · overfits noise", { "font-size": 12, "text-anchor": "end", fill: C.orange, opacity: 0 });
      TX(g, 435, 195, "q = 0.7 · robust", { "font-size": 12, "text-anchor": "end", fill: C.teal, opacity: 0 });
      TX(g, 435, 215, "q = 1 (MAE) · slow", { "font-size": 12, "text-anchor": "end", fill: C.blue, opacity: 0 });
      TX(g, 92, 178, "acc", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 420, 398, "epochs →", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      /* right: softmax bars (Fig 1c) */
      a.push(S("rect", { x: 515, y: 112, width: 390, height: 316, rx: 12, fill: C.line, "fill-opacity": 0.3, stroke: C.line, opacity: 0 }, g));
      TX(g, 710, 140, "softmax on the given label (η = 0.4)", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      a.push(S("line", { x1: 545, y1: 360, x2: 880, y2: 360, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
      var bars = [[569, 0.98, C.orange], [623, 0.9, C.blue], [759, 0.05, C.orange], [813, 0.4, C.blue]], bi, bh;
      for (bi = 0; bi < 4; bi++) {
        bh = Math.max(5, bars[bi][1] * 168);
        a.push(S("rect", { x: bars[bi][0], y: 360 - bh, width: 44, height: bh, rx: 4, fill: bars[bi][2], "fill-opacity": 0.8, opacity: 0 }, g));
        TX(g, bars[bi][0] + 22, 354 - bh, bars[bi][1].toFixed(2), { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 618, 382, "correctly labeled", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 816, 382, "wrongly labeled", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 866, 178, "CCE (orange)", { "font-size": 12, "text-anchor": "end", fill: C.sub, opacity: 0 });
      TX(g, 866, 198, "Lq q=0.7 (blue)", { "font-size": 12, "text-anchor": "end", fill: C.sub, opacity: 0 });
      TX(g, 710, 408, "CCE memorises wrong labels (f_y → 0); Lq ignores them", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      /* banner */
      a.push(S("rect", { x: 150, y: 445, width: 660, height: 30, rx: 8, fill: C.line, opacity: 0 }, g));
      TX(g, 480, 465, "q = 0.7 never overfits for η ≤ 0.5 — robustness comes from the loss, not memorisation", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });

  /* ============ scene 6 - headline results ============ */
  step("One loss-function change closes most of the gap between vanilla CCE and purpose-built noisy-label methods — and became the field's standard baseline.",
    "Headline numbers · Zhang & Sabuncu, NeurIPS 2018", function (g) {
      var a = [];
      function card(x, y, w, big, col, l1, l2) {
        a.push(S("rect", { x: x, y: y, width: w, height: 118, rx: 12, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g));
        TX(g, x + w / 2, y + 52, big, { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: col, opacity: 0 });
        TX(g, x + w / 2, y + 80, l1, { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + w / 2, y + 100, l2, { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      card(90, 130, 370, "67.9%", C.teal, "CIFAR-10 · 80% uniform noise", "Trunc Lq vs CCE 53.8% · MAE 38.6% (Table 1)");
      card(500, 130, 370, "54.0%", C.blue, "CIFAR-100 · 60% uniform noise", "Trunc Lq vs CCE 37.4% · MAE 7.7% (Table 1)");
      card(90, 268, 370, "79.6%", C.orange, "Open-set noise · beats a noisy-label method", "Trunc Lq 79.55 vs Wang et al. 79.28 (Table 2)");
      card(500, 268, 370, "1 change", C.purple, "Just the loss (+ pruning)", "q = 0.7, k = 0.5 — no new modules, no clean data");
      a.push(S("rect", { x: 110, y: 418, width: 740, height: 56, rx: 10, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.4, opacity: 0 }, g));
      TX(g, 480, 442, "Symmetric + bounded ⇒ noise-tolerant; q and k trade robustness against trainability.", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 462, "Lq + truncation became the standard baseline for training with noisy labels.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Generalized Cross Entropy Loss for Training Deep NNs with Noisy Labels", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhilu Zhang, Mert R. Sabuncu · Cornell · NeurIPS 2018", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();