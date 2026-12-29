/* CMU-MOSEI: Multimodal Language Analysis in the Wild (Zadeh et al. — ACL 2018, P18-1208) — 6 scenes.
   All numbers from the paper (aclanthology.org/P18-1208.pdf): Tables 1–3, Figures 1–5, Sections 2–4. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---------- Scene 1: the problem — three streams, tiny data ---------- */
  step(
    "People mean more than their words: face and voice carry sentiment too. But in 2016 the biggest multimodal dataset had 2,199 clips from 98 speakers — too few to learn how modalities interact.",
    "CMU-MOSEI: multimodal sentiment analysis in the wild — words, faces and voices at scale.",
    function (g) {
      heading(g, "Human communication is multimodal — the data was not");

      var streams = [
        [50, "Language", C.blue, "what is said (words)"],
        [50, "Vision", C.teal, "expressions, gaze, aversion"],
        [50, "Acoustic", C.orange, "tone, pitch, voice quality"]
      ];
      var sEls = [];
      for (var i = 0; i < 3; i++) {
        var sg = card(g, 50, 150 + i * 62, 250, 52, streams[i][2], streams[i][1], []);
        TX(sg, 64, 150 + i * 62 + 44, streams[i][3], { "font-size": 12.5, fill: C.sub });
        sEls.push(sg);
      }
      var arr = arrow(g, 316, 245, 400, 245, C.teal);
      var arrTx = TX(g, 358, 226, "fuse?", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });

      var right = card(g, 416, 150, 494, 150, C.red, "The 2016 bottleneck: CMU-MOSI", [
        "2,199 annotated clips · only 98 speakers.",
        "Models could memorize speakers, not learn",
        "how words, faces and voice interact in the wild."
      ]);

      var chips = [
        [110, "23,453", "annotated segments"],
        [355, "1,000", "distinct speakers"],
        [590, "65:53:36", "total hours"],
        [815, "250", "topics"]
      ];
      var chipEls = [];
      for (var j = 0; j < chips.length; j++) {
        var cg = S("g", null, g);
        S("rect", { x: chips[j][0] - 85, y: 385, width: 170, height: 62, rx: 10, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, cg);
        TX(cg, chips[j][0], 414, chips[j][1], { "font-size": 19, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(cg, chips[j][0], 436, chips[j][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        cg.setAttribute("opacity", 0);
        chipEls.push(cg);
      }
      TX(g, 480, 478, "CMU-MOSEI: ~10x the segments and ~10x the speakers of CMU-MOSI", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < sEls.length; i++) sEls[i].setAttribute("opacity", clamp((t - i * 0.08) * 4, 0, 1));
          right.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
          arrTx.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          arr[0].setAttribute("stroke-dasharray", Math.round(84 * e) + " 200");
          for (var j = 0; j < chipEls.length; j++) chipEls[j].setAttribute("opacity", clamp((t - 0.5 - j * 0.1) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2: dataset pipeline ---------- */
  step(
    "5,000 YouTube monologue videos pass three months of expert QC (one visible speaker, punctuated transcripts) leaving 3,228 videos; sentences become 23,453 segments scored on sentiment [-3,3] and six emotions [0,3].",
    "Collection: YouTube → 14-judge quality control → sentence segmentation → crowd annotation.",
    function (g) {
      heading(g, "From wild YouTube monologues to annotated segments");

      var n1 = node(g, 90, 220, 38, "videos", C.blue);
      TX(g, 90, 214, "5,000", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 90, 234, "raw", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrow(g, 132, 220, 183, 220, C.dim);
      var n2 = node(g, 255, 220, 38, "QC", C.orange);
      TX(g, 255, 212, "14", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 255, 232, "judges", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 255, 292, "3 months, one-speaker check,", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 255, 308, "no moving cameras, punctuated text", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a2 = arrow(g, 297, 220, 348, 220, C.dim);
      var n3 = node(g, 420, 220, 38, "videos", C.teal);
      TX(g, 420, 214, "3,228", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 420, 234, "kept", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      var a3 = arrow(g, 462, 220, 513, 220, C.dim);
      var n4 = node(g, 585, 220, 38, "segments", C.teal);
      TX(g, 585, 212, "23,453", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(g, 585, 232, "7.28s avg", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, 585, 292, "P2FA aligns words ⇄ frames", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 585, 308, "⇄ audio on one clock", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a4 = arrow(g, 627, 220, 678, 220, C.dim);

      var ann = card(g, 694, 150, 216, 148, C.red, "Annotation (AMT)", [
        "3 master workers, >98% OK",
        "Sentiment: [-3, 3]",
        "6 Ekman emotions:",
        "happiness sadness anger",
        "fear disgust surprise [0, 3]"
      ]);

      var chips = [
        [110, "1,000", "speakers"],
        [355, "447,143", "words"],
        [590, "23,026", "unique words"],
        [815, "57% / 43%", "male / female"]
      ];
      var chipEls = [];
      for (var j = 0; j < chips.length; j++) {
        var cg = S("g", null, g);
        S("rect", { x: chips[j][0] - 85, y: 385, width: 170, height: 62, rx: 10, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, cg);
        TX(cg, chips[j][0], 414, chips[j][1], { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(cg, chips[j][0], 436, chips[j][2], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
        cg.setAttribute("opacity", 0);
        chipEls.push(cg);
      }

      var nodes = [n1, n2, n3, n4];
      var arrows = [a1, a2, a3, a4];
      return {
        update: function (t) {
          for (var i = 0; i < nodes.length; i++) {
            nodes[i].setAttribute("opacity", clamp((t - i * 0.15) * 4, 0, 1));
            arrows[i][0].setAttribute("stroke-dasharray", "6 4");
            arrows[i][0].setAttribute("opacity", clamp((t - i * 0.15 - 0.07) * 4, 0, 1));
            arrows[i][1].setAttribute("opacity", clamp((t - i * 0.15 - 0.1) * 4, 0, 1));
          }
          ann.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
          for (var j = 0; j < chipEls.length; j++) chipEls[j].setAttribute("opacity", clamp((t - 0.65 - j * 0.08) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3: DFG structure ---------- */
  step(
    "The Dynamic Fusion Graph gives every modality combination a vertex; an edge exists only when one dynamics is a subset of another (l feeds {l,v} but never {v}). Each of the 19 edges carries a learned sigmoid efficacy α.",
    "DFG: 8 vertices (unimodal, bimodal, trimodal + output) · 19 subset-rule edges · learned efficacies.",
    function (g) {
      heading(g, "Dynamic Fusion Graph — fusion as a sparse, gated graph");

      var T = node(g, 480, 150, 26, "T", C.orange);
      var tri = node(g, 480, 240, 26, "{l,v,a}", C.blue);
      var lv = node(g, 300, 324, 24, "{l,v}", C.teal);
      var la = node(g, 480, 324, 24, "{l,a}", C.teal);
      var va = node(g, 660, 324, 24, "{v,a}", C.teal);
      var l = node(g, 210, 408, 22, "l", C.blue);
      var v = node(g, 480, 408, 22, "v", C.teal);
      var a = node(g, 750, 408, 22, "a", C.orange);

      var edges = [];
      function E(x1, y1, x2, y2, col) {
        var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g);
        ln.setAttribute("opacity", 0);
        edges.push(ln);
      }
      /* unimodal -> bimodal (6) */
      E(222, 392, 288, 340, C.dim); E(462, 388, 312, 340, C.dim);
      E(228, 398, 462, 338, C.dim); E(732, 398, 498, 338, C.dim);
      E(498, 388, 648, 340, C.dim); E(738, 392, 672, 340, C.dim);
      /* bimodal -> trimodal (3) */
      E(312, 302, 466, 256, C.dim); E(480, 300, 480, 266, C.dim); E(648, 302, 494, 256, C.dim);
      /* everything -> T (7): draw the three dynamics + three bimodal + trimodal */
      E(480, 214, 480, 176, C.orange);
      E(318, 306, 462, 168, C.dim); E(642, 306, 498, 168, C.dim);
      E(232, 394, 458, 162, C.dim); E(480, 386, 480, 176, C.dim); E(728, 394, 502, 162, C.dim);

      var aLab = TX(g, 252, 382, "αij", { "font-size": 15, fill: C.red, "font-weight": 700 });
      aLab.setAttribute("opacity", 0);
      var ruleTx = TX(g, 200, 296, "edge eij iff vi ⊂ vj", { "font-size": 13, fill: C.sub });
      ruleTx.setAttribute("opacity", 0);

      var left = card(g, 40, 150, 170, 118, C.teal, "Subset rule", [
        "{l} ⊂ {l,v} ✓",
        "{l} ⊄ {v} ✗",
        "→ 19 edges only"
      ]);
      var rightC = card(g, 745, 150, 178, 118, C.red, "Efficacy", [
        "αij = sigmoid",
        "all 19 from Dα",
        "adapts per input"
      ]);
      TX(g, 480, 478, "vi is multiplied by αij before entering Dj — uninformative channels get attenuated to silence", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });

      var all = [left, rightC, T, tri, lv, la, va, l, v, a];
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) left.setAttribute("opacity", clamp((t - i * 0.05) * 4, 0, 1));
          rightC.setAttribute("opacity", clamp((t - 0.1) * 4, 0, 1));
          ruleTx.setAttribute("opacity", clamp((t - 0.2) * 4, 0, 1));
          var order = [l, v, a, lv, la, va, tri, T];
          for (var k = 0; k < order.length; k++) order[k].setAttribute("opacity", clamp((t - 0.1 - k * 0.07) * 5, 0, 1));
          for (var m = 0; m < edges.length; m++) edges[m].setAttribute("opacity", clamp((t - 0.35 - m * 0.02) * 5, 0, 0.85));
          aLab.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
        }
      };
    }
  );  /* ---------- Scene 4: Graph-MFN pipeline ---------- */
  step(
    "Graph-MFN drops the DFG into the Memory Fusion Network: parallel LSTMs give each modality hidden states; D_l, D_v, D_a turn two-timestep windows into singleton vertices; the DFG output feeds a gated memory that retains or overwrites.",
    "Graph-MFN = MFN with DFG fusion: LSTMs → singleton vertices → DFG → Multiview Gated Memory.",
    function (g) {
      heading(g, "Graph-MFN: the DFG inside the Memory Fusion Network");

      var lstm = card(g, 40, 160, 160, 180, C.blue, "System of LSTMs", [
        "one per modality,",
        "run in parallel",
        "",
        "h^l   h^v   h^a",
        "(words, face, voice)"
      ]);
      var a1 = arrow(g, 204, 250, 246, 250, C.dim);
      var dn = card(g, 250, 160, 130, 180, C.teal, "Dl Dv Da", [
        "input: h[t-1 , t]",
        "two steps =",
        "track CHANGE",
        "of each memory",
        "",
        "→ singletons"
      ]);
      var a2 = arrow(g, 384, 250, 426, 250, C.dim);
      var dfg = card(g, 430, 160, 190, 180, C.red, "DFG", [
        "8 vertices · 19 edges",
        "efficacy-scaled inputs",
        "",
        "output vertex",
        "Tt  (fused state)"
      ]);
      var a3 = arrow(g, 624, 250, 666, 250, C.dim);
      var mem = card(g, 670, 160, 250, 180, C.orange, "Multiview Gated Memory", [
        "ût = Du(Tt)  proposed",
        "γ⁽¹⁾ retain old ut-1",
        "γ⁽²⁾ admit update",
        "",
        "→ stored memory ut",
        "classifier reads sentiment"
      ]);
      TX(g, 480, 400, "Ablation: swap DFG for MFN's Delta-memory Attention Network — same pipeline, lower sentiment A2.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 424, "The graph is the only difference; it wins on every sentiment metric.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });

      var cards = [lstm, dn, dfg, mem];
      var arrows = [a1, a2, a3];
      return {
        update: function (t) {
          for (var i = 0; i < cards.length; i++) cards[i].setAttribute("opacity", clamp((t - i * 0.16) * 4, 0, 1));
          for (var k = 0; k < arrows.length; k++) {
            arrows[k][0].setAttribute("opacity", clamp((t - k * 0.16 - 0.1) * 4, 0, 1));
            arrows[k][1].setAttribute("opacity", clamp((t - k * 0.16 - 0.13) * 4, 0, 1));
          }
        }
      };
    }
  );

  /* ---------- Scene 5: efficacy dynamics ---------- */
  step(
    "Reading the efficacies is the science: when the face is informative every edge runs hot; when the face is uninformative the vision edges cool to blue. Stable priors appear too — l→{l,a} and a→{l,a} stay high everywhere.",
    "Efficacy heatmaps over time t=1…T: which modality dynamics the graph trusts, per utterance.",
    function (g) {
      heading(g, "Interpretability: watching the graph decide who speaks");

      function heat(x0, y0, rows, cols, cellW, cellH, valFn, rowLabels) {
        for (var r = 0; r < rows; r++) {
          TX(g, x0 - 8, y0 + r * (cellH + 3) + cellH - 4, rowLabels[r], { "font-size": 11.5, fill: C.sub, "text-anchor": "end" });
          for (var c = 0; c < cols; c++) {
            var val = valFn(r, c);
            var col;
            if (val > 0.75) col = C.red; else if (val > 0.55) col = C.orange; else if (val > 0.4) col = "#8a7a4a"; else if (val > 0.25) col = "#3d6a8f"; else col = C.blue;
            S("rect", { x: x0 + c * (cellW + 2), y: y0 + r * (cellH + 3), width: cellW, height: cellH, rx: 2, fill: col, opacity: 0.9 }, g);
          }
        }
        TX(g, x0, y0 + rows * (cellH + 3) + 18, "t = 1", { "font-size": 11.5, fill: C.dim });
        TX(g, x0 + cols * (cellW + 2) - 30, y0 + rows * (cellH + 3) + 18, "t = T", { "font-size": 11.5, fill: C.dim });
      }
      function hash(r, c, s) { var x = Math.sin(r * 12.9898 + c * 78.233 + s * 37.719) * 43758.5453; return x - Math.floor(x); }

      var rowLabels = ["l → {l,a}", "a → {l,a}", "l → T", "a → T", "v → {l,v}", "v → T"];
      /* case I: vision informative -> all edges hot */
      function valI(r, c) { return 0.55 + 0.4 * hash(r, c, 1); }
      /* case II: vision uninformative -> vision rows cool, rest like case I */
      function valII(r, c) { var base = 0.55 + 0.4 * hash(r, c, 1); if (r >= 4) base = 0.08 + 0.25 * hash(r, c, 2); return base; }

      TX(g, 250, 155, "Case I: face + voice agree with words", { "font-size": 14, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      heat(120, 175, 6, 10, 26, 16, valI, rowLabels);
      TX(g, 710, 155, "Case II: face uninformative — vision edges cool", { "font-size": 14, fill: C.red, "font-weight": 700, "text-anchor": "middle" });
      heat(580, 175, 6, 10, 26, 16, valII, rowLabels);

      var note = TX(g, 480, 330, "red = strong · blue = suppressed", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      var priors = card(g, 250, 358, 460, 106, C.orange, "Stable priors across all cases", [
        "l → {l,a} and a → {l,a} stay high: language leads, audio fuses first;",
        "vision joins only when informative;",
        "l → T and a → T stay low — trimodal fusion opens last."
      ]);

      return {
        update: function (t) {
          note.setAttribute("opacity", clamp(t * 4, 0, 1));
          priors.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 6: headline results ---------- */
  step(
    "On CMU-MOSEI, Graph-MFN's graph fusion posts sentiment A2 76.9 against the previous best 76.4 — and lifts regression r from 0.52 to 0.54 — while weighted accuracy improves on all six emotions.",
    "Headline: new state of the art on sentiment + interpretable efficacies that explain modality contributions.",
    function (g) {
      heading(g, "Sentiment A2 accuracy — previous best vs Graph-MFN");

      var bars = [
        ["Vision-only SOTA", 73.9, C.dim],
        ["Language-only SOTA", 74.3, C.blue],
        ["Acoustic-only SOTA", 74.2, C.blue],
        ["Previous multimodal best", 76.4, C.sub],
        ["Graph-MFN", 76.9, C.teal]
      ];
      var hs = [];
      for (var i = 0; i < bars.length; i++) {
        hs.push(hbar(g, 60, 165 + i * 56, 360, 26, bars[i][2], bars[i][0], bars[i][1].toFixed(1) + " A2"));
      }
      var side = card(g, 545, 160, 365, 240, C.red, "Also new best (Table 3)", [
        "F1 77.0  (prev 76.4)",
        "A5 45.1 · A7 45.0",
        "MAE 0.71  (prev 0.72)",
        "r 0.54  (prev 0.52)",
        "",
        "All 6 emotions: WA up",
        "(Anger 62.6, Disgust 69.1,",
        "Fear 62.0, Surprise 53.7)"
      ]);
      TX(g, 727, 432, "Unimodal models plateau near 74; fusion is where the gain lives.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          for (var i = 0; i < hs.length; i++) hs[i].set(clamp((t - i * 0.1) * 2.5, 0, 1) * (bars[i][1] - 70) / 8, t > 0.25 + i * 0.1);
          side.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        }
      };
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CMU-MOSEI: multimodal language in the wild", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zadeh et al., ACL 2018 — 23,453 wild segments; DFG learns when each modality speaks.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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