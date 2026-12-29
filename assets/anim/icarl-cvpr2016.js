// iCaRL: Incremental Classifier and Representation Learning (Rebuffi et al., CVPR 2016)
// Shared engine from the animation template; the scenes below tell the paper's story.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

step("Fix 0 -- the problem: plain finetuning forgets", "after learning batches A + B the head predicts A and B; finetuning on C wipes them out", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 230, 165, "after batches A + B", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0);
  F(TX(g, 640, 165, "after finetuning on batch C", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.05);
  var r, c;
  for (r = 0; r < 3; r++) {
    for (c = 0; c < 3; c++) {
      var fillL = (r < 2 && c < 2) ? C.teal : "#141b23";
      var fillR = (c === 2) ? C.orange : "#141b23";
      F(S("rect", { x: 150 + 52 * c, y: 190 + 52 * r, width: 50, height: 50, fill: fillL, stroke: C.line, "stroke-width": 1 }, g), 0.1 + 0.02 * (r + c));
      F(S("rect", { x: 560 + 52 * c, y: 190 + 52 * r, width: 50, height: 50, fill: fillR, stroke: C.line, "stroke-width": 1 }, g), 0.3 + 0.02 * (r + c));
    }
  }
  var lab = ["A", "B", "C"];
  for (r = 0; r < 3; r++) {
    F(TX(g, 138, 221 + 52 * r, lab[r], { "font-size": 14, fill: C.sub, "text-anchor": "end" }), 0.15);
    F(TX(g, 548, 221 + 52 * r, lab[r], { "font-size": 14, fill: C.sub, "text-anchor": "end" }), 0.35);
    F(TX(g, 175 + 52 * r, 366, lab[r], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.15);
    F(TX(g, 585 + 52 * r, 366, lab[r], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.35);
  }
  F(S("line", { x1: 330, y1: 270, x2: 505, y2: 270, stroke: C.dim, "stroke-width": 2 }, g), 0.45);
  F(S("polygon", { points: "505,262 523,270 505,278", fill: C.dim }, g), 0.45);
  F(TX(g, 425, 250, "finetune on C", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.5);
  F(TX(g, 190, 408, "rows = true class, columns = prediction", { "font-size": 13, fill: C.dim }), 0.55);
  F(TX(g, 600, 408, "almost everything is predicted as C", { "font-size": 13, fill: C.dim }), 0.6);
  F(TX(g, 480, 452, "catastrophic forgetting: the softmax head drifts toward the newest classes", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Fix 1: classify by the nearest exemplar mean", "the network only supplies features; stored images carry the classifier", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 110, y: 130, width: 740, height: 300, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0);
  F(TX(g, 130, 160, "feature space, L2-normalized", { "font-size": 14, fill: C.dim }), 0.05);
  var pts1 = [[250, 200], [290, 235], [310, 195], [265, 250], [300, 255], [240, 230]];
  var pts2 = [[610, 280], [655, 310], [680, 275], [630, 325], [665, 340], [620, 250]];
  var pts3 = [[330, 370], [370, 400], [400, 365], [350, 410], [395, 405], [315, 395]];
  var i;
  for (i = 0; i < 6; i++) {
    F(S("circle", { cx: pts1[i][0], cy: pts1[i][1], r: 5, fill: C.teal }, g), 0.1 + 0.02 * i);
    F(S("circle", { cx: pts2[i][0], cy: pts2[i][1], r: 5, fill: C.blue }, g), 0.15 + 0.02 * i);
    F(S("circle", { cx: pts3[i][0], cy: pts3[i][1], r: 5, fill: C.orange }, g), 0.2 + 0.02 * i);
  }
  F(S("line", { x1: 600, y1: 330, x2: 648, y2: 305, stroke: C.ink, "stroke-width": 1.5, "stroke-dasharray": "5,4" }, g), 0.5);
  F(S("line", { x1: 600, y1: 330, x2: 285, y2: 228, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3,5" }, g), 0.55);
  F(S("line", { x1: 600, y1: 330, x2: 365, y2: 388, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3,5" }, g), 0.55);
  F(S("circle", { cx: 600, cy: 330, r: 6, fill: "#eef3f8" }, g), 0.45);
  F(TX(g, 612, 352, "test image", { "font-size": 13, fill: C.ink }), 0.5);
  var mus = [[285, 228, C.teal, "mu1"], [648, 305, C.blue, "mu2"], [365, 388, C.orange, "mu3"]];
  for (i = 0; i < 3; i++) {
    F(S("line", { x1: mus[i][0] - 11, y1: mus[i][1], x2: mus[i][0] + 11, y2: mus[i][1], stroke: mus[i][2], "stroke-width": 2 }, g), 0.3);
    F(S("line", { x1: mus[i][0], y1: mus[i][1] - 11, x2: mus[i][0], y2: mus[i][1] + 11, stroke: mus[i][2], "stroke-width": 2 }, g), 0.3);
    F(S("circle", { cx: mus[i][0], cy: mus[i][1], r: 9, fill: "none", stroke: mus[i][2], "stroke-width": 2 }, g), 0.3);
    F(TX(g, mus[i][0] + 14, mus[i][1] - 12, mus[i][3], { "font-size": 14, "font-weight": 700, fill: mus[i][2] }), 0.35);
  }
  F(TX(g, 480, 462, "y* = argmin over y of distance(phi(x), mu_y) -- means are recomputed, so they never go stale", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.65);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Fix 2: herding picks compact exemplars", "each new pick must keep the running average of chosen images close to the class mean", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  var px = [70, 360, 650], i;
  for (i = 0; i < 3; i++) {
    F(S("rect", { x: px[i], y: 150, width: 240, height: 220, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.05 * i);
  }
  function cross(cx, cy) {
    F(S("line", { x1: cx - 10, y1: cy, x2: cx + 10, y2: cy, stroke: C.ink, "stroke-width": 2 }, g), 0.1);
    F(S("line", { x1: cx, y1: cy - 10, x2: cx, y2: cy + 10, stroke: C.ink, "stroke-width": 2 }, g), 0.1);
  }
  cross(190, 260);
  var d1 = [[120, 190], [150, 300], [240, 200], [260, 320], [130, 250], [280, 260], [200, 340], [160, 345], [240, 290]];
  for (i = 0; i < d1.length; i++) F(S("circle", { cx: d1[i][0], cy: d1[i][1], r: 4, fill: C.dim }, g), 0.12);
  F(S("circle", { cx: 196, cy: 268, r: 4, fill: C.teal }, g), 0.3);
  F(S("circle", { cx: 196, cy: 268, r: 13, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g), 0.35);
  cross(480, 260);
  var d2 = [[390, 190], [560, 210], [440, 330], [540, 340], [470, 180], [580, 290], [420, 250]];
  for (i = 0; i < d2.length; i++) F(S("circle", { cx: d2[i][0], cy: d2[i][1], r: 4, fill: C.dim }, g), 0.2);
  F(S("circle", { cx: 420, cy: 250, r: 4, fill: C.blue }, g), 0.35);
  F(S("circle", { cx: 420, cy: 250, r: 12, fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0.5 }, g), 0.35);
  F(S("circle", { cx: 505, cy: 295, r: 4, fill: C.blue }, g), 0.45);
  F(S("circle", { cx: 505, cy: 295, r: 13, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g), 0.5);
  F(TX(g, 480, 356, "avg(p1, p2) pulled toward mu", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.55);
  cross(770, 260);
  var d3 = [[680, 200], [860, 220], [700, 340], [850, 330], [810, 190], [690, 280]];
  for (i = 0; i < d3.length; i++) F(S("circle", { cx: d3[i][0], cy: d3[i][1], r: 4, fill: C.dim }, g), 0.3);
  var sel = [[720, 235], [810, 290], [740, 300]];
  for (i = 0; i < 3; i++) {
    F(S("circle", { cx: sel[i][0], cy: sel[i][1], r: 4, fill: C.teal }, g), 0.4 + 0.06 * i);
    F(S("circle", { cx: sel[i][0], cy: sel[i][1], r: 12, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: i === 2 ? 1 : 0.45 }, g), 0.4 + 0.06 * i);
  }
  F(TX(g, 770, 356, "avg(p1..p3) stays near mu", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.62);
  var titles = ["pick p1 closest to mu", "p2 corrects the average", "p3 corrects it again"];
  for (i = 0; i < 3; i++) F(TX(g, px[i] + 120, 398, titles[i], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.5 + 0.05 * i);
  F(TX(g, 480, 462, "cross = class mean mu; when the budget shrinks, keep the first m chosen images", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Fix 3: distillation on a mixed training set", "one loop trains on new data plus old exemplars -- the old network is its own teacher", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 60, y: 130, width: 380, height: 250, rx: 12, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g), 0);
  F(TX(g, 250, 164, "NEW batch: classes D, E", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), 0.05);
  var i;
  for (i = 0; i < 5; i++) F(S("rect", { x: 95 + 66 * i, y: 195, width: 50, height: 40, rx: 4, fill: i < 2 ? C.teal : C.blue, opacity: 0.75 }, g), 0.1 + 0.03 * i);
  F(TX(g, 160, 268, "class D", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.2);
  F(TX(g, 330, 268, "class E", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.2);
  F(TX(g, 250, 315, "train with plain cross-entropy", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.3);
  F(TX(g, 250, 345, "on the new class labels", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.35);
  F(S("rect", { x: 520, y: 130, width: 380, height: 250, rx: 12, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g), 0.1);
  F(TX(g, 710, 164, "OLD exemplars: classes A, B", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }), 0.15);
  for (i = 0; i < 4; i++) F(S("rect", { x: 560 + 70 * i, y: 195, width: 50, height: 40, rx: 4, fill: i < 2 ? C.teal : C.blue, opacity: 0.75 }, g), 0.2 + 0.03 * i);
  F(TX(g, 630, 268, "class A", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.25);
  F(TX(g, 800, 268, "class B", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.25);
  F(TX(g, 710, 305, "before the update, store old outputs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.3);
  F(TX(g, 710, 331, "q = g_y(x) for each stored image", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.35);
  F(TX(g, 710, 357, "then train to match q on these classes", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.4);
  F(S("line", { x1: 250, y1: 380, x2: 400, y2: 424, stroke: C.dim, "stroke-width": 2 }, g), 0.5);
  F(S("line", { x1: 710, y1: 380, x2: 560, y2: 424, stroke: C.dim, "stroke-width": 2 }, g), 0.5);
  F(S("rect", { x: 140, y: 424, width: 680, height: 46, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.55);
  F(TX(g, 480, 453, "loss = cross-entropy(new) + cross-entropy(match stored q on old classes)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.65);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Ablation: every piece matters", "iCIFAR-100, batches of 2 classes -- average incremental accuracy, 10 runs (Table 1, left)", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  var rows = [
    ["joint training", 480, "#66737f", "68.6%"],
    ["iCaRL (full)", 399, C.teal, "57.0%"],
    ["hybrid2", 403, C.blue, "57.6%"],
    ["hybrid3", 399, C.blue, "57.0%"],
    ["hybrid1", 256, C.orange, "36.6%"],
    ["LwF.MC", 82, C.red, "11.7%"]
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 152 + 48 * i;
    F(TX(g, 60, y + 19, rows[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.05 + 0.05 * i);
    F(S("rect", { x: 300, y: y, width: rows[i][1], height: 26, rx: 4, fill: rows[i][2] }, g), 0.1 + 0.05 * i);
    F(TX(g, 312 + rows[i][1], y + 19, rows[i][3], { "font-size": 14, "font-weight": 700, fill: rows[i][2] }), 0.15 + 0.05 * i);
  }
  F(TX(g, 480, 462, "hybrid1-3 remove one ingredient each; distillation without exemplars (LwF.MC) collapses to 11.7", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.55);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Headline: iCaRL on iCIFAR-100", "average incremental accuracy vs classes per batch -- the harder the stream, the bigger the gap", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  var xs = [180, 330, 480, 630, 800], i;
  F(S("line", { x1: 120, y1: 420, x2: 860, y2: 420, stroke: C.line, "stroke-width": 2 }, g), 0);
  F(S("line", { x1: 120, y1: 420, x2: 120, y2: 140, stroke: C.line, "stroke-width": 2 }, g), 0);
  var ticks = [20, 40, 60];
  for (i = 0; i < 3; i++) {
    F(S("line", { x1: 120, y1: 420 - ticks[i] * 3.8, x2: 860, y2: 420 - ticks[i] * 3.8, stroke: C.line, "stroke-width": 1, opacity: 0.6 }, g), 0.05);
    F(TX(g, 112, 425 - ticks[i] * 3.8, String(ticks[i]), { "font-size": 13, fill: C.dim, "text-anchor": "end" }), 0.05);
  }
  var blab = ["2", "5", "10", "20", "50"];
  for (i = 0; i < 5; i++) F(TX(g, xs[i], 442, blab[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.1);
  F(TX(g, 490, 466, "classes per batch", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.1);
  F(S("line", { x1: 120, y1: 159, x2: 860, y2: 159, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6,5" }, g), 0.15);
  F(TX(g, 855, 150, "joint training: 68.6%", { "font-size": 13, fill: C.sub, "text-anchor": "end" }), 0.2);
  var icarl = "180,203 330,187 480,176 630,165 800,159";
  var ncm = "180,195 330,184 480,175 630,164 800,159";
  var lwf = "180,376 330,296 480,251 630,213 800,175";
  F(S("polyline", { points: lwf, fill: "none", stroke: C.red, "stroke-width": 3 }, g), 0.3);
  F(S("polyline", { points: ncm, fill: "none", stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": "7,5" }, g), 0.4);
  F(S("polyline", { points: icarl, fill: "none", stroke: C.teal, "stroke-width": 4 }, g), 0.25);
  for (i = 0; i < 5; i++) {
    F(S("circle", { cx: xs[i], cy: [203, 187, 176, 165, 159][i], r: 4, fill: C.teal }, g), 0.3 + 0.03 * i);
    F(S("circle", { cx: xs[i], cy: [376, 296, 251, 213, 175][i], r: 4, fill: C.red }, g), 0.35 + 0.03 * i);
  }
  F(TX(g, 160, 224, "57.0", { "font-size": 14, "font-weight": 700, fill: C.teal }), 0.5);
  F(TX(g, 192, 392, "11.7", { "font-size": 14, "font-weight": 700, fill: C.red }), 0.55);
  F(S("rect", { x: 540, y: 300, width: 320, height: 92, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.6);
  F(S("line", { x1: 556, y1: 322, x2: 590, y2: 322, stroke: C.teal, "stroke-width": 4 }, g), 0.65);
  F(TX(g, 600, 327, "iCaRL (K=2000 exemplars)", { "font-size": 13, fill: C.ink }), 0.65);
  F(S("line", { x1: 556, y1: 348, x2: 590, y2: 348, stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": "6,4" }, g), 0.7);
  F(TX(g, 600, 353, "NCM (stores ALL training data)", { "font-size": 13, fill: C.ink }), 0.7);
  F(S("line", { x1: 556, y1: 374, x2: 590, y2: 374, stroke: C.red, "stroke-width": 3 }, g), 0.75);
  F(TX(g, 600, 379, "LwF.MC (distillation, no images)", { "font-size": 13, fill: C.ink }), 0.75);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
    TX(svg, 40, 54, "iCaRL Learns Without Forgetting", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rebuffi et al., CVPR 2016 -- incremental learning with exemplars", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
