/* PaperAward animation — Test-Time Training with Self-Supervision (ICML 2020), id: ttt-icml2020
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, str, col, op) {
    S("rect", { x: x, y: y, width: w, height: 36, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, g);
    return TX(g, x + 14, y + 24, str, { "font-size": 14, "font-weight": 700, fill: col || C.ink, opacity: op === undefined ? 1 : op });
  }

  /* Scene 1 — the problem: frozen model, shifting world */
  step("A classifier trained on crisp photos is frozen at deployment. Fog, noise, a new sensor — the test distribution shifts, and the fixed decision boundary cannot follow.",
    "Every classical fix must know the shift in advance — or hold the target data in advance.",
    function (g) {
      TX(g, 40, 132, "Frozen at test time", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var pBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 158, width: 300, height: 150, rx: 10, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, pBox);
      TX(pBox, 60, 188, "training distribution P", { "font-size": 15, "font-weight": 700, fill: C.teal });
      [[70, 206], [150, 206], [230, 206]].forEach(function (p) {
        S("rect", { x: p[0], y: p[1], width: 62, height: 62, rx: 6, fill: "#182432", stroke: C.line, "stroke-width": 1 }, pBox);
        S("circle", { cx: p[0] + 31, cy: p[1] + 31, r: 14, fill: "none", stroke: C.teal, "stroke-width": 2 }, pBox);
      });
      TX(pBox, 60, 296, "CIFAR-10: 8.9% error", { "font-size": 14, fill: C.sub });
      var dep = S("g", { opacity: 0 }, g);
      arrow(dep, 352, 232, 428, 232, C.dim);
      TX(dep, 352, 218, "deploy", { "font-size": 14, "font-weight": 700, fill: C.sub });
      var qBox = S("g", { opacity: 0 }, g);
      S("rect", { x: 440, y: 158, width: 300, height: 150, rx: 10, fill: "#131c26", stroke: C.red, "stroke-width": 2 }, qBox);
      TX(qBox, 460, 188, "test distribution Q ≠ P", { "font-size": 15, "font-weight": 700, fill: C.red });
      [[470, 206], [550, 206], [630, 206]].forEach(function (p) {
        S("rect", { x: p[0], y: p[1], width: 62, height: 62, rx: 6, fill: "#182432", stroke: C.line, "stroke-width": 1 }, qBox);
        for (var i = 0; i < 14; i++) {
          S("circle", { cx: p[0] + 6 + (i * 37) % 50, cy: p[1] + 8 + (i * 23) % 46, r: 1.4, fill: C.red, opacity: 0.8 }, qBox);
        }
      });
      TX(qBox, 460, 296, "fog · noise · a new sensor · subtle re-shoots", { "font-size": 14, fill: C.sub });
      var lock = S("g", { opacity: 0 }, g);
      S("line", { x1: 40, y1: 340, x2: 740, y2: 340, stroke: C.line, "stroke-width": 1 }, lock);
      TX(lock, 40, 372, "Fixed decision boundary — θ never updates after training", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var bullets = [
        { t: "adversarial training must guess the perturbation set Δ", y: 404 },
        { t: "domain adaptation needs the whole target set up front", y: 432 },
        { t: "one fixed boundary trades accuracy against every shift", y: 460 }
      ].map(function (b) {
        var grp = S("g", { opacity: 0 }, g);
        S("circle", { cx: 50, cy: b.y - 5, r: 4, fill: C.orange }, grp);
        TX(grp, 64, b.y, b.t, { "font-size": 14, fill: C.sub });
        return grp;
      });
      return {
        update: function (t) {
          pBox.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          dep.setAttribute("opacity", ease(clamp((t - 0.14) / 0.14, 0, 1)));
          qBox.setAttribute("opacity", ease(clamp((t - 0.26) / 0.16, 0, 1)));
          lock.setAttribute("opacity", ease(clamp((t - 0.45) / 0.15, 0, 1)));
          bullets.forEach(function (b, i) { b.setAttribute("opacity", ease(clamp((t - 0.58 - i * 0.12) / 0.16, 0, 1))); });
        }
      };
    });

  /* Scene 2 — the Y-architecture and joint training */
  step("Train a Y-shaped network: a shared feature extractor feeds a classifier branch and a rotation-prediction branch. Rotation labels are free — the angle is generated from the image itself.",
    "Joint training (Eq. 2): minimize l_m(x, y; θm, θe) + l_s(x; θs, θe) on the same labeled data.",
    function (g) {
      var img = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 84, height: 84, rx: 8, fill: "#182432", stroke: C.line, "stroke-width": 1.5 }, img);
      S("circle", { cx: 102, cy: 422, r: 20, fill: "none", stroke: C.blue, "stroke-width": 2 }, img);
      TX(img, 52, 486, "image x", { "font-size": 14, fill: C.sub });
      var ext = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 392, width: 300, height: 64, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, ext);
      TX(ext, 350, 418, "shared extractor θe", { "font-size": 17, "font-weight": 800, fill: C.purple });
      TX(ext, 350, 442, "first κ layers of the ResNet", { "font-size": 13, fill: C.sub });
      var mainB = S("g", { opacity: 0 }, g);
      S("rect", { x: 120, y: 170, width: 260, height: 110, rx: 10, fill: "#131c26", stroke: C.blue, "stroke-width": 2 }, mainB);
      TX(mainB, 140, 200, "main branch θm", { "font-size": 16, "font-weight": 800, fill: C.blue });
      TX(mainB, 140, 224, "classifier: 10 classes", { "font-size": 14, fill: C.sub });
      TX(mainB, 140, 248, "loss  l_m(x, y; θ)", { "font-size": 14, fill: C.sub });
      var ssB = S("g", { opacity: 0 }, g);
      S("rect", { x: 580, y: 170, width: 300, height: 110, rx: 10, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, ssB);
      TX(ssB, 600, 200, "self-supervised branch θs", { "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(ssB, 600, 224, "4-way rotation head", { "font-size": 14, fill: C.sub });
      [0, 90, 180, 270].forEach(function (a, i) {
        var cx = 600 + i * 66, cy = 252;
        var sq = S("g", { transform: "translate(" + cx + "," + cy + ") rotate(" + a + ")" }, ssB);
        S("rect", { x: -11, y: -11, width: 22, height: 22, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1.8 }, sq);
        S("path", { d: "M -11 -11 L -3 -3", stroke: C.teal, "stroke-width": 2, fill: "none" }, sq);
      });
      var a1 = arrow(g, 102, 380, 380, 458, C.dim);
      var a2 = arrow(g, 400, 392, 260, 282, C.dim);
      var a3 = arrow(g, 560, 392, 700, 282, C.dim);
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 300, 340, "train on everything at once:   min  Σᵢ [ l_m(xᵢ, yᵢ; θm, θe) + l_s(xᵢ; θs, θe) ]", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 120, 130, "the rotation angle is its own label — no annotation needed (Gidaris et al., 2018)", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          img.setAttribute("opacity", ease(clamp(t / 0.14, 0, 1)));
          ext.setAttribute("opacity", ease(clamp((t - 0.1) / 0.16, 0, 1)));
          mainB.setAttribute("opacity", ease(clamp((t - 0.24) / 0.16, 0, 1)));
          ssB.setAttribute("opacity", ease(clamp((t - 0.36) / 0.16, 0, 1)));
          [a1, a2, a3].forEach(function (a, i) { a.setAttribute("opacity", ease(clamp((t - 0.5 - i * 0.06) / 0.14, 0, 1))); });
          eq.setAttribute("opacity", ease(clamp((t - 0.66) / 0.16, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.82) / 0.14, 0, 1)));
        }
      };
    });
  /* Scene 3 — the test-time update: fine-tune θe on the test image itself */
  step("At test time, expand the unlabeled image into a batch of augmented copies, run 10 SGD steps of the rotation loss updating only θe, then predict with the adapted extractor and the frozen classifier.",
    "No label ever touches the update — and BatchNorm becomes GroupNorm, because single-image batches break batch statistics.",
    function (g) {
      TX(g, 40, 132, "Test-time training on one image", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var xImg = S("g", { opacity: 0 }, g);
      S("rect", { x: 44, y: 170, width: 92, height: 92, rx: 8, fill: "#182432", stroke: C.orange, "stroke-width": 2 }, xImg);
      S("circle", { cx: 90, cy: 216, r: 22, fill: "none", stroke: C.orange, "stroke-width": 2 }, xImg);
      for (var i = 0; i < 10; i++) S("circle", { cx: 54 + (i * 29) % 74, cy: 180 + (i * 17) % 72, r: 1.5, fill: C.orange, opacity: 0.7 }, xImg);
      TX(xImg, 40, 288, "x arrives,", { "font-size": 14, fill: C.sub });
      TX(xImg, 40, 306, "label y hidden", { "font-size": 14, "font-weight": 700, fill: C.red });
      var aug = S("g", { opacity: 0 }, g);
      [[196, 158], [266, 158], [196, 228], [266, 228]].forEach(function (p) {
        S("rect", { x: p[0], y: p[1], width: 58, height: 58, rx: 6, fill: "#131c26", stroke: C.line, "stroke-width": 1.2 }, aug);
        S("circle", { cx: p[0] + 29, cy: p[1] + 29, r: 13, fill: "none", stroke: C.dim, "stroke-width": 1.6 }, aug);
      });
      TX(aug, 196, 306, "batch = crop+flip copies of x", { "font-size": 13, fill: C.sub });
      var grad = S("g", { opacity: 0 }, g);
      S("rect", { x: 384, y: 158, width: 250, height: 130, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, grad);
      TX(grad, 402, 188, "10 SGD steps", { "font-size": 17, "font-weight": 800, fill: C.purple });
      TX(grad, 402, 214, "θe ← θe − η ∇l_s(x; θs, θe)", { "font-size": 15, fill: C.ink });
      TX(grad, 402, 240, "η = 0.001, only θe moves", { "font-size": 14, fill: C.sub });
      TX(grad, 402, 264, "θm frozen throughout", { "font-size": 14, fill: C.teal });
      var pred = S("g", { opacity: 0 }, g);
      S("rect", { x: 690, y: 158, width: 226, height: 130, rx: 10, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, pred);
      TX(pred, 708, 188, "predict", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(pred, 708, 214, "θ(x) = (θe*, θm)", { "font-size": 15, fill: C.ink });
      TX(pred, 708, 240, "adapted features,", { "font-size": 14, fill: C.sub });
      TX(pred, 708, 258, "original decision rule", { "font-size": 14, fill: C.sub });
      var a1 = arrow(g, 142, 210, 188, 200, C.dim);
      var a2 = arrow(g, 334, 214, 376, 214, C.dim);
      var a3 = arrow(g, 642, 214, 682, 214, C.dim);
      var loop = S("g", { opacity: 0 }, g);
      S("path", { d: "M 508 296 C 508 340, 420 340, 420 296", fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "5 5" }, loop);
      TX(loop, 428, 356, "gradient steps on the rotation loss", { "font-size": 13, fill: C.purple });
      var c1 = chip(g, 44, 396, 420, "the corruption itself supplies the supervision", C.ink, 0);
      var c2 = chip(g, 484, 396, 432, "GroupNorm replaces BatchNorm for tiny batches", C.ink, 0);
      return {
        update: function (t) {
          xImg.setAttribute("opacity", ease(clamp(t / 0.14, 0, 1)));
          aug.setAttribute("opacity", ease(clamp((t - 0.14) / 0.14, 0, 1)));
          grad.setAttribute("opacity", ease(clamp((t - 0.3) / 0.16, 0, 1)));
          pred.setAttribute("opacity", ease(clamp((t - 0.48) / 0.16, 0, 1)));
          [a1, a2, a3].forEach(function (a, i) { a.setAttribute("opacity", ease(clamp((t - 0.26 - i * 0.08) / 0.12, 0, 1))); });
          loop.setAttribute("opacity", ease(clamp((t - 0.62) / 0.14, 0, 1)));
          c1.setAttribute("opacity", t > 0.78 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.86 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — the online version: one step per sample, state carries over */
  step("For a stream of test samples, keep the adapted extractor: initialize each new sample from the previous one and take a single gradient step. Adaptation compounds across the whole test set.",
    "On ImageNet-C, sliding-window accuracy keeps rising over 50,000 unlabeled samples — with no trend on the clean set.",
    function (g) {
      TX(g, 40, 132, "TTT-Online: adaptation compounds", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var xs = S("g", {}, g);
      var boxes = [], links = [];
      for (var i = 0; i < 5; i++) {
        var bx = 60 + i * 172;
        var b = S("g", { opacity: 0 }, g);
        S("rect", { x: bx, y: 170, width: 118, height: 66, rx: 9, fill: "#131c26", stroke: C.orange, "stroke-width": 1.8 }, b);
        TX(b, bx + 14, 196, i === 0 ? "x₁" : "x" + (i + 1), { "font-size": 16, "font-weight": 800, fill: C.orange });
        TX(b, bx + 14, 220, "1 grad step", { "font-size": 13, fill: C.sub });
        boxes.push(b);
        if (i > 0) links.push(arrow(g, bx - 50, 203, bx - 8, 203, C.purple));
      }
      links.forEach(function (a) { a.setAttribute("opacity", 0); });
      TX(xs, 60, 158, "each box starts from the extractor adapted on the previous sample", { "font-size": 14, fill: C.dim });
      var chart = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 286, width: 400, height: 180, rx: 10, fill: "#131c26", stroke: C.line, "stroke-width": 1.2 }, chart);
      TX(chart, 80, 314, "corrupted test set: accuracy rises", { "font-size": 14, "font-weight": 700, fill: C.teal });
      S("line", { x1: 90, y1: 440, x2: 430, y2: 440, stroke: C.line, "stroke-width": 1.2 }, chart);
      S("line", { x1: 90, y1: 440, x2: 90, y2: 330, stroke: C.line, "stroke-width": 1.2 }, chart);
      var rise = S("path", { d: "M 95 430 C 160 390, 240 366, 320 352 S 410 336, 428 332", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, chart);
      TX(chart, 300, 456, "0 → 50,000 samples", { "font-size": 12, fill: C.dim });
      var chart2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 500, y: 286, width: 400, height: 180, rx: 10, fill: "#131c26", stroke: C.line, "stroke-width": 1.2 }, chart2);
      TX(chart2, 520, 314, "clean test set: no visible trend", { "font-size": 14, "font-weight": 700, fill: C.blue });
      S("line", { x1: 530, y1: 440, x2: 870, y2: 440, stroke: C.line, "stroke-width": 1.2 }, chart2);
      S("line", { x1: 530, y1: 440, x2: 530, y2: 330, stroke: C.line, "stroke-width": 1.2 }, chart2);
      S("path", { d: "M 535 400 C 600 394, 660 406, 720 398 S 840 402, 866 398", fill: "none", stroke: C.blue, "stroke-width": 2.5 }, chart2);
      TX(chart2, 760, 456, "0 → 50,000 samples", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          boxes.forEach(function (b, i) { b.setAttribute("opacity", ease(clamp((t - i * 0.11) / 0.12, 0, 1))); });
          links.forEach(function (a, i) { a.setAttribute("opacity", ease(clamp((t - i * 0.11 - 0.07) / 0.1, 0, 1))); });
          chart.setAttribute("opacity", ease(clamp((t - 0.56) / 0.16, 0, 1)));
          chart2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.16, 0, 1)));
          rise.setAttribute("stroke-dasharray", "420");
          rise.setAttribute("stroke-dashoffset", String(420 * (1 - ease(clamp((t - 0.56) / 0.3, 0, 1)))));
        }
      };
    });
  // Scene 5 — headline table: TTT-Online vs the UDA-SS oracle
  step(
    "Beating an oracle that saw the whole test set",
    "ImageNet-C mean corruption error, % · Table 1 · lower is better",
    function (g) {
      var cols = [
        { name: "orig", ttt: 8.2, uda: 9.0 },
        { name: "gauss", ttt: 25.8, uda: 28.2 },
        { name: "glass", ttt: 34.4, uda: 43.7 },
        { name: "pixel", ttt: 18.1, uda: 20.3 },
        { name: "frost", ttt: 18.0, uda: 24.9 }
      ];
      var baseY = 404, hScale = 5.9;
      var gridG = S("g", {}, g);
      [0, 10, 20, 30, 40].forEach(function (v) {
        var yy = baseY - v * hScale;
        S("line", { x1: 110, y1: yy, x2: 900, y2: yy, stroke: C.line, "stroke-width": v === 0 ? 1.6 : 0.8, "stroke-dasharray": v === 0 ? "" : "3,5" }, gridG);
        TX(gridG, 74, yy + 5, String(v), { "font-size": 12, fill: C.dim });
      });
      var legend = S("g", {}, g);
      S("rect", { x: 620, y: 112, width: 16, height: 12, rx: 3, fill: C.teal }, legend);
      TX(legend, 642, 123, "TTT-Online (ours)", { "font-size": 13, fill: C.sub });
      S("rect", { x: 790, y: 112, width: 16, height: 12, rx: 3, fill: C.blue }, legend);
      TX(legend, 812, 123, "UDA-SS", { "font-size": 13, fill: C.sub });
      var bars = [];
      cols.forEach(function (c, i) {
        var cx = 180 + i * 145;
        var tb = S("rect", { x: cx - 30, y: baseY, width: 26, height: 0, rx: 3, fill: C.teal }, g);
        var ub = S("rect", { x: cx + 4, y: baseY, width: 26, height: 0, rx: 3, fill: C.blue }, g);
        var tv = TX(g, cx - 30, baseY - 6, String(c.ttt.toFixed(1)), { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
        var uv = TX(g, cx + 4, baseY - 6, String(c.uda.toFixed(1)), { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
        TX(g, cx - 2, baseY + 24, c.name, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        bars.push({ tb: tb, ub: ub, tv: tv, uv: uv, c: c, delay: i * 0.09 });
      });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 110, y: 438, width: 790, height: 52, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, note);
      TX(note, 124, 460, "UDA-SS is an oracle — it trained on the entire unlabeled test set.", { "font-size": 14, "font-weight": 700, fill: C.purple });
      TX(note, 124, 481, "TTT-Online never does — still wins on 13 of 15 corruptions + original.", { "font-size": 14, "font-weight": 700, fill: C.purple });
      return {
        update: function (t) {
          bars.forEach(function (b) {
            var p = ease(clamp((t - b.delay) / 0.2, 0, 1));
            var th = b.c.ttt * hScale * p, uh = b.c.uda * hScale * p;
            b.tb.setAttribute("height", String(th));
            b.tb.setAttribute("y", String(baseY - th));
            b.ub.setAttribute("height", String(uh));
            b.ub.setAttribute("y", String(baseY - uh));
            b.tv.setAttribute("y", String(baseY - th - 6));
            b.uv.setAttribute("y", String(baseY - uh - 6));
            b.tv.setAttribute("opacity", String(p));
            b.uv.setAttribute("opacity", String(p));
          });
          note.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
        }
      };
    });

  // Scene 6 — why it works + headline results (LAST)
  step(
    "Why it works: the two gradients pull the same way",
    "Correlation between main-loss and self-supervised-loss gradients over training",
    function (g) {
      // scatter panel
      var panel = S("g", { opacity: 0 }, g);
      S("rect", { x: 56, y: 128, width: 380, height: 300, rx: 10, fill: "#131c26", stroke: C.line, "stroke-width": 1.2 }, panel);
      TX(panel, 76, 158, "⟨∇l_main, ∇l_self⟩ on held-out data", { "font-size": 14, "font-weight": 700, fill: C.sub });
      S("line", { x1: 86, y1: 388, x2: 410, y2: 388, stroke: C.line, "stroke-width": 1.2 }, panel);
      S("line", { x1: 86, y1: 388, x2: 86, y2: 186, stroke: C.line, "stroke-width": 1.2 }, panel);
      var zeroY = 322;
      S("line", { x1: 86, y1: zeroY, x2: 410, y2: zeroY, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4,5" }, panel);
      TX(panel, 396, zeroY - 8, "0", { "font-size": 11, fill: C.dim });
      var pts = [];
      var seed = 7;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      var dots = S("g", {}, panel);
      for (var i = 0; i < 26; i++) {
        var px = 104 + rnd() * 290;
        var py = zeroY - (18 + rnd() * 108) - (px - 104) * 0.08;
        pts.push(S("circle", { cx: px, cy: py, r: 4, fill: i % 3 === 0 ? C.teal : C.blue, opacity: 0 }, dots));
      }
      var fit = S("line", { x1: 100, y1: 306, x2: 400, y2: 236, stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "340", "stroke-dashoffset": "340" }, panel);
      var rG = S("g", { opacity: 0 }, panel);
      TX(rG, 248, 352, "r = 0.93 · CIFAR-10-C", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(rG, 248, 376, "r = 0.89 · ImageNet-C", { "font-size": 15, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(panel, 96, 414, "rotation gradients", { "font-size": 12, fill: C.dim });
      TX(panel, 300, 406, "time →", { "font-size": 12, fill: C.dim });
      // theorem panel
      var thm = S("g", { opacity: 0 }, g);
      S("rect", { x: 468, y: 128, width: 436, height: 122, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 1.6 }, thm);
      TX(thm, 488, 156, "Theorem 1 (informal)", { "font-size": 15, "font-weight": 800, fill: C.purple });
      TX(thm, 488, 182, "If the two gradients keep a positive inner product,", { "font-size": 13.5, fill: C.sub });
      TX(thm, 488, 202, "one SGD step on the self-supervised loss also lowers the main loss.", { "font-size": 13.5, fill: C.sub });
      TX(thm, 488, 228, "→ test-time updates are safe without labels", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      // result cards (two lines each)
      var chipDefs = [
        { l1: "ImageNet-C: >3× larger improvements than", l2: "prior test-time methods · −0.1% on clean images", col: C.teal, y: 262 },
        { l1: "CIFAR-10-C: 16.7% → 15.9% error — first method", l2: "to ever improve over the joint baseline", col: C.blue, y: 328 },
        { l1: "VID-Robust (video): 62.7% → 64.3% accuracy", l2: "by adapting the extractor per video clip", col: C.purple, y: 394 }
      ];
      var chips = chipDefs.map(function (d) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 468, y: d.y, width: 436, height: 52, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, cg);
        TX(cg, 482, d.y + 21, d.l1, { "font-size": 13.5, "font-weight": 700, fill: d.col });
        TX(cg, 482, d.y + 42, d.l2, { "font-size": 13.5, "font-weight": 700, fill: d.col });
        return cg;
      });
      return {
        update: function (t) {
          panel.setAttribute("opacity", ease(clamp(t / 0.12, 0, 1)));
          pts.forEach(function (p, i) { p.setAttribute("opacity", ease(clamp((t - 0.08 - i * 0.008) / 0.06, 0, 1))); });
          fit.setAttribute("stroke-dashoffset", String(340 * (1 - ease(clamp((t - 0.3) / 0.2, 0, 1)))));
          rG.setAttribute("opacity", ease(clamp((t - 0.48) / 0.15, 0, 1)));
          thm.setAttribute("opacity", ease(clamp((t - 0.55) / 0.15, 0, 1)));
          chips.forEach(function (c, i) { c.setAttribute("opacity", ease(clamp((t - 0.68 - i * 0.09) / 0.12, 0, 1))); });
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Test-Time Training with Self-Supervision", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fine-tune the shared extractor on each test image with rotation prediction — no labels, no test-set access needed", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var scenes = STEPS.map(function (s) {
      var wrap = S("g", { display: "none" }, svg);
      var built = s.build(wrap);
      return { wrap: wrap, built: built, caption: s.caption, footer: s.footer };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML =
      '<button class="pwa-btn" data-a="prev">‹ Prev</button>' +
      '<button class="pwa-btn" data-a="play">▶ Play</button>' +
      '<button class="pwa-btn" data-a="next">Next ›</button>' +
      '<span class="pwa-cap"></span><span class="pwa-ind"></span>';
    el.appendChild(ctl);
    var capTx = ctl.querySelector(".pwa-cap");
    var indTx = ctl.querySelector(".pwa-ind");
    var playBtn = ctl.querySelector('[data-a="play"]');
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "0", 10);
    var idx = qStep >= 1 && qStep <= scenes.length ? qStep - 1 : 0;
    var t = qStep >= 1 ? 1 : 0;
    var playing = false;
    var DUR = 2600, HOLD = 500;
    function render() {
      scenes.forEach(function (s, i) { s.wrap.setAttribute("display", i === idx ? "inline" : "none"); });
      scenes[idx].built.update(t);
      capTx.textContent = scenes[idx].caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      footerTx.textContent = scenes[idx].footer;
      playBtn.textContent = playing ? "⏸ Pause" : "▶ Play";
    }
    ctl.addEventListener("click", function (e) {
      var a = e.target && e.target.getAttribute && e.target.getAttribute("data-a");
      if (a === "prev") { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; playing = false; render(); }
      else if (a === "next") { idx = (idx + 1) % scenes.length; t = 1; playing = false; render(); }
      else if (a === "play") { playing = !playing; if (playing && t >= 1) { t = 0; } render(); }
    });
    var last = null;
    function loop(ts) {
      if (playing) {
        if (last === null) last = ts;
        var dt = ts - last; last = ts;
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx === scenes.length - 1) { t = 1; playing = false; }
          else { idx += 1; t = 0; }
        }
        render();
      } else { last = null; }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    render();
    window.PaperAnim = { mount: mount };
  }
  window.PaperAnim = { mount: mount };
})();