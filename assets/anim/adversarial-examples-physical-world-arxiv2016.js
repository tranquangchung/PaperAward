/* adversarial-examples-physical-world-arxiv2016.js — animation for "Adversarial Examples in
   the Physical World" — Kurakin, Goodfellow, Bengio — arXiv 2016
   6 scenes: three digital attacks -> print-photo-crop pipeline -> destruction rate
   -> Table 1/2 photo accuracies -> transformations (Fig. 6) -> headline. Engine copied
   from perceptual-losses-eccv2016.js */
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

  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5 }, g);
    return {
      title: TX(g, x + 14, y + 26, "", { "font-size": 15, "font-weight": 700, fill: color }),
      line: function (i, str, attrs) {
        return TX(g, x + 14, y + 52 + i * 22, str, Object.assign({ "font-size": 14, fill: C.sub }, attrs || {}));
      }
    };
  }

  /* draws a washer-style image motif inside rect at (px,py,w,h); dirty adds noise */
  function motif(g, px, py, w, h, color, dirty) {
    S("rect", { x: px, y: py, width: w, height: h, rx: 6, fill: "none", stroke: color, "stroke-width": 2 }, g);
    S("circle", { cx: px + w * 0.72, cy: py + h * 0.3, r: h * 0.11, fill: C.orange, opacity: 0.9 }, g);
    S("path", {
      d: "M " + (px + w * 0.06) + " " + (py + h * 0.9) + " L " + (px + w * 0.4) + " " + (py + h * 0.42) +
        " L " + (px + w * 0.62) + " " + (py + h * 0.72) + " L " + (px + w * 0.8) + " " + (py + h * 0.5) +
        " L " + (px + w * 0.96) + " " + (py + h * 0.9) + " Z", fill: C.grey
    }, g);
    if (dirty) {
      for (var i = 0; i < 26; i++) {
        var nx = px + 6 + ((i * 53) % Math.max(10, w - 12));
        var ny = py + 8 + ((i * 37) % Math.max(10, h - 16));
        S("line", {
          x1: nx, y1: ny, x2: nx + 7, y2: ny + 5,
          stroke: i % 2 ? C.red : C.teal, "stroke-width": 1.6, opacity: 0.75
        }, g);
      }
    }
  }

  /* ================= Scene 1 — three digital attacks ================= */
  step("Step 1: All attacks minimize the cross-entropy loss J(X, y) = −log p(y|X) of the true class. The fast method takes one backprop step of size ε along the sign of the gradient; the basic iterative method repeats small α-steps and clips; the least-likely variant walks the perturbation toward the least-likely class instead.",
    "Three attacks, one budget: keep X + noise inside the box Clip(X, eps)",
    function (g) {
      TX(g, 40, 124, "Craft the noise: one gradient sign, or many tiny steps", { "font-size": 20, "font-weight": 800, fill: C.ink });
      motif(g, 60, 170, 150, 110, C.blue, false);
      TX(g, 60, 302, "original X", { "font-size": 14, "font-weight": 700, fill: C.blue });
      TX(g, 60, 326, "true label: washer", { "font-size": 13, fill: C.dim });
      var loss = card(g, 60, 366, 250, 90, C.orange);
      loss.title.textContent = "attack objective";
      loss.line(0, "J(X, y) = −log p(y|X)");
      loss.line(1, "make the network lose on X");
      var lanes = [
        { y: 140, col: C.teal, name: "fast (FGSM, 1 step)", f: "X + ε · sign( ∇X J )", d: "single backprop pass" },
        { y: 246, col: C.blue, name: "basic iterative", f: "α = 1, N = min(ε + 4, 1.25ε)", d: "clip after every small step" },
        { y: 352, col: C.purple, name: "least-likely class", f: "target y_LL = argmin p(y|X)", d: "push toward worst class" }
      ];
      var gs = [];
      lanes.forEach(function (ln, li) {
        var grp = S("g", { opacity: 0 }, g);
        if (li < 2) S("path", { d: "M 218 " + (ln.y + 62) + " C 260 " + (ln.y + 62) + " 280 " + (ln.y + 40) + " 320 " + (ln.y + 38), fill: "none", stroke: ln.col, "stroke-width": 2 }, grp);
        S("rect", { x: 320, y: ln.y, width: 330, height: 78, rx: 10, fill: "none", stroke: ln.col, "stroke-width": 1.8 }, grp);
        TX(grp, 336, ln.y + 26, ln.name, { "font-size": 15, "font-weight": 800, fill: ln.col });
        TX(grp, 336, ln.y + 50, ln.f, { "font-size": 14, fill: C.ink });
        TX(grp, 336, ln.y + 70, ln.d, { "font-size": 12.5, fill: C.dim });
        S("path", { d: "M 650 " + (ln.y + 38) + " L 730 " + (ln.y + 38), fill: "none", stroke: ln.col, "stroke-width": 2 }, grp);
        S("path", { d: "M 718 " + (ln.y + 31) + " L 730 " + (ln.y + 38) + " L 718 " + (ln.y + 45), fill: "none", stroke: ln.col, "stroke-width": 2 }, grp);
        motif(grp, 736, ln.y - 2, 130, 82, ln.col, true);
        gs.push(grp);
      });
      TX(g, 60, 470, "every X_adv stays within ε of the original pixels — invisible up close, decisive to Inception v3", { "font-size": 13.5, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.22) / 0.25, 0, 1)); });
        }
      };
    });

  /* ================= Scene 2 — the physical pipeline ================= */
  step("Step 2: The digital image is printed on a 600-dpi Ricoh laser printer next to QR corner codes, photographed with a Nexus 5x phone, then detected, perspective-warped and cropped back out. Up to 10% of photos are discarded when corners are missing — usually only 3–6% are.",
    "Fig. 1 style: print → phone photo → detect QR corners → warp → crop → classify",
    function (g) {
      TX(g, 40, 124, "From pixels to photons and back: the physical attack loop", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* printer */
      S("rect", { x: 50, y: 180, width: 150, height: 96, rx: 8, fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
      S("rect", { x: 75, y: 200, width: 100, height: 12, rx: 3, fill: C.grey }, g);
      S("path", { d: "M 70 258 L 180 258 L 172 276 L 78 276 Z", fill: "none", stroke: C.grey, "stroke-width": 2 }, g);
      TX(g, 50, 302, "Ricoh MP C5503", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      TX(g, 50, 322, "600 dpi laser printer", { "font-size": 12.5, fill: C.dim });
      var p2 = S("g", { opacity: 0 }, g);
      /* printed sheet */
      S("rect", { x: 260, y: 168, width: 170, height: 120, rx: 4, fill: "#131a22", stroke: C.ink, "stroke-width": 1.5 }, p2);
      [[266, 174], [408, 174], [266, 262], [408, 262]].forEach(function (q) {
        S("rect", { x: q[0], y: q[1], width: 22, height: 22, fill: C.ink }, p2);
        S("rect", { x: q[0] + 7, y: q[1] + 7, width: 8, height: 8, fill: "#131a22" }, p2);
      });
      motif(p2, 292, 196, 106, 66, C.blue, false);
      TX(g, 260, 310, "printout with QR corner codes", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      var p3 = S("g", { opacity: 0 }, g);
      /* phone */
      S("rect", { x: 500, y: 158, width: 96, height: 150, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, p3);
      S("circle", { cx: 548, cy: 176, r: 4, fill: C.teal }, p3);
      S("rect", { x: 510, y: 192, width: 76, height: 96, rx: 4, fill: "none", stroke: C.sub, "stroke-width": 1.2 }, p3);
      S("path", { d: "M 516 280 L 540 252 L 556 270 L 568 258 L 582 280 Z", fill: C.grey }, p3);
      S("circle", { cx: 570, cy: 210, r: 8, fill: C.orange }, p3);
      TX(g, 490, 330, "Nexus 5x photo", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      TX(g, 490, 350, "perspective + lighting shift", { "font-size": 12.5, fill: C.dim });
      var p4 = S("g", { opacity: 0 }, g);
      /* cropped result */
      S("path", { d: "M 640 220 L 686 220 M 676 212 L 686 220 L 676 228", fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
      motif(p4, 696, 176, 120, 92, C.red, true);
      TX(g, 696, 292, "detected QR → warp → crop", { "font-size": 13.5, "font-weight": 700, fill: C.red });
      TX(g, 696, 312, "photo discarded if a corner is lost", { "font-size": 12.5, fill: C.dim });
      var verdict = card(g, 60, 386, 480, 84, C.purple);
      verdict.title.textContent = "what the classifier sees";
      verdict.line(0, "clean washer: washer 0.54 · safe 0.35 — same as Fig. 1");
      verdict.line(1, "printed adversarial washer: top label flips, often far away");
      return {
        update: function (t) {
          var e = ease(t);
          p2.setAttribute("opacity", clamp(e / 0.28, 0, 1));
          p3.setAttribute("opacity", clamp((e - 0.3) / 0.28, 0, 1));
          p4.setAttribute("opacity", clamp((e - 0.6) / 0.25, 0, 1));
          verdict.setAttribute("opacity", clamp((e - 0.78) / 0.22, 0, 1));
        }
      };
    });

  /* ================= Scene 3 — destruction rate ================= */
  step("Step 3: How often does the physical channel undo the attack? The destruction rate d (Eq. 1) counts, among images the attack fooled digitally, those the transformation repairs. Coarse fast-method noise survives best: only 12.5% destroyed (avg, top-1, ε = 16), versus 40.4% for basic iterative and 72.2% for least-likely.",
    "Table 3 (top-1, avg case, eps = 16): fraction of successful attacks the photo repairs",
    function (g) {
      TX(g, 40, 124, "Eq. 1: of attacks that worked on screen, how many does a photo kill?", { "font-size": 20, "font-weight": 800, fill: C.ink });
      /* equation card */
      var eq = card(g, 50, 150, 400, 128, C.orange);
      eq.title.textContent = "destruction rate d  (Eq. 1)";
      eq.line(0, "d = repaired / successful, over the photo set");
      eq.line(1, "numerator: clean ok, adv fails digitally,");
      eq.line(2, "transformed adv fooled again by T(·)");
      eq.line(3, "denominator: clean ok, adv fails digitally");
      var why1 = TX(g, 56, 316, "Why does the fast method survive best? Its noise is coarse —", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var why2 = TX(g, 56, 340, "one big sign-step — while the small co-adapted steps of", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      var why3 = TX(g, 56, 364, "iterative attacks are exactly what a photo undoes.", { "font-size": 13.5, fill: C.sub, opacity: 0 });
      /* mini diagram */
      var d1 = S("g", {}, g);
      motif(d1, 500, 150, 96, 68, C.blue, false);
      TX(d1, 500, 236, "clean: correct", { "font-size": 12.5, fill: C.sub });
      S("path", { d: "M 604 184 L 646 184 M 636 177 L 646 184 L 636 191", fill: "none", stroke: C.ink, "stroke-width": 2 }, d1);
      motif(d1, 654, 150, 96, 68, C.red, true);
      TX(d1, 654, 236, "digital: fooled", { "font-size": 12.5, fill: C.sub });
      S("path", { d: "M 758 184 L 800 184 M 790 177 L 800 184 L 790 191", fill: "none", stroke: C.orange, "stroke-width": 2 }, d1);
      S("rect", { x: 808, y: 150, width: 96, height: 68, rx: 6, fill: "none", stroke: C.purple, "stroke-width": 2 }, d1);
      TX(d1, 818, 178, "T(·)", { "font-size": 14, "font-weight": 800, fill: C.purple });
      TX(d1, 818, 200, "brightness", { "font-size": 11.5, fill: C.dim });
      var rep = TX(d1, 786, 262, "repair → counted in d", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      var surv = TX(d1, 786, 284, "survive → not counted", { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 });
      /* bars: avg top-1 destruction, eps=16 */
      TX(g, 560, 336, "avg-case destruction, top-1, ε = 16 (Table 3)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var base = 470, x0 = 580, bw = 96, gap = 46;
      var bars = [
        { lab: "fast", v: 12.5, col: C.teal },
        { lab: "basic iter", v: 40.4, col: C.blue },
        { lab: "least-likely", v: 72.2, col: C.purple }
      ];
      S("line", { x1: 548, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var gs = [];
      bars.forEach(function (b, i) {
        var bx = x0 + i * (bw + gap);
        var r = S("rect", { x: bx, y: base, width: bw, height: 0, fill: b.col, opacity: 0.85 }, g);
        var vt = TX(g, bx + bw / 2 - 20, base - 8, "", { "font-size": 15, "font-weight": 800, fill: b.col });
        TX(g, bx + 6, base + 20, b.lab, { "font-size": 13, "font-weight": 700, fill: C.sub });
        gs.push({ r: r, vt: vt, b: b });
      });
      return {
        update: function (t) {
          var e = ease(t);
          rep.setAttribute("opacity", clamp((e - 0.25) / 0.2, 0, 1));
          surv.setAttribute("opacity", clamp((e - 0.4) / 0.2, 0, 1));
          why1.setAttribute("opacity", clamp((e - 0.55) / 0.2, 0, 1));
          why2.setAttribute("opacity", clamp((e - 0.65) / 0.2, 0, 1));
          why3.setAttribute("opacity", clamp((e - 0.75) / 0.2, 0, 1));
          gs.forEach(function (o, i) {
            var p = clamp((e - 0.15 - i * 0.16) / 0.3, 0, 1);
            var hgt = (o.b.v / 100) * 118 * p;
            o.r.setAttribute("height", hgt);
            o.r.setAttribute("y", base - hgt);
            o.vt.textContent = (o.b.v * p).toFixed(1) + "%";
            o.vt.setAttribute("y", base - hgt - 8);
          });
        }
      };
    });

  /* ================= Scene 4 — Table 1/2 photo accuracies ================= */
  step("Step 4: What survives on the wall? Table 1 (average photos) and Table 2 (attacker-prefiltered, confidence ≥ 0.8) report adversarial accuracy on photographed printouts — lower means the attack still wins. The fast ε = 16 attack keeps 36.4% avg top-1; prefiltered it drops to 5.1% top-1, i.e. 94.9% of photos misclassified.",
    "Tables 1–2: adversarial accuracy on photos — lower is better for the attacker",
    function (g) {
      TX(g, 40, 124, "Adversarial accuracy on photographed printouts (top-1)", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { name: "fast ε=16", src: 36.3, avg: 36.4, pre: 5.1 },
        { name: "basic iter ε=16", src: 28.4, avg: 49.0, pre: 60.0 },
        { name: "least-likely ε=16", src: 1.0, avg: 60.0, pre: 87.5 }
      ];
      var scale = 3.05, x0 = 250, bh = 17;
      TX(g, 60, 168, "lower = more photos still fooled", { "font-size": 13, fill: C.dim });
      S("line", { x1: x0, y1: 188, x2: x0, y2: 432, stroke: C.line, "stroke-width": 1.5 }, g);
      [0, 25, 50, 75, 100].forEach(function (tk) {
        TX(g, x0 + tk * scale - 8, 452, tk + "", { "font-size": 11.5, fill: C.dim });
        S("line", { x1: x0 + tk * scale, y1: 432, x2: x0 + tk * scale, y2: 438, stroke: C.line, "stroke-width": 1 }, g);
      });
      var gs = [];
      rows.forEach(function (r, i) {
        var yTop = 196 + i * 80;
        TX(g, 56, yTop + 30, r.name, { "font-size": 14.5, "font-weight": 800, fill: C.ink });
        var grp = S("g", {}, g);
        var specs = [
          { v: r.src, col: C.grey },
          { v: r.avg, col: C.orange },
          { v: r.pre, col: C.teal }
        ];
        var bars = specs.map(function (sp, j) {
          var by = yTop + j * (bh + 3);
          var rect = S("rect", { x: x0, y: by, width: 0, height: bh, fill: sp.col, opacity: 0.9, rx: 3 }, grp);
          var vt = TX(grp, x0 + 6, by + 13, "", { "font-size": 12.5, "font-weight": 800, fill: sp.col === C.grey ? C.sub : sp.col });
          return { rect: rect, vt: vt, sp: sp };
        });
        gs.push({ bars: bars, i: i });
      });
      var leg = card(g, 640, 156, 270, 108, C.sub);
      leg.title.textContent = "legend";
      leg.line(0, "grey — accuracy on the digital source");
      leg.line(1, "orange — average-case photos (Table 1)");
      leg.line(2, "teal — attacker-chosen photos (Table 2)");
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (row) {
            row.bars.forEach(function (o, j) {
              var p = clamp((e - row.i * 0.18 - j * 0.06) / 0.3, 0, 1);
              var w = o.sp.v * scale * p;
              o.rect.setAttribute("width", w);
              o.vt.textContent = (o.sp.v * p).toFixed(1);
              o.vt.setAttribute("x", x0 + w + 6);
            });
          });
        }
      };
    });

  /* ================= Scene 5 — transformations (Fig. 6) ================= */
  step("Step 5: Can any image transformation kill the attack? On a 1,000-image subset (Fig. 6), brightness and contrast destroy under 5% of fast and basic-iterative attacks (under 20% for least-likely), while blur, noise and JPEG can reach 80–90% against iterative methods — but no transformation ever reaches 100%.",
    "Fig. 6: destruction rates of transformations — the bars never touch 100%",
    function (g) {
      TX(g, 40, 124, "Attack-killing transformations? None ever finishes the job", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { lab: "brightness / contrast", bars: [{ v: 5, col: C.teal, lab: "fast & basic iter · least-likely" }, { v: 20, col: C.purple, lab: "least-likely" }] },
        { lab: "blur", bars: [{ v: 85, col: C.grey, lab: "iterative: up to 80–90%" }] },
        { lab: "Gaussian noise", bars: [{ v: 85, col: C.grey, lab: "iterative: up to 80–90%" }] },
        { lab: "JPEG compression", bars: [{ v: 85, col: C.grey, lab: "iterative: up to 80–90%" }] }
      ];
      var scale = 2.9, x0 = 330;
      S("line", { x1: x0, y1: 196, x2: x0, y2: 452, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0 + 100 * scale, y1: 196, x2: x0 + 100 * scale, y2: 452, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, x0 + 100 * scale - 124, 186, "100% never reached", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      TX(g, 56, 186, "avg top-1 destruction, 1,000-image subset (Fig. 6)", { "font-size": 12.5, fill: C.dim });
      var gs = [];
      rows.forEach(function (r, i) {
        var yTop = 216 + i * 60;
        TX(g, 56, yTop + 22, r.lab, { "font-size": 14, "font-weight": 700, fill: C.ink });
        var grp = S("g", {}, g);
        var n = r.bars.length;
        var bars = r.bars.map(function (sp, j) {
          var by = yTop + (n === 2 ? j * 21 : 4);
          var rect = S("rect", { x: x0, y: by, width: 0, height: n === 2 ? 16 : 18, fill: sp.col, opacity: 0.9, rx: 3 }, grp);
          var vt = TX(grp, x0 + 8, by + 13, "", { "font-size": 12.5, "font-weight": 800, fill: sp.col === C.grey ? C.sub : sp.col });
          return { rect: rect, vt: vt, sp: sp };
        });
        TX(g, x0 + 100 * scale + 14, yTop + 20, r.bars[0].lab, { "font-size": 12.5, fill: C.dim });
        gs.push({ bars: bars, i: i });
      });
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (row) {
            row.bars.forEach(function (o, j) {
              var p = clamp((e - row.i * 0.13 - j * 0.05) / 0.3, 0, 1);
              var w = o.sp.v * scale * p;
              o.rect.setAttribute("width", w);
              o.vt.textContent = Math.round(o.sp.v * p) + "%";
              o.vt.setAttribute("x", x0 + w + 6);
            });
          });
        }
      };
    });

  /* ================= Scene 6 — headline ================= */
  step("Step 6: The headline. Printed adversarial examples fool real classifiers in the real world: the fast ε = 16 attack keeps 63.6% of average photos misclassified at top-1 (36.4% adversarial accuracy), prefiltered photos hit 94.9%, and the live black-box demo fooled a camera app on stage. The first proof that adversarial examples are a physical-world threat, not just a benchmark curiosity.",
    "Kurakin, Goodfellow, Bengio — arXiv 2016 — the first physical-world adversarial attack",
    function (g) {
      TX(g, 40, 124, "What the paper proved about adversarial examples in the real world", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var tiles = [
        { x: 45, big: "63.6%", lab: "avg photos still fooled", sub: "fast ε=16, top-1 (Table 1)", col: C.teal },
        { x: 277, big: "94.9%", lab: "prefiltered fooled", sub: "fast ε=16, top-1 (Table 2)", col: C.blue },
        { x: 509, big: "never 100%", lab: "no transform kills it", sub: "blur/noise/JPEG (Fig. 6)", col: C.purple },
        { x: 741, big: "live demo", lab: "black-box camera fool", sub: "GeekPwn 2016, on stage", col: C.orange }
      ];
      var gs = [];
      tiles.forEach(function (tl) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: tl.x, y: 170, width: 210, height: 170, rx: 14, fill: "none", stroke: tl.col, "stroke-width": 2 }, grp);
        TX(grp, tl.x + 20, 240, tl.big, { "font-size": tl.big.length > 8 ? 26 : 36, "font-weight": 800, fill: tl.col });
        TX(grp, tl.x + 20, 274, tl.lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(grp, tl.x + 20, 300, tl.sub, { "font-size": 12, fill: C.sub });
        gs.push(grp);
      });
      var note = TX(g, 45, 404, "Adversarial examples are not a lab artifact: print them, point a camera, and the model fails.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 45, 432, "This paper launched physical-world attacks, printables, and adversarial patch research.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (grp, i) { grp.setAttribute("opacity", clamp((e - i * 0.18) / 0.28, 0, 1)); });
          note.setAttribute("opacity", clamp((e - 0.7) / 0.2, 0, 1));
          note2.setAttribute("opacity", clamp((e - 0.85) / 0.15, 0, 1));
        }
      };
    });

  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Adversarial Examples in the Physical World", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kurakin, Goodfellow, Bengio — arXiv 2016 — prints fine, fools cameras", { "font-size": 17, fill: C.sub });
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