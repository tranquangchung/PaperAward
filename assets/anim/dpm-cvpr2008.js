/* DPM (CVPR 2008) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dpm-cvpr2008.js"></script>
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
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ================= Scene 1: HOG pyramid ================= */
  step("Scene 1: Every image level becomes a HOG pyramid — 8×8 cells vote gradient direction into 9 bins, normalized over 2×2 blocks: 36 numbers per cell.",
    "8x8 cells, 9 bins, 36 dims per cell after 2x2 block norm",
    function (g) {
      var rnd = mulberry32(11);
      /* left: image pyramid */
      TX(g, 70, 128, "Image pyramid", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var levels = [], i;
      for (i = 0; i < 4; i++) {
        var w = 210 - i * 42, h = w * 0.62, x = 70 + i * 14, y = 150 + i * 74;
        var r = S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: "#182230", stroke: C.blue, "stroke-width": 1.5 }, g);
        var t = TX(g, x + w + 12, y + h / 2 + 5, "level " + i, { "font-size": 14, fill: C.dim });
        levels.push({ r: r, t: t });
      }
      /* middle arrow */
      var arrow = S("path", { d: "M 330 260 L 400 260", stroke: C.teal, "stroke-width": 3, fill: "none", "marker-end": "" }, g);
      var arrowTx = TX(g, 365, 244, "HOG", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* right: HOG cell grid with orientation strokes */
      TX(g, 440, 128, "HOG cells (8×8 px)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var cells = [], cx, cy, gx, gy;
      for (gy = 0; gy < 4; gy++) for (gx = 0; gx < 7; gx++) {
        cx = 440 + gx * 42; cy = 150 + gy * 42;
        var box = S("rect", { x: cx, y: cy, width: 38, height: 38, rx: 3, fill: "#101823", stroke: C.line }, g);
        var strokes = [];
        for (i = 0; i < 5; i++) {
          var ang = rnd() * Math.PI, len = 8 + rnd() * 8;
          var mx = cx + 19 + (rnd() - 0.5) * 14, my = cy + 19 + (rnd() - 0.5) * 14;
          strokes.push(S("line", {
            x1: mx - Math.cos(ang) * len / 2, y1: my - Math.sin(ang) * len / 2,
            x2: mx + Math.cos(ang) * len / 2, y2: my + Math.sin(ang) * len / 2,
            stroke: C.orange, "stroke-width": 1.6, "stroke-linecap": "round"
          }, g));
        }
        cells.push({ box: box, strokes: strokes });
      }
      TX(g, 440, 350, "9 orientation bins per cell; biggest-gradient color channel wins", { "font-size": 15, fill: C.sub });
      TX(g, 440, 376, "2×2 block normalization → 9 × 4 = 36 numbers per cell", { "font-size": 15, fill: C.teal });
      TX(g, 70, 452, "Root filter scores coarse levels; part filters score fine levels (cells half the size).", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var i2, k;
          for (i2 = 0; i2 < 4; i2++) {
            var p = seg(t, i2 * 0.06, i2 * 0.06 + 0.18);
            levels[i2].r.setAttribute("opacity", p);
            levels[i2].t.setAttribute("opacity", p);
          }
          var ap = seg(t, 0.25, 0.4);
          arrow.setAttribute("opacity", ap); arrowTx.setAttribute("opacity", ap);
          for (i2 = 0; i2 < cells.length; i2++) {
            var cp = seg(t, 0.3 + (i2 % 28) * 0.012, 0.3 + (i2 % 28) * 0.012 + 0.15);
            cells[i2].box.setAttribute("opacity", cp);
            for (k = 0; k < cells[i2].strokes.length; k++) cells[i2].strokes[k].setAttribute("opacity", cp);
          }
        }
      };
    });

  /* ================= Scene 2: root + deformable parts ================= */
  step("Scene 2: One rigid root filter covers the object; six part filters live two pyramid levels down (double resolution) inside placement boxes with a quadratic cost.",
    "Score = filters + quadratic placement costs; parts at 2x res",
    function (g) {
      /* left: root filter over a detection window */
      TX(g, 70, 128, "Detection window", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var win = S("rect", { x: 80, y: 150, width: 190, height: 250, rx: 6, fill: "#182230", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 175, 424, "Root filter F0 — rigid, coarse cells", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* right: part model demo */
      TX(g, 420, 128, "One part: placement box + quadratic cost", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var boxR = S("rect", { x: 440, y: 160, width: 240, height: 170, rx: 6, fill: "none", stroke: C.dim, "stroke-dasharray": "6 5", "stroke-width": 1.5 }, g);
      var centerTx = TX(g, 560, 356, "allowable box (v, s): normalized offset in [-1, 1]", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var part = S("rect", { x: 536, y: 222, width: 48, height: 44, rx: 4, fill: "#123528", stroke: C.teal, "stroke-width": 2 }, g);
      var partTx = TX(g, 560, 250, "part", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var ghost = S("rect", { x: 536, y: 222, width: 48, height: 44, rx: 4, fill: "none", stroke: C.dim, "stroke-dasharray": "4 4", "stroke-width": 1.5, opacity: 0 }, g);
      var ghostTx = TX(g, 560, 214, "ideal (v)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* cost readout */
      var costTx = TX(g, 440, 400, "", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(g, 440, 428, "cost = a·(x~, y~) + b·(x~², y~²),  b = −(1, 1)", { "font-size": 15, fill: C.sub });
      /* six parts around a mini root */
      var mini = S("g", { opacity: 0 }, g);
      var mRoot = S("rect", { x: 760, y: 170, width: 120, height: 190, rx: 6, fill: "#182230", stroke: C.blue, "stroke-width": 1.5 }, mini);
      TX(mini, 820, 388, "root + 6 parts", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var pp = [[820, 150], [770, 235], [870, 235], [790, 320], [850, 320], [820, 250]];
      var pl = [], i;
      for (i = 0; i < 6; i++) {
        var ln = S("line", { x1: 820, y1: 265, x2: pp[i][0], y2: pp[i][1], stroke: C.line, "stroke-width": 1.5 }, mini);
        var pr = S("circle", { cx: pp[i][0], cy: pp[i][1], r: 13, fill: "#123528", stroke: C.teal, "stroke-width": 1.5 }, mini);
        pl.push({ ln: ln, pr: pr });
      }
      TX(g, 70, 460, "Every model in the paper: 1 root + 6 parts. Negative b makes centered placement free, sprawl expensive.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          win.setAttribute("opacity", seg(t, 0, 0.15));
          var pp2 = seg(t, 0.15, 0.3);
          boxR.setAttribute("opacity", pp2); centerTx.setAttribute("opacity", pp2);
          /* part slides from center to displaced corner */
          var px = lerp(536, 620, seg(t, 0.45, 0.65)), py = lerp(222, 180, seg(t, 0.45, 0.65));
          part.setAttribute("x", px); part.setAttribute("y", py);
          partTx.setAttribute("x", px + 24); partTx.setAttribute("y", py + 28);
          ghost.setAttribute("opacity", seg(t, 0.4, 0.5)); ghostTx.setAttribute("opacity", seg(t, 0.4, 0.5));
          var off = Math.hypot((px - 536) / 84, (py - 222) / 85); /* normalized 0..1 */
          var cost = -(off * off);
          costTx.textContent = off < 0.02 ? "at center: cost = 0" : "offset² = " + (off * off).toFixed(2) + "  →  cost = " + cost.toFixed(2);
          costTx.setAttribute("fill", off < 0.02 ? C.teal : C.red);
          var mp = seg(t, 0.7, 0.85);
          mini.setAttribute("opacity", mp);
          for (var i2 = 0; i2 < 6; i2++) {
            var lp = seg(t, 0.72 + i2 * 0.02, 0.8 + i2 * 0.02);
            pl[i2].ln.setAttribute("opacity", lp); pl[i2].pr.setAttribute("opacity", lp);
          }
        }
      };
    });
  /* ================= Scene 3: latent SVM coordinate descent ================= */
  step("Scene 3: Training from boxes only. Part positions are latent: assign each positive its best placement, retrain the convex SVM on the labels, repeat.",
    "Fix latents -> convex SVM; retrain; repeat 10 times",
    function (g) {
      /* left: bounding box with latent placements settling inside */
      TX(g, 70, 128, "One positive example", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var lab = S("rect", { x: 90, y: 160, width: 200, height: 240, rx: 6, fill: "none", stroke: C.orange, "stroke-dasharray": "7 5", "stroke-width": 2 }, g);
      var winR = S("rect", { x: 100, y: 175, width: 180, height: 215, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 190, 428, "dashed: given box   solid: detection window (latent)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* part dots that jitter then settle */
      var dots = [], tgt = [[190, 185], [130, 250], [250, 250], [150, 350], [230, 350], [190, 300]];
      var rnd = mulberry32(23), i;
      for (i = 0; i < 6; i++) {
        dots.push({
          el: S("circle", { cx: 190, cy: 280, r: 9, fill: C.teal, opacity: 0 }, g),
          sx: 120 + rnd() * 140, sy: 190 + rnd() * 190, tx: tgt[i][0], ty: tgt[i][1]
        });
      }
      /* right: the two-step loop */
      TX(g, 470, 128, "Semi-convex coordinate descent", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var b1 = S("rect", { x: 430, y: 155, width: 300, height: 64, rx: 8, fill: C.panel, stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 445, 182, "Step 1  latent labels", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 445, 205, "zᵢ = argmax β·Φ(xᵢ, z)  over allowed z", { "font-size": 14, fill: C.sub });
      var b2 = S("rect", { x: 430, y: 265, width: 300, height: 64, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 445, 292, "Step 2  convex SVM retrain", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 445, 315, "SVMLight on triples ⟨Φ(xᵢ,zᵢ), yᵢ⟩", { "font-size": 14, fill: C.sub });
      var loopA = S("path", { d: "M 740 187 Q 800 187 800 240 Q 800 297 740 297", stroke: C.dim, "stroke-width": 2, fill: "none" }, g);
      var loopTx = TX(g, 812, 246, "×10", { "font-size": 16, "font-weight": 700, fill: C.dim });
      /* objective decreasing bars */
      TX(g, 430, 372, "Objective  λ‖β‖² + Σ max(0, 1 − y·f)  never increases:", { "font-size": 15, fill: C.sub });
      var bars = [], vals = [1.0, 0.72, 0.55, 0.42, 0.33];
      for (i = 0; i < 5; i++) {
        bars.push(S("rect", { x: 440 + i * 62, y: 460 - vals[i] * 70, width: 40, height: vals[i] * 70, rx: 3, fill: i === 4 ? C.teal : "#2b6cb0", opacity: 0 }, g));
      }
      S("line", { x1: 430, y1: 462, x2: 770, y2: 462, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 782, 466, "iters", { "font-size": 13, fill: C.dim });
      TX(g, 70, 462, "Each round improves Eq. (3) or stops.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          lab.setAttribute("opacity", seg(t, 0, 0.12));
          var settle = seg(t, 0.25, 0.55);
          for (var i = 0; i < 6; i++) {
            var d = dots[i], dp = seg(t, 0.1 + i * 0.03, 0.3 + i * 0.03);
            d.el.setAttribute("opacity", dp);
            d.el.setAttribute("cx", lerp(d.sx, d.tx, settle));
            d.el.setAttribute("cy", lerp(d.sy, d.ty, settle));
          }
          winR.setAttribute("opacity", seg(t, 0.5, 0.65));
          var p1 = seg(t, 0.35, 0.5);
          b1.setAttribute("opacity", p1);
          var p2 = seg(t, 0.5, 0.65);
          b2.setAttribute("opacity", p2);
          loopA.setAttribute("opacity", seg(t, 0.6, 0.72)); loopTx.setAttribute("opacity", seg(t, 0.6, 0.72));
          for (var k = 0; k < 5; k++) bars[k].setAttribute("opacity", seg(t, 0.65 + k * 0.06, 0.72 + k * 0.06));
        }
      };
    });

  /* ================= Scene 4: hard-negative mining ================= */
  step("Scene 4: Hard-negative mining keeps only examples with margin ≤ 1 in a cache; Theorems 1–3 guarantee the cache converges to the full-data optimum.",
    "Only margin violators M(beta, D) can change the optimal model",
    function (g) {
      TX(g, 70, 128, "Examples sorted by margin  y·fβ(x)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      /* margin axis */
      S("line", { x1: 80, y1: 230, x2: 620, y2: 230, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 350, y1: 200, x2: 350, y2: 260, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      TX(g, 350, 190, "margin = 1", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g, 90, 282, "hard: misclassified or inside margin", { "font-size": 14, fill: C.red });
      TX(g, 430, 282, "easy: margin > 1, ignored", { "font-size": 14, fill: C.dim });
      var rnd = mulberry32(31), dots = [], i;
      for (i = 0; i < 26; i++) {
        var hard = i < 10;
        var x = hard ? 95 + rnd() * 240 : 370 + rnd() * 235;
        var y = 230 + (rnd() - 0.5) * 44;
        dots.push({ el: S("circle", { cx: x, cy: y, r: 7, fill: hard ? C.red : "#3a4652", opacity: 0 }, g), hard: hard, x: x, y: y });
      }
      /* cache box on the right */
      var cache = S("rect", { x: 680, y: 150, width: 210, height: 160, rx: 8, fill: C.panel, stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 785, 178, "Cache C", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 785, 202, "|C| ≤ L (memory)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var cached = [];
      for (i = 0; i < 10; i++) {
        cached.push(S("circle", { cx: 710 + (i % 5) * 38, cy: 240 + Math.floor(i / 5) * 40, r: 8, fill: C.red, opacity: 0 }, g));
      }
      var eqTx = TX(g, 785, 340, "M(β, D) = { ⟨x,y⟩ ∈ D : y·fβ(x) ≤ 1 }", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      /* theorem chips */
      var chips = [
        "T1: β*(D) depends only on M(β*(D), D)",
        "T2: β*(M(β, D)) = β  (mined fixed point)",
        "T3: |C| < L  →  finite-time convergence"
      ];
      var chipEls = [];
      for (i = 0; i < 3; i++) {
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: 80, y: 372 + i * 38, width: 560, height: 30, rx: 6, fill: "#12233a", stroke: C.blue, "stroke-width": 1 }, cg);
        TX(cg, 96, 393 + i * 38, chips[i], { "font-size": 15, fill: C.blue });
        chipEls.push(cg);
      }
      TX(g, 680, 400, "Shrink C to M(β, C),", { "font-size": 15, fill: C.sub });
      TX(g, 680, 424, "regrow from M(β, D).", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var i;
          for (i = 0; i < dots.length; i++) {
            var d = dots[i];
            var p = seg(t, 0.05 + (i % 13) * 0.02, 0.15 + (i % 13) * 0.02);
            d.el.setAttribute("opacity", p * (d.hard ? 1 : 0.55));
            if (d.hard) {
              var fly = seg(t, 0.4 + (i % 10) * 0.02, 0.55 + (i % 10) * 0.02);
              d.el.setAttribute("cx", lerp(d.x, 710 + (i % 5) * 38, fly));
              d.el.setAttribute("cy", lerp(d.y, 240 + Math.floor((i % 10) / 5) * 40, fly));
              cached[i].setAttribute("opacity", fly);
              d.el.setAttribute("opacity", p * (1 - fly * 0.999));
            }
          }
          cache.setAttribute("opacity", seg(t, 0.3, 0.45));
          eqTx.setAttribute("opacity", seg(t, 0.3, 0.45));
          for (i = 0; i < 3; i++) chipEls[i].setAttribute("opacity", seg(t, 0.6 + i * 0.1, 0.7 + i * 0.1));
        }
      };
    });
  /* ================= Scene 5: headline results ================= */
  step("Scene 5: Headline: latent placement + parts double the prior best on VOC 2006 person (.34 vs .19), and the system ranks first in 10 of 20 VOC 2007 classes.",
    "VOC 2006 person: .18 -> .34 AP; 1st in 10/20 VOC 2007 classes",
    function (g) {
      TX(g, 70, 128, "VOC 2006 person — average precision", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var base = 440, scale = 650; /* px per AP unit */
      var defs = [
        { v: 0.18, lab: "Root", c: "#2b6cb0" },
        { v: 0.24, lab: "Root + Latent", c: "#3f8ad6" },
        { v: 0.29, lab: "Parts + Latent", c: C.teal },
        { v: 0.34, lab: "Root + Parts\n+ Latent", c: C.orange }
      ];
      var bars = [], vals = [], labs = [], i;
      for (i = 0; i < 4; i++) {
        var x = 90 + i * 130, h = defs[i].v * scale;
        bars.push(S("rect", { x: x, y: base, width: 92, height: 0, rx: 4, fill: defs[i].c }, g));
        vals.push(TX(g, x + 46, base - 10, "", { "font-size": 20, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle", opacity: 0 }));
        var lines = defs[i].lab.split("\n");
        for (var k = 0; k < lines.length; k++) labs.push(TX(g, x + 46, base + 24 + k * 18, lines[k], { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));
      }
      S("line", { x1: 70, y1: base, x2: 620, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var prevY = base - 0.19 * scale;
      var prevLn = S("line", { x1: 70, y1: prevY, x2: 70, y2: prevY, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      var prevTx = TX(g, 582, prevY + 5, "prior best .19", { "font-size": 14, fill: C.red, opacity: 0 });
      /* right: VOC 2007 standing */
      var rg = S("g", { opacity: 0 }, g);
      S("rect", { x: 680, y: 150, width: 220, height: 250, rx: 10, fill: C.panel, stroke: C.orange, "stroke-width": 1.5 }, rg);
      TX(rg, 790, 205, "10 / 20", { "font-size": 44, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(rg, 790, 235, "VOC 2007 classes ranked 1st", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var chips = ["bicycle .411", "car .396", "bus .349", "tv .336", "person .267"];
      for (i = 0; i < 5; i++) {
        S("rect", { x: 706, y: 256 + i * 28, width: 168, height: 22, rx: 11, fill: "#1a2432", stroke: C.line }, rg);
        TX(rg, 790, 272 + i * 28, chips[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 70, 486, "Every component pays: latent helps even the rigid root.", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            var p = seg(t, 0.05 + i * 0.12, 0.2 + i * 0.12);
            var h = defs[i].v * scale * p;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vals[i].setAttribute("opacity", p);
            vals[i].setAttribute("y", base - h - 10);
            vals[i].textContent = (defs[i].v).toFixed(2).replace("0.", ".");
          }
          var lp = seg(t, 0.55, 0.7);
          prevLn.setAttribute("x2", lerp(70, 576, lp));
          prevTx.setAttribute("opacity", seg(t, 0.65, 0.78));
          rg.setAttribute("opacity", seg(t, 0.72, 0.9));
        }
      };
    });

  /* ================= mount ================= */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DPM: deformable parts, trained discriminatively", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Root filter + 6 parts, a latent SVM that is convex once placements are fixed, and hard-negative mining with theorems.",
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