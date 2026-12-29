/* Sanity Checks for Saliency Maps (NeurIPS 2018)
 * Julius Adebayo, Justin Gilmer, Michael Muelly, Ian Goodfellow, Moritz Hardt, Been Kim.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/bolukbasi-debiasing-nips2016.js.
 * Usage: <script src="assets/anim/adebayo-sanity-neurips2018.js"></script>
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
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  /* small saliency-mask thumbnail: bird-ish blob or static noise */
  function tile(parent, x, y, s, mode, seed) {
    var g = S("g", {}, parent);
    S("rect", { x: x, y: y, width: s, height: s, rx: 4, fill: "#1a2430", stroke: C.line }, g);
    var i;
    if (mode === "blob") {
      S("circle", { cx: x + s * 0.55, cy: y + s * 0.5, r: s * 0.3, fill: C.red, opacity: 0.55 }, g);
      S("circle", { cx: x + s * 0.62, cy: y + s * 0.42, r: s * 0.12, fill: "#ffd7df", opacity: 0.9 }, g);
      for (i = 0; i < 8; i++) {
        S("circle", { cx: x + pr(seed + i) * s, cy: y + pr(seed + i + 9) * s, r: 1.2,
          fill: C.red, opacity: 0.35 }, g);
      }
    } else {
      for (i = 0; i < 26; i++) {
        S("circle", { cx: x + 3 + pr(seed * 31 + i) * (s - 6), cy: y + 3 + pr(seed * 57 + i + 5) * (s - 6),
          r: 1.3, fill: i % 3 === 0 ? C.red : C.dim, opacity: 0.5 }, g);
      }
    }
    return g;
  }

  /* ---------- scene 1: what a saliency map should be ---------- */
  step("A saliency map E(x) should light up what the MODEL learned — yet Guided Backprop maps look just like an untrained edge detector (Fig. 1). Can a mask really be model-free?",
    "Step 1 · the question", function (g) {
    var p1 = panel(g, 50, 105, 430, 350, { title: "The promise of saliency maps" });
    tile(p1, 80, 160, 84, "blob", 3);
    TX(p1, 80, 268, "input x", { "font-size": 13, fill: C.dim });
    var a1 = sarr(p1, 172, 200, 218, 200, C.blue, 2.5);
    var mb = S("g", {}, p1);
    S("rect", { x: 222, y: 168, width: 108, height: 64, rx: 8, fill: "#1a2430", stroke: C.blue, "stroke-width": 1.5 }, mb);
    TX(mb, 276, 194, "Inception v3", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(mb, 276, 214, "S : ℝᵈ → ℝᶜ", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var a2 = sarr(p1, 338, 200, 384, 200, C.teal, 2.5);
    tile(p1, 388, 160, 72, "blob", 7);
    TX(p1, 388, 252, "explanation E(x)", { "font-size": 13, fill: C.dim });
    var claim = S("g", { opacity: 0 }, p1);
    TX(claim, 80, 310, "Debugging claim: the mask shows which", { "font-size": 15, fill: C.ink });
    TX(claim, 80, 334, "pixels the trained model relies on.", { "font-size": 15, fill: C.ink });
    TX(claim, 80, 372, "So it must change when the model", { "font-size": 14, fill: C.sub });
    TX(claim, 80, 394, "changes — and when labels change.", { "font-size": 14, fill: C.sub });
    var p2 = panel(g, 510, 105, 400, 350, { title: "The suspicion (Fig. 1)" });
    tile(p2, 540, 160, 96, "blob", 11);
    TX(p2, 540, 280, "Guided Backprop", { "font-size": 13, fill: C.dim });
    var eq = TX(p2, 652, 218, "≈", { "font-size": 34, "font-weight": 800, fill: C.orange, opacity: 0 });
    tile(p2, 700, 160, 96, "blob", 11);
    var ring = S("rect", { x: 700, y: 160, width: 96, height: 96, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, p2);
    TX(p2, 700, 280, "edge detector", { "font-size": 13, fill: C.dim });
    var note = S("g", { opacity: 0 }, p2);
    TX(note, 540, 330, "An untrained edge filter reproduces the", { "font-size": 14, fill: C.ink });
    TX(note, 540, 352, "same outlines. Guided-Backprop-style", { "font-size": 14, fill: C.ink });
    TX(note, 540, 374, "maps show minimal sensitivity to the", { "font-size": 14, fill: C.ink });
    TX(note, 540, 396, "randomization tests — a red flag.", { "font-size": 14, fill: C.red });
    return {
      update: function (t) {
      a1.grow(ph(t, 0.05, 0.2));
      mb.setAttribute("opacity", ph(t, 0.12, 0.28));
      a2.grow(ph(t, 0.25, 0.4));
      claim.setAttribute("opacity", ph(t, 0.4, 0.6));
      eq.setAttribute("opacity", ph(t, 0.6, 0.72));
      ring.setAttribute("opacity", ph(t, 0.65, 0.8));
      note.setAttribute("opacity", ph(t, 0.72, 0.92));
      }
    };
  });

  /* ---------- scene 2: Test 1 — cascading randomization ---------- */
  step("Test 1: re-initialize the trained weights block by block, top layers first (17 blocks for Inception v3), and watch each mask. Gradient turns to noise fast; Guided Backprop barely moves.",
    "Step 2 · Test 1: randomize the model", function (g) {
    var p1 = panel(g, 50, 105, 250, 350, { title: "Cascading randomization" });
    var blocks = ["Logits", "Mixed_7c … 7a", "Mixed_6e … 6d", "Mixed_5c … 5b", "Conv2d_4a … 1a"];
    var rects = [];
    for (var i = 0; i < blocks.length; i++) {
      var y = 150 + i * 52;
      var r = S("g", {}, p1);
      S("rect", { x: 75, y: y, width: 200, height: 42, rx: 6, fill: "#1a2430", stroke: C.line }, r);
      TX(r, 175, y + 26, blocks[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      rects.push(r);
    }
    var aD = sarr(p1, 42, 150, 42, 390, C.orange, 3);
    TX(p1, 55, 425, "top → bottom, one block at a time", { "font-size": 12, fill: C.dim });
    var p2 = panel(g, 330, 105, 580, 350, { title: "Masks as weights turn random" });
    var cols = 6, rows = [["Gradient", C.red], ["Guided Backprop", C.teal]];
    var xs = 452, ys = [150, 285], s = 62, gap = 72;
    var groups = [];
    for (var rI = 0; rI < 2; rI++) {
      TX(p2, 344, ys[rI] + 36, rows[rI][0], { "font-size": 12, fill: rows[rI][1] });
      for (var cI = 0; cI < cols; cI++) {
        var gg = S("g", {}, p2);
        var x = xs + cI * gap, y = ys[rI];
        var noiseTurns = rI === 0 ? 1 : 6; /* gradient noise from col 1; GBP never */
        var isBlob = cI < noiseTurns;
        tile(gg, x, y, s, isBlob ? "blob" : "noise", rI * 13 + cI * 7 + 2);
        groups.push({ g: gg, col: cI });
      }
    }
    for (var c2 = 0; c2 < cols; c2++) {
      TX(p2, xs + c2 * gap + s / 2, 262, c2 === 0 ? "orig" : "+" + (c2 * 3) + " blk", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
    }
    var res = S("g", { opacity: 0 }, p2);
    TX(res, 350, 408, "Gradient: sensitive to the parameters ✓", { "font-size": 14, fill: C.teal });
    TX(res, 350, 432, "Guided Backprop: invariant — same mask, random model ✗", { "font-size": 14, fill: C.red });
    return {
      update: function (t) {
      aD.grow(ph(t, 0, 0.25));
      for (var i = 0; i < rects.length; i++) {
        rects[i].setAttribute("opacity", ph(t, 0.05 + i * 0.04, 0.15 + i * 0.04));
      }
      for (var k = 0; k < groups.length; k++) {
        var gr = groups[k];
        gr.g.setAttribute("opacity", ph(t, 0.2 + gr.col * 0.09, 0.3 + gr.col * 0.09));
      }
      res.setAttribute("opacity", ph(t, 0.8, 0.95));
      }
    };
  });  /* ---------- scene 3: the quantitative result ---------- */
  step("Quantified (Fig. 4): Spearman rank correlation to the original mask at each depth. Gradient collapses; Guided Backprop stays near 1. And Grad·Input / IG keep their shape (with abs) while their signs flip (no abs).",
    "Step 3 · with-abs vs no-abs", function (g) {
    var N = 11;
    var data = {
      withAbs: {
        grad: [1, 0.5, 0.48, 0.47, 0.45, 0.44, 0.4, 0.35, 0.3, 0.26, 0.22],
        gbp:  [1, 1, 0.99, 0.98, 0.96, 0.93, 0.9, 0.86, 0.82, 0.78, 0.74],
        gxi:  [1, 0.95, 0.9, 0.88, 0.86, 0.84, 0.82, 0.8, 0.78, 0.75, 0.72]
      },
      noAbs: {
        grad: [1, 0.03, 0.02, 0.01, 0.01, 0, 0, 0, 0, 0, 0],
        gbp:  [1, 0.95, 0.92, 0.9, 0.88, 0.86, 0.84, 0.82, 0.8, 0.78, 0.75],
        gxi:  [1, 0.06, 0.02, 0.01, 0.01, 0, 0, 0, 0, 0, 0]
      }
    };
    function chart(px, py, pw, pht, title, series, ymax) {
      var p = panel(g, px, py, pw, pht, { title: title });
      var x0 = px + 52, y0 = py + pht - 46, w = pw - 76, h = pht - 96;
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line }, p);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line }, p);
      S("line", { x1: x0, y1: y0 - h * 0.5 / ymax, x2: x0 + w, y2: y0 - h * 0.5 / ymax,
        stroke: C.red, "stroke-dasharray": "4 5", opacity: 0.7 }, p);
      TX(p, x0 - 8, y0 + 5, "0", { "font-size": 11, "text-anchor": "end", fill: C.dim });
      TX(p, x0 - 8, y0 - h + 4, String(ymax), { "font-size": 11, "text-anchor": "end", fill: C.dim });
      TX(p, x0 + w / 2, y0 + 20, "randomization depth  (orig → fully random)", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      var lines = [];
      for (var k = 0; k < series.length; k++) {
        var pl = S("polyline", { fill: "none", stroke: series[k].col, "stroke-width": 2.5 }, p);
        lines.push({ pl: pl, vals: series[k].vals });
      }
      return { p: p, lines: lines, x0: x0, y0: y0, w: w, h: h, ymax: ymax };
    }
    var ser = [
      { col: C.red, name: "Gradient" },
      { col: C.teal, name: "Guided Backprop" },
      { col: C.orange, name: "Grad·Input / IG" }
    ];
    var chA = chart(50, 105, 430, 260, "Spearman WITH absolute values", [
      { col: C.red, vals: data.withAbs.grad },
      { col: C.teal, vals: data.withAbs.gbp },
      { col: C.orange, vals: data.withAbs.gxi }
    ], 1);
    var chB = chart(500, 105, 410, 260, "Spearman WITHOUT absolute values", [
      { col: C.red, vals: data.noAbs.grad },
      { col: C.teal, vals: data.noAbs.gbp },
      { col: C.orange, vals: data.noAbs.gxi }
    ], 1);
    var leg = S("g", {}, g);
    var lx = [150, 330, 560];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: lx[i], y: 382, width: 22, height: 6, rx: 3, fill: ser[i].col }, leg);
      TX(leg, lx[i] + 30, 390, ser[i].name, { "font-size": 14, fill: C.sub });
    }
    var take = S("g", { opacity: 0 }, g);
    TX(take, 150, 432, "Sign flips: Grad·Input and IG keep magnitude (structure) but lose", { "font-size": 14, fill: C.ink });
    TX(take, 150, 454, "correlation the moment top layers randomize — abs alone hides it.", { "font-size": 14, fill: C.ink });
    function draw(ch, e) {
      var n = Math.max(1, Math.round(e * (N - 1)) + 1);
      for (var k = 0; k < ch.lines.length; k++) {
        var pts = [];
        for (var j = 0; j < n; j++) {
          pts.push((ch.x0 + ch.w * j / (N - 1)).toFixed(1) + "," +
            (ch.y0 - ch.h * ch.lines[k].vals[j] / ch.ymax).toFixed(1));
        }
        ch.lines[k].pl.setAttribute("points", pts.join(" "));
      }
    }
    return {
      update: function (t) {
      var e = ph(t, 0.05, 0.7);
      draw(chA, e);
      draw(chB, ph(t, 0.15, 0.8));
      take.setAttribute("opacity", ph(t, 0.8, 0.95));
      }
    };
  });

  /* ---------- scene 4: Test 2 — data randomization ---------- */
  step("Test 2: shuffle the training labels, retrain (random-label nets still hit >95% train accuracy, chance-level test), and re-explain the same test inputs. Plausible-looking masks survive the shuffle.",
    "Step 4 · Test 2: shuffle the labels", function (g) {
    var p1 = panel(g, 50, 105, 430, 170, { title: "Two models, one test image" });
    var mA = S("g", {}, p1);
    S("rect", { x: 75, y: 150, width: 180, height: 90, rx: 8, fill: "#1a2430", stroke: C.teal, "stroke-width": 1.5 }, mA);
    TX(mA, 165, 178, "true labels", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(mA, 165, 200, "99.2% test (CNN)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    var mB = S("g", {}, p1);
    S("rect", { x: 275, y: 150, width: 180, height: 90, rx: 8, fill: "#1a2430", stroke: C.red, "stroke-width": 1.5 }, mB);
    TX(mB, 365, 178, "shuffled labels", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(mB, 365, 200, "train >95%, test = chance", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    var p2 = panel(g, 50, 295, 430, 160, { title: "g ⊙ x on the same digit 0" });
    var d1 = S("g", {}, p2);
    S("ellipse", { cx: 95, cy: 380, rx: 24, ry: 32, fill: "none", stroke: C.ink, "stroke-width": 3 }, d1);
    tile(p2, 130, 352, 56, "blob", 21);
    TX(p2, 88, 438, "true-label model", { "font-size": 12, fill: C.dim });
    var d2 = S("g", {}, p2);
    S("ellipse", { cx: 255, cy: 380, rx: 24, ry: 32, fill: "none", stroke: C.ink, "stroke-width": 3 }, d2);
    var flip = S("g", {}, p2);
    S("ellipse", { cx: 255, cy: 380, rx: 24, ry: 32, fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0.8,
      transform: "rotate(180 255 380)" }, flip);
    tile(p2, 290, 352, 56, "noise", 27);
    TX(p2, 240, 438, "shuffled-label model — signs flip", { "font-size": 12, fill: C.orange });
    var shape = S("g", { opacity: 0 }, p2);
    TX(shape, 368, 372, "shape kept…", { "font-size": 13, fill: C.ink });
    TX(shape, 368, 394, "sign carries", { "font-size": 13, fill: C.ink });
    TX(shape, 368, 416, "the model", { "font-size": 13, fill: C.ink });
    var p3 = panel(g, 510, 105, 400, 350, { title: "What survives the shuffle" });
    var rows = [
      ["Gradient / SmoothGrad", "change substantially", C.teal],
      ["GradCAM", "breaks into disconnected patches", C.teal],
      ["Guided Backprop", "still positive across the digit", C.red],
      ["g ⊙ x  and  IG", "shape kept, signs flip", C.red]
    ];
    var rws = [];
    for (var i = 0; i < rows.length; i++) {
      var r = S("g", { opacity: 0 }, p3);
      TX(r, 535, 170 + i * 62, rows[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(r, 535, 194 + i * 62, rows[i][1], { "font-size": 14, fill: rows[i][2] });
      rws.push(r);
    }
    var tail = S("g", { opacity: 0 }, p3);
    TX(tail, 535, 420, "A mask can look faithful while the", { "font-size": 14, fill: C.ink });
    TX(tail, 535, 442, "model it explains has learned nothing.", { "font-size": 14, fill: C.ink });
    return {
      update: function (t) {
      mA.setAttribute("opacity", ph(t, 0.02, 0.16));
      mB.setAttribute("opacity", ph(t, 0.14, 0.3));
      d1.setAttribute("opacity", ph(t, 0.25, 0.4));
      d2.setAttribute("opacity", ph(t, 0.3, 0.45));
      flip.setAttribute("opacity", ph(t, 0.45, 0.6));
      shape.setAttribute("opacity", ph(t, 0.55, 0.7));
      for (var i = 0; i < rws.length; i++) rws[i].setAttribute("opacity", ph(t, 0.4 + i * 0.1, 0.52 + i * 0.1));
      tail.setAttribute("opacity", ph(t, 0.82, 0.95));
      }
    };
  });  /* ---------- scene 5: why — the model-free explanations ---------- */
  step("Why? Two solvable cases (§5). Linear model: E_grad = w (randomize it → noise, passes) but E_IG = (x−x̄)⊙w/2, a noisy copy of the input. Conv + ReLU + sum-pool: each pixel's gradient sums the 3×3 weights over its local activation pattern — an edge detector.",
    "Step 5 · why it happens", function (g) {
    var p1 = panel(g, 50, 105, 430, 350, { title: "Case 1 · linear model f(x) = w·x" });
    var e1 = S("g", { opacity: 0 }, p1);
    eqLine(e1, 80, 175, [{ t: "E" }, { t: "grad", m: "sub" }, { t: " = w" }], { "font-size": 20 });
    TX(e1, 80, 205, "randomize w → white noise → honest failure ✓", { "font-size": 14, fill: C.teal });
    var e2 = S("g", { opacity: 0 }, p1);
    eqLine(e2, 80, 255, [{ t: "E" }, { t: "IG", m: "sub" }, { t: " = (x − x̄) ⊙ w / 2" }], { "font-size": 20 });
    TX(e2, 80, 285, "randomize w → still shaped by x →", { "font-size": 14, fill: C.orange });
    TX(e2, 80, 307, "“explains” the image, not the model ✗", { "font-size": 14, fill: C.orange });
    var img = S("g", { opacity: 0 }, p1);
    TX(img, 80, 360, "For sparse inputs (MNIST) x dominates x ⊙ g:", { "font-size": 13, fill: C.sub });
    TX(img, 80, 382, "two independent random gradients give", { "font-size": 13, fill: C.sub });
    TX(img, 80, 404, "similar masks (Fig. 19).", { "font-size": 13, fill: C.sub });
    var p2 = panel(g, 510, 105, 400, 350, { title: "Case 2 · conv + ReLU + sum-pool" });
    var e3 = S("g", { opacity: 0 }, p2);
    eqLine(e3, 535, 175, [{ t: "∂l / ∂x" }, { t: "ij", m: "sub" }, { t: " = Σ" }, { t: "k,l", m: "sub" },
      { t: " a" }, { t: "i+k,j+l", m: "sub" }, { t: " w" }, { t: "kl", m: "sub" }], { "font-size": 19 });
    TX(e3, 535, 205, "depends only on the local 3×3 activation pattern", { "font-size": 13, fill: C.sub });
    /* 3x3 activation pattern grid */
    var grid = S("g", { opacity: 0 }, p2);
    var cells = [[1, 0, 0], [1, 1, 0], [0, 0, 0]];
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        S("rect", { x: 545 + c * 34, y: 225 + r * 34, width: 32, height: 32, rx: 4,
          fill: cells[r][c] ? "#3a2530" : "#1a2430", stroke: C.line }, grid);
        if (cells[r][c]) TX(grid, 561 + c * 34, 246 + r * 34, "1", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      }
    }
    var uni = S("g", { opacity: 0 }, p2);
    TX(uni, 665, 250, "uniform region:", { "font-size": 13, fill: C.sub });
    TX(uni, 665, 272, "identical 3×3 pattern →", { "font-size": 13, fill: C.sub });
    TX(uni, 665, 294, "identical gradient value", { "font-size": 13, fill: C.sub });
    var fin = S("g", { opacity: 0 }, p2);
    TX(fin, 535, 372, "⇒ Guided-Backprop-style maps are", { "font-size": 15, "font-weight": 700, fill: C.red });
    TX(fin, 535, 396, "untrained edge detectors in disguise —", { "font-size": 15, "font-weight": 700, fill: C.red });
    TX(fin, 535, 420, "no data, no trained parameters needed.", { "font-size": 15, "font-weight": 700, fill: C.red });
    return {
      update: function (t) {
      e1.setAttribute("opacity", ph(t, 0.05, 0.2));
      e2.setAttribute("opacity", ph(t, 0.2, 0.35));
      img.setAttribute("opacity", ph(t, 0.35, 0.5));
      e3.setAttribute("opacity", ph(t, 0.45, 0.6));
      grid.setAttribute("opacity", ph(t, 0.55, 0.68));
      uni.setAttribute("opacity", ph(t, 0.62, 0.75));
      fin.setAttribute("opacity", ph(t, 0.78, 0.95));
      }
    };
  });

  /* ---------- scene 6: headline — the sanity scorecard ---------- */
  step("The verdict (Figs. 4–6): sanity checks are a rejection procedure, not a certification. Gradient and GradCAM respond to the model and the labels; Guided Backprop-style maps can pass for either — and still look perfect.",
    "Step 6 · the verdict", function (g) {
    var p = panel(g, 50, 105, 860, 300, { title: "Sanity scorecard" });
    var cols = [90, 380, 590, 770];
    var heads = ["method", "Test 1 · model", "Test 2 · labels", "verdict"];
    for (var i = 0; i < 4; i++) TX(p, cols[i], 160, heads[i], { "font-size": 14, "font-weight": 700, fill: C.dim });
    S("line", { x1: 70, y1: 171, x2: 890, y2: 171, stroke: C.line }, p);
    var rows = [
      ["Gradient / SmoothGrad", "sensitive ✓", "changes ✓", C.teal, "trustworthy"],
      ["GradCAM", "sensitive below last conv ✓", "patches break ✓", C.teal, "trustworthy"],
      ["Grad·Input / IG", "with-abs ✓, no-abs ✗", "signs flip ✗", C.orange, "structure only"],
      ["Guided Backprop", "invariant ✗", "edge-detector look ✗", C.red, "REJECT"]
    ];
    var rws = [];
    for (var r = 0; r < rows.length; r++) {
      var y = 198 + r * 50;
      var rw = S("g", { opacity: 0 }, p);
      S("rect", { x: 70, y: y - 22, width: 820, height: 40, rx: 6,
        fill: r === 3 ? "#2a1620" : "#1a2430", stroke: r === 3 ? C.red : "none", "stroke-width": r === 3 ? 1.5 : 0 }, rw);
      TX(rw, cols[0], y, rows[r][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(rw, cols[1], y, rows[r][1], { "font-size": 13, fill: C.sub });
      TX(rw, cols[2], y, rows[r][2], { "font-size": 13, fill: C.sub });
      TX(rw, cols[3], y, rows[r][4], { "font-size": 14, "font-weight": 700, fill: rows[r][3] });
      rws.push(rw);
    }
    var head = S("g", { opacity: 0 }, g);
    TX(head, 480, 448, "Random weights + random labels still produce “faithful-looking” maps.", { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
    TX(head, 480, 476, "An invariance incompatible with the task rules a method out — sensitivity is not proof of quality.", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
      for (var r = 0; r < rws.length; r++) rws[r].setAttribute("opacity", ph(t, 0.05 + r * 0.14, 0.18 + r * 0.14));
      head.setAttribute("opacity", ph(t, 0.68, 0.9));
      }
    };
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Sanity Checks for Saliency Maps", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Adebayo et al. (NeurIPS 2018): randomize weights and labels — real explanations must notice both", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(txt, cls, title) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = txt;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = null;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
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
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();