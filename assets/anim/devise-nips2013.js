/* DeViSE: A Deep Visual-Semantic Embedding Model (NeurIPS 2013) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/devise-nips2013.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }

  /* ============ scene 1 — the three-phase recipe ============ */
  step("DeViSE is a three-phase recipe. Phase 1: a skip-gram language model pre-trained on 5.7M Wikipedia articles (5.4B words, ~155,000-term lexicon) provides the word vectors. Phase 2: a Krizhevsky-style CNN pre-trained on ILSVRC-2012 provides the visual features. Phase 3: strip the CNN's softmax and train a linear projection M into the text space — M first, then backpropagate into the CNN.",
    "Section 3: two pre-trained models, one joint visual-semantic embedding.",
    function (g) {
      var p1 = TX(g, 80, 130, "Phase 1 — language", { "font-size": 14, "font-weight": 800, fill: C.orange, opacity: 0 });
      var lm = box(g, 55, 150, 230, 96, "Skip-gram LM\n5.7M Wikipedia articles\n5.4B words · ~155K lexicon", C.orange, 12.5);
      var wv = box(g, 55, 290, 230, 74, "Word vectors t\u20d7\n500-D or 1000-D\nunit norm", C.orange, 13);
      var arW = arrow(g, 170, 246, 170, 284, C.orange);
      var p2 = TX(g, 660, 130, "Phase 2 — vision", { "font-size": 14, "font-weight": 800, fill: C.blue, opacity: 0 });
      var cnn = box(g, 640, 150, 240, 96, "Krizhevsky CNN\nILSVRC-2012 winner\n1000-way softmax", C.blue, 12.5);
      var feat = box(g, 640, 290, 240, 74, "Top-layer features\n4096-D", C.blue, 13);
      var arF = arrow(g, 760, 246, 760, 284, C.blue);
      var p3 = TX(g, 372, 130, "Phase 3 — DeViSE", { "font-size": 14, "font-weight": 800, fill: C.teal, opacity: 0 });
      var dv = box(g, 355, 190, 250, 120, "Joint model\nCNN minus softmax\n+ linear projection M\nM \u2192 text space", C.teal, 13);
      var arL = arrow(g, 285, 327, 350, 268, C.orange);
      var arR = arrow(g, 635, 327, 610, 268, C.blue);
      var note = TX(g, 480, 380, "train M first (vision + text frozen), then", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 480, 400, "backprop into the CNN (+1\u20133% absolute)", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(p1, ease(t * 8 - 0));
          show(lm, ease(t * 8 - 0.4));
          show(wv, ease(t * 8 - 1.0));
          show(arW, ease(t * 8 - 0.9));
          show(p2, ease(t * 8 - 0.2));
          show(cnn, ease(t * 8 - 0.6));
          show(feat, ease(t * 8 - 1.2));
          show(arF, ease(t * 8 - 1.1));
          show(p3, ease(t * 8 - 1.8));
          show(dv, ease(t * 8 - 2.2));
          show(arL, ease(t * 8 - 2.8));
          show(arR, ease(t * 8 - 3.0));
          show(note, ease(t * 8 - 3.6));
          show(note2, ease(t * 8 - 4.0));
        }
      };
    });

  /* ============ scene 2 — the ranking-loss contest ============ */
  step("The only loss in the paper. For each training image, the projected image vector Mv must beat every wrong label's word vector by a margin of 0.1: loss = sum over j of max[0, margin \u2212 t_label\u00b7Mv(image) + t_j\u00b7Mv(image)]. A photo of an oceanic white-tip shark needs only to land closer to \u2018shark\u2019 than to \u2018nuclear submarine\u2019 — the language model guarantees the shark words cluster together, so unseen labels stay reachable.",
    "Equation (1): only rank order matters, not distances.",
    function (g) {
      var eq = TX(g, 480, 126, "loss(image, label) = \u03a3j\u2260label  max[0, margin \u2212 t\u20d7label M v(image) + t\u20d7j M v(image)]", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var eq2 = TX(g, 480, 150, "margin = 0.1 (fixed)  \u00b7  t vectors unit-norm, from the language model", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var img = box(g, 70, 210, 190, 80, "photo of an\noceanic white-tip shark", C.blue, 13);
      var arM = arrow(g, 260, 250, 340, 250, C.teal);
      var labM = TX(g, 300, 236, "Mv(image)", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      /* text-space axis */
      var axis = S("line", { x1: 360, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var axl = TX(g, 900, 402, "text space (word-vector geometry)", { "font-size": 12, fill: C.dim, "text-anchor": "end", opacity: 0 });
      /* dot cluster: shark words near Mv, submarine far right */
      var mv = S("circle", { cx: 560, cy: 300, r: 7, fill: C.teal, opacity: 0 }, g);
      var mvl = TX(g, 560, 280, "Mv(image)", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var dots = [
        ["tiger shark", 470, 350, C.teal],
        ["bull shark", 520, 245, C.teal],
        ["blacktip shark", 610, 345, C.teal],
        ["shark", 545, 375, C.teal],
        ["nuclear submarine", 830, 330, C.red]
      ];
      var els = [];
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        els.push([S("circle", { cx: d[1], cy: d[2], r: 5.5, fill: d[3], opacity: 0 }, g),
        TX(g, d[1], d[2] + 22, d[0], { "font-size": 11.5, "font-weight": 700, fill: d[3], "text-anchor": "middle", opacity: 0 })]);
      }
      var near = S("path", { d: "M455 395 L455 407 L660 407 L660 395", stroke: C.teal, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
      var nearl = TX(g, 557, 425, "the model saw \u2018tiger shark\u2019, \u2018bull shark\u2019, \u2018blue shark\u2019 \u2014 never \u2018shark\u2019", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var farl = TX(g, 830, 296, "wrong, but far", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(eq, ease(t * 8 - 0));
          show(eq2, ease(t * 8 - 0.5));
          show(img, ease(t * 8 - 1.0));
          show(arM, ease(t * 8 - 1.5));
          show(labM, ease(t * 8 - 1.6));
          show(axis, ease(t * 8 - 1.8));
          show(axl, ease(t * 8 - 1.9));
          show(mv, ease(t * 8 - 2.2));
          show(mvl, ease(t * 8 - 2.3));
          for (var i = 0; i < els.length; i++) show(els[i], ease(t * 8 - 2.8 - i * 0.4));
          show(near, ease(t * 8 - 5.0));
          show(nearl, ease(t * 8 - 5.2));
          show(farl, ease(t * 8 - 4.6));
        }
      };
    });

  /* ============ scene 3 — Table 1: trained 1K classes ============ */
  step("On the standard ILSVRC-2012 1K validation set, DeViSE is within a point of the softmax at flat hit@10 — 83.3 (500-D) and 85.0 (1000-D) vs 85.0 — while a random-embedding control scores 80.6\u201381.5. The gain over random embeddings shows the language model's structure is what matters, not the architecture.",
    "Table 1: flat hit@10, % \u2014 chance is 1.0.",
    function (g) {
      var title = TX(g, 480, 128, "Trained classes: flat hit@10 (%)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var baseY = 430, maxV = 95, maxH = 240;
      var data = [
        ["softmax", 85.0, C.blue],
        ["DeViSE-1000", 85.0, C.teal],
        ["DeViSE-500", 83.3, C.teal],
        ["random-1000", 81.5, C.dim],
        ["random-500", 80.6, C.dim]
      ];
      var bars = [], labs = [];
      for (var i = 0; i < data.length; i++) {
        var x = 150 + i * 145;
        bars.push(bar(g, x, baseY, 84, data[i][2], data[i][1], maxV, maxH, data[i][1].toFixed(1)));
        labs.push(TX(g, x + 42, baseY + 26, data[i][0], { "font-size": 12.5, "font-weight": 700, fill: data[i][2] === C.dim ? C.sub : data[i][2], "text-anchor": "middle", opacity: 0 }));
      }
      var ax = S("line", { x1: 110, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var note = TX(g, 480, 478, "DeViSE matches softmax on trained classes \u2014 and unlike softmax, it can also predict labels it never trained on.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(title, ease(t * 8 - 0));
          show(ax, ease(t * 8 - 0.4));
          for (var i = 0; i < bars.length; i++) {
            var e = ease(t * 8 - 1.0 - i * 0.7);
            show(bars[i].rect, e > 0 ? 1 : 0);
            show(bars[i].val, e);
            bars[i].set(e);
            show(labs[i], e);
          }
          show(note, ease(t * 8 - 5.2));
        }
      };
    });
  /* ============ scene 4 — zero-shot: Table 2 ============ */
  step("Zero-shot: 1,589 labels never seen in image training. DeViSE scores 6.0% hit@1 rising to 36.4% hit@20 on the easiest (2-hop) set; softmax scores 0% at every k — it cannot emit a label outside its 1000 outputs. Gains shrink as labels grow harder (3-hop: 1.7\u201312.5; 21K: 0.8\u20136.0), but the model is still guessing at all.",
    "Table 2: flat hit@k (%), 2-hop zero-shot labels.",
    function (g) {
      var title = TX(g, 480, 128, "Never-trained labels (2-hop, 1,589 classes): flat hit@k (%)", { "font-size": 16.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var baseY = 430, maxV = 40, maxH = 240;
      var data = [["k=1", 6.0], ["k=2", 10.0], ["k=5", 18.1], ["k=10", 26.4], ["k=20", 36.4]];
      var bars = [], labs = [];
      for (var i = 0; i < data.length; i++) {
        var x = 150 + i * 145;
        bars.push(bar(g, x, baseY, 84, C.teal, data[i][1], maxV, maxH, data[i][1].toFixed(1)));
        labs.push(TX(g, x + 42, baseY + 26, data[i][0], { "font-size": 12.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var ax = S("line", { x1: 110, y1: baseY, x2: 900, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var sm = TX(g, 480, 190, "softmax baseline: 0% at every k", { "font-size": 15, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var sm2 = TX(g, 480, 212, "a 1000-way softmax cannot output a label it never had", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(title, ease(t * 8 - 0));
          show(sm, ease(t * 8 - 0.5));
          show(sm2, ease(t * 8 - 0.8));
          show(ax, ease(t * 8 - 1.0));
          for (var i = 0; i < bars.length; i++) {
            var e = ease(t * 8 - 1.6 - i * 0.7);
            show(bars[i].rect, e > 0 ? 1 : 0);
            show(bars[i].val, e);
            bars[i].set(e);
            show(labs[i], e);
          }
        }
      };
    });

  /* ============ scene 5 — hierarchical precision, +82% ============ */
  step("Scoring against the WordNet hierarchy, DeViSE beats the softmax baseline at hierarchical precision for k = 5, 10, 20 on the two harder zero-shot sets, with relative gains as large as 82% (3-hop, k=20: 0.236 vs 0.130). On the easiest 2-hop set the softmax still wins at k=2 — visual similarity dominates only when labels are semantically close to training labels.",
    "Table 3: hierarchical precision@20, DeViSE vs softmax.",
    function (g) {
      var title = TX(g, 480, 128, "Hierarchical precision@20 against the WordNet hierarchy", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var baseY = 420, maxV = 0.26, maxH = 220;
      var groups = [
        ["2-hop", [["softmax", 0.179, C.red], ["DeViSE", 0.233, C.teal]]],
        ["3-hop", [["softmax", 0.130, C.red], ["DeViSE", 0.236, C.teal]]]
      ];
      var bars = [], labs = [];
      for (var gi = 0; gi < 2; gi++) {
        var gx = 250 + gi * 300;
        labs.push(TX(g, gx + 75, baseY + 26, groups[gi][0], { "font-size": 13, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        for (var i = 0; i < 2; i++) {
          var d = groups[gi][1][i];
          var x = gx + i * 95;
          bars.push(bar(g, x, baseY, 62, d[2], d[1], maxV, maxH, d[1].toFixed(3)));
        }
      }
      var ax = S("line", { x1: 160, y1: baseY, x2: 830, y2: baseY, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var up = TX(g, 790, 200, "+82% relative", { "font-size": 19, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var up2 = TX(g, 790, 222, "(3-hop, k=20)", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var arU = arrow(g, 742, 210, 712, 220, C.orange);
      var note = TX(g, 480, 478, "softmax precision@1 is 0 \u2014 it can never directly predict a zero-shot label", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(title, ease(t * 8 - 0));
          show(ax, ease(t * 8 - 0.4));
          for (var i = 0; i < bars.length; i++) {
            var e = ease(t * 8 - 1.0 - i * 0.6);
            show(bars[i].rect, e > 0 ? 1 : 0);
            show(bars[i].val, e);
            bars[i].set(e);
          }
          for (var j = 0; j < labs.length; j++) show(labs[j], ease(t * 8 - 1.2 - j * 0.6));
          show(up, ease(t * 8 - 3.8));
          show(up2, ease(t * 8 - 4.0));
          show(arU, ease(t * 8 - 4.2));
          show(note, ease(t * 8 - 4.8));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("The headline: DeViSE matches a 1000-way softmax on the classes it was trained on (85.0 hit@10, identical to softmax) while also reaching 1,589 labels it never saw (6.0\u201336.4% hit@k), where softmax scores zero. The authors' conclusion: 1-of-N classification is outmoded — models should predict in the language space, where the label set is open.",
    "Tables 1\u20132: parity on trained classes, non-zero on novel ones.",
    function (g) {
      var t1 = TX(g, 250, 150, "Trained 1K classes", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var b1 = TX(g, 250, 240, "85.0", { "font-size": 72, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var t1b = TX(g, 250, 275, "flat hit@10 \u2014 identical to softmax", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var c1 = S("rect", { x: 90, y: 300, width: 320, height: 34, rx: 6, fill: "#131a22", stroke: C.teal, opacity: 0 }, g);
      var c1t = TX(g, 250, 322, "no accuracy lost on 1K", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var div = S("line", { x1: 480, y1: 130, x2: 480, y2: 350, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var t2 = TX(g, 710, 150, "1,589 novel zero-shot labels", { "font-size": 16, "font-weight": 700, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var b2 = TX(g, 710, 240, "6.0 \u2192 36.4", { "font-size": 56, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var t2b = TX(g, 710, 275, "hit@1 \u2192 hit@20, 2-hop set", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var c2 = S("rect", { x: 550, y: 300, width: 320, height: 34, rx: 6, fill: "#131a22", stroke: C.red, opacity: 0 }, g);
      var c2t = TX(g, 710, 322, "softmax: 0 at every k", { "font-size": 12.5, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var tail = TX(g, 480, 420, "\u201c1-of-N classification is outmoded\u201d \u2014 predict in the open language space", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(t1, ease(t * 8 - 0));
          show(b1, ease(t * 8 - 0.4));
          show(t1b, ease(t * 8 - 1.0));
          show(c1, ease(t * 8 - 1.4));
          show(c1t, ease(t * 8 - 1.5));
          show(div, ease(t * 8 - 1.8));
          show(t2, ease(t * 8 - 2.0));
          show(b2, ease(t * 8 - 2.4));
          show(t2b, ease(t * 8 - 3.0));
          show(c2, ease(t * 8 - 3.4));
          show(c2t, ease(t * 8 - 3.5));
          show(tail, ease(t * 8 - 4.4));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DeViSE: Deep Visual-Semantic Embedding", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Train an image model in word-vector space: parity on 1K classes, plus thousands of labels it never saw.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();