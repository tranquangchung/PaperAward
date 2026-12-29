/* Recognizing Action at a Distance (ICCV 2003) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/action-iccv2003.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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

  /* ---------- schematic stick figure (poses are crude, that is the point) ---------- */
  /* pose: 0 stand, 1 run-right, 2 walk, 3 arms-up, 4 lunge */
  function drawPerson(g, cx, cy, h, color, pose, alpha) {
    var grp = S("g", { opacity: alpha == null ? 1 : alpha }, g);
    var u = h / 4;                       /* head unit */
    var lw = Math.max(1.2, h / 22);
    var headR = u * 0.42;
    var headCy = cy - h / 2 + headR;
    var neckY = headCy + headR;
    var hipY = cy + h * 0.18;
    S("circle", { cx: cx, cy: headCy, r: headR, stroke: color, "stroke-width": lw, fill: "none" }, grp);
    /* spine */
    S("line", { x1: cx, y1: neckY, x2: cx, y2: hipY, stroke: color, "stroke-width": lw, "stroke-linecap": "round" }, grp);
    /* arms */
    var sx = cx, sy = neckY + u * 0.25;
    var a1, a2;
    if (pose === 1) { a1 = [sx - u * 0.9, sy + u * 0.5]; a2 = [sx + u * 0.9, sy - u * 0.3]; }
    else if (pose === 3) { a1 = [sx - u * 0.7, sy - u * 0.9]; a2 = [sx + u * 0.7, sy - u * 0.9]; }
    else if (pose === 4) { a1 = [sx - u * 0.9, sy - u * 0.2]; a2 = [sx + u * 0.8, sy + u * 0.6]; }
    else { a1 = [sx - u * 0.55, sy + u * 0.8]; a2 = [sx + u * 0.55, sy + u * 0.8]; }
    S("line", { x1: sx, y1: sy, x2: a1[0], y2: a1[1], stroke: color, "stroke-width": lw, "stroke-linecap": "round" }, grp);
    S("line", { x1: sx, y1: sy, x2: a2[0], y2: a2[1], stroke: color, "stroke-width": lw, "stroke-linecap": "round" }, grp);
    /* legs */
    var l1, l2;
    if (pose === 1) { l1 = [cx - u * 0.95, cy + h * 0.32]; l2 = [cx + u * 0.85, cy + h * 0.30]; }
    else if (pose === 2) { l1 = [cx - u * 0.6, cy + h * 0.32]; l2 = [cx + u * 0.55, cy + h * 0.32]; }
    else if (pose === 4) { l1 = [cx - u * 1.0, cy + h * 0.32]; l2 = [cx + u * 0.6, cy + h * 0.32]; }
    else { l1 = [cx - u * 0.35, cy + h * 0.32]; l2 = [cx + u * 0.35, cy + h * 0.32]; }
    S("line", { x1: cx, y1: hipY, x2: l1[0], y2: l1[1], stroke: color, "stroke-width": lw, "stroke-linecap": "round" }, grp);
    S("line", { x1: cx, y1: hipY, x2: l2[0], y2: l2[1], stroke: color, "stroke-width": lw, "stroke-linecap": "round" }, grp);
    return grp;
  }

  /* a blurry motion template: soft overlapping ellipses suggesting a moving figure */
  function drawTemplate(g, cx, cy, h, fid, alpha) {
    var grp = S("g", { opacity: alpha == null ? 1 : alpha }, g);
    var inner = S("g", { filter: "url(#" + fid + ")" }, grp);
    var u = h / 4;
    S("ellipse", { cx: cx, cy: cy - h * 0.30, rx: u * 0.30, ry: u * 0.34, fill: C.teal, opacity: 0.85 }, inner);
    S("ellipse", { cx: cx - u * 0.18, cy: cy, rx: u * 0.55, ry: u * 0.30, fill: C.teal, opacity: 0.5 }, inner);
    S("ellipse", { cx: cx + u * 0.10, cy: cy + u * 0.15, rx: u * 0.45, ry: u * 0.28, fill: C.blue, opacity: 0.45 }, inner);
    S("ellipse", { cx: cx - u * 0.55, cy: cy + h * 0.30, rx: u * 0.40, ry: u * 0.20, fill: C.blue, opacity: 0.4 }, inner);
    S("ellipse", { cx: cx + u * 0.45, cy: cy + h * 0.32, rx: u * 0.40, ry: u * 0.18, fill: C.purple, opacity: 0.35 }, inner);
    return grp;
  }
  function addBlurDef(svg, id, sd) {
    var defs = S("defs", {}, svg);
    var f = S("filter", { id: id, x: "-60%", y: "-60%", width: "220%", height: "220%" }, defs);
    S("feGaussianBlur", { stdDeviation: sd }, f);
  }

  /* ============ scene 1: the medium-field problem ============ */
  step(
    "Beat 1 — the medium-field problem. Up close, clothes and identity fill the figure. At ~30 pixels tall the same person is a smudge: appearance recognition fails. This paper recognizes actions from motion alone at that scale.",
    "At ~30 px a person is a smudge — recognition must run on motion.",
    function (g, svg) {
      addBlurDef(svg, "s1blur", 2.2);
      TX(g, 480, 128, "Three regimes of a person on screen", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      /* panel borders */
      var panels = [
        { x: 60, w: 260, title: "Close", sub: "appearance works", col: C.teal },
        { x: 350, w: 260, title: "Medium field", sub: "the paper's regime", col: C.orange },
        { x: 640, w: 260, title: "Far", sub: "figure disappears", col: C.dim }
      ];
      var i, p, pg;
      for (i = 0; i < panels.length; i++) {
        p = panels[i]; pg = S("g", {}, g);
        S("rect", { x: p.x, y: 150, width: p.w, height: 250, rx: 10, fill: C.panel, stroke: C.line }, pg);
        TX(pg, p.x + p.w / 2, 178, p.title, { "font-size": 17, fill: p.col, "text-anchor": "middle", "font-weight": 700 });
        TX(pg, p.x + p.w / 2, 198, p.sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }

      /* close: big figure with a dotted shirt (texture!) */
      var c1 = S("g", {}, g);
      var big = drawPerson(c1, 190, 300, 150, C.ink, 1);
      var rnd = mulberry32(7);
      for (i = 0; i < 26; i++) {
        S("circle", { cx: 190 + (rnd() - 0.5) * 44, cy: 260 + rnd() * 50, r: 2.2, fill: C.blue, opacity: 0.8 }, c1);
      }
      var okTag = TX(c1, 190, 384, "texture fills the figure", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });

      /* medium: ~30 px figure — identity gone */
      var c2 = S("g", {}, g);
      var mid = drawPerson(c2, 480, 305, 34, C.orange, 4, 0.95);
      drawTemplate(c2, 480, 305, 40, "s1blur", 0.35);
      var midBox = S("rect", { x: 452, y: 282, width: 56, height: 56, fill: "none", stroke: C.orange, "stroke-dasharray": "4 3" }, c2);
      var midTag = TX(c2, 480, 362, "≈ 30 × 30 px", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var midTag2 = TX(c2, 480, 384, "no face, no clothes, no ID", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      /* far: tiny dot */
      var c3 = S("g", {}, g);
      S("circle", { cx: 770, cy: 310, r: 3, fill: C.sub }, c3);
      var farTag = TX(c3, 770, 362, "a few pixels", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var farTag2 = TX(c3, 770, 384, "nothing to measure", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var verdict = TX(g, 480, 424, "So: describe the MOTION, not the person", {
        "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0
      });

      return {
        update: function (t) {
          var e = ease(t);
          big.setAttribute("opacity", 1);
          c1.setAttribute("opacity", clamp(t * 3, 0, 1));
          c2.setAttribute("opacity", clamp((t - 0.18) * 3, 0, 1));
          c3.setAttribute("opacity", clamp((t - 0.36) * 3, 0, 1));
          midBox.setAttribute("opacity", 0.4 + 0.6 * Math.abs(Math.sin(t * 6)));
          verdict.setAttribute("opacity", ease((t - 0.62) / 0.3));
        }
      };
    }
  );

  /* ============ scene 2: rectify flow into four channels ============ */
  step(
    "Beat 2 — track, then rectify. The figure is tracked and stabilized; Lucas-Kanade gives a flow arrow at every pixel. Half-wave rectification keeps only the forward part of each of four directions (Fx+, Fx−, Fy+, Fy−): negatives drop to zero, leaving four sparse channels of pure motion direction.",
    "Half-wave rectification keeps only forward flow in 4 channels.",
    function (g, svg) {
      TX(g, 480, 128, "Optical flow → four rectified channels", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      /* left: figure with flow arrows */
      var src = S("g", {}, g);
      S("rect", { x: 50, y: 160, width: 240, height: 240, rx: 10, fill: C.panel, stroke: C.line }, src);
      TX(src, 170, 186, "tracked figure", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      drawPerson(src, 150, 300, 110, C.ink, 1);
      var arrows = [
        { x: 205, y: 250, dx: 30, dy: -6, c: C.teal },
        { x: 205, y: 285, dx: 26, dy: 4, c: C.teal },
        { x: 105, y: 265, dx: -24, dy: 2, c: C.blue },
        { x: 150, y: 340, dx: 6, dy: 22, c: C.purple },
        { x: 118, y: 330, dx: -4, dy: -20, c: C.orange },
        { x: 200, y: 330, dx: -22, dy: -2, c: C.red }
      ];
      var aEls = [];
      var ai, a;
      for (ai = 0; ai < arrows.length; ai++) {
        a = arrows[ai];
        var ag = S("g", { opacity: 0 }, src);
        S("line", { x1: a.x, y1: a.y, x2: a.x + a.dx, y2: a.y + a.dy, stroke: a.c, "stroke-width": 2.4 }, ag);
        var ang = Math.atan2(a.dy, a.dx);
        S("line", { x1: a.x + a.dx, y1: a.y + a.dy, x2: a.x + a.dx - 7 * Math.cos(ang - 0.5), y2: a.y + a.dy - 7 * Math.sin(ang - 0.5), stroke: a.c, "stroke-width": 2.4 }, ag);
        S("line", { x1: a.x + a.dx, y1: a.y + a.dy, x2: a.x + a.dx - 7 * Math.cos(ang + 0.5), y2: a.y + a.dy - 7 * Math.sin(ang + 0.5), stroke: a.c, "stroke-width": 2.4 }, ag);
        aEls.push(ag);
      }
      var lucas = TX(src, 170, 386, "Lucas-Kanade flow (signed)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      /* middle: rectifier gate */
      var gate = S("g", {}, g);
      S("rect", { x: 330, y: 210, width: 130, height: 140, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, gate);
      TX(gate, 395, 252, "half-wave", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(gate, 395, 274, "rectify", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(gate, 395, 306, "keep only", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(gate, 395, 324, "forward part", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 292, y1: 280, x2: 328, y2: 280, stroke: C.dim, "stroke-width": 2 }, gate);
      S("path", { d: "M328 280 L320 275 L320 285 Z", fill: C.dim }, gate);
      S("line", { x1: 462, y1: 280, x2: 498, y2: 280, stroke: C.dim, "stroke-width": 2 }, gate);
      S("path", { d: "M498 280 L490 275 L490 285 Z", fill: C.dim }, gate);

      /* right: four channel strips */
      var chans = [
        { name: "Fx+  right", c: C.teal },
        { name: "Fx−  left", c: C.blue },
        { name: "Fy+  down", c: C.purple },
        { name: "Fy−  up", c: C.orange }
      ];
      var chX = 520, chY0 = 160, chW = 400, chH = 48, chGap = 12;
      var chEls = [], ci;
      var rnd2 = mulberry32(21);
      for (ci = 0; ci < 4; ci++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: chX, y: chY0 + ci * (chH + chGap), width: chW, height: chH, rx: 6, fill: C.panel, stroke: C.line }, cg);
        TX(cg, chX + 10, chY0 + ci * (chH + chGap) + 30, chans[ci].name, { "font-size": 14, fill: chans[ci].c, "font-weight": 700 });
        /* sparse positive pixels in a figure-ish blob */
        var px = S("g", {}, cg);
        var k;
        for (k = 0; k < 30; k++) {
          var fx = chX + 130 + rnd2() * 240, fy = chY0 + ci * (chH + chGap) + 6 + rnd2() * (chH - 12);
          var blob = Math.exp(-((fx - (chX + 250)) * (fx - (chX + 250))) / 9000 - ((fy - (chY0 + ci * (chH + chGap) + chH / 2)) * (fy - (chY0 + ci * (chH + chGap) + chH / 2))) / 260);
          if (rnd2() < blob) S("rect", { x: fx, y: fy, width: 3, height: 3, fill: chans[ci].c, opacity: 0.35 + 0.65 * blob }, px);
        }
        chEls.push(cg);
      }

      return {
        update: function (t) {
          var i;
          for (i = 0; i < aEls.length; i++) {
            aEls[i].setAttribute("opacity", clamp((t - 0.05 - i * 0.05) * 4, 0, 1));
          }
          gate.setAttribute("opacity", clamp((t - 0.30) * 3, 0, 1));
          for (i = 0; i < 4; i++) {
            chEls[i].setAttribute("opacity", clamp((t - 0.45 - i * 0.10) * 3, 0, 1));
          }
          var pulse = 0.6 + 0.4 * Math.abs(Math.sin(t * 7));
          gate.setAttribute("stroke-opacity", pulse);
        }
      };
    }
  );

  /* ============ scene 3: blur, normalize, one template ============ */
  step(
    "Beat 3 — from crisp channels to a blurry template. Each channel is Gaussian-blurred and normalized, so small misalignments no longer matter. The four channels stay separate: together they are the motion descriptor this paper matches on.",
    "Blur and normalize each channel; keep all four as the descriptor.",
    function (g, svg) {
      addBlurDef(svg, "s3blur", 5);
      TX(g, 480, 128, "Blur → normalize → four-channel blurry descriptor", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      /* left column: four crisp channel strips */
      var chans = [C.teal, C.blue, C.purple, C.orange];
      var names = ["Fx+", "Fx−", "Fy+", "Fy−"];
      var rnd = mulberry32(33);
      var stripEls = [];
      var i, k;
      for (i = 0; i < 4; i++) {
        var sg = S("g", {}, g);
        var sy = 165 + i * 58;
        S("rect", { x: 60, y: sy, width: 190, height: 44, rx: 6, fill: C.panel, stroke: C.line }, sg);
        TX(sg, 70, sy + 27, names[i], { "font-size": 14, fill: chans[i], "font-weight": 700 });
        for (k = 0; k < 14; k++) {
          S("rect", { x: 115 + rnd() * 120, y: sy + 6 + rnd() * 32, width: 4, height: 4, fill: chans[i], opacity: 0.9 }, sg);
        }
        stripEls.push(sg);
      }

      /* blur kernel bubble */
      var ker = S("g", { opacity: 0 }, g);
      S("circle", { cx: 330, cy: 265, r: 46, fill: C.panel, stroke: C.teal }, ker);
      var kd = [
        [0, 0, 1], [-1, 0, 0.7], [1, 0, 0.7], [0, -1, 0.7], [0, 1, 0.7],
        [-1, -1, 0.45], [1, -1, 0.45], [-1, 1, 0.45], [1, 1, 0.45], [-2, 0, 0.2], [2, 0, 0.2], [0, -2, 0.2], [0, 2, 0.2]
      ];
      var kd2, kk;
      for (kd2 = 0; kd2 < kd.length; kd2++) {
        kk = kd[kd2];
        S("rect", { x: 330 + kk[0] * 12 - 4.5, y: 265 + kk[1] * 12 - 4.5, width: 9, height: 9, rx: 2, fill: C.teal, opacity: kk[2] }, ker);
      }
      TX(ker, 330, 335, "Gaussian blur", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(ker, 330, 354, "then normalize", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      /* arrows into the blob */
      var arrowsG = S("g", { opacity: 0 }, g);
      for (i = 0; i < 4; i++) {
        var ay = 187 + i * 58;
        S("line", { x1: 254, y1: ay, x2: 296, y2: 250 + (i - 1.5) * 6, stroke: C.dim, "stroke-width": 1.6 }, arrowsG);
      }
      S("line", { x1: 380, y1: 265, x2: 430, y2: 265, stroke: C.dim, "stroke-width": 2 }, arrowsG);
      S("path", { d: "M430 265 L421 260 L421 270 Z", fill: C.dim }, arrowsG);

      /* right: the blurry template */
      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 450, y: 150, width: 210, height: 240, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, res);
      drawTemplate(res, 555, 268, 130, "s3blur", 0.9);
      TX(res, 555, 362, "blurry motion template", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(res, 555, 380, "(the descriptor)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      /* side note: what blur buys */
      var notes = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 170, width: 220, height: 200, rx: 10, fill: C.panel, stroke: C.line }, notes);
      TX(notes, 810, 200, "Why blur?", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(notes, 716, 232, "· tolerates small shifts", { "font-size": 14, fill: C.sub });
      TX(notes, 716, 260, "· tolerates noisy flow", { "font-size": 14, fill: C.sub });
      TX(notes, 716, 288, "· direction survives", { "font-size": 14, fill: C.teal });
      TX(notes, 716, 316, "· tiny figures stay usable", { "font-size": 14, fill: C.sub });
      TX(notes, 716, 344, "matching becomes cheap", { "font-size": 14, fill: C.sub });

      return {
        update: function (t) {
          var i;
          for (i = 0; i < 4; i++) {
            stripEls[i].setAttribute("opacity", clamp((t - i * 0.04) * 4, 0, 1));
          }
          arrowsG.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
          ker.setAttribute("opacity", clamp((t - 0.30) * 3, 0, 1));
          var grow = ease((t - 0.50) / 0.30);
          var s3 = 0.7 + 0.3 * grow;
          res.setAttribute("opacity", grow);
          res.setAttribute("transform", "translate(" + (555 * (1 - s3)) + "," + (272 * (1 - s3)) + ") scale(" + s3 + ")");
          notes.setAttribute("opacity", ease((t - 0.68) / 0.25));
        }
      };
    }
  );

  /* ============ scene 4: Sff similarity + Blurry-I kernel ============ */
  step(
    "Beat 4 — compare and tolerate speed. Similarity is the sum of per-channel correlations, Sff = A1ᵀB1 + A2ᵀB2 + A3ᵀB3 + A4ᵀB4, evaluated between every pair of frames. The Blurry-I kernel then smears that similarity along diagonals, so a clip played at a different rate still matches its neighbor.",
    "Sff sums channel matches; Blurry-I kernel tolerates rate shifts.",
    function (g, svg) {
      TX(g, 480, 128, "Sff similarity, then the Blurry-I kernel", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      /* left: Sff computation */
      var left = S("g", {}, g);
      S("rect", { x: 50, y: 160, width: 400, height: 250, rx: 10, fill: C.panel, stroke: C.line }, left);
      TX(left, 250, 190, "Similarity of two clips (4 channels)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* two template pairs A and B */
      var pairX = 120, pairY = 230;
      var cols = [C.teal, C.blue, C.purple, C.orange];
      var pi, pj;
      for (pi = 0; pi < 4; pi++) {
        for (pj = 0; pj < 2; pj++) {
          var bx = pairX + pj * 66, by = pairY + pi * 34;
          S("rect", { x: bx, y: by, width: 46, height: 24, rx: 4, fill: C.bg, stroke: cols[pi], "stroke-width": 1.4 }, left);
          var rr = mulberry32(pi * 3 + pj + 5), q;
          for (q = 0; q < 8; q++) {
            S("rect", { x: bx + 4 + rr() * 36, y: by + 4 + rr() * 15, width: 3, height: 3, fill: cols[pi], opacity: 0.8 }, left);
          }
          TX(left, bx + 23, by + 42, (pj === 0 ? "A" : "B") + (pi + 1), { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        }
      }
      /* formula text */
      var ftx = TX(left, 340, 260, "Sff =", { "font-size": 18, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var fterms = [
        TX(left, 340, 286, "A1ᵀB1", { "font-size": 15, fill: C.teal, "text-anchor": "middle" }),
        TX(left, 340, 308, "+ A2ᵀB2", { "font-size": 15, fill: C.blue, "text-anchor": "middle" }),
        TX(left, 340, 330, "+ A3ᵀB3", { "font-size": 15, fill: C.purple, "text-anchor": "middle" }),
        TX(left, 340, 352, "+ A4ᵀB4", { "font-size": 15, fill: C.orange, "text-anchor": "middle" })
      ];
      TX(left, 250, 396, "dot product per channel, summed", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      /* right: Blurry-I kernel sliding on a similarity matrix */
      var right = S("g", {}, g);
      S("rect", { x: 490, y: 160, width: 420, height: 250, rx: 10, fill: C.panel, stroke: C.line }, right);
      TX(right, 700, 190, "Blurry-I kernel K(i,j) = Σ w(r)·χ(i, rj)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      /* matrix grid */
      var mx = 610, my = 205, n = 10, cell = 18;
      var grid = S("g", {}, right);
      var gi, gj;
      for (gi = 0; gi < n; gi++) {
        for (gj = 0; gj < n; gj++) {
          var diag = Math.abs(gi - gj);
          var base = 0.10 + (diag === 0 ? 0.75 : diag === 1 ? 0.45 : diag === 2 ? 0.22 : 0.06);
          var jitter = ((gi * 31 + gj * 17) % 13) / 13 * 0.12;
          S("rect", { x: mx + gj * cell, y: my + gi * cell, width: cell - 2, height: cell - 2, rx: 3, fill: C.teal, opacity: base + jitter }, grid);
        }
      }
      TX(right, mx + n * cell / 2, 402, "similarity of every frame pair", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* sliding kernel window */
      var band = S("rect", { x: mx, y: my, width: cell - 2, height: n * cell - 2, fill: "none", stroke: C.orange, "stroke-width": 2.5, rx: 4, opacity: 0 }, right);
      var bandTx = TX(right, 700, 448, "w(r): diagonal neighbors absorb playback-rate shifts", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 });

      return {
        update: function (t) {
          var i;
          left.setAttribute("opacity", clamp(t * 3, 0, 1));
          ftx.setAttribute("opacity", clamp((t - 0.10) * 4, 0, 1));
          for (i = 0; i < fterms.length; i++) {
            fterms[i].setAttribute("opacity", clamp((t - 0.14 - i * 0.07) * 4, 0, 1));
          }
          right.setAttribute("opacity", clamp((t - 0.30) * 3, 0, 1));
          var slide = ease((t - 0.50) / 0.45);
          band.setAttribute("opacity", t > 0.5 ? 0.9 : 0);
          band.setAttribute("x", mx + slide * (n - 1) * cell);
          bandTx.setAttribute("opacity", ease((t - 0.60) / 0.3));
        }
      };
    }
  );

  /* ============ scene 5: k-NN query over the database ============ */
  step(
    "Beat 5 — retrieval. The blurry template is compared against every frame of a preclassified database (72 tracked football sequences, 4,500 frames). Nearest neighbors vote on the label; with leave-one-sequence-out testing, one nearest neighbor is enough to say “run right at 45°.”",
    "Query template vs database: nearest neighbor votes the label.",
    function (g, svg) {
      addBlurDef(svg, "s5blur", 3);
      TX(g, 480, 128, "k-NN retrieval over a preclassified database", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      /* query side */
      var q = S("g", {}, g);
      S("rect", { x: 50, y: 170, width: 190, height: 220, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, q);
      TX(q, 145, 198, "query clip", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      drawTemplate(q, 145, 280, 110, "s5blur", 0.9);
      TX(q, 145, 368, "blurry template", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      /* database grid: 5 x 4 thumbnails */
      var db = S("g", {}, g);
      TX(db, 560, 198, "database — preclassified frames", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var poses = [1, 2, 3, 4, 0, 1, 2, 4, 1, 0, 2, 1, 4, 3, 1, 2, 0, 1, 4, 2];
      var rnd = mulberry32(99);
      var thumbs = [], hi = 7; /* index 7 is the "run right 45°" match */
      var i;
      for (i = 0; i < 20; i++) {
        var tx = 330 + (i % 5) * 96, ty = 210 + Math.floor(i / 5) * 56;
        var tg = S("g", { opacity: 0 }, db);
        S("rect", { x: tx, y: ty, width: 84, height: 54, rx: 6, fill: C.panel, stroke: C.line }, tg);
        var inner = S("g", { filter: "url(#s5blur)" }, tg);
        var hx = tx + 42 + (rnd() - 0.5) * 20;
        S("ellipse", { cx: hx, cy: ty + 30, rx: 14, ry: 9, fill: C.sub, opacity: 0.5 }, inner);
        S("ellipse", { cx: hx + 6, cy: ty + 24, rx: 7, ry: 7, fill: C.sub, opacity: 0.4 }, inner);
        thumbs.push(tg);
      }
      /* highlight ring on the match */
      var ring = S("rect", {
        x: 330 + (hi % 5) * 96 - 3, y: 210 + Math.floor(hi / 5) * 56 - 3,
        width: 90, height: 60, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0
      }, db);

      /* arrow + vote */
      var vote = S("g", { opacity: 0 }, g);
      S("line", { x1: 244, y1: 280, x2: 320, y2: 280, stroke: C.dim, "stroke-width": 2 }, vote);
      S("path", { d: "M320 280 L311 275 L311 285 Z", fill: C.dim }, vote);
      var label = S("g", { opacity: 0 }, g);
      S("rect", { x: 820, y: 250, width: 120, height: 62, rx: 8, fill: C.panel, stroke: C.orange, "stroke-width": 1.5 }, label);
      TX(label, 880, 276, "run right", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(label, 880, 298, "45°", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var voteTx = TX(g, 480, 466, "1-NN vote, leave-one-sequence-out — no sequence sees itself", {
        "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0
      });

      return {
        update: function (t) {
          var i;
          q.setAttribute("opacity", clamp(t * 3, 0, 1));
          for (i = 0; i < 20; i++) {
            thumbs[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.015) * 4, 0, 1));
          }
          vote.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
          ring.setAttribute("opacity", ease((t - 0.60) / 0.15) * (0.6 + 0.4 * Math.abs(Math.sin(t * 8))));
          thumbs[hi].setAttribute("stroke-opacity", 1);
          label.setAttribute("opacity", ease((t - 0.70) / 0.2));
          voteTx.setAttribute("opacity", ease((t - 0.80) / 0.18));
        }
      };
    }
  );

  /* ============ scene 6: headline confusion-matrix results ============ */
  step(
    "Beat 6 — headline results. Per-class accuracy on the confusion-matrix diagonals: ballet (24,800 frames, 16 classes) reaches 1.00 on its best class, with 0.94 on class 1; tennis tops out at 0.88 (move right and swing); football, the hardest medium-field set, peaks at 0.79 (walk in/out). Motion alone carries all three.",
    "Best class accuracy: 1.00 ballet, 0.88 tennis, 0.79 football.",
    function (g, svg) {
      TX(g, 480, 128, "Per-class accuracy on the diagonal", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      var groups = [
        { x: 170, name: "Ballet · 16 classes", best: 1.00, others: [0.94, 0.88, 0.74], col: C.teal, bestName: "class 7" },
        { x: 480, name: "Tennis · 6 classes", best: 0.88, others: [0.76, 0.70, 0.46], col: C.blue, bestName: "move right + swing" },
        { x: 790, name: "Football · 8 classes", best: 0.79, others: [0.68, 0.67, 0.58], col: C.purple, bestName: "walk in/out" }
      ];
      var baseY = 400, maxH = 180, bw = 34, gap = 12;
      var bars = [], vals = [], names = [], i, gi;
      for (gi = 0; gi < groups.length; gi++) {
        var G = groups[gi];
        TX(g, G.x, 168, G.name, { "font-size": 16, fill: G.col, "text-anchor": "middle", "font-weight": 700 });
        var set = [G.best].concat(G.others);
        for (i = 0; i < 4; i++) {
          var bx = G.x - (4 * bw + 3 * gap) / 2 + i * (bw + gap);
          var bar = S("rect", { x: bx, y: baseY, width: bw, height: 0, rx: 4, fill: i === 0 ? G.col : C.line, stroke: i === 0 ? "none" : C.dim, "stroke-width": i === 0 ? 0 : 1 }, g);
          var vt = TX(g, bx + bw / 2, baseY - 8, "", { "font-size": 14, fill: i === 0 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": i === 0 ? 800 : 400, opacity: 0 });
          bars.push(bar); vals.push({ t: vt, v: set[i] });
        }
        var nm = TX(g, G.x, 190, "best: " + G.bestName, { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        names.push(nm);
      }
      var counters = makeCounters(g, [
        { x: 170, c: C.teal, label: "ballet best class" },
        { x: 480, c: C.blue, label: "tennis best class" },
        { x: 790, c: C.purple, label: "football best class" }
      ]);

      return {
        update: function (t) {
          var i, gi2, bi, local, e, h;
          for (i = 0; i < 12; i++) {
            gi2 = Math.floor(i / 4); bi = i % 4;
            local = clamp((t - gi2 * 0.22) / 0.4 - bi * 0.10, 0, 1);
            e = ease(local);
            h = vals[i].v * maxH * e;
            bars[i].setAttribute("y", baseY - h);
            bars[i].setAttribute("height", h);
            vals[i].t.setAttribute("y", baseY - h - 8);
            vals[i].t.setAttribute("opacity", e);
            if (e > 0.05) vals[i].t.textContent = vals[i].v.toFixed(2);
          }
          for (i = 0; i < names.length; i++) names[i].setAttribute("opacity", ease((t - 0.60) / 0.25));
          counters.set([
            t > 0.42 ? "1.00" : "…",
            t > 0.64 ? "0.88" : "…",
            t > 0.86 ? "0.79" : "…"
          ]);
        }
      };
    }
  );

  /* ============ mount / player ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:14px 14px 10px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:" + C.ink + ";";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" }, root);
    TX(svg, 40, 54, "Recognizing action at a distance", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "30-pixel figures → blurred four-channel flow templates → k-NN labels, skeletons & synthesized actions", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg);
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 16px;border-radius:10px;border:1px solid " + C.line + ";background:" + color + ";color:#08121a;font-weight:700;font-size:15px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.35;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; };
    bPlay.onclick = function () { playing = !playing; last = 0; };
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();