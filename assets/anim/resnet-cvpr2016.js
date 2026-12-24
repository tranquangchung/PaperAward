/* ResNet: learn the shortcut, go deep — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/resnet-cvpr2016.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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

  step("In 2015, going deeper made image nets WORSE — and it was not overfitting.",
    "ImageNet val top-1 error (%), 10-crop testing — lower is better",
    function (g) {
      TX(g, 480, 124, "Deeper ≠ better: training error itself rose with depth", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var bars = [
        { x: 220, e: 27.94, lab: "plain-18", c: C.blue },
        { x: 480, e: 28.07, lab: "VGG-16", c: C.dim },
        { x: 740, e: 28.54, lab: "plain-34", c: C.red }
      ];
      var els = [], i;
      for (i = 0; i < bars.length; i++) {
        var b = bars[i], h = (b.e - 26) * 73;
        els.push(S("rect", { x: b.x - 45, y: 380, width: 90, height: 0, rx: 4, fill: b.c, opacity: 0.9 }, g));
        els.push(TX(g, b.x, 380 - h - 10, b.e.toFixed(2) + "%", { "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: b.c, opacity: 0 }));
        els.push(TX(g, b.x, 404, b.lab, { "text-anchor": "middle", "font-size": 16, fill: C.ink, opacity: 0 }));
      }
      var badge = TX(g, 480, 158, "training error rose too — the optimisation breaks, memorisation is not the issue", { "text-anchor": "middle", "font-size": 15, fill: C.red, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "layers: 18 → 34" },
        { x: 480, c: C.red, label: "plain-34 top-1 error" },
        { x: 780, c: C.red, label: "verdict" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp((t - k * 0.2) / 0.25, 0, 1)), h = (bars[k].e - 26) * 73 * e;
            els[k * 3].setAttribute("height", h);
            els[k * 3].setAttribute("y", 380 - h);
            els[k * 3 + 1].setAttribute("opacity", e);
            els[k * 3 + 2].setAttribute("opacity", e);
          }
          badge.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          ctr.set([
            ease(clamp(t / 0.25, 0, 1)) > 0.9 ? "18 → 34" : "…",
            (27.94 + 0.6 * ease(clamp((t - 0.4) / 0.25, 0, 1))).toFixed(2),
            ease(clamp((t - 0.7) / 0.2, 0, 1)) > 0.9 ? "worse" : "…"
          ]);
        }
      };
    });

  step("The fix: each block learns a small correction F(x) and adds its input back — for free.",
    "shortcut = identity: zero parameters, zero extra compute",
    function (g) {
      TX(g, 480, 124, "One toy block: input x = 5, the convs learn F(x) = 1, output y = 6", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      /* input node */
      S("circle", { cx: 110, cy: 270, r: 28, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 110, 278, "x", { "text-anchor": "middle", "font-size": 24, "font-weight": 800, fill: C.blue });
      TX(g, 110, 330, "x = 5", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      /* upper path: F(x) */
      S("path", { d: "M138 258 L220 210 L480 210 L632 258", fill: "none", stroke: C.line, "stroke-width": 2.5 }, g);
      S("rect", { x: 230, y: 168, width: 240, height: 84, rx: 10, fill: "#131a22", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 350, 202, "F(x) = two 3×3 convs", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 350, 228, "the learned correction", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      /* lower path: identity */
      S("line", { x1: 138, y1: 284, x2: 632, y2: 284, stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 385, 306, "identity shortcut — 0 params", { "text-anchor": "middle", "font-size": 15, fill: C.teal });
      /* adder + output */
      S("circle", { cx: 662, cy: 270, r: 26, fill: "#131a22", stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, 662, 280, "+", { "text-anchor": "middle", "font-size": 30, "font-weight": 800, fill: C.ink });
      S("line", { x1: 688, y1: 270, x2: 730, y2: 270, stroke: C.line, "stroke-width": 2.5 }, g);
      var ytx = TX(g, 830, 284, "y = 6", { "text-anchor": "middle", "font-size": 34, "font-weight": 800, fill: C.teal, opacity: 0 });
      var fx = TX(g, 830, 216, "F(x) = 1", { "text-anchor": "middle", "font-size": 18, fill: C.orange, opacity: 0 });
      var fml = TX(g, 480, 390, "y = F(x) + x   →   6 = 1 + 5", { "text-anchor": "middle", "font-size": 22, "font-weight": 700, fill: C.ink, opacity: 0 });
      /* travelling dots */
      var d1 = S("circle", { cx: 138, cy: 258, r: 7, fill: C.orange, opacity: 0 }, g);
      var d2 = S("circle", { cx: 138, cy: 284, r: 7, fill: C.teal, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "input x" },
        { x: 480, c: C.orange, label: "correction F(x)" },
        { x: 780, c: C.teal, label: "output y = F + x" }
      ]);
      function pathAt(p, e) { /* along the two-segment upper path */
        if (e < 0.33) return [138 + (220 - 138) * (e / 0.33), 258 + (210 - 258) * (e / 0.33)];
        if (e < 0.72) return [220 + (480 - 220) * ((e - 0.33) / 0.39), 210];
        return [480 + (632 - 480) * ((e - 0.72) / 0.28), 210 + (258 - 210) * ((e - 0.72) / 0.28)];
      }
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.7, 0, 1));
          d1.setAttribute("opacity", t < 0.72 ? 1 : 0);
          d2.setAttribute("opacity", t < 0.72 ? 1 : 0);
          var p = pathAt(0, e);
          d1.setAttribute("cx", p[0]); d1.setAttribute("cy", p[1]);
          d2.setAttribute("cx", 138 + (632 - 138) * e);
          fx.setAttribute("opacity", ease(clamp((t - 0.4) / 0.15, 0, 1)));
          ytx.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          fml.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set(["5", ease(clamp(t / 0.5, 0, 1)) > 0.8 ? "+1" : "…", ease(clamp((t - 0.6) / 0.2, 0, 1)) > 0.8 ? "6" : "…"]);
        }
      };
    });

  step("'Do nothing' becomes trivial: a block that should pass its input through just learns F ≈ 0.",
    "a plain block must learn the exact identity map — that is the hard part shortcuts remove",
    function (g) {
      TX(g, 480, 124, "Stacked bars: the blue part is x = 5 (always passed through), the teal part is F(x)", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var grp = [
        { x: 220, F: 1, ttl: "learn a correction", y: "y = 6" },
        { x: 480, F: 0.3, ttl: "shrinking…", y: "y = 5.3" },
        { x: 480 + 260, F: 0, ttl: "do nothing", y: "y = x" }
      ];
      var els = [], i;
      for (i = 0; i < grp.length; i++) {
        var gr = grp[i];
        els.push(S("rect", { x: gr.x - 45, y: 240, width: 90, height: 150, rx: 4, fill: C.blue, opacity: 0.9 }, g));
        els.push(S("rect", { x: gr.x - 45, y: 240, width: 90, height: 0, rx: 4, fill: C.teal, opacity: 0.9 }, g));
        els.push(TX(g, gr.x, 404, gr.ttl, { "text-anchor": "middle", "font-size": 16, fill: C.ink, opacity: 0 }));
        els.push(TX(g, gr.x, 390, "", { "text-anchor": "middle", "font-size": 15, fill: C.dim, opacity: 0 }));
      }
      var ylab = [], flab = [];
      for (i = 0; i < grp.length; i++) {
        ylab.push(TX(g, grp[i].x, 222, grp[i].y, { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: C.teal, opacity: 0 }));
        flab.push(TX(g, grp[i].x + 62, 0, "F = " + grp[i].F, { "font-size": 15, fill: C.teal, opacity: 0 }));
      }
      var note = TX(g, 480, 164, "x = 5 is copied, never recomputed", { "text-anchor": "middle", "font-size": 15, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "F(x) shrinks toward" },
        { x: 480, c: C.ink, label: "identity is" },
        { x: 780, c: C.orange, label: "extra params needed" }
      ]);
      return {
        update: function (t) {
          var hs = [1, 0.3, 0], i2;
          for (i2 = 0; i2 < 3; i2++) {
            var e = ease(clamp((t - i2 * 0.22) / 0.22, 0, 1));
            var h = 30 * hs[i2] * e;
            els[i2 * 4 + 1].setAttribute("height", Math.max(h, 0.001));
            els[i2 * 4 + 1].setAttribute("y", 240 - h);
            els[i2 * 4 + 2].setAttribute("opacity", e);
            els[i2 * 4 + 3].setAttribute("opacity", 0);
            ylab[i2].setAttribute("opacity", e);
            ylab[i2].setAttribute("y", 240 - h - 12);
            flab[i2].setAttribute("opacity", e);
            flab[i2].setAttribute("y", 240 - h + 6);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set([
            ease(clamp((t - 0.3) / 0.3, 0, 1)) > 0.8 ? "0" : "…",
            ease(clamp((t - 0.55) / 0.2, 0, 1)) > 0.8 ? "y = x" : "…",
            ease(clamp((t - 0.7) / 0.2, 0, 1)) > 0.8 ? "0" : "…"
          ]);
        }
      };
    });
  step("The architecture is a pyramid: shrink the map, double the channels, grow depth inside each stage.",
    "ResNet-50: stem 7×7 stride 2 + max-pool, then four stages with {3,4,6,3} × {1,2,3,1} blocks",
    function (g) {
      TX(g, 330, 132, "224 × 224 input → stem → 56 × 56", { "text-anchor": "middle", "font-size": 17, fill: C.sub });
      var st = [
        { x: 140, s: 150, lab: "56×56 · 64 ch" },
        { x: 305, s: 112, lab: "28×28 · 128" },
        { x: 440, s: 82, lab: "14×14 · 256" },
        { x: 545, s: 56, lab: "7×7 · 512" }
      ];
      var els = [], i;
      for (i = 0; i < st.length; i++) {
        var s0 = st[i], top = 260 - s0.s / 2;
        els.push(S("rect", { x: s0.x - s0.s / 2, y: top, width: s0.s, height: s0.s, rx: 6, fill: "#16202b", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
        els.push(TX(g, s0.x, top + s0.s / 2 + 5, "conv" + (i + 2) + "_x", { "text-anchor": "middle", "font-size": 14, fill: C.ink, opacity: 0 }));
        els.push(TX(g, s0.x, 352, s0.lab, { "text-anchor": "middle", "font-size": 14, fill: C.sub, opacity: 0 }));
        els.push(S("text", { x: s0.x + s0.s / 2 + 6, y: 265, "font-size": 16, fill: C.dim, opacity: 0 }, g));
        els[els.length - 1].textContent = "→";
      }
      var ar = S("g", { opacity: 0 }, g);
      for (i = 0; i < st.length; i++) {
        els.push(S("line", { x1: st[i].x + st[i].s / 2 + 4, y1: 260, x2: st[(i + 1) % 4] && i < 3 ? st[i + 1].x - st[i + 1].s / 2 - 4 : 660, y2: 260, stroke: C.line, "stroke-width": 2 }, ar));
      }
      /* right card */
      S("rect", { x: 660, y: 170, width: 250, height: 180, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 785, 205, "global avg-pool", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.ink });
      S("line", { x1: 690, y1: 222, x2: 880, y2: 222, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 785, 255, "one FC layer", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      TX(g, 785, 292, "1000 classes", { "text-anchor": "middle", "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(g, 785, 322, "fixed-size output", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(g, 330, 392, "halve the map, double channels — depth grows inside each stage", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "stages" },
        { x: 480, c: C.ink, label: "final channels (ResNet-50)" },
        { x: 780, c: C.teal, label: "ImageNet classes" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < st.length; k++) {
            var e = ease(clamp((t - k * 0.16) / 0.18, 0, 1));
            els[k * 4].setAttribute("opacity", e);
            els[k * 4 + 1].setAttribute("opacity", e);
            els[k * 4 + 2].setAttribute("opacity", e);
            els[k * 4 + 3].setAttribute("opacity", 0);
          }
          ar.setAttribute("opacity", ease(clamp((t - 0.3) / 0.25, 0, 1)));
          ctr.set([
            "" + Math.round(4 * ease(clamp(t / 0.6, 0, 1))),
            "" + Math.round(512 * ease(clamp((t - 0.3) / 0.3, 0, 1))),
            "" + Math.round(1000 * ease(clamp((t - 0.55) / 0.3, 0, 1)))
          ]);
        }
      };
    });

  step("With shortcuts, depth finally pays: same 34-layer budget, 3.5 points better; 152 layers keep improving.",
    "ImageNet val top-1 error (%), 10-crop — ResNet-34 vs plain-34 differ only in shortcuts",
    function (g) {
      TX(g, 480, 124, "Top-1 error keeps falling as depth grows — the plain net went the other way", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var bars = [
        { x: 130, e: 28.54, lab: "plain-34", c: C.red },
        { x: 285, e: 25.03, lab: "ResNet-34", c: C.blue },
        { x: 440, e: 22.85, lab: "ResNet-50", c: C.blue },
        { x: 595, e: 21.75, lab: "ResNet-101", c: C.blue },
        { x: 750, e: 21.43, lab: "ResNet-152", c: C.teal }
      ];
      var els = [], i;
      for (i = 0; i < bars.length; i++) {
        var b = bars[i], h = (b.e - 19) * 19;
        els.push(S("rect", { x: b.x - 42, y: 380, width: 84, height: 0, rx: 4, fill: b.c, opacity: 0.9 }, g));
        els.push(TX(g, b.x, 380 - h - 10, b.e.toFixed(2), { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: b.c, opacity: 0 }));
        els.push(TX(g, b.x, 404, b.lab, { "text-anchor": "middle", "font-size": 15, fill: C.ink, opacity: 0 }));
      }
      var badge = TX(g, 480, 165, "same 34 layers: shortcuts alone −3.51 pt", { "text-anchor": "middle", "font-size": 15, fill: C.teal, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "plain-34 (before)" },
        { x: 480, c: C.teal, label: "ResNet-152 (after)" },
        { x: 780, c: C.blue, label: "improvement at 34 layers" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var e = ease(clamp((t - k * 0.13) / 0.18, 0, 1)), h = (bars[k].e - 19) * 19 * e;
            els[k * 3].setAttribute("height", h);
            els[k * 3].setAttribute("y", 380 - h);
            els[k * 3 + 1].setAttribute("opacity", e);
            els[k * 3 + 2].setAttribute("opacity", e);
          }
          badge.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          ctr.set([
            "28.54",
            (28.54 - 7.11 * ease(clamp((t - 0.2) / 0.4, 0, 1))).toFixed(2),
            ease(clamp((t - 0.65) / 0.2, 0, 1)) > 0.9 ? "−3.51" : "…"
          ]);
        }
      };
    });

  step("The ensemble won ILSVRC 2015: 3.57% top-5 — half the error of the 2014 winning VGG ensemble.",
    "ImageNet val · 10-crop testing · single model 5.71% top-5 / 21.43% top-1 (ResNet-152)",
    function (g) {
      TX(g, 480, 124, "Top-5 error — how often the true label misses the top 5 guesses", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var rows = [
        { y: 178, lab: "single model — ResNet-152", v: 5.71, c: C.blue, bold: false },
        { y: 248, lab: "2014 winner — VGG ensemble", v: 7.32, c: C.dim, bold: false },
        { y: 318, lab: "2015 winner — ResNet ensemble", v: 3.57, c: C.teal, bold: true }
      ];
      var els = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        els.push(TX(g, 70, r.y, r.lab, { "font-size": 17, "font-weight": r.bold ? 800 : 400, fill: r.bold ? C.teal : C.ink, opacity: 0 }));
        els.push(S("rect", { x: 70, y: r.y + 12, width: 0, height: 30, rx: 6, fill: r.c, opacity: 0.9 }, g));
        els.push(TX(g, 505, r.y + 34, r.v.toFixed(2) + "%", { "font-size": 17, "font-weight": 800, fill: r.c, opacity: 0 }));
      }
      var note6 = TX(g, 70, 402, "3.57% vs 7.32% — halving the previous best is a generational leap", { "font-size": 15, fill: C.dim, opacity: 0 });
      /* right card: top-1 comparison */
      S("rect", { x: 600, y: 160, width: 310, height: 190, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 755, 195, "top-1 error, ImageNet val", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      TX(g, 680, 245, "28.07%", { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: C.dim });
      TX(g, 680, 272, "VGG-16", { "text-anchor": "middle", "font-size": 14, fill: C.dim });
      TX(g, 835, 245, "21.43%", { "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(g, 835, 272, "ResNet-152", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      S("line", { x1: 630, y1: 292, x2: 880, y2: 292, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 755, 322, "≈ right guess for 4 of every 19 images", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "layers trained cleanly" },
        { x: 480, c: C.teal, label: "ensemble top-5 error" },
        { x: 780, c: C.blue, label: "vs 2014 winner (7.32%)" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < rows.length; k++) {
            var e = ease(clamp((t - k * 0.2) / 0.22, 0, 1)), r = rows[k];
            els[k * 3].setAttribute("opacity", e);
            els[k * 3 + 1].setAttribute("opacity", e * 0.9);
            els[k * 3 + 1].setAttribute("width", r.v / 7.32 * 420 * e);
            els[k * 3 + 2].setAttribute("opacity", e);
          }
          note6.setAttribute("opacity", ease(clamp((t - 0.85) / 0.15, 0, 1)));
          ctr.set([
            "" + Math.round(152 * ease(clamp(t / 0.35, 0, 1))),
            (7.32 - 3.75 * ease(clamp((t - 0.45) / 0.3, 0, 1))).toFixed(2),
            ease(clamp((t - 0.75) / 0.2, 0, 1)) > 0.9 ? "half" : "…"
          ]);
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
    TX(svg, 40, 54, "ResNet: learn the shortcut, go deep", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Add each block's input to its output — suddenly 152 layers train, and win ILSVRC 2015.", { "font-size": 17, fill: C.sub });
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