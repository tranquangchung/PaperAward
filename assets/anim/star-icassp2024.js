/* STaR: distill relations, not features — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/star-icassp2024.js"></script>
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

  step("The teacher is great but phone-sized students fail: extra heads must copy every teacher dimension, then are thrown away.",
    "HuBERT Base: 94.70M params, 768-dim · prior distillation forces the student to match features width-for-width",
    function (g) {
      /* teacher card */
      S("rect", { x: 60, y: 150, width: 250, height: 150, rx: 12, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 185, 185, "HuBERT Base", { "text-anchor": "middle", "font-size": 19, "font-weight": 800, fill: C.ink });
      TX(g, 185, 218, "94.70M params", { "text-anchor": "middle", "font-size": 16, fill: C.blue });
      TX(g, 185, 244, "768-dim features", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(g, 185, 272, "too big for phones", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      /* old way: student + heads */
      S("rect", { x: 400, y: 170, width: 200, height: 80, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 500, 200, "student", { "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 500, 226, "~22M params, 432-dim", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var heads = [], i;
      for (i = 0; i < 4; i++) {
        heads.push(S("rect", { x: 650, y: 152 + i * 34, width: 110, height: 24, rx: 6, fill: "none", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g));
        heads[i].setAttribute("data-i", i);
        var ht = TX(g, 705, 168 + i * 34, "copy 768-dim", { "text-anchor": "middle", "font-size": 13, fill: C.red, opacity: 0 });
        heads.push(ht);
      }
      var scissor = TX(g, 705, 310, "✂ thrown away after training", { "text-anchor": "middle", "font-size": 15, fill: C.red, opacity: 0 });
      S("line", { x1: 600, y1: 210, x2: 648, y2: 210, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 60, 348, "the old recipe: extra projection heads exist only to make widths match", { "font-size": 16, fill: C.sub });
      TX(g, 60, 378, "STaR's question: why match features at all, if the width must differ?", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "teacher params" },
        { x: 480, c: C.teal, label: "student params" },
        { x: 780, c: C.red, label: "extra heads kept" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.3, 0, 1));
          for (var k = 0; k < 4; k++) {
            var e = ease(clamp((t - 0.3 - k * 0.1) / 0.15, 0, 1));
            heads[k * 2].setAttribute("opacity", e);
            heads[k * 2 + 1].setAttribute("opacity", e);
          }
          scissor.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          ctr.set([
            (94.7 * e1).toFixed(2) + "M",
            "" + Math.round(22 * ease(clamp((t - 0.15) / 0.25, 0, 1))) + "M",
            ease(clamp((t - 0.75) / 0.2, 0, 1)) > 0.9 ? "0" : "…"
          ]);
        }
      };
    });

  step("Both models see the identical audio — 250 frames each; only the channel widths differ.",
    "Toy numbers: 5-second clip → 250 frames (real runs: ~50 frames/s of audio)",
    function (g) {
      TX(g, 480, 124, "one waveform feeds both models — sequence lengths stay equal", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      /* waveform */
      var wx = 80, wy = 160, ww = 800, path = "M" + wx + " " + wy;
      for (var i = 1; i <= 80; i++) {
        var x = wx + i / 80 * ww;
        var y = wy + Math.sin(i * 0.9) * Math.sin(i * 0.23) * 16;
        path += " L" + x.toFixed(1) + " " + y.toFixed(1);
      }
      S("path", { d: path, fill: "none", stroke: C.dim, "stroke-width": 2 }, g);
      /* two feature rows: frames as squares, different heights = widths */
      function row(y, h, label, color) {
        TX(g, 80, y - 10, label, { "font-size": 15, fill: color, "font-weight": 700 });
        var els = [];
        for (var k = 0; k < 40; k++) {
          els.push(S("rect", { x: 80 + k * 20, y: y + (30 - h) / 2, width: 16, height: h, rx: 2, fill: color, opacity: 0 }, g));
        }
        return els;
      }
      var rt = row(210, 30, "teacher — 250 frames × 768 channels", C.blue);
      var rs = row(300, 17, "student — 250 frames × 432 channels", C.teal);
      TX(g, 80, 356, "250 × 250 frames on both sides — relations will be directly comparable", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "frames (toy)" },
        { x: 480, c: C.blue, label: "teacher width" },
        { x: 780, c: C.teal, label: "student width" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 40; k++) {
            var e = ease(clamp((t - k * 0.012) / 0.1, 0, 1));
            rt[k].setAttribute("opacity", e);
            rs[k].setAttribute("opacity", e);
          }
          ctr.set([
            "250",
            "" + Math.round(768 * ease(clamp((t - 0.3) / 0.2, 0, 1))),
            "" + Math.round(432 * ease(clamp((t - 0.4) / 0.2, 0, 1)))
          ]);
        }
      };
    });

  step("Summarize each layer as one big matrix: G(i,j) = how much frames i and j resemble each other.",
    "Temporal Gram matrix — TGM: FᵀF over channels · frame counts and 0.83 are toy numbers",
    function (g) {
      /* left: two frame chips */
      var f12 = S("rect", { x: 70, y: 190, width: 120, height: 56, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 130, 223, "frame 12", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      var f40 = S("rect", { x: 70, y: 280, width: 120, height: 56, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 130, 313, "frame 40", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      var arw = arrow(g, 196, 250, 70, C.dim, 2);
      /* middle: formula */
      TX(g, 300, 244, "G = Fᵀ F", { "font-size": 26, "font-weight": 800, fill: C.teal });
      TX(g, 300, 278, "G(i,j) = Σ over channels", { "font-size": 16, fill: C.sub });
      TX(g, 300, 304, "k of F(frame i, k) × F(frame j, k)", { "font-size": 16, fill: C.sub });
      TX(g, 300, 340, "TGM is width-agnostic", { "font-size": 15, fill: C.dim });
      /* right: the 250x250 matrix */
      var mx = 600, my = 150, ms = 230, n = 24, cs = ms / n;
      S("rect", { x: mx, y: my, width: ms, height: ms, rx: 4, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      var cells = S("g", {}, g);
      var rnd = mulberry32(11), cc, i2, j2;
      for (i2 = 0; i2 < n; i2++) {
        for (j2 = 0; j2 < n; j2++) {
          var v = rnd();
          S("rect", { x: mx + j2 * cs, y: my + i2 * cs, width: cs - 1, height: cs - 1, fill: C.blue, opacity: (0.08 + v * 0.4).toFixed(2) }, cells);
        }
      }
      /* symmetric highlight: cell (12,40) at 250-scale */
      var hi = S("rect", { x: mx + 40 / 250 * ms - 2, y: my + 12 / 250 * ms - 2, width: 12, height: 12, rx: 2, fill: C.teal, stroke: C.ink, "stroke-width": 1.5 }, g);
      var hi2 = S("rect", { x: mx + 12 / 250 * ms - 2, y: my + 40 / 250 * ms - 2, width: 12, height: 12, rx: 2, fill: C.teal, stroke: C.ink, "stroke-width": 1.5 }, g);
      TX(g, 600, 402, "250×250 (small) · teal pair: G(12,40) = G(40,12)", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "frame pairs compared" },
        { x: 480, c: C.teal, label: "G(12, 40) = similarity" },
        { x: 780, c: C.orange, label: "new parameters needed" }
      ]);
      return {
        update: function (t) {
          arw.grow(ease(clamp((t - 0.1) / 0.25, 0, 1)));
          cells.setAttribute("opacity", ease(clamp((t - 0.2) / 0.3, 0, 1)));
          var e = ease(clamp((t - 0.55) / 0.2, 0, 1));
          hi.setAttribute("opacity", e);
          hi2.setAttribute("opacity", e);
          ctr.set([
            String(Math.round(250 * 249 / 2 * ease(clamp(t / 0.3, 0, 1)))).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
            e > 0.9 ? "0.83" : "…",
            "0"
          ]);
        }
      };
    });

  step("Match every one of the 12 layers — plus each layer's input↔output change. Different widths, same matrices.",
    "Loss = MSE over 13 layer-wise TGMs (layer 0 = conv front-end output) + 12 intra-layer cross-Grams",
    function (g) {
      TX(g, 480, 124, "teacher TGM (from 768-dim) and student TGM (from 432-dim) are both 250 × 250 — MSE compares them directly", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var rows = [], i;
      for (i = 0; i < 12; i++) {
        var y = 150 + i * 20;
        rows.push(S("rect", { x: 240, y: y, width: 130, height: 12, rx: 3, fill: C.blue, opacity: 0 }, g));
        rows.push(S("rect", { x: 520, y: y, width: 130, height: 12, rx: 3, fill: C.teal, opacity: 0 }, g));
      }
      var mse = TX(g, 445, 275, "MSE", { "text-anchor": "middle", "font-size": 20, "font-weight": 800, fill: C.orange, opacity: 0 });
      TX(g, 240, 143, "teacher — every layer", { "font-size": 14, fill: C.blue });
      TX(g, 520, 143, "student — every layer", { "font-size": 14, fill: C.teal });
      /* intra-layer inset */
      var ins = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 160, width: 150, height: 190, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, ins);
      TX(ins, 135, 190, "intra-layer", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(ins, 135, 222, "layer input", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      S("line", { x1: 135, y1: 234, x2: 135, y2: 254, stroke: C.dim, "stroke-width": 2 }, ins);
      S("path", { d: "M129 248 L135 258 L141 248", fill: "none", stroke: C.dim, "stroke-width": 2 }, ins);
      TX(ins, 135, 286, "layer output", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      TX(ins, 135, 316, "their cross-Gram", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      TX(ins, 135, 334, "is the target", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      TX(g, 60, 402, "+ 12 intra-layer cross-Gram terms", { "font-size": 15, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "layer-wise MSE terms" },
        { x: 480, c: C.orange, label: "intra-layer terms" },
        { x: 780, c: C.teal, label: "projection heads" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < 12; k++) {
            var e = ease(clamp((t - k * 0.045) / 0.1, 0, 1));
            rows[k * 2].setAttribute("opacity", e * 0.9);
            rows[k * 2 + 1].setAttribute("opacity", e * 0.9);
          }
          mse.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          ins.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          ctr.set([
            "" + Math.round(13 * ease(clamp(t / 0.5, 0, 1))),
            "" + Math.round(12 * ease(clamp((t - 0.55) / 0.2, 0, 1))),
            "0"
          ]);
        }
      };
    });

  step("No heads to discard: the student walks straight into SUPERB fine-tuning, every parameter carrying knowledge.",
    "Walkthrough step 5 — the 22.31M student fine-tunes on each SUPERB task",
    function (g) {
      /* old pipeline */
      TX(g, 70, 165, "old distillation:", { "font-size": 16, "font-weight": 700, fill: C.sub });
      S("rect", { x: 70, y: 185, width: 150, height: 52, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 145, 217, "student", { "text-anchor": "middle", "font-size": 16, fill: C.ink });
      S("rect", { x: 260, y: 185, width: 200, height: 52, rx: 8, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 360, 210, "projection heads", { "text-anchor": "middle", "font-size": 15, fill: C.red });
      TX(g, 360, 228, "train, then ✂ discard", { "text-anchor": "middle", "font-size": 13, fill: C.red });
      S("rect", { x: 500, y: 185, width: 170, height: 52, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 585, 217, "fine-tune", { "text-anchor": "middle", "font-size": 16, fill: C.sub });
      S("line", { x1: 222, y1: 211, x2: 258, y2: 211, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 462, y1: 211, x2: 498, y2: 211, stroke: C.line, "stroke-width": 2 }, g);
      /* STaR pipeline */
      TX(g, 70, 285, "STaR:", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var s1 = S("rect", { x: 70, y: 305, width: 150, height: 52, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 145, 337, "student", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: C.ink });
      var arrowLine = S("line", { x1: 222, y1: 331, x2: 460, y2: 331, stroke: C.teal, "stroke-width": 3 }, g);
      var s2 = S("rect", { x: 462, y: 305, width: 200, height: 52, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 562, 330, "SUPERB fine-tune", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 562, 348, "nothing thrown away", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      TX(g, 700, 217, "wasted", { "font-size": 15, fill: C.dim });
      TX(g, 700, 337, "100%", { "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(g, 755, 337, "carried", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "params of the student" },
        { x: 480, c: C.teal, label: "SUPERB (STaRHuBERT)" },
        { x: 780, c: C.blue, label: "vs teacher 80.8" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp((t - 0.25) / 0.3, 0, 1));
          s1.setAttribute("stroke-width", 1.5 + e);
          s2.setAttribute("stroke-width", 1 + e);
          arrowLine.setAttribute("x2", 222 + 238 * ease(clamp(t / 0.3, 0, 1)));
          ctr.set([
            "22.31M",
            (79.5 * ease(clamp((t - 0.3) / 0.3, 0, 1))).toFixed(1),
            ease(clamp((t - 0.65) / 0.2, 0, 1)) > 0.9 ? "98%" : "…"
          ]);
        }
      };
    });

  step("The result: STaRHuBERT-L is the best student under 27M params (79.8); the 22M version scores 79.5.",
    "SUPERB overall score (higher = better) · LibriSpeech 960h distillation · real numbers",
    function (g) {
      TX(g, 480, 124, "SUPERB overall — the smaller the student, the further STaR closes the gap", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      var rows = [
        { lab: "HuBERT Base (teacher)", v: 80.8, p: "94.70M", c: C.dim },
        { lab: "STaRHuBERT-L", v: 79.8, p: "26.63M", c: C.teal },
        { lab: "STaRHuBERT", v: 79.5, p: "22.31M", c: C.teal },
        { lab: "LightHuBERT-aSmall", v: 79.1, p: "27.00M", c: C.blue },
        { lab: "DPHuBERT", v: 78.9, p: "23.59M", c: C.blue },
        { lab: "ARMHuBERT-S", v: 77.5, p: "22.39M", c: C.blue }
      ];
      var els = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = 146 + i * 42;
        els.push(TX(g, 70, y + 14, r.lab, { "font-size": 15, "font-weight": r.c === C.teal ? 800 : 400, fill: r.c === C.teal ? C.teal : C.ink, opacity: 0 }));
        els.push(S("rect", { x: 290, y: y, width: 0, height: 22, rx: 4, fill: r.c, opacity: 0.9 }, g));
        els.push(TX(g, 750, y + 16, r.v.toFixed(1), { "font-size": 16, "font-weight": 800, fill: r.c, opacity: 0 }));
        els.push(TX(g, 810, y + 16, r.p, { "font-size": 14, fill: C.dim, opacity: 0 }));
      }
      TX(g, 70, 404, "teal = STaR (no projection heads, 28% of teacher GMACs) · blue = other lightweight students", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "STaRHuBERT params" },
        { x: 480, c: C.teal, label: "SUPERB — best < 27M" },
        { x: 780, c: C.blue, label: "GMACs 1669 → 463" }
      ]);
      return {
        update: function (t) {
          for (var k = 0; k < rows.length; k++) {
            var e = ease(clamp((t - k * 0.1) / 0.16, 0, 1)), r = rows[k];
            els[k * 4].setAttribute("opacity", e);
            els[k * 4 + 1].setAttribute("opacity", e * 0.9);
            els[k * 4 + 1].setAttribute("width", (r.v - 70) / 11 * 440 * e);
            els[k * 4 + 2].setAttribute("opacity", e);
            els[k * 4 + 3].setAttribute("opacity", e);
          }
          ctr.set([
            "22.31M",
            (70 + 9.5 * ease(clamp((t - 0.3) / 0.4, 0, 1))).toFixed(1),
            ease(clamp((t - 0.8) / 0.15, 0, 1)) > 0.9 ? "≈ 28%" : "…"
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
    TX(svg, 40, 54, "STaR: distill relations, not features", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Match Gram matrices over time — a 22M student hits 79.5 on SUPERB.", { "font-size": 17, fill: C.sub });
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