// Do Deep Nets Really Need to be Deep? (Mimic Learning) - Ba & Caruana, NIPS 2014
// assets/anim/mimic-nets-nips2014.js
// engine: edm-neurips2022.js (PaperAnim scene contract)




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


// ---- scene helpers (local) ----
function panel(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function chip(g, x, y, w, h, label, col) {
  S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "#161e27", stroke: col || C.line, "stroke-width": 1.5 }, g);
  TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
}

// ---- S1: the shallow-vs-deep gap on TIMIT ----
step("Trained on hard labels, shallow nets sit clearly below deep models on TIMIT phone error.",
  "Scene 1 - the problem: the gap is not capacity", function (svg) {
    var g = S("g", {}, svg);
    var base = 380, bars = [
      ["SNN (labels)", 23.1, C.red], ["DNN", 21.9, C.blue], ["CNN", 19.5, C.teal],
      ["ECNN (9 CNNs)", 18.5, C.purple], ["SNN mimic", 20.0, C.orange]
    ];
    S("line", { x1: 100, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var rects = [], vals = [], names = [];
    for (var i = 0; i < bars.length; i++) {
      var x = 130 + i * 155, h = bars[i][1] * 9;
      rects.push(S("rect", { x: x, y: base, width: 90, height: 0, rx: 4, fill: bars[i][2], opacity: i === 4 ? 0.95 : 0.85 }, g));
      vals.push(TX(g, x + 45, base - h - 10, bars[i][1].toFixed(1) + "%", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      names.push(TX(g, x + 45, base + 24, bars[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
    }
    TX(g, 500, 150, "TIMIT test phone error - lower is better", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    var note = TX(g, 500, 425, "mimic (orange) recovers most of the 3.1-point gap to the DNN and beats the CNN", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var e = ease(clamp(t * 2.2 - i * 0.12, 0, 1));
          var h = bars[i][1] * 9 * e;
          rects[i].setAttribute("height", h.toFixed(1));
          rects[i].setAttribute("y", (base - h).toFixed(1));
          vals[i].setAttribute("opacity", e > 0.9 ? 1 : 0);
        }
        note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
      }
    };
  });

// ---- S2: mimic learning pipeline ----
step("Train the deep teacher on labels, then train a shallow student on the teacher's output activations.",
  "Scene 2 - the method: regress z, not the label", function (svg) {
    var g = S("g", {}, svg);
    panel(g, 60, 130, 230, 210, C.blue);
    TX(g, 175, 158, "deep teacher", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    TX(g, 175, 180, "3x2000 DNN / CNN / ECNN", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 175, 198, "trained on labels, 8-12 GPU-h", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    for (var l = 0; l < 3; l++)
      for (var u = 0; u < 6 - l; u++)
        dot(g, 110 + l * 30 + u * (16 + l * 7), 250 + l * 26, 5, C.blue);
    panel(g, 390, 130, 180, 210, C.teal);
    TX(g, 480, 158, "outputs z", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var cells = [];
    var zvals = ["0.1", "-2.0", "0.9", "3.4", "..."];
    for (var c = 0; c < 5; c++) {
      var cg = S("g", { opacity: 0 }, g);
      S("rect", { x: 410, y: 180 + c * 28, width: 140, height: 22, rx: 4, fill: "#122a24", stroke: C.teal, "stroke-width": 1 }, cg);
      TX(cg, 480, 196 + c * 28, "class " + (c + 1) + ": " + zvals[c], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      cells.push(cg);
    }
    TX(g, 480, 330, "183 dims of opinion per input", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    panel(g, 670, 130, 230, 210, C.orange);
    TX(g, 785, 158, "shallow student", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    TX(g, 785, 180, "one hidden layer (mimic)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 785, 198, "trains in 1-2 GPU-h", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    for (var u2 = 0; u2 < 6; u2++) dot(g, 715 + u2 * 28, 280, 5, C.orange);
    dot(g, 750, 230, 5, C.orange); dot(g, 785, 230, 5, C.orange); dot(g, 820, 230, 5, C.orange);
    var a1 = S("g", { opacity: 0 }, g); arrow(a1, 292, 235, 386, 235, C.teal);
    var a2 = S("g", { opacity: 0 }, g); arrow(a2, 572, 235, 666, 235, C.orange);
    var d1 = dot(g, 300, 235, 6, C.teal), d2 = dot(g, 580, 235, 6, C.orange);
    var chipsG = S("g", { opacity: 0 }, g);
    chip(chipsG, 190, 375, 260, 40, "label: 1 bit of info per example", C.red);
    chip(chipsG, 510, 375, 300, 40, "logits: full confidence profile", C.teal);
    return {
      update: function (t) {
        a1.setAttribute("opacity", clamp(t * 3, 0, 1));
        a2.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
        for (var i = 0; i < cells.length; i++)
          cells[i].setAttribute("opacity", clamp(t * 2.4 - i * 0.15, 0, 1));
        var p = (t * 1.6) % 1;
        d1.setAttribute("cx", (300 + 80 * p).toFixed(1));
        d2.setAttribute("cx", (580 + 80 * clamp(p * 1.3 - 0.15, 0, 1)).toFixed(1));
        chipsG.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
      }
    };
  });

// ---- S3: Eq 1 - logit regression, student chases z ----
step("The student minimizes squared error to the teacher's logits (Eq. 1); normalizing z helps slightly.",
  "Scene 3 - the loss: L(W, beta) = (1/2T) sum ||g(x; W, beta) - z||^2", function (svg) {
    var g = S("g", {}, svg);
    TX(g, 480, 130, "L(W, beta)  =  1/2T  SUM_t  || g(x_t; W, beta) - z_t ||^2", { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 156, "grade the student on how closely it reproduces the teacher's output vector", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var z = [3.4, 0.9, 0.1, -2.0], names = ["class 3", "class 5", "class 7", "class 2"];
    var wmax = 240, zero = 520;
    TX(g, 130, 195, "z (target)", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
    TX(g, 130, 217, "g (student)", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "end" });
    S("line", { x1: zero, y1: 170, x2: zero, y2: 380, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    var gb = [];
    for (var i = 0; i < 4; i++) {
      var y = 178 + i * 52;
      var zw = Math.abs(z[i]) / 3.4 * wmax, zx = z[i] >= 0 ? zero : zero - zw;
      S("rect", { x: zx, y: y, width: zw, height: 13, rx: 3, fill: C.teal, opacity: 0.9 }, g);
      gb.push(S("rect", { x: zero, y: y + 17, width: 0, height: 13, rx: 3, fill: C.blue, opacity: 0.9 }, g));
      TX(g, zero + wmax + 60, y + 18, names[i], { "font-size": 12, fill: C.dim });
    }
    var gap = TX(g, 480, 405, "", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    var note = TX(g, 480, 430, "refinement: subtract each example's logit mean, divide by its std", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.4, 0, 1));
        for (var i = 0; i < 4; i++) {
          var cur = z[i] * (0.2 + 0.8 * e);
          var cw = Math.abs(cur) / 3.4 * wmax;
          gb[i].setAttribute("x", (cur >= 0 ? zero : zero - cw).toFixed(1));
          gb[i].setAttribute("width", Math.max(cw, 1).toFixed(1));
        }
        var err = (1 - e) * 100;
        gap.textContent = "||g - z||^2 shrinking:  " + err.toFixed(0) + "% of initial error left";
        note.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
      }
    };
  });
// ---- S4: Eq 2 - bottleneck factorization ----
step("Wide teacher outputs make the student's last layer huge; W = UV with a narrow k makes it affordable (Eq. 2).",
  "Scene 4 - the trick: a narrow corridor instead of a fat matrix", function (svg) {
    var g = S("g", {}, svg);
    var wG = S("g", {}, g);
    S("rect", { x: 90, y: 150, width: 150, height: 220, rx: 6, fill: "#1a2430", stroke: C.blue, "stroke-width": 2 }, wG);
    TX(wG, 165, 130, "W  (H x D)", { "font-size": 17, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
    TX(wG, 165, 260, "memory", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(wG, 165, 284, "O(HD)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    for (var r = 0; r < 8; r++)
      S("line", { x1: 90, y1: 150 + r * 27.5, x2: 240, y2: 150 + r * 27.5, stroke: C.line, "stroke-width": 1 }, wG);
    var uvG = S("g", { opacity: 0 }, g);
    S("rect", { x: 420, y: 120, width: 60, height: 280, rx: 6, fill: "#1a2430", stroke: C.purple, "stroke-width": 2 }, uvG);
    TX(uvG, 450, 105, "U (D x k)", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    S("rect", { x: 560, y: 230, width: 260, height: 60, rx: 6, fill: "#1a2430", stroke: C.purple, "stroke-width": 2 }, uvG);
    TX(uvG, 690, 215, "V (k x H)", { "font-size": 15, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    TX(uvG, 512, 268, "x", { "font-size": 26, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    var corr = S("rect", { x: 484, y: 130, width: 72, height: 260, rx: 6, fill: C.purple, opacity: 0 }, g);
    TX(g, 850, 260, "k", { "font-size": 20, "font-weight": 800, fill: C.purple, "text-anchor": "middle", opacity: 0 });
    var mem = TX(g, 480, 420, "O(HD)  ->  O(k(H + D)),  with  k << D, H", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var why = TX(g, 480, 448, "TIMIT: 183 tri-state targets; ECNN: millions of activations", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        wG.setAttribute("opacity", (1 - clamp(t * 2.2 - 0.4, 0, 1) * 0.75).toFixed(2));
        uvG.setAttribute("opacity", clamp(t * 2.2 - 0.5, 0, 1));
        corr.setAttribute("opacity", (0.25 * clamp(t * 2.5 - 1, 0, 1)).toFixed(2));
        mem.setAttribute("opacity", clamp(t * 2.4 - 1.2, 0, 1));
        why.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
      }
    };
  });

// ---- S5: Fig 2 - mimic training prevents overfitting ----
step("On the original labels the 8k shallow net overfits by epoch 6-8; the mimic keeps improving (Fig. 2).",
  "Scene 5 - the regularization bonus: TIMIT phone accuracy vs epochs", function (svg) {
    var g = S("g", {}, svg);
    var L = 110, R = 860, Tp = 130, B = 390;
    function px(ep) { return L + (ep / 14) * (R - L); }
    function py(acc) { return B - ((acc - 74) / 3.5) * (B - Tp); }
    S("line", { x1: L, y1: B, x2: R, y2: B, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: L, y1: Tp, x2: L, y2: B, stroke: C.line, "stroke-width": 1.5 }, g);
    for (var a = 74; a <= 77; a++)
      TX(g, L - 12, py(a) + 5, String(a), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    for (var ep = 0; ep <= 14; ep += 2)
      TX(g, px(ep), B + 24, String(ep), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(g, (L + R) / 2, B + 48, "epochs", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 60, (Tp + B) / 2, "phone acc %", { "font-size": 13, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 60 " + ((Tp + B) / 2) + ")" });
    var blue = [[1, 74.9], [1.7, 75.7], [2.4, 76.2], [3, 76.2], [4.5, 76.3], [5.2, 76.3], [6, 75.9], [6.7, 76.1], [8, 75.7], [9.5, 76.0], [10.5, 75.7], [12, 76.0], [14, 75.7]];
    var green = [[4, 74.3], [4.8, 75.1], [5.5, 75.5], [6.2, 75.5], [7, 75.9], [7.8, 76.4], [8.5, 76.3], [10, 76.25], [12, 76.1], [14, 76.1]];
    var red = [[4, 74.0], [5, 75.4], [5.7, 75.85], [6.4, 76.1], [7.1, 76.35], [7.8, 76.45], [8.5, 76.6], [9.5, 76.7], [11, 76.8], [12.5, 76.85], [14, 77.0]];
    function lineFor(pts, col) {
      var d = pts.map(function (p, i) { return (i ? "L" : "M") + px(p[0]).toFixed(1) + " " + py(p[1]).toFixed(1); }).join(" ");
      var el = S("path", { d: d, fill: "none", stroke: col, "stroke-width": 2.5 }, g);
      var len = el.getTotalLength ? 1200 : 1200;
      el.setAttribute("stroke-dasharray", len);
      return { el: el, len: len };
    }
    var lb = lineFor(blue, C.blue), lg = lineFor(green, C.green || "#3aa76d"), lr = lineFor(red, C.red);
    TX(g, R - 4, py(75.7) + 22, "SNN-8k (labels)", { "font-size": 13, fill: C.blue, "text-anchor": "end" });
    TX(g, R - 4, py(76.1) - 10, "SNN-8k + dropout", { "font-size": 13, fill: "#3aa76d", "text-anchor": "end" });
    TX(g, 300, py(77.0) - 8, "SNN-MIMIC-8k", { "font-size": 13, fill: C.red });
    var ann = TX(g, px(6.4), py(76.3) - 34, "overfits here", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        var e = ease(clamp(t * 1.5, 0, 1));
        lb.el.setAttribute("stroke-dashoffset", (lb.len * (1 - e)).toFixed(0));
        lg.el.setAttribute("stroke-dashoffset", (lg.len * (1 - e)).toFixed(0));
        lr.el.setAttribute("stroke-dashoffset", (lr.len * (1 - clamp(t * 1.5 - 0.1, 0, 1))).toFixed(0));
        ann.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
      }
    };
  });

// ---- S6: headline results ----
step("Headline: mimic students nearly match their teachers at a fraction of the parameters and time.",
  "Scene 6 - the result: TIMIT 20.0% / CIFAR-10 14.2% / 1-2 GPU-hours", function (svg) {
    var g = S("g", {}, svg);
    var pairs = [
      { x: 150, title: "TIMIT test err %", a: ["DNN", 21.9, C.blue], b: ["mimic 8k", 20.0, C.orange], t: ["ECNN", 18.5, C.purple] },
      { x: 560, title: "CIFAR-10 err %", a: ["CNN teach.", 12.0, C.blue], b: ["mimic ECNN", 14.2, C.orange], t: ["CNN (pub)", 15.6, C.teal] }
    ];
    var bars = [];
    pairs.forEach(function (p) {
      TX(g, p.x + 130, 140, p.title, { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: p.x, y1: 360, x2: p.x + 260, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      [p.t, p.a, p.b].forEach(function (row, j) {
        var h = row[1] * 9;
        var r = S("rect", { x: p.x + 15 + j * 82, y: 360, width: 60, height: 0, rx: 4, fill: row[2], opacity: 0.9 }, g);
        TX(g, p.x + 45 + j * 82, 384, row[0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        var v = TX(g, p.x + 45 + j * 82, 348, row[1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        bars.push({ r: r, v: v, h: h, j: j });
      });
    });
    var counters = makeCounters(g, [
      { x: 190, label: "TIMIT test err (mimic 8k)", c: C.orange },
      { x: 480, label: "CIFAR-10 err (mimic ECNN)", c: C.teal },
      { x: 770, label: "student training time", c: C.blue }
    ]);
    var finals = ["20.0%", "14.2%", "1-2h"];
    var starts = ["23.1%", "15.6%", "12h"];
    var note = TX(g, 480, 108, "mimic of a 125M-param ECNN with ~12M params, trained 1-2 h vs 8-12 h", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (t) {
        bars.forEach(function (b) {
          var e = ease(clamp(t * 2 - b.j * 0.15, 0, 1));
          b.r.setAttribute("height", (b.h * e).toFixed(1));
          b.r.setAttribute("y", (360 - b.h * e).toFixed(1));
          b.v.setAttribute("y", (360 - b.h * e - 8).toFixed(1));
          b.v.setAttribute("opacity", e > 0.9 ? 1 : 0);
        });
        var e2 = ease(clamp(t * 1.6 - 0.2, 0, 1));
        counters.set([
          (parseFloat(starts[0]) + (parseFloat(finals[0]) - parseFloat(starts[0])) * e2).toFixed(1) + "%",
          (parseFloat(starts[1]) + (parseFloat(finals[1]) - parseFloat(starts[1])) * e2).toFixed(1) + "%",
          e2 >= 1 ? finals[2] : (12 - 10.5 * e2).toFixed(1) + "h"
        ]);
        note.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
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
    TX(svg, 40, 54, "DO DEEP NETS REALLY NEED TO BE DEEP?", { fill: C.ink, "font-size": 23, "font-weight": 800 });
    TX(svg, 40, 84, "Mimic learning: regress a shallow student onto a deep teacher's output logits (NIPS 2014, Ba & Caruana)", { fill: C.sub, "font-size": 16 });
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