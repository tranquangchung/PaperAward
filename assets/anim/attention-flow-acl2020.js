/* Quantifying Attention Flow in Transformers (ACL 2020, Abnar & Zuidema).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/attention-flow-acl2020.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", pink: "#f472b6"
  };

  function arrow(g, x1, y1, x2, y2, color, w) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": w || 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("path", {
      d: "M" + x2 + " " + y2 +
         "L" + (x2 - ah * Math.cos(ang - 0.42)) + " " + (y2 - ah * Math.sin(ang - 0.42)) +
         "L" + (x2 - ah * Math.cos(ang + 0.42)) + " " + (y2 - ah * Math.sin(ang + 0.42)) + "Z",
      fill: color || C.dim, stroke: "none"
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#151c25", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  /* draw colored text segments in a row; returns end x */
  function seg(parent, x, y, parts, size) {
    var cx = x, i, el, w, txt;
    for (i = 0; i < parts.length; i++) {
      txt = parts[i][0];
      if (txt.charAt(0) === " ") txt = "\u00a0" + txt.slice(1);
      if (txt.charAt(txt.length - 1) === " ") txt = txt.slice(0, -1) + "\u00a0";
      el = TX(parent, cx, y, txt, { "font-size": size || 15, fill: parts[i][1] });
      w = 0;
      try { w = el.getComputedTextLength(); } catch (e) { w = 0; }
      cx += (w || txt.length * (size || 15) * 0.5);
    }
    return cx;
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the task and the attractor ============ */
  step("The task: read \u201cthe key to the cabinets\u201d and predict the verb number. Attention should lock onto \u201ckey\u201d \u2014 not \u201ccabinets\u201d, a plural attractor with the wrong number.",
    "subject\u2013verb agreement (Linzen & Hale 2016) \u00b7 \u201ckey\u201d helps predict \u201cis\u201d \u00b7 \u201ccabinets\u201d is an agreement attractor \u2014 \u00a73",
    function (g) {
      S("rect", { x: 620, y: 98, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 639, 109, "helps \u2192 \u201cis\u201d", { "font-size": 13, fill: C.sub });
      S("rect", { x: 762, y: 98, width: 13, height: 13, rx: 3, fill: C.red }, g);
      TX(g, 781, 109, "attractor \u2192 \u201care\u201d", { "font-size": 13, fill: C.sub });

      /* sentence tokens */
      var toks = [
        { t: "the", x: 60, w: 70, c: C.line },
        { t: "key", x: 142, w: 70, c: C.teal },
        { t: "to", x: 224, w: 60, c: C.line },
        { t: "the", x: 296, w: 70, c: C.line },
        { t: "cabinets", x: 378, w: 118, c: C.red }
      ];
      var tokGs = [];
      for (var i = 0; i < toks.length; i++) {
        var tk = toks[i], tg = S("g", {}, g);
        box(tg, tk.x, 140, tk.w, 44, tk.c, tk.c === C.line ? "#151c25" : (tk.c === C.teal ? "#12271f" : "#2a1520"));
        TX(tg, tk.x + tk.w / 2, 168, tk.t, { "font-size": 17, "font-weight": 700, fill: tk.c === C.line ? C.ink : tk.c, "text-anchor": "middle" });
        tokGs.push(tg);
      }
      TX(g, 60, 310, "input: the sentence up to the verb \u2014 predict singular or plural", { "font-size": 13, fill: C.dim });

      var a1 = arrow(g, 177, 186, 177, 232, C.teal);
      var a2 = arrow(g, 437, 186, 437, 232, C.red);
      var p1 = box(g, 92, 234, 180, 40, C.teal);
      TX(g, 182, 260, "\u201cis\u201d \u2014 correct", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var p2 = box(g, 347, 234, 190, 40, C.red);
      TX(g, 442, 260, "\u201care\u201d \u2014 wrong number", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });

      /* task card + model card */
      var tCard = box(g, 590, 140, 330, 134, C.line);
      TX(g, 606, 168, "the probe model", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 606, 192, "GPT-2 blocks \u00d76 \u00b7 8 heads \u00b7 hidden 128", { "font-size": 13, fill: C.sub });
      TX(g, 606, 214, "+ a CLS token feeds the classifier", { "font-size": 13, fill: C.sub });
      TX(g, 606, 236, "its attention weights are what we explain", { "font-size": 13, fill: C.dim });
      var mCard = box(g, 590, 290, 330, 96, C.line);
      TX(g, 606, 318, "the question", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 606, 342, "does CLS attention at layer 6", { "font-size": 13, fill: C.sub });
      TX(g, 606, 364, "tell us which input token mattered?", { "font-size": 13, fill: C.sub });

      var counters = makeCounters(g, [
        { x: 240, c: C.teal, label: "probe accuracy on the task" },
        { x: 480, c: C.blue, label: "GPT-2 blocks in the probe" },
        { x: 720, c: C.red, label: "agreement attractor" }
      ]);
      counters.set(["0", "0", ""]);

      return {
        update: function (t) {
          for (var i = 0; i < tokGs.length; i++) tokGs[i].setAttribute("opacity", clamp(t * 3 - i * 0.3, 0, 1));
          a1.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          a2.setAttribute("opacity", clamp(t * 3 - 1.9, 0, 1));
          p1.setAttribute("opacity", clamp(t * 3 - 2.1, 0, 1));
          p2.setAttribute("opacity", clamp(t * 3 - 2.4, 0, 1));
          tCard.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          mCard.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          var v = ease(clamp((t - 0.5) * 2, 0, 1));
          counters.set([v >= 1 ? "0.96" : (0.96 * v).toFixed(2), String(Math.round(6 * v)), v >= 1 ? "cabinets" : ""]);
        }
      };
    });

  /* ============ scene 2 — raw attention dies with depth ============ */
  step("Raw attention fails deeper: only the first layers show structure; by layer 3 the CLS attention is nearly uniform \u2014 every token suddenly looks equally important.",
    "Figure 2 \u2014 CLS raw attention over input tokens: distinct only in the first layers, uniform after (\u00a73)",
    function (g) {
      var toks = ["the", "key", "to", "the", "cabinets"];
      /* illustrative sketch of the paper's Fig. 2 pattern: sharp early, uniform late */
      var rows = [
        [0.05, 0.80, 0.05, 0.05, 0.05],
        [0.15, 0.50, 0.10, 0.10, 0.15],
        [0.20, 0.20, 0.20, 0.20, 0.20],
        [0.20, 0.20, 0.20, 0.20, 0.20],
        [0.20, 0.20, 0.20, 0.20, 0.20],
        [0.20, 0.20, 0.20, 0.20, 0.20]
      ];
      var x0 = 120, cw = 116, ch = 26, y0 = 150, rh = 38, i, j;
      for (j = 0; j < toks.length; j++) {
        TX(g, x0 + j * cw + cw / 2 - 4, 136, toks[j], { "font-size": 14, fill: toks[j] === "key" ? C.teal : (toks[j] === "cabinets" ? C.red : C.sub), "text-anchor": "middle" });
      }
      var cells = [];
      for (i = 0; i < 6; i++) {
        TX(g, x0 - 14, y0 + i * rh + 18, "L" + (i + 1), { "font-size": 14, fill: i === 0 ? C.ink : C.sub, "text-anchor": "end", "font-weight": i === 0 ? 700 : 400 });
        for (j = 0; j < 5; j++) {
          var v = rows[i][j];
          var r = S("rect", { x: x0 + j * cw, y: y0 + i * rh, width: cw - 8, height: ch, rx: 5, fill: C.teal, opacity: 0 }, g);
          cells.push([r, v]);
        }
      }
      var n1 = TX(g, 730, 175, "sharp \u2014 points at \u201ckey\u201d", { "font-size": 14, fill: C.teal });
      var ar1 = arrow(g, 726, 170, 352, 163, C.teal);
      var n2 = TX(g, 730, 285, "uniform \u2014 signal gone", { "font-size": 14, fill: C.red });
      var ar2 = arrow(g, 726, 280, 700, 273, C.red);
      TX(g, 730, 315, "deep layers mix everything;", { "font-size": 13, fill: C.dim });
      TX(g, 730, 335, "no token stands out", { "font-size": 13, fill: C.dim });

      var counters = makeCounters(g, [
        { x: 240, c: C.teal, label: "layers where raw attention is sharp" }
      ]);
      counters.set(["0 / 6"]);

      return {
        update: function (t) {
          for (var i = 0; i < cells.length; i++) {
            var st = ease(clamp(t * 3 - Math.floor(i / 5) * 0.35, 0, 1));
            cells[i][0].setAttribute("opacity", cells[i][1] * st);
          }
          n1.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          ar1.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          n2.setAttribute("opacity", clamp(t * 3 - 2.3, 0, 1));
          ar2.setAttribute("opacity", clamp(t * 3 - 2.3, 0, 1));
          counters.set([t > 0.75 ? "1 / 6" : "0 / 6"]);
        }
      };
    });

  /* ============ scene 3 — the residual fix ============ */
  step("Fix one \u2014 residuals: every layer adds its input to the attention output, so the effective attention becomes A = 0.5\u00b7W_att + 0.5\u00b7I \u2014 half of each token stays itself.",
    "residual connections wrap every block: input + module output \u2014 \u00a73\u20134, the correction behind both rollout and flow",
    function (g) {
      seg(g, 40, 132, [
        ["V", C.ink], ["(l+1)", C.dim], [" = ", C.sub], ["V", C.ink], ["(l)", C.dim],
        [" + ", C.sub], ["W", C.teal], ["att", C.teal], ["V", C.ink], ["(l)", C.dim],
        ["   \u21d2   A = ", C.sub], ["0.5\u00b7W", C.teal], ["att", C.teal], [" + 0.5\u00b7I", C.blue]
      ], 17);

      /* left: inputs -> two paths -> merge */
      var dots = S("g", {}, g);
      for (var i = 0; i < 5; i++) {
        S("circle", { cx: 80 + i * 70, cy: 178, r: 7, fill: i === 1 ? C.teal : C.dim }, dots);
      }
      TX(g, 80, 158, "input tokens (one highlighted)", { "font-size": 12.5, fill: C.dim });
      var bA = box(g, 40, 226, 200, 64, C.teal);
      TX(g, 140, 252, "self-attention", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 140, 274, "mixes other tokens in", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var bI = box(g, 264, 226, 200, 64, C.blue);
      TX(g, 364, 252, "identity  I", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 364, 274, "keeps each token whole", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var arA = arrow(g, 120, 190, 138, 222, C.teal);
      var arI = arrow(g, 220, 190, 352, 222, C.blue);
      var mB = box(g, 130, 322, 260, 46, C.line);
      var mTx = TX(g, 260, 351, "A = 0.5\u00b7W_att + 0.5\u00b7I", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var m1 = arrow(g, 140, 292, 220, 318, C.teal);
      var m2 = arrow(g, 364, 292, 300, 318, C.blue);

      /* right: the 5x5 corrected attention matrix, diagonal = residual */
      var mx = 560, my = 176, cs = 40, mcells = [];
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 5; c++) {
          var diag = r === c;
          var rc = S("rect", {
            x: mx + c * cs, y: my + r * cs, width: cs - 4, height: cs - 4, rx: 4,
            fill: diag ? C.teal : C.blue, opacity: diag ? 0.75 : 0.16
          }, g);
          mcells.push(rc);
        }
      }
      TX(g, mx, my - 12, "corrected attention per layer", { "font-size": 14, fill: C.ink });
      var lg1 = S("g", {}, g);
      S("rect", { x: mx, y: 396, width: 13, height: 13, rx: 3, fill: C.teal, opacity: 0.75 }, lg1);
      TX(g, mx + 19, 407, "diagonal = residual path", { "font-size": 12.5, fill: C.sub });
      var lg2 = S("g", {}, g);
      S("rect", { x: mx, y: 418, width: 13, height: 13, rx: 3, fill: C.blue, opacity: 0.35 }, lg2);
      TX(g, mx + 19, 429, "off-diagonal = attention mix", { "font-size": 12.5, fill: C.sub });

      return {
        update: function (t) {
          dots.setAttribute("opacity", clamp(t * 3, 0, 1));
          bA.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          bI.setAttribute("opacity", clamp(t * 3 - 0.7, 0, 1));
          arA.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
          arI.setAttribute("opacity", clamp(t * 3 - 0.9, 0, 1));
          m1.setAttribute("opacity", clamp(t * 3 - 1.4, 0, 1));
          m2.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1));
          mB.setAttribute("opacity", clamp(t * 3 - 1.8, 0, 1));
          mTx.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          for (var i = 0; i < mcells.length; i++) {
            var base = (i % 6 === 0 ? 0.75 : 0.16);
            mcells[i].setAttribute("opacity", base * clamp(t * 2.6 - i * 0.03, 0, 1));
          }
          lg1.setAttribute("opacity", clamp(t * 3 - 2.2, 0, 1));
          lg2.setAttribute("opacity", clamp(t * 3 - 2.4, 0, 1));
        }
      };
    });

  /* ============ scene 4 — rollout: one product of layers ============ */
  step("Fix two \u2014 rollout: multiply the corrected matrices layer by layer into a single matrix, then walk back from CLS. Attribution now survives depth.",
    "rollout \u00c3(l) = A(l) \u00b7 \u00c3(l\u22121) \u2014 \u00a74, the chain product that keeps early-layer signal alive",
    function (g) {
      seg(g, 40, 140, [
        ["\u00c3", C.teal], ["(l)", C.dim], [" = ", C.sub], ["A", C.blue], ["(l)", C.dim],
        [" \u00b7 ", C.sub], ["\u00c3", C.teal], ["(l\u22121)", C.dim],
        ["    \u21d2    one product of all layers", C.sub]
      ], 16);
      TX(g, 40, 170, "each A(l) = 0.5\u00b7W_att + 0.5\u00b7I \u2014 the residual-corrected attention of scene 3", { "font-size": 13, fill: C.dim });

      var labels = ["inputs", "L1", "L2", "L3", "L4", "L5", "L6", "CLS"];
      var boxes = [], arrows = [];
      for (var i = 0; i < labels.length; i++) {
        var bx = 40 + i * 115;
        var b = box(g, bx, 200, 95, 44, i === 7 ? C.teal : (i === 0 ? C.line : C.blue), i === 7 ? "#12271f" : "#151c25");
        TX(g, bx + 47, 228, labels[i], { "font-size": 15, "font-weight": 700, fill: i === 7 ? C.teal : C.ink, "text-anchor": "middle" });
        boxes.push(b);
        if (i < 7) arrows.push(arrow(g, bx + 97, 222, bx + 113, 222, C.dim));
      }
      /* return walk: CLS bottom -> down -> across -> inputs bottom */
      var ret = S("g", {}, g);
      S("line", { x1: 892, y1: 244, x2: 892, y2: 300, stroke: C.orange, "stroke-width": 2 }, ret);
      S("line", { x1: 892, y1: 300, x2: 87, y2: 300, stroke: C.orange, "stroke-width": 2 }, ret);
      arrow(ret, 87, 300, 87, 250, C.orange);
      TX(g, 490, 290, "walk back: multiply the matrices on the way", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });

      var counters = makeCounters(g, [
        { x: 240, c: C.blue, label: "layer matrices multiplied" },
        { x: 480, c: C.teal, label: "rollout \u03c1, L6 (Table 1)" }
      ]);
      counters.set(["0", "0.00"]);

      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++) {
            var st = ease(clamp(t * 3 - i * 0.22, 0, 1));
            boxes[i].setAttribute("opacity", st);
            if (i < 7) arrows[i].setAttribute("opacity", clamp(t * 3 - i * 0.22 - 0.15, 0, 1));
          }
          ret.setAttribute("opacity", clamp(t * 3 - 2, 0, 1));
          var v = ease(clamp((t - 0.55) * 2.4, 0, 1));
          counters.set([String(Math.round(6 * v)), (0.71 * v).toFixed(2)]);
        }
      };
    });

  /* ============ scene 5 — max-flow attribution ============ */
  step("Fix three \u2014 max-flow: treat attention as a network with edge capacities, then route the largest possible flow from CLS to the input tokens. Attribution = where the flow can go.",
    "flow constraints: f(u,v) \u2264 c(u,v) and flow in = flow out \u2014 \u00a74, min-cut separates what CLS actually used",
    function (g) {
      var src = box(g, 40, 218, 110, 44, C.teal, "#12271f");
      TX(g, 95, 246, "CLS", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });

      var mids = [];
      var midLabels = ["layers 1\u20132", "layers 3\u20134", "layers 5\u20136"];
      var midY = [160, 240, 320];
      for (var i = 0; i < 3; i++) {
        mids.push(box(g, 380, midY[i] - 18, 130, 36, C.line));
        TX(g, 445, midY[i] + 6, midLabels[i], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
      }
      var sinks = [];
      var sinkDefs = [
        { t: "the", y: 140, c: C.line },
        { t: "key", y: 210, c: C.teal },
        { t: "to", y: 280, c: C.line },
        { t: "cabinets", y: 350, c: C.red }
      ];
      for (var j = 0; j < sinkDefs.length; j++) {
        var sd = sinkDefs[j];
        var fill = sd.c === C.teal ? "#12271f" : (sd.c === C.red ? "#2a1520" : "#151c25");
        sinks.push(box(g, 740, sd.y - 18, 150, 36, sd.c, fill));
        TX(g, 815, sd.y + 6, sd.t, { "font-size": 14.5, "font-weight": 700, fill: sd.c === C.line ? C.ink : sd.c, "text-anchor": "middle" });
      }

      /* edges: gray base, teal highlight to "key", thin red to "cabinets" */
      var edges = [];
      function edge(x1, y1, x2, y2, w, color, op) {
        var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": w, opacity: op || 0.55 }, g);
        edges.push(ln);
        return ln;
      }
      edge(150, 232, 378, 162, 2);
      edge(150, 240, 378, 240, 4);
      edge(150, 248, 378, 318, 2);
      edge(510, 154, 738, 142, 1.5);
      edge(510, 166, 738, 206, 2);
      edge(510, 234, 738, 282, 1.5);
      var hl = edge(510, 246, 738, 214, 6, C.teal, 0.9);
      var bad = edge(510, 250, 738, 346, 1.5, C.red, 0.8);
      edge(510, 314, 738, 146, 1);
      edge(510, 322, 738, 212, 2);
      edge(510, 330, 738, 348, 3);

      /* capacity labels c1..c6 (qualitative widths \u2014 no invented numbers) */
      var labs = [];
      function cap(x, y, s) { labs.push(TX(g, x, y, s, { "font-size": 12.5, fill: C.dim })); }
      cap(252, 190, "c\u2081");
      cap(252, 232, "c\u2082");
      cap(252, 296, "c\u2083");

      var c1 = TX(g, 40, 380, "f(u,v) \u2264 c(u,v) \u2014 every edge has a capacity", { "font-size": 14, fill: C.ink });
      var c2 = TX(g, 40, 402, "flow in = flow out at every node", { "font-size": 13, fill: C.dim });
      var lg1 = S("g", {}, g);
      S("line", { x1: 560, y1: 385, x2: 592, y2: 385, stroke: C.teal, "stroke-width": 5 }, lg1);
      TX(g, 600, 390, "wide path \u2014 flow reaches \u201ckey\u201d", { "font-size": 13, fill: C.sub });
      var lg2 = S("g", {}, g);
      S("line", { x1: 560, y1: 405, x2: 592, y2: 405, stroke: C.red, "stroke-width": 1.5 }, lg2);
      TX(g, 600, 410, "thin path to \u201ccabinets\u201d = bottleneck", { "font-size": 13, fill: C.sub });

      return {
        update: function (t) {
          src.setAttribute("opacity", clamp(t * 3, 0, 1));
          for (var i = 0; i < 3; i++) mids[i].setAttribute("opacity", clamp(t * 3 - 0.4 - i * 0.2, 0, 1));
          for (var j = 0; j < 4; j++) sinks[j].setAttribute("opacity", clamp(t * 3 - 0.8 - j * 0.15, 0, 1));
          for (var k = 0; k < edges.length; k++) edges[k].setAttribute("opacity", clamp(t * 3 - 1.2 - k * 0.06, 0, 1) * (k === 6 ? 0.9 : (k === 7 ? 0.8 : 0.55)));
          for (var m = 0; m < labs.length; m++) labs[m].setAttribute("opacity", clamp(t * 3 - 1.8 - m * 0.1, 0, 1));
          c1.setAttribute("opacity", clamp(t * 3 - 2.2, 0, 1));
          c2.setAttribute("opacity", clamp(t * 3 - 2.4, 0, 1));
          lg1.setAttribute("opacity", clamp(t * 3 - 2.5, 0, 1));
          lg2.setAttribute("opacity", clamp(t * 3 - 2.7, 0, 1));
          hl.setAttribute("stroke-width", 3 + 3 * ease(clamp(t * 2.5 - 1.5, 0, 1)));
          bad.setAttribute("opacity", clamp(t * 3 - 1.6, 0, 1) * 0.8);
        }
      };
    });

  /* ============ scene 6 — headline: correlations vs blank-out ============ */
  step("The payoff: at layer 6, rollout and flow reach Spearman 0.71 / 0.70 with blank-out, while raw attention sits at 0.29 \u2014 and goes negative mid-network.",
    "Table 1 \u2014 Spearman \u03c1 vs blank-out at layer 6 \u00b7 Table 2 \u00b7 vs input gradients",
    function (g) {
      TX(g, 60, 132, "Spearman \u03c1 vs blank-out, layer 6", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 154, "Table 1 \u2014 agreement with the perturbation baseline", { "font-size": 13, fill: C.dim });

      /* left: three bars, base 378, 280 px per 1.0 */
      var base = 378, px = 280;
      S("line", { x1: 60, y1: base, x2: 370, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [
        { cx: 110, v: 0.29, c: C.red, n: "raw" },
        { cx: 210, v: 0.71, c: C.teal, n: "rollout" },
        { cx: 310, v: 0.70, c: C.blue, n: "flow" }
      ];
      var rects = [], vTxs = [], nTxs = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        rects.push(S("rect", { x: b.cx - 35, y: base, width: 70, height: 0, rx: 4, fill: b.c }, g));
        vTxs.push(TX(g, b.cx, base - 10, b.v.toFixed(2), { "font-size": 20, "font-weight": 800, fill: b.c, "text-anchor": "middle" }));
        nTxs.push(TX(g, b.cx, 400, b.n, { "font-size": 15, fill: b.c, "text-anchor": "middle" }));
      }

      /* right: per-layer sparklines, y(v) = 330 - (v+0.2)*180 */
      TX(g, 560, 112, "\u2500\u2500 raw", { "font-size": 13, fill: C.red });
      TX(g, 640, 112, "\u2500\u2500 flow", { "font-size": 13, fill: C.blue });
      TX(g, 560, 138, "every layer, L1 \u2192 L6", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 560, 160, "Table 1 \u2014 raw collapses, flow holds", { "font-size": 13, fill: C.dim });
      function sy(v) { return 330 - (v + 0.2) * 180; }
      function sx(i) { return 560 + i * 68; }
      var rawV = [0.69, 0.10, -0.11, -0.09, 0.20, 0.29];
      var flowV = [0.32, 0.44, 0.70, 0.70, 0.71, 0.70];
      S("line", { x1: 548, y1: sy(0), x2: 912, y2: sy(0), stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
      TX(g, 542, sy(0) + 4, "0", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var rawLine = S("polyline", { fill: "none", stroke: C.red, "stroke-width": 2.5, points: "" }, g);
      var flowLine = S("polyline", { fill: "none", stroke: C.blue, "stroke-width": 2.5, points: "" }, g);
      var rawDots = [], flowDots = [];
      for (var d = 0; d < 6; d++) {
        rawDots.push(S("circle", { cx: sx(d), cy: sy(rawV[d]), r: 3.5, fill: C.red, opacity: 0 }, g));
        flowDots.push(S("circle", { cx: sx(d), cy: sy(flowV[d]), r: 3.5, fill: C.blue, opacity: 0 }, g));
        TX(g, sx(d), 352, "L" + (d + 1), { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      function pts(vals, prog) {
        var n = 1 + prog * 5, out = "", i;
        for (i = 0; i < Math.floor(n); i++) out += sx(i) + "," + sy(vals[i]) + " ";
        var f = n - Math.floor(n);
        if (f > 0 && Math.floor(n) < 6) {
          var a = Math.floor(n);
          out += (sx(a) + f * 68) + "," + (sy(vals[a]) + f * (sy(vals[a + 1]) - sy(vals[a]))) + " ";
        }
        return out;
      }

      var n1 = TX(g, 560, 386, "gradient check (Table 2, layer 6):", { "font-size": 13, fill: C.sub });
      var n2 = seg(g, 560, 406, [
        ["raw ", C.sub], ["0.46", C.red], ["  \u00b7  rollout ", C.sub], ["0.54", C.teal], ["  \u00b7  flow ", C.sub], ["0.61", C.blue]
      ], 13);

      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var h = bars[i].v * px * ease(clamp(t * 2.6 - i * 0.35, 0, 1));
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", base - h);
            vTxs[i].setAttribute("y", base - h - 10);
            vTxs[i].setAttribute("opacity", clamp(t * 2.6 - i * 0.35 - 0.3, 0, 1));
            nTxs[i].setAttribute("opacity", clamp(t * 3 - i * 0.3, 0, 1));
          }
          var p = ease(clamp((t - 0.25) * 2.2, 0, 1));
          rawLine.setAttribute("points", pts(rawV, p));
          flowLine.setAttribute("points", pts(flowV, p));
          for (var d = 0; d < 6; d++) {
            rawDots[d].setAttribute("opacity", p * 6 > d + 0.5 ? 1 : 0);
            flowDots[d].setAttribute("opacity", p * 6 > d + 0.5 ? 1 : 0);
          }
          n1.setAttribute("opacity", clamp(t * 3 - 2.2, 0, 1));
          var w2 = 0;
          try { w2 = n2.getComputedTextLength(); } catch (e) { w2 = 0; }
          n2.setAttribute("opacity", clamp(t * 3 - 2.4, 0, 1));
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return null;
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;background:" + C.bg + ";border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.35)";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" }, null);
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    var titleTx = TX(svg, 40, 54, "Attention Flow in Transformers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "Abnar & Zuidema \u00b7 ACL 2020 \u2014 rollout and max-flow recover input attribution that raw attention loses", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      scenes.push(g);
    }

    /* control bar */
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0a0e13;border-top:1px solid " + C.line;
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:8px;border:1px solid " + C.line + ";background:#151c25;color:" + C.ink + ";font-size:15px;cursor:pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("Prev"), playB = btn("Pause"), nextB = btn("Next");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "margin-left:auto;color:" + C.dim + ";font-size:14px;white-space:nowrap";
    bar.appendChild(indTx);
    root.appendChild(bar);
    el.appendChild(root);

    var idx = 0, t = 1, playing = false, last = 0, raf = 0, cur = null;
    var qs = new URLSearchParams(location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= STEPS.length) { idx = stepN - 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    } else if (!stepN) playing = true;

    function show(i) {
      for (var j = 0; j < scenes.length; j++) scenes[j].setAttribute("display", j === i ? "inline" : "none");
      if (cur && cur.destroy) cur.destroy();
      var g = scenes[i];
      while (g.firstChild) g.removeChild(g.firstChild);
      var built = STEPS[i].build(g);
      cur = built;
      footTx.textContent = STEPS[i].footer;
      capTx.textContent = STEPS[i].caption;
      indTx.textContent = "step " + (i + 1) + " / " + STEPS.length;
      built.update(t);
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!playing) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (dt > 200) dt = 16;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
      cur.update(Math.min(t, 1));
    }

    prevB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + STEPS.length - 1) % STEPS.length; t = 0; show(idx); };
    nextB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + 1) % STEPS.length; t = 0; show(idx); };
    playB.onclick = function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
    };

    show(idx);
    last = 0;
    raf = requestAnimationFrame(frame);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
    return root;
  }

  window.PaperAnim = { mount: mount };
})();