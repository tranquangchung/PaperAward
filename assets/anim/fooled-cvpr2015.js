/* fooled-cvpr2015.js — animation for "Deep Neural Networks are Easily
   Fooled" — Nguyen, Yosinski, Clune — CVPR 2015.
   7 scenes: discovery -> EA/MAP-Elites -> encodings -> MNIST ->
   ImageNet -> retraining -> headline (gradient ascent + transfer). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  /* deterministic pseudo-random static for "TV noise" imagery */
  function staticGrid(g, x, y, w, h, cell, seed) {
    var s = seed;
    function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
    for (var yy = 0; yy < h; yy += cell) {
      for (var xx = 0; xx < w; xx += cell) {
        var v = Math.floor(rnd() * 200) + 28;
        S("rect", { x: x + xx, y: y + yy, width: cell, height: cell, fill: "rgb(" + v + "," + v + "," + v + ")" }, g);
      }
    }
  }

  /* ================= Scene 1 — the discovery ================= */
  step("Step 1: The discovery. Evolution hands the frozen ImageNet DNN an image of pure TV static. Humans see nothing; the network declares a familiar object with at least 99.6% confidence. The DNN's confidence is turned into the EA's fitness function.",
    "unrecognizable to humans — 99.99% certain to the DNN",
    function (g) {
      TX(g, 60, 122, "An image no human can read — but the DNN is certain", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* static image card */
      S("rect", { x: 60, y: 142, width: 220, height: 160, rx: 8, fill: "#171d26", stroke: C.grey, "stroke-width": 1.4 }, g);
      var clip = S("clipPath", { id: "fstatic" }, g);
      S("rect", { x: 68, y: 150, width: 204, height: 128 }, clip);
      var sg = S("g", { "clip-path": "url(#fstatic)" }, g);
      staticGrid(sg, 68, 150, 204, 128, 6, 7);
      TX(g, 170, 296, "TV static (unrecognizable)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* human verdict */
      S("rect", { x: 320, y: 152, width: 240, height: 60, rx: 8, fill: "#141a22", stroke: C.line }, g);
      TX(g, 336, 176, "Human:", { "font-size": 12, "font-weight": 700, fill: C.sub });
      TX(g, 336, 196, "\u201cThat is just noise.\u201d", { "font-size": 12.5, fill: C.dim });
      /* DNN verdict */
      var dg = S("g", { opacity: 0 }, g);
      S("rect", { x: 320, y: 226, width: 240, height: 76, rx: 8, fill: "#141a22", stroke: C.red, "stroke-width": 1.4 }, dg);
      TX(g, 336, 250, "Frozen ImageNet DNN:", { "font-size": 12, "font-weight": 700, fill: C.ink });
      TX(g, 336, 272, "lion", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(g, 384, 272, "with confidence", { "font-size": 11.5, fill: C.sub });
      TX(g, 336, 292, "\u2265 99.6%  (Fig. 1)", { "font-size": 12, "font-weight": 700, fill: C.red });
      /* fitness link */
      var fg = S("g", { opacity: 0 }, g);
      S("rect", { x: 600, y: 152, width: 300, height: 150, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-opacity": 0.6 }, fg);
      TX(g, 616, 176, "The trick: use the DNN itself", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(g, 616, 198, "as the fitness function.", { "font-size": 12.5, fill: C.sub });
      TX(g, 616, 224, "fitness(image) =", { "font-size": 12.5, fill: C.ink });
      TX(g, 616, 244, "DNN's prediction for a class", { "font-size": 12, fill: C.sub });
      TX(g, 616, 268, "Evolution maximizes exactly the", { "font-size": 11.5, fill: C.dim });
      TX(g, 616, 284, "number the network reports.", { "font-size": 11.5, fill: C.dim });
      strip(g, 340, "AlexNet on ImageNet (42.6% top-1 error)   |   LeNet-ReLU on MNIST (0.94% error) — both frozen, Caffe-provided", C.line);
      strip(g, 384, "Goal: images unrecognizable to humans, yet classified with 99.99% confidence", C.line);
      return {
        update: function (t) {
          var a1 = ease(clamp((t - 0.25) * 4, 0, 1));
          dg.setAttribute("opacity", a1);
          fg.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)));
        }
      };
    });
  /* ================= Scene 2 — EA + MAP-Elites ================= */
  step("Step 2: The search. A population of images is mutated and scored by the frozen DNN. MAP-Elites keeps one champion per class: a mutant replaces the champion only if it scores higher on that class. One run yields fooling images for all 1000 classes at once.",
    "MAP-Elites: one champion image per class",
    function (g) {
      TX(g, 60, 122, "Evolution with the DNN as referee", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* population */
      S("rect", { x: 60, y: 146, width: 200, height: 190, rx: 8, fill: "#141a22", stroke: C.line }, g);
      TX(g, 160, 168, "population of images", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      for (var i = 0; i < 12; i++) {
        var px = 78 + (i % 4) * 44, py = 182 + Math.floor(i / 4) * 48;
        var shade = ["#2a3442", "#39424f", "#222b36", "#414b59"][i % 4];
        S("rect", { x: px, y: py, width: 36, height: 36, rx: 3, fill: shade, stroke: C.grey, "stroke-width": 0.6 }, g);
      }
      /* mutate arrow */
      var mg = S("g", { opacity: 0 }, g);
      S("line", { x1: 268, y1: 240, x2: 350, y2: 240, stroke: C.orange, "stroke-width": 1.6 }, mg);
      arrowHead(350, 240, "r", C.orange, mg);
      TX(g, 310, 228, "mutate", { "font-size": 11.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      /* fitness check */
      var fg2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 360, y: 196, width: 170, height: 88, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-opacity": 0.6 }, fg2);
      TX(g, 445, 220, "frozen DNN", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 445, 240, "scores the mutant", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 445, 258, "per class", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 538, y1: 240, x2: 600, y2: 240, stroke: C.teal, "stroke-width": 1.6 }, fg2);
      arrowHead(602, 240, "r", C.teal, fg2);
      /* archive */
      S("rect", { x: 610, y: 146, width: 330, height: 190, rx: 8, fill: "#141a22", stroke: C.purple, "stroke-opacity": 0.55 }, g);
      TX(g, 775, 168, "MAP-Elites archive", { "font-size": 11.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      var classes = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "lion", "fish", "dog", "…", "…", "…"];
      for (var j = 0; j < 16; j++) {
        var ax = 626 + (j % 8) * 39, ay = 182 + Math.floor(j / 8) * 62;
        S("rect", { x: ax, y: ay, width: 26, height: 26, rx: 3, fill: "#2a3442", stroke: C.purple, "stroke-opacity": 0.5, "stroke-width": 0.8 }, g);
        TX(g, ax + 13, ay + 42, classes[j], { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 775, 322, "one champion per class; replace only if mutant scores higher", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      strip(g, 356, "Pick a random organism → mutate (rate 0.1, halved every 1000 gens) → keep the best per class", C.line);
      strip(g, 400, "Mutation: polynomial, strength 15   |   Framework: Sferes   |   Code: EvolvingAI.org/fooling", C.line);
      return {
        update: function (t) {
          mg.setAttribute("opacity", ease(clamp((t - 0.2) * 4, 0, 1)));
          fg2.setAttribute("opacity", ease(clamp((t - 0.45) * 4, 0, 1)));
        }
      };
    });

  /* ================= Scene 3 — two encodings ================= */
  step("Step 3: Two ways to represent an image. Direct encoding evolves raw pixels — irregular static. CPPN encoding evolves a tiny pattern-producing network that draws the pixels — regular images with symmetry and repetition, which the DNN's confidence turns out to love.",
    "direct pixels vs CPPN weights",
    function (g) {
      TX(g, 60, 122, "What exactly does evolution mutate?", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* direct */
      S("rect", { x: 60, y: 146, width: 380, height: 200, rx: 8, fill: "#141a22", stroke: C.line }, g);
      TX(g, 250, 170, "Direct encoding", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      var dg2 = S("g", {}, g);
      staticGrid(dg2, 90, 186, 120, 120, 5, 21);
      S("rect", { x: 90, y: 186, width: 120, height: 120, fill: "none", stroke: C.grey }, dg2);
      TX(g, 250, 326, "28x28 MNIST · 256x256x3 ImageNet", { "font-size": 10, fill: C.dim });
      TX(g, 232, 210, "the pixels themselves", { "font-size": 11.5, fill: C.sub });
      TX(g, 232, 230, "are the genome:", { "font-size": 11.5, fill: C.sub });
      TX(g, 232, 250, "every value is an", { "font-size": 11, fill: C.dim });
      TX(g, 232, 266, "integer in [0,255],", { "font-size": 11, fill: C.dim });
      TX(g, 232, 282, "init = uniform noise.", { "font-size": 11, fill: C.dim });
      TX(g, 232, 306, "→ irregular results", { "font-size": 11.5, "font-weight": 700, fill: C.blue });
      /* CPPN */
      S("rect", { x: 470, y: 146, width: 430, height: 200, rx: 8, fill: "#141a22", stroke: C.line }, g);
      TX(g, 685, 170, "CPPN encoding (indirect)", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      /* tiny net sketch */
      var nx = [500, 570, 640], ny = [220, 220, 220];
      for (var a = 0; a < 3; a++) {
        for (var b = a + 1; b < 3; b++) {
          S("line", { x1: nx[a] + 12, y1: ny[a], x2: nx[b] - 12, y2: ny[b], stroke: C.grey, "stroke-width": 0.8 }, g);
        }
      }
      var nl = ["(x,y)", "hidden", "pixel"];
      for (var n = 0; n < 3; n++) {
        S("circle", { cx: nx[n], cy: ny[n], r: 12, fill: "#2a3442", stroke: C.purple, "stroke-width": 1.2 }, g);
        TX(g, nx[n], ny[n] + 30, nl[n], { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 500, 268, "start: no hidden nodes;", { "font-size": 10.5, fill: C.dim });
      TX(g, 500, 283, "nodes added over time", { "font-size": 10.5, fill: C.dim });
      TX(g, 700, 200, "weights are the genome", { "font-size": 11.5, fill: C.sub });
      TX(g, 700, 220, "activations bias patterns:", { "font-size": 11.5, fill: C.sub });
      TX(g, 700, 240, "Gaussian on x → L-R symmetry", { "font-size": 11, fill: C.dim });
      TX(g, 700, 256, "sine on y → T-B repetition", { "font-size": 11, fill: C.dim });
      TX(g, 700, 272, "sigmoid / linear also used", { "font-size": 11, fill: C.dim });
      TX(g, 700, 300, "→ regular results", { "font-size": 11.5, "font-weight": 700, fill: C.purple });
      strip(g, 366, "Same EA, same fitness — only the representation of the image differs", C.line);
      strip(g, 410, "On ImageNet this choice is decisive: 88.11% vs 21.59% median confidence (next scenes)", C.line);
      return { update: function () { } };
    });

  /* ================= Scene 4 — MNIST results ================= */
  step("Step 4: MNIST falls immediately. Both encodings reach images with 99.99% confidence in under 50 generations (CPPN: a few). After 200 generations the median confidence is 99.99% — every cell of the grid is unrecognizable static that the DNN reads as its digit.",
    "MNIST: 99.99% confidence in < 50 generations",
    function (g) {
      TX(g, 60, 122, "MNIST DNN (LeNet-ReLU): fooled on every digit", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var cols = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
      for (var c = 0; c < 10; c++) {
        var cx = 80 + c * 82;
        S("rect", { x: cx, y: 150, width: 66, height: 66, rx: 4, fill: "#171d26", stroke: C.grey, "stroke-width": 0.8 }, g);
        staticGrid(g, cx + 3, 153, 60, 60, 5, 100 + c * 13);
        TX(g, cx + 33, 234, cols[c], { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        TX(g, cx + 33, 250, "99.99%", { "font-size": 9.5, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 480, 292, "columns = digit class, rows = independent runs after 200 generations (Fig. 4 direct, Fig. 5 CPPN)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      strip(g, 320, "Direct: ≥99.99% within 50 gens   |   CPPN: within a few gens   |   median at 200 gens: 99.99%", C.line);
      strip(g, 364, "MNIST is a 10-class problem with tiny images — the easiest possible fooling target", C.line);
      var big = S("g", { opacity: 0 }, g);
      S("rect", { x: 240, y: 404, width: 480, height: 56, rx: 8, fill: "#141a22", stroke: C.red, "stroke-width": 1.4 }, big);
      TX(g, 480, 428, "10 columns × N runs of pure noise", { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 448, "all classified 99.99% — no digit visible to humans", { "font-size": 11.5, fill: C.red, "text-anchor": "middle" });
      return {
        update: function (t) {
          big.setAttribute("opacity", ease(clamp((t - 0.55) * 4, 0, 1)));
        }
      };
    });
  /* ================= Scene 5 — ImageNet ================= */
  step("Step 5: ImageNet is much harder — and the encoding decides everything. Direct pixels need 20,000 generations for only 21.59% median confidence (45 classes still reach 99%). CPPN-encoded evolution needs 5,000 generations and reaches 88.11% median — significantly better, p<0.0001.",
    "ImageNet: CPPN 88.11% vs direct 21.59% median confidence",
    function (g) {
      TX(g, 60, 122, "ImageNet DNN (AlexNet): the encoding is the difference", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* bars */
      var baseY = 330, maxH = 150;
      var bars = [
        { x: 140, label: "direct", gens: "20,000 gens", val: 21.59, color: C.blue },
        { x: 340, label: "CPPN", gens: "5,000 gens", val: 88.11, color: C.purple }
      ];
      for (var i = 0; i < 2; i++) {
        var b = bars[i];
        S("rect", { x: b.x, y: baseY - maxH, width: 110, height: maxH, fill: "#141a22", stroke: C.line }, g);
        var bar = S("rect", { x: b.x, y: baseY, width: 110, height: 0, fill: b.color, "fill-opacity": 0.75 }, g);
        var vt = TX(g, b.x + 55, baseY - 8, "", { "font-size": 15, "font-weight": 700, fill: b.color, "text-anchor": "middle" });
        TX(g, b.x + 55, baseY + 22, b.label + " encoding", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, b.x + 55, baseY + 40, b.gens, { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
        b.bar = bar; b.vt = vt;
      }
      TX(g, 128, baseY - maxH + 4, "100%", { "font-size": 10, fill: C.dim, "text-anchor": "end" });
      TX(g, 128, baseY + 4, "0%", { "font-size": 10, fill: C.dim, "text-anchor": "end" });
      TX(g, 90, baseY - maxH / 2, "median confidence", { "font-size": 11, fill: C.dim, transform: "rotate(-90 90 " + (baseY - maxH / 2) + ")" });
      /* significance + facts */
      var fg3 = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 160, width: 380, height: 202, rx: 8, fill: "#141a22", stroke: C.line }, fg3);
      TX(g, 540, 186, "p < 0.0001 (Mann-Whitney U)", { "font-size": 13, "font-weight": 700, fill: C.orange });
      TX(g, 540, 206, "CPPN beat direct with 4x FEWER generations", { "font-size": 11.5, fill: C.sub });
      TX(g, 540, 232, "Direct: 45 of 1000 classes still reach ≥99%", { "font-size": 11.5, fill: C.sub });
      TX(g, 540, 252, "CPPN: many images reach ≥99.99% (Fig. 1 bottom)", { "font-size": 11.5, fill: C.sub });
      TX(g, 540, 278, "Low band, classes 157-286 = dogs & cats:", { "font-size": 11.5, "font-weight": 700, fill: C.ink });
      TX(g, 540, 298, "overrepresented in ImageNet → less overfit →", { "font-size": 11, fill: C.dim });
      TX(g, 540, 314, "harder to fool (or softmax needs one high score", { "font-size": 11, fill: C.dim });
      TX(g, 540, 330, "and low scores on related dog/cat classes)", { "font-size": 11, fill: C.dim });
      TX(g, 540, 350, "Ablation (Fig. 10): repeated patterns raise confidence", { "font-size": 11.5, fill: C.teal });
      strip(g, 400, "Confidence averaged over 10 crops (1 center + 4 corners, each mirrored) at 227x227", C.line);
      strip(g, 444, "DNNs learn low- and middle-level features, not global object structure", C.line);
      return {
        update: function (t) {
          for (var i = 0; i < 2; i++) {
            var b = bars[i];
            var lt = ease(clamp((t - 0.15 - 0.2 * i) * 3, 0, 1));
            var h = maxH * (b.val / 100) * lt;
            b.bar.setAttribute("y", baseY - h);
            b.bar.setAttribute("height", h);
            b.vt.textContent = (b.val * lt).toFixed(2) + "%";
            b.vt.setAttribute("y", baseY - h - 8);
          }
          fg3.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)));
        }
      };
    });

  /* ================= Scene 6 — retraining ================= */
  step("Step 6: Can retraining fix it? Add the fooling images as a new 'fooling images' class and retrain. On ImageNet it works: median confidence drops 88.1% → 11.7%, and DNN_2 even recognizes unseen CPPN images (64% top-1). On MNIST nothing works — 15 iterations, 25% of the training set, still fooled at 99.99%.",
    "retraining helps ImageNet, not MNIST",
    function (g) {
      TX(g, 60, 122, "The obvious fix — and where it fails", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* MNIST card */
      S("rect", { x: 60, y: 146, width: 400, height: 210, rx: 8, fill: "#141a22", stroke: C.red, "stroke-opacity": 0.6 }, g);
      TX(g, 80, 172, "MNIST: no fix", { "font-size": 13, "font-weight": 700, fill: C.red });
      TX(g, 80, 196, "+6000 fooling images (300 runs), then +1000 / iteration", { "font-size": 11, fill: C.sub });
      TX(g, 80, 214, "as a new 11th 'fooling images' class", { "font-size": 11, fill: C.sub });
      TX(g, 80, 240, "After 15 iterations that class holds 25%", { "font-size": 11.5, fill: C.ink });
      TX(g, 80, 258, "of the training set —", { "font-size": 11.5, fill: C.ink });
      TX(g, 80, 276, "evolution still finds 99.99% images (Fig. 11)", { "font-size": 11.5, fill: C.red });
      var mbar = S("g", {}, g);
      TX(g, 80, 310, "DNN15 fooled:", { "font-size": 11, fill: C.dim });
      S("rect", { x: 170, y: 300, width: 210, height: 14, rx: 3, fill: C.red, "fill-opacity": 0.8 }, mbar);
      TX(g, 386, 311, "99.99%", { "font-size": 11, "font-weight": 700, fill: C.red });
      /* ImageNet card */
      S("rect", { x: 500, y: 146, width: 400, height: 210, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      TX(g, 520, 172, "ImageNet: partial fix", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(g, 520, 196, "+9000 fooling images as class 1001", { "font-size": 11, fill: C.sub });
      TX(g, 520, 214, "(7x the ~1300 images per original class)", { "font-size": 11, fill: C.sub });
      var ibar1 = S("rect", { x: 520, y: 236, width: 300, height: 12, rx: 3, fill: C.grey }, g);
      var ibar2 = S("rect", { x: 520, y: 266, width: 300, height: 12, rx: 3, fill: C.teal, "fill-opacity": 0.8 }, g);
      TX(g, 520, 232, "DNN1 median:", { "font-size": 10.5, fill: C.dim });
      TX(g, 520, 262, "DNN2 median:", { "font-size": 10.5, fill: C.dim });
      var it1 = TX(g, 0, 246, "", { "font-size": 11, "font-weight": 700, fill: C.sub });
      var it2 = TX(g, 0, 276, "", { "font-size": 11, "font-weight": 700, fill: C.teal });
      TX(g, 520, 296, "p < 0.0001 (Mann-Whitney U), Fig. 12", { "font-size": 11.5, fill: C.ink });
      TX(g, 520, 316, "DNN2 labels 45/70 unseen PicBreeder CPPN", { "font-size": 11, fill: C.sub });
      TX(g, 520, 332, "images (64% top-1) → learned generic CPPN features", { "font-size": 11, fill: C.sub });
      strip(g, 380, "Why the difference? ImageNet's diversity lets DNN2 learn the CPPN image family; MNIST's stay run-specific", C.line);
      strip(g, 424, "Transfer (Sec. 3.5): images evolved for DNN_A also fool DNN_B at ≥99.99% — across different architectures and inits", C.line);
      return {
        update: function (t) {
          var lt = ease(clamp((t - 0.3) * 3, 0, 1));
          var v = 88.1 - (88.1 - 11.7) * lt;
          ibar1.setAttribute("width", 300 * 88.1 / 100);
          ibar2.setAttribute("width", 300 * v / 100);
          it1.textContent = "88.1%";
          it1.setAttribute("x", 520 + 300 * 88.1 / 100 + 8);
          it2.textContent = v.toFixed(1) + "%";
          it2.setAttribute("x", 520 + 300 * v / 100 + 8);
        }
      };
    });

  /* ================= Scene 7 — headline ================= */
  step("Step 7: The headline. Three independent optimizers — direct EA, CPPN EA, and gradient ascent from the ImageNet mean — all reach 99.99% confidence on unrecognizable images, and the fooling transfers between networks. The authors' explanation: discriminative models carve decision regions far larger than their training data, so noise can sit deep inside a class region.",
    "any optimizer finds them — decision regions ≫ training data",
    function (g) {
      TX(g, 60, 122, "Three routes to the same 99.99%", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var routes = [
        { x: 60, t: "Direct EA", d: "pixels as genome", v: "45 classes ≥99%" },
        { x: 350, t: "CPPN EA", d: "weights as genome", v: "median 88.11%, many ≥99.99%" },
        { x: 640, t: "Gradient ascent", d: "backprop to the input", v: "99.99% from mean + noise" }
      ];
      for (var i = 0; i < 3; i++) {
        var r = routes[i];
        var rg = S("g", { opacity: 0 }, g);
        S("rect", { x: r.x, y: 146, width: 260, height: 96, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-opacity": 0.55 }, rg);
        TX(rg, r.x + 130, 170, r.t, { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        TX(rg, r.x + 130, 190, r.d, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
        TX(rg, r.x + 130, 214, r.v, { "font-size": 11.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(rg, r.x + 130, 232, "→ unrecognizable image", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
        r.g = rg;
      }
      /* explanation band */
      var eg = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 262, width: 840, height: 118, rx: 8, fill: "#141a22", stroke: C.purple, "stroke-opacity": 0.55 }, eg);
      TX(g, 80, 288, "Why? p(y|X) vs p(X) — the discriminative hypothesis (Fig. 14)", { "font-size": 13, "font-weight": 700, fill: C.purple });
      TX(g, 80, 312, "A discriminative model partitions input space into decision regions but never models what real images look like.", { "font-size": 11.5, fill: C.sub });
      TX(g, 80, 332, "In high dimensions a class's region can be far larger than the training examples inside it —", { "font-size": 11.5, fill: C.sub });
      TX(g, 80, 352, "so an unrecognizable image deep inside the region still earns high confidence. Local linearity + high dimensionality confirm it [13].", { "font-size": 11.5, fill: C.sub });
      TX(g, 80, 372, "Security angle: face/voice recognition, search ranking, driverless cars are all in the blast radius.", { "font-size": 11, fill: C.dim });
      strip(g, 400, "Fooling images transfer across initialization and architecture → the weakness is generic, not weight-specific", C.line);
      strip(g, 444, "This paper launched adversarial-example research: FGSM, adversarial training, feature visualization", C.line);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            r2set(routes[i], t, i);
          }
          eg.setAttribute("opacity", ease(clamp((t - 0.5) * 3, 0, 1)));
        }
      };
      function r2set(r, t, i) {
        r.g.setAttribute("opacity", ease(clamp((t - 0.1 - 0.12 * i) * 4, 0, 1)));
      }
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep Neural Networks are Easily Fooled", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nguyen, Yosinski, Clune — CVPR 2015 — unrecognizable images DNNs call 99.99% confident", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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