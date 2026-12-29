/* Arbitrary Style Transfer in Real-time with Adaptive Instance Normalization
 * (Huang & Belongie - ICCV 2017):
 * style is channel-wise mean and variance of VGG features; AdaIN
 * transplants a style image's statistics onto whitened content
 * features and a decoder without normalization layers paints the
 * result in one forward pass - arbitrary unseen styles at 56 FPS.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/adain-iccv2017.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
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
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: why IN is style normalization (Fig. 1) ---------- */
  step("Why does IN work? It normalizes style away",
    "IN beats BN on original and contrast-normalized data - but nearly ties once training images share a style",
    function (g) {
      var panels = [
        { x: 40, t: "(a) original", bn: 262, inn: 300 },
        { x: 340, t: "(b) contrast-normalized", bn: 258, inn: 296 },
        { x: 640, t: "(c) style-normalized", bn: 270, inn: 276 }
      ];
      var TOP = 150;
      var curves = [], frames = [];
      panels.forEach(function (p, pi) {
        var fr = S("g", { opacity: 0 }, g);
        S("rect", { x: p.x, y: 128, width: 270, height: 200, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.4 }, fr);
        S("line", { x1: p.x + 18, y1: 140, x2: p.x + 18, y2: 314, stroke: C.dim, "stroke-width": 1.2 }, fr);
        S("line", { x1: p.x + 18, y1: 314, x2: p.x + 258, y2: 314, stroke: C.dim, "stroke-width": 1.2 }, fr);
        TX(fr, p.x + 135, 116, p.t, { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        frames.push(fr);
        var mk = function (asym, k, col) {
          var el = S("path", { d: "", fill: "none", stroke: col, "stroke-width": 2.6 }, g);
          curves.push({ el: el, x0: p.x + 18, asym: asym, k: k, a: 0.10 + pi * 0.05 });
        };
        mk(p.bn, 3.2, C.blue);
        mk(p.inn, 6.5, C.teal);
      });
      TX(g, 40, 372, "style loss (schematic of Fig. 1)", { "font-size": 13.5, fill: C.dim });
      S("line", { x1: 320, y1: 368, x2: 348, y2: 368, stroke: C.blue, "stroke-width": 3 }, g);
      TX(g, 354, 372, "BN", { "font-size": 13.5, fill: C.sub });
      S("line", { x1: 410, y1: 368, x2: 438, y2: 368, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, 444, 372, "IN", { "font-size": 13.5, fill: C.sub });
      var tk = TX(g, 480, 424, "IN's edge over BN nearly vanishes when training images already share a style - IN performs style normalization.",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 600, opacity: 0 });
      return {
        update: function (t) {
          for (var k = 0; k < frames.length; k++) frames[k].setAttribute("opacity", cl01(t * 4 - k * 0.22));
          tk.setAttribute("opacity", cl01((t - 0.75) / 0.15));
          for (var c = 0; c < curves.length; c++) {
            var cu = curves[c];
            var q = cl01((t - cu.a) / 0.7);
            cu.el.setAttribute("opacity", q > 0 ? 1 : 0);
            if (q <= 0) { cu.el.setAttribute("d", ""); continue; }
            var n = Math.max(2, Math.round(48 * q)), d = "";
            for (var i = 0; i <= n; i++) {
              var u = i / 48;
              var x = cu.x0 + 240 * u;
              var y = cu.asym + (TOP - cu.asym) * Math.exp(-cu.k * u);
              d += (i ? " L " : "M ") + x.toFixed(1) + " " + y.toFixed(1);
            }
            cu.el.setAttribute("d", d);
          }
        }
      };
    });

  /* ---------- scene 2: the pipeline (Fig. 2) ---------- */
  step("One pass: encode both, align statistics, decode",
    "Frozen VGG-19 encoders feed AdaIN; a decoder with no normalization layers inverts the result",
    function (g) {
      var box = function (x, y, w, h, l1, l2, c) {
        var r = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#182029", stroke: c || C.line, "stroke-width": 1.4 }, r);
        TX(r, x + w / 2, y + (l2 ? 25 : h / 2 + 5), l1, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        if (l2) TX(r, x + w / 2, y + 45, l2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        return r;
      };
      var arrow = function (x1, y1, x2, y2, c, dash) {
        var r = S("g", { opacity: 0 }, g);
        var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: c || C.sub, "stroke-width": 1.8 }, r);
        if (dash) ln.setAttribute("stroke-dasharray", "6 5");
        var dx = x2 - x1, dy = y2 - y1, n = Math.sqrt(dx * dx + dy * dy) || 1;
        dx /= n; dy /= n;
        S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * dx - 5 * dy) + "," + (y2 - 11 * dy + 5 * dx) + " " + (x2 - 11 * dx + 5 * dy) + "," + (y2 - 11 * dy - 5 * dx), fill: c || C.sub }, r);
        return r;
      };
      var A = box(40, 120, 150, 56, "content c", null);
      var B = box(40, 330, 150, 56, "style s", null, C.orange);
      var E1 = box(240, 120, 160, 56, "VGG-19 f", "frozen");
      var E2 = box(240, 330, 160, 56, "VGG-19 f", "frozen");
      var AD = box(460, 218, 190, 80, "AdaIN", "scale \u03c3(y), shift \u03bc(y)", C.teal);
      var DE = box(700, 226, 190, 64, "decoder g", "no norm layers", C.blue);
      var OUT = box(700, 352, 190, 56, "T(c, s)", null, C.teal);
      var LS = box(460, 352, 190, 64, "losses", "Lc (Eq. 12) + Ls (Eq. 13)");
      var ar = [
        arrow(190, 148, 238, 148), arrow(190, 358, 238, 358),
        arrow(400, 148, 470, 232), arrow(400, 358, 470, 284),
        arrow(650, 258, 698, 258, C.teal), arrow(795, 290, 795, 350),
        arrow(700, 384, 654, 386, C.sub, true), arrow(400, 372, 456, 380, C.sub, true)
      ];
      var tl = TX(g, 674, 246, "t", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      var parts = [A, B, E1, E2, AD, DE, OUT, LS].concat(ar).concat([tl]);
      return {
        update: function (t) {
          for (var k = 0; k < parts.length; k++) {
            parts[k].setAttribute("opacity", cl01(t * 3.0 - k * 0.075));
          }
        }
      };
    });

  /* ---------- scene 3: the AdaIN transform ---------- */
  step("AdaIN: keep the shape, swap the statistics",
    "Whiten content features per channel, then rescale and shift them with the style image's statistics",
    function (g) {
      var plots = [
        { y: 120, label: "content x   (\u03bc(x), \u03c3(x))", col: C.sub, mean: 0.34, fn: function (u) { return 0.34 + 0.30 * Math.sin(4 * Math.PI * u); } },
        { y: 240, label: "whitened   (x \u2212 \u03bc(x)) / \u03c3(x)", col: C.blue, mean: 0.45, fn: function (u) { return 0.45 + 0.28 * Math.sin(4 * Math.PI * u); } },
        { y: 360, label: "AdaIN output  \u2192 decoder g", col: C.teal, mean: 0.60, fn: function (u) { return 0.60 + 0.15 * Math.sin(4 * Math.PI * u); } }
      ];
      var PX = 60, PW = 300, PH = 80;
      var ymap = function (p, v) { return p.y + PH - 8 - v * (PH - 16); };
      var frames = [], curves = [];
      plots.forEach(function (p) {
        var fr = S("g", { opacity: 0 }, g);
        S("rect", { x: PX, y: p.y, width: PW, height: PH, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1.3 }, fr);
        TX(fr, PX + 10, p.y + 18, p.label, { "font-size": 12.5, fill: p.col });
        S("line", { x1: PX + 6, y1: ymap(p, p.mean), x2: PX + PW - 6, y2: ymap(p, p.mean), stroke: C.orange, "stroke-width": 1.1, "stroke-dasharray": "5 4", opacity: 0.75 }, fr);
        frames.push(fr);
        curves.push({ el: S("path", { d: "", fill: "none", stroke: p.col, "stroke-width": 2.4 }, g), p: p });
      });
      var a1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 210, y1: 204, x2: 210, y2: 234, stroke: C.sub, "stroke-width": 1.8 }, a1);
      S("polygon", { points: "210,238 205,228 215,228", fill: C.sub }, a1);
      TX(a1, 224, 226, "whiten", { "font-size": 12.5, fill: C.sub });
      var a2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 210, y1: 324, x2: 210, y2: 354, stroke: C.sub, "stroke-width": 1.8 }, a2);
      S("polygon", { points: "210,358 205,348 215,348", fill: C.sub }, a2);
      TX(a2, 224, 346, "\u00d7 \u03c3(y),  + \u03bc(y)", { "font-size": 12.5, fill: C.sub });
      var rx = 430;
      var r1 = TX(g, rx, 150, "AdaIN(x, y) = \u03c3(y) \u00b7 (x \u2212 \u03bc(x)) / \u03c3(x) + \u03bc(y)", { "font-size": 20, fill: C.ink, "font-weight": 700, opacity: 0 });
      var r2 = TX(g, rx, 200, "1. whiten content features per channel", { "font-size": 15, fill: C.sub, opacity: 0 });
      var r3 = TX(g, rx, 232, "2. rescale by the style's \u03c3(y)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var r4 = TX(g, rx, 264, "3. shift by the style's \u03bc(y)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var r5 = TX(g, rx, 316, "Oscillation (shape) survives; only the", { "font-size": 14, fill: C.dim, opacity: 0 });
      var r6 = TX(g, rx, 338, "channel statistics change \u2014 and those", { "font-size": 14, fill: C.dim, opacity: 0 });
      var r7 = TX(g, rx, 360, "statistics are what carry the style.", { "font-size": 14, fill: C.dim, opacity: 0 });
      var wins = [[0.04, 0.30], [0.32, 0.38], [0.40, 0.62], [0.64, 0.70], [0.72, 0.92]];
      var txts = [r1, r2, r3, r4, r5, r6, r7];
      return {
        update: function (t) {
          for (var k = 0; k < 3; k++) {
            frames[k].setAttribute("opacity", cl01((t - wins[k][0]) / 0.06));
            var cu = curves[k];
            var q = cl01((t - wins[k][0]) / (wins[k][1] - wins[k][0]));
            cu.el.setAttribute("opacity", q > 0 ? 1 : 0);
            if (q <= 0) { cu.el.setAttribute("d", ""); continue; }
            var n = Math.max(2, Math.round(60 * q)), d = "";
            for (var i = 0; i <= n; i++) {
              var u = i / 60;
              d += (i ? " L " : "M ") + (PX + 6 + u * (PW - 12)).toFixed(1) + " " + ymap(cu.p, cu.p.fn(u)).toFixed(1);
            }
            cu.el.setAttribute("d", d);
          }
          a1.setAttribute("opacity", cl01((t - wins[1][0]) / 0.05));
          a2.setAttribute("opacity", cl01((t - wins[3][0]) / 0.05));
          for (var j = 0; j < txts.length; j++) txts[j].setAttribute("opacity", cl01(t * 2.2 - j * 0.16));
        }
      };
    });
  /* ---------- scene 4: training ---------- */
  step("Training: one decoder, two losses, no shortcuts",
    "The encoder stays frozen; the decoder learns to invert AdaIN outputs under content and style losses",
    function (g) {
      var cards = [
        { x: 50, y: 118, t: "Frozen: VGG-19 encoder f", s: "no encoder parameters are trained" },
        { x: 490, y: 118, t: "Trained: decoder g only", s: "mirrored convs \u00b7 up-sampling \u00b7 reflection padding" },
        { x: 50, y: 244, t: "Loss:  L = Lc + \u03bb \u00b7 Ls", s: "Lc inverts target t (Eq. 12); Ls matches \u03bc, \u03c3 of relu1_1..4_1 (Eq. 13)" },
        { x: 490, y: 244, t: "Data: \u224880k + \u224880k pairs", s: "MS-COCO + WikiArt \u00b7 Adam \u00b7 batch 8 \u00b7 crop 256\u00d7256" }
      ];
      var parts = [];
      cards.forEach(function (cd) {
        var fr = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x, y: cd.y, width: 420, height: 104, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, fr);
        TX(fr, cd.x + 20, cd.y + 40, cd.t, { "font-size": 16, fill: C.ink, "font-weight": 700 });
        TX(fr, cd.x + 20, cd.y + 70, cd.s, { "font-size": 12.5, fill: C.dim });
        parts.push(fr);
      });
      var bn = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 372, width: 860, height: 72, rx: 8, fill: "#182029", stroke: C.orange, "stroke-width": 1.6 }, bn);
      TX(bn, 480, 402, "Decoder normalization: NONE - BN or IN would re-normalize away the injected style",
        { "font-size": 15.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      TX(bn, 480, 428, "ablated in Fig. 5: a BN decoder is worse, an IN decoder especially poor",
        { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      parts.push(bn);
      return {
        update: function (t) {
          for (var k = 0; k < parts.length; k++) parts[k].setAttribute("opacity", cl01(t * 3.4 - k * 0.2));
        }
      };
    });

  /* ---------- scene 5: ablations (Fig. 5) ---------- */
  step("Two design choices carry the method",
    "Fuse with AdaIN statistics, and keep normalization out of the decoder",
    function (g) {
      var rows = [
        { t: "Enc-AdaIN-Dec (ours)", v: "best content + style quality - the chosen design", ok: 1 },
        { t: "Enc-Concat-Dec", v: "style contours leak into the output; fails the content loss", ok: 0, c: C.orange },
        { t: "Enc-AdaIN-BNDec", v: "BN in the decoder re-normalizes the style away", ok: 0, c: C.blue },
        { t: "Enc-AdaIN-INDec", v: "especially poor - IN erases the injected statistics", ok: 0, c: C.red }
      ];
      var parts = [];
      rows.forEach(function (r, i) {
        var y = 128 + i * 80;
        var fr = S("g", { opacity: 0 }, g);
        S("rect", { x: 60, y: y, width: 840, height: 62, rx: 8, fill: "#182029", stroke: r.ok ? C.teal : C.line, "stroke-width": r.ok ? 1.8 : 1.3 }, fr);
        S("rect", { x: 60, y: y, width: 6, height: 62, rx: 3, fill: r.ok ? C.teal : r.c }, fr);
        TX(fr, 90, y + 26, r.t, { "font-size": 16, fill: C.ink, "font-weight": 700 });
        TX(fr, 90, y + 49, r.v, { "font-size": 13.5, fill: C.sub });
        TX(fr, 872, y + 40, r.ok ? "\u2713" : "\u2715", { "font-size": 24, fill: r.ok ? C.teal : C.red, "text-anchor": "middle", "font-weight": 700 });
        parts.push(fr);
      });
      TX(g, 480, 458, "Figs. 5-6 ablations: fusion method and decoder normalization", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < parts.length; k++) parts[k].setAttribute("opacity", cl01(t * 3.6 - k * 0.22));
        }
      };
    });

  /* ---------- scene 6: headline speed (Table 1) ---------- */
  step("Arbitrary styles, real time",
    "Table 1: per-image transfer time at 256px on a Pascal Titan X (log scale, seconds)",
    function (g) {
      var data = [
        ["Gatys et al.", 14.17, C.dim, "14.17 s"],
        ["Chen and Schmidt", 0.171, C.dim, "0.171 s"],
        ["Ulyanov et al.", 0.011, C.dim, "0.011 s"],
        ["Dumoulin et al.", 0.011, C.dim, "0.011 s"],
        ["AdaIN (ours)", 0.018, C.teal, "0.018 s"]
      ];
      var X0 = 250, MW = 380;
      var lo = Math.log(0.008), hi = Math.log(20);
      var wof = function (v) { return (Math.log(v) - lo) / (hi - lo) * MW; };
      var bars = [], labs = [];
      data.forEach(function (d, i) {
        var y = 148 + i * 56;
        TX(g, X0 - 14, y + 5, d[0], { "font-size": 14, fill: i === 4 ? C.ink : C.sub, "text-anchor": "end", "font-weight": i === 4 ? 700 : 400 });
        bars.push(S("rect", { x: X0, y: y - 13, width: 0, height: 26, rx: 4, fill: d[2] }, g));
        labs.push(TX(g, X0 + 10, y + 5, d[3], { "font-size": 13.5, fill: i === 4 ? C.teal : C.sub, "font-weight": 700, opacity: 0 }));
      });
      var note = TX(g, X0 + wof(0.018) + 14, 148 + 4 * 56 + 24, "0.027 s incl. style encoding", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      TX(g, 40, 440, "fixed-set methods support only 1 style (Ulyanov) or 32 (Dumoulin); AdaIN supports \u221e", { "font-size": 13.5, fill: C.dim });
      var cards = [["56 FPS", "@ 256\u00d7256, excl. style enc."], ["15 FPS", "@ 512\u00d7512"], ["\u221e styles", "arbitrary, no retraining"]];
      var cparts = [];
      cards.forEach(function (cd, i) {
        var fr = S("g", { opacity: 0 }, g);
        var y = 148 + i * 84;
        S("rect", { x: 730, y: y - 24, width: 190, height: 70, rx: 8, fill: "#182029", stroke: i === 2 ? C.teal : C.line, "stroke-width": 1.4 }, fr);
        TX(fr, 825, y + 4, cd[0], { "font-size": 24, fill: i === 2 ? C.teal : C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(fr, 825, y + 30, cd[1], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        cparts.push(fr);
      });
      return {
        update: function (t) {
          var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          for (var k = 0; k < bars.length; k++) {
            var q = cl01(e * 1.6 - k * 0.12);
            bars[k].setAttribute("width", Math.max(0, wof(data[k][1]) * q));
            labs[k].setAttribute("opacity", q > 0.95 ? 1 : 0);
            labs[k].setAttribute("x", X0 + wof(data[k][1]) * q + 10);
          }
          note.setAttribute("opacity", cl01((t - 0.8) / 0.1));
          for (var j = 0; j < cparts.length; j++) cparts[j].setAttribute("opacity", cl01(t * 3 - j * 0.25));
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
TX(svg, 40, 54, "Arbitrary Style Transfer in Real-time with Adaptive Instance Normalization", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Huang & Belongie - ICCV 2017 - style is channel-wise mean and variance: align them and one pass restyles any image", { "font-size": 15, fill: C.sub });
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
