/* part-based-rcnn-eccv2014 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/part-based-rcnn-eccv2014.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  /* ============ scene 1 — the box-given assumption ============ */
  step("Fine-grained recognition used pose-normalized part features, but every prior method assumed a ground-truth bounding box at test time.",
    "CUB200-2011: 11,788 bird images, 200 species, ~30 training images per species",
    function (g) {
      var left = card(g, 60, 115, 400, 240, "PRIOR FINE-GRAINED METHODS", C.orange);
      var a1 = line(left, 80, 175, "✓ part features normalize pose");
      var a2 = line(left, 80, 207, "✗ need a ground-truth box x0");
      var a3 = line(left, 80, 239, "✗ box is NOT available at test time");
      var a4 = line(left, 80, 271, "✗ so parts never get localized");
      var right = card(g, 500, 115, 400, 240, "CUB200-2011 BIRDS", C.teal);
      var b1 = line(right, 520, 175, "11,788 images · 200 species");
      var b2 = line(right, 520, 207, "~30 training images per species");
      var b3 = line(right, 520, 239, "head and body parts annotated");
      var b4 = line(right, 520, 271, "pose varies wildly across photos");
      var bottom = card(g, 150, 385, 660, 76, "", C.purple);
      var idea = TX(bottom, 480, 416, "This paper: detect the object AND its parts on region", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var idea2 = TX(bottom, 480, 440, "proposals — a learned geometric prior replaces the box.", { "font-size": 17, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      var all = [a1, a2, a3, a4, b1, b2, b3, b4];
      return {
        update: function (t) {
          var i;
          for (i = 0; i < 4; i++) all[i].setAttribute("opacity", clamp(t * 4 - i * 0.5, 0, 1));
          for (i = 0; i < 4; i++) all[4 + i].setAttribute("opacity", clamp(t * 4 - 0.5 - i * 0.5, 0, 1));
          idea.setAttribute("opacity", clamp(t * 2.5 - 0.8, 0, 1));
          idea2.setAttribute("opacity", clamp(t * 2.5 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 2 — proposals + per-category SVM detectors ============ */
  step("Selective-search proposals feed one-vs-all linear SVMs — one root detector and one per semantic part (head, body) — on deep fc6 features.",
    "Training positives IoU ≥ 0.7, negatives ≤ 0.3 — part recall under proposals averages ~95%",
    function (g) {
      /* image with proposals and detected boxes */
      var img = S("rect", { x: 70, y: 150, width: 300, height: 220, rx: 8, fill: "#141b23", stroke: C.line }, g);
      var props = [
        [90, 170, 70, 45], [250, 165, 80, 50], [85, 250, 90, 60],
        [180, 155, 60, 40], [230, 260, 95, 70], [150, 300, 70, 45]
      ];
      var pRects = [], i;
      for (i = 0; i < props.length; i++) {
        pRects.push(S("rect", { x: props[i][0], y: props[i][1], width: props[i][2], height: props[i][3], fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g));
      }
      var bird = S("path", { d: "M150 280 q30 -60 90 -55 q50 5 60 40 q-20 35 -80 40 q-55 3 -70 -25 z", fill: "rgba(90,167,240,0.35)", stroke: C.blue, "stroke-width": 2 }, g);
      var obj = S("rect", { x: 140, y: 210, width: 170, height: 105, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var objTx = TX(g, 145, 205, "root: d0(x)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var head = S("rect", { x: 245, y: 208, width: 55, height: 45, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var headTx = TX(g, 245, 200, "head: d1(x)", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var body = S("rect", { x: 145, y: 250, width: 100, height: 60, fill: "none", stroke: C.purple, "stroke-width": 3 }, g);
      var bodyTx = TX(g, 148, 335, "body: d2(x)", { "font-size": 14, fill: C.purple, "font-weight": 700 });
      TX(g, 70, 138, "test image + selective-search proposals", { "font-size": 14, fill: C.dim });
      /* right: detector recipe */
      var r1 = card(g, 430, 115, 470, 92, "DETECTOR FOR EACH CATEGORY i", C.blue);
      var r1a = line(r1, 450, 170, "di(x) = σ(wi⊤ φ(x))  on fc6 CNN features");
      var r1b = line(r1, 450, 200, "train: positives IoU ≥ 0.7 · negatives ≤ 0.3");
      var r2 = card(g, 430, 225, 470, 92, "WHY PROPOSALS WORK FOR PARTS", C.teal);
      var r2a = line(r2, 450, 280, "~95% average recall of parts covered");
      var r2b = line(r2, 450, 310, "same machinery locates heads and bodies");
      var bot = card(g, 430, 335, 470, 120, "AT TEST TIME", C.purple);
      var r3a = line(bot, 450, 390, "every proposal scored by ALL root");
      var r3b = line(bot, 450, 416, "and part SVMs — the best configuration");
      var r3c = line(bot, 450, 442, "of windows is chosen next");
      var all = [r1a, r1b, r2a, r2b, r3a, r3b, r3c];
      return {
        update: function (t) {
          for (i = 0; i < pRects.length; i++) pRects[i].setAttribute("opacity", clamp(t * 6 - i * 0.4, 0, 1) * 0.9);
          bird.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          obj.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          objTx.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          head.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          headTx.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          body.setAttribute("opacity", clamp(t * 3.5 - 2.2, 0, 1));
          bodyTx.setAttribute("opacity", clamp(t * 3.5 - 2.2, 0, 1));
          for (i = 0; i < 7; i++) all[i].setAttribute("opacity", clamp(t * 4 - 0.8 - i * 0.3, 0, 1));
        }
      };
    });

  /* ============ scene 3 — the K=20 neighbor Gaussian prior ============ */
  step("How plausible is a part window? Find its K = 20 appearance-nearest training windows and score it under a single Gaussian — δNP — cheaper than a 4-component mixture.",
    "Neighbors picked by cosine similarity on pool5 features; the mixture prior δMG needs Ng = 4 Gaussians instead",
    function (g) {
      /* test window */
      var tw = S("rect", { x: 70, y: 180, width: 120, height: 90, rx: 6, fill: "rgba(45,212,167,0.15)", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 70, 168, "test window x̃0", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      /* neighbor thumbnails */
      var nT = TX(g, 210, 150, "K = 20 nearest neighbors", { "font-size": 14, fill: C.sub, "font-weight": 700 });
      var thumbs = [], j;
      for (j = 0; j < 5; j++) {
        thumbs.push(S("rect", { x: 210 + j * 52, y: 162, width: 44, height: 36, rx: 4, fill: "rgba(90,167,240,0.2)", stroke: C.blue, "stroke-width": 1.5 }, g));
      }
      var dots = TX(g, 400, 226, "…×20", { "font-size": 14, fill: C.dim });
      /* gaussian fit */
      var arrow1 = arrow(g, 330, 236, 330, 284, C.dim);
      var gaussTx = TX(g, 250, 310, "fit ONE Gaussian", { "font-size": 16, fill: C.orange, "font-weight": 800 });
      /* bell curve */
      var bell = S("path", { d: "M250 430 q30 -110 60 -110 q30 0 60 110", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var gline = S("line", { x1: 240, y1: 430, x2: 380, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
      /* right: comparison */
      var cmp = card(g, 470, 130, 430, 150, "δNP vs δMG", C.purple);
      var c1 = line(cmp, 490, 190, "δNP: single Gaussian — simple, robust");
      var c2 = line(cmp, 490, 220, "δMG: Ng = 4 Gaussians — multimodal");
      var c3 = line(cmp, 490, 250, "both beat box-only priors (Table 4)");
      var score = card(g, 470, 300, 430, 130, "SCORE", C.teal);
      var s1 = TX(score, 490, 360, "δ(x) = N(window | μ, Σ) fit to", { "font-size": 16, fill: C.ink });
      var s2 = TX(score, 490, 388, "the 20 neighbors' offsets", { "font-size": 16, fill: C.ink });
      var s3 = TX(score, 490, 416, "→ high when part sits like its peers", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var all = [c1, c2, c3, s1, s2, s3];
      return {
        update: function (t) {
          tw.setAttribute("opacity", clamp(t * 4, 0, 1));
          nT.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          for (j = 0; j < 5; j++) thumbs[j].setAttribute("opacity", clamp(t * 3 - 0.6 - j * 0.25, 0, 1));
          dots.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          arrow1.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          gaussTx.setAttribute("opacity", clamp(t * 3.5 - 2.2, 0, 1));
          bell.setAttribute("opacity", clamp(t * 2.5 - 1.4, 0, 1));
          gline.setAttribute("opacity", clamp(t * 2.5 - 1.2, 0, 1));
          for (j = 0; j < 6; j++) all[j].setAttribute("opacity", clamp(t * 3.2 - 0.6 - j * 0.3, 0, 1));
        }
      };
    });  /* ============ scene 4 — geometric rescoring ============ */
  step("Score every configuration of object + part windows: detector scores times a geometric prior that keeps parts inside a plausible box, weighted weakly.",
    "Δgeometric = Δbox · (∏ δi)^α  with ε = 10 px box slack and α ≈ 0.1 chosen by cross-validation",
    function (g) {
      /* equation card */
      var eq = card(g, 60, 115, 840, 92, "JOINT OBJECTIVE", C.blue);
      var e1 = TX(eq, 480, 175, "X* = argmaxX  Δ(X) · d0(x0) · d1(x1) · d2(x2)", { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var e2 = TX(eq, 480, 200, "Δgeometric(X) = Δbox(X) · ( δ1(x1) · δ2(x2) )^α      α ≈ 0.1", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      /* two candidate configurations */
      var good = card(g, 60, 230, 400, 220, "CANDIDATE A — good config", C.teal);
      var ga = S("rect", { x: 100, y: 290, width: 200, height: 120, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, good);
      var gh = S("rect", { x: 230, y: 285, width: 55, height: 45, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, good);
      var gb = S("rect", { x: 105, y: 330, width: 110, height: 70, fill: "none", stroke: C.purple, "stroke-width": 2.5 }, good);
      var gtx1 = line(good, 320, 320, "head + body");
      var gtx2 = line(good, 320, 348, "inside box");
      var gscore = TX(good, 100, 435, "Δbox = 1 · δ scores high", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var bad = card(g, 500, 230, 400, 220, "CANDIDATE B — implausible", C.red);
      var ba = S("rect", { x: 540, y: 290, width: 200, height: 120, fill: "none", stroke: C.dim, "stroke-width": 2 }, bad);
      var bh = S("rect", { x: 800, y: 408, width: 45, height: 30, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, bad);
      var bb = S("rect", { x: 545, y: 330, width: 100, height: 60, fill: "none", stroke: C.purple, "stroke-width": 2.5 }, bad);
      var btx1 = line(bad, 760, 320, "head far away");
      var btx2 = line(bad, 760, 348, "outside box");
      var bscore = TX(bad, 540, 435, "Δbox = 0 → rejected outright", { "font-size": 14, fill: C.red, "font-weight": 700 });
      var note = TX(g, 60, 478, "Δbox: all parts within ε = 10 px of the object box, else 0 — the α ≈ 0.1 exponent keeps δ a gentle nudge, not a veto.", { "font-size": 14, fill: C.sub });
      var all = [gtx1, gtx2, gscore, btx1, btx2, bscore];
      return {
        update: function (t) {
          e1.setAttribute("opacity", clamp(t * 3 - 0.3, 0, 1));
          e2.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          for (var i = 0; i < 6; i++) all[i].setAttribute("opacity", clamp(t * 3.2 - 0.6 - i * 0.3, 0, 1));
          note.setAttribute("opacity", clamp(t * 2.5 - 1.2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — pose-normalized representation ============ */
  step("The best configuration supplies one window per category; their deep features are concatenated into a pose-normalized representation for a 200-way species SVM.",
    "Per-region CNNs are fine-tuned 200-way (fc8, μ = 0, σ = 0.01); a missing part contributes a zero vector",
    function (g) {
      /* three feature blocks */
      var f0 = S("rect", { x: 70, y: 180, width: 150, height: 70, rx: 8, fill: "rgba(45,212,167,0.18)", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 90, 210, "φ(x0)", { "font-size": 18, fill: C.teal, "font-weight": 800 });
      TX(g, 90, 235, "object window", { "font-size": 13, fill: C.sub });
      var f1 = S("rect", { x: 70, y: 265, width: 150, height: 70, rx: 8, fill: "rgba(245,166,35,0.18)", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 90, 295, "φ(x1)", { "font-size": 18, fill: C.orange, "font-weight": 800 });
      TX(g, 90, 320, "head window", { "font-size": 13, fill: C.sub });
      var f2 = S("rect", { x: 70, y: 350, width: 150, height: 70, rx: 8, fill: "rgba(192,132,252,0.18)", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 90, 380, "φ(x2)", { "font-size": 18, fill: C.purple, "font-weight": 800 });
      TX(g, 90, 405, "body window", { "font-size": 13, fill: C.sub });
      var zero = TX(g, 240, 393, "(missing part → 0)", { "font-size": 13, fill: C.dim });
      arrow(g, 230, 215, 320, 280, C.dim);
      arrow(g, 230, 300, 320, 300, C.dim);
      arrow(g, 230, 385, 320, 320, C.dim);
      /* concat */
      var cat = S("rect", { x: 320, y: 240, width: 200, height: 90, rx: 8, fill: "rgba(90,167,240,0.15)", stroke: C.blue, "stroke-width": 2.5 }, g);
      var catTx = TX(g, 420, 275, "[φ(x0) φ(x1) φ(x2)]", { "font-size": 17, fill: C.blue, "text-anchor": "middle", "font-weight": 800 });
      var catTx2 = TX(g, 420, 305, "pose-normalized rep", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 530, 285, 610, 285, C.dim);
      /* svm */
      var svm = S("rect", { x: 610, y: 240, width: 150, height: 90, rx: 8, fill: "rgba(45,212,167,0.15)", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 685, 278, "linear SVM", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 685, 306, "200 species", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 770, 285, 820, 285, C.dim);
      var out = TX(g, 825, 292, "Northern", { "font-size": 16, fill: C.ink, "font-weight": 800 });
      var out2 = TX(g, 825, 314, "Flicker ✓", { "font-size": 16, fill: C.teal, "font-weight": 800 });
      var ft = TX(g, 70, 470, "Per-region CNNs (227×227 + 16 px) fine-tuned 200-way, Gaussian-prior weights μ = 0, σ = 0.01.", { "font-size": 14, fill: C.sub });
      var all = [out, out2];
      return {
        update: function (t) {
          f0.setAttribute("opacity", clamp(t * 4 - 0.2, 0, 1));
          f1.setAttribute("opacity", clamp(t * 4 - 0.6, 0, 1));
          f2.setAttribute("opacity", clamp(t * 4 - 1, 0, 1));
          zero.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          catTx.setAttribute("opacity", clamp(t * 3 - 1.4, 0, 1));
          catTx2.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          cat.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          for (var i = 0; i < 2; i++) all[i].setAttribute("opacity", clamp(t * 3.5 - 2.2, 0, 1));
          ft.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("No test-time box, no loss: box-free Part-Based R-CNN matches and beats box-given baselines on CUB200-2011, and fine-tuning pushes it to 73.89%.",
    "Table 1: box-free 65.96% → fine-tuned 73.89%; box-given oracle 76.34% — the gap nearly closes",
    function (g) {
      var rows = [
        ["DPD + DeCAF (box-given prior work)", 44.94, C.grey, false],
        ["Ours — no test-time box", 65.96, C.blue, false],
        ["Ours-ft — fine-tuned, no box", 73.89, C.teal, true],
        ["Oracle δNP (box given)", 76.34, C.purple, false]
      ];
      var bars = [], labels = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        var y0 = 140 + i * 68;
        var chosen = rows[i][3];
        labels.push(TX(g, 60, y0 + 26, rows[i][0] + (chosen ? "   ← headline" : ""), { "font-size": 15, fill: chosen ? C.teal : C.sub, "font-weight": chosen ? 800 : 400 }));
        bars.push(barF(g, 430, y0 + 8, 380, null, rows[i][1], 80, chosen ? C.teal : rows[i][2], ""));
        vals.push(TX(g, 830, y0 + 30, "", { "font-size": 18, "font-weight": 800, fill: chosen ? C.teal : C.ink }));
      }
      TX(g, 430, 118, "classification accuracy on CUB200-2011 (%)", { "font-size": 14, fill: C.dim });
      var bot = card(g, 150, 425, 660, 56, "", C.purple);
      var idea = TX(bot, 480, 450, "The geometric prior replaces the box: 73.89% box-free vs", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var idea2 = TX(bot, 480, 470, "76.34% with a ground-truth box — only 2.45 pts apart.", { "font-size": 15, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          for (i = 0; i < rows.length; i++) {
            var p = clamp(t * 2.6 - 0.3 - i * 0.4, 0, 1);
            bars[i].__set(p);
            vals[i].textContent = (rows[i][1] * p).toFixed(2) + "%";
            labels[i].setAttribute("opacity", clamp(t * 3 - i * 0.3, 0, 1));
          }
          idea.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          idea2.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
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
    TX(svg, 40, 54, "Part-Based R-CNNs: recognition without a box", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Detect the object and its parts on proposals; a learned geometric prior replaces the test-time box", { "font-size": 17, fill: C.sub });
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