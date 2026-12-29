/* A Persona-Based Neural Conversation Model (ACL 2016) - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ulmfit-acl2018.js"></script>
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
  step("NLP in 2018: everything from scratch",
    "transfer existed - but only for embeddings; the task model was still built from zero",
    function (g) {
      TX(g, 60, 146, "six classification tasks, one wanted recipe:", { "font-size": 14, fill: C.sub });
      var ds = [["TREC-6", "6 classes, 5.5k"], ["IMDb", "2 classes, 25k"], ["AG News", "4 classes, 120k"], ["DBpedia", "14 classes, 560k"], ["Yelp-bi / Yelp-full", "560k / 650k"]];
      var dsn = [];
      ds.forEach(function (d, i) {
        var n = TX(g, 70, 180 + i * 30, d[0] + "   ", { "font-size": 14, fill: C.ink, opacity: 0 });
        var n2 = TX(g, 70, 180 + i * 30, "", {});
        dsn.push(n);
      });
      ds.forEach(function (d, i) {
        var w = d[0].length * 7.6 + 84;
        var n2 = TX(g, 70 + w, 180 + i * 30, d[1], { "font-size": 12, fill: C.dim, opacity: 0 });
        dsn.push(n2);
      });
      var fs = S("rect", { x: 60, y: 348, width: 372, height: 64, rx: 8, fill: C.red, "fill-opacity": 0.15, opacity: 0 }, g);
      var fst = TX(g, 76, 374, "train from scratch:", { "font-size": 14, fill: C.ink, opacity: 0 });
      var fst2 = TX(g, 76, 396, "big datasets, days to converge, per-task architecture", { "font-size": 12, fill: C.dim, opacity: 0 });
      var cx = S("rect", { x: 440, y: 150, width: 480, height: 120, rx: 10, fill: C.line, "fill-opacity": 0.45, opacity: 0 }, g);
      var cxt = TX(g, 460, 178, "existing 'transfer' (CoVe, ELMo-style):", { "font-size": 14, fill: C.ink, opacity: 0 });
      var cxt2 = TX(g, 460, 204, "frozen pretrained features concatenated", { "font-size": 13, fill: C.sub, opacity: 0 });
      var cxt3 = TX(g, 460, 226, "on top of a task model still trained from scratch", { "font-size": 13, fill: C.sub, opacity: 0 });
      var cxt4 = TX(g, 460, 252, "no CV-like end-to-end fine-tuning", { "font-size": 13, fill: C.dim, opacity: 0 });
      var fx = S("rect", { x: 440, y: 286, width: 480, height: 96, rx: 10, fill: C.line, "fill-opacity": 0.45, opacity: 0 }, g);
      var fxt = TX(g, 460, 314, "and fine-tuning whole models was avoided:", { "font-size": 14, fill: C.ink, opacity: 0 });
      var fxt2 = TX(g, 460, 340, "thought to fail across tasks - Dai & Le overfit", { "font-size": 13, fill: C.sub, opacity: 0 });
      var fxt3 = TX(g, 460, 362, "at 10k labels, needed millions of in-domain docs", { "font-size": 13, fill: C.sub, opacity: 0 });
      var q = TX(g, 460, 424, "can one architecture, one procedure, beat SOTA on all six?", { "font-size": 15, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        dsn.forEach(function (n, i) { n.setAttribute("opacity", clamp((t - i * 0.04) * 3, 0, 1)); });
        [fs, fst, fst2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1)); });
        [cx, cxt, cxt2, cxt3, cxt4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1)); });
        [fx, fxt, fxt2, fxt3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.58) * 3, 0, 1)); });
        q.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });
  step("Stage a: pretrain the LM on Wikipedia",
    "language modeling is NLP's ImageNet - grammar, facts, sentiment, learned once",
    function (g) {
      var wkb = S("rect", { x: 60, y: 150, width: 250, height: 88, rx: 10, fill: C.blue, "fill-opacity": 0.2, opacity: 0 }, g);
      var wkt = TX(g, 76, 178, "WikiText-103", { "font-size": 16, fill: C.ink, opacity: 0 });
      var wkt2 = TX(g, 76, 202, "28,595 Wikipedia articles", { "font-size": 13, fill: C.sub, opacity: 0 });
      var wkt3 = TX(g, 76, 222, "103 million words", { "font-size": 13, fill: C.sub, opacity: 0 });
      S("line", { x1: 314, y1: 194, x2: 356, y2: 194, stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "4 3" }, g);
      var lm = S("rect", { x: 360, y: 150, width: 260, height: 88, rx: 10, fill: C.teal, "fill-opacity": 0.18, opacity: 0 }, g);
      var lmt = TX(g, 376, 178, "AWD-LSTM", { "font-size": 16, fill: C.ink, opacity: 0 });
      var lmt2 = TX(g, 376, 202, "3 layers x 1150, embed 400", { "font-size": 13, fill: C.sub, opacity: 0 });
      var lmt3 = TX(g, 376, 222, "regular LSTM + tuned dropout", { "font-size": 13, fill: C.sub, opacity: 0 });
      S("line", { x1: 490, y1: 242, x2: 490, y2: 274, stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "4 3" }, g);
      var ex = S("rect", { x: 300, y: 278, width: 380, height: 66, rx: 8, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g);
      var ext = TX(g, 316, 304, "objective: predict the next word", { "font-size": 14, fill: C.ink, opacity: 0 });
      var ext2 = TX(g, 316, 328, "\"The gold ___\"  ->  dollar", { "font-size": 15, fill: C.teal, opacity: 0 });
      var whys = ["long-term dependencies", "hierarchical relations", "sentiment"];
      var whyn = [];
      whys.forEach(function (w, i) {
        var n = TX(g, 660, 170 + i * 28, "captures " + w, { "font-size": 13, fill: C.sub, opacity: 0 });
        whyn.push(n);
      });
      var once = TX(g, 300, 384, "the expensive step - but done ONCE,", { "font-size": 14, fill: C.ink, opacity: 0 });
      var once2 = TX(g, 300, 406, "reused for every downstream task", { "font-size": 14, fill: C.teal, opacity: 0 });
      var note = TX(g, 660, 360, "no attention, no shortcuts -", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note2 = TX(g, 660, 382, "dropout does the heavy lifting:", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note3 = TX(g, 660, 404, "0.4 layers / 0.3 RNN / 0.4 input / 0.05 emb", { "font-size": 12, fill: C.dim, opacity: 0 });
      var note4 = TX(g, 660, 426, "weight dropout 0.5 on hidden-to-hidden", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        [wkb, wkt, wkt2, wkt3].forEach(function (n) { n.setAttribute("opacity", clamp(t * 3, 0, 1)); });
        [lm, lmt, lmt2, lmt3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1)); });
        [ex, ext, ext2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1)); });
        whyn.forEach(function (n, i) { n.setAttribute("opacity", clamp((t - 0.3 - i * 0.06) * 3, 0, 1)); });
        [once, once2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
        [note, note2, note3, note4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1)); });
      } };
    });
  step("Stage b: fine-tune with two tricks",
    "discriminative rates + slanted triangular schedule - adapt fast, forget nothing",
    function (g) {
      TX(g, 60, 146, "trick 1: a learning rate per layer", { "font-size": 14, fill: C.sub });
      var lrs = [["softmax + L3", "eta^L", 150], ["L2", "eta^L / 2.6", 108], ["L1", "eta^L / 2.6^2", 76], ["embeddings", "eta^L / 2.6^3", 52]];
      var lrn = [];
      lrs.forEach(function (r, i) {
        var y = 164 + i * 44;
        var bx = S("rect", { x: 60, y: y, width: 190, height: 32, rx: 6, fill: C.line, "fill-opacity": 0.55, opacity: 0 }, g);
        var bt = TX(g, 72, y + 21, r[0], { "font-size": 13, fill: C.ink, opacity: 0 });
        var bar = S("rect", { x: 260, y: y + 9, width: r[2], height: 14, rx: 3, fill: C.teal, "fill-opacity": 0.8, opacity: 0 }, g);
        var bl = TX(g, 260 + r[2] + 10, y + 21, r[1], { "font-size": 12, fill: C.sub, opacity: 0 });
        lrn.push([bx, bt, bar, bl]);
      });
      var rule = TX(g, 60, 366, "rule: eta^(l-1) = eta^l / 2.6 going down", { "font-size": 13, fill: C.dim, opacity: 0 });
      var rule2 = TX(g, 60, 388, "top layers relearn fast, general layers nudge", { "font-size": 13, fill: C.dim, opacity: 0 });
      TX(g, 560, 146, "trick 2: slanted triangular rate (STLR)", { "font-size": 14, fill: C.sub });
      var ax = S("line", { x1: 580, y1: 330, x2: 910, y2: 330, stroke: C.line, "stroke-width": 2 }, g);
      var ay = S("line", { x1: 580, y1: 330, x2: 580, y2: 165, stroke: C.line, "stroke-width": 2 }, g);
      var pl = S("polyline", { points: "580,320 613,175 910,315", fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-dasharray": 480, "stroke-dashoffset": 480, opacity: 0 }, g);
      var l1 = TX(g, 620, 168, "eta_max = 0.01", { "font-size": 12, fill: C.orange, opacity: 0 });
      var l2 = TX(g, 584, 352, "10% of iterations: rise", { "font-size": 12, fill: C.dim, opacity: 0 });
      var l3 = TX(g, 750, 352, "then linear decay, ratio 32", { "font-size": 12, fill: C.dim, opacity: 0 });
      var l4 = TX(g, 856, 330, "0.01/32", { "font-size": 11, fill: C.dim, opacity: 0 });
      var ev = S("rect", { x: 560, y: 384, width: 370, height: 76, rx: 8, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g);
      var evt = TX(g, 576, 408, "TREC-6 val error:  no trick 6.38", { "font-size": 13, fill: C.sub, opacity: 0 });
      var evt2 = TX(g, 576, 428, "naive full fine-tune 6.54 (worse!)", { "font-size": 13, fill: C.red, opacity: 0 });
      var evt3 = TX(g, 576, 448, "+ discr + STLR: 5.69", { "font-size": 13, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        lrn.forEach(function (r, i) {
          var o = clamp((t - i * 0.08) * 3, 0, 1);
          r.forEach(function (n) { n.setAttribute("opacity", o); });
          r[2].setAttribute("width", r[2].getAttribute("width"));
        });
        [rule, rule2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1)); });
        pl.setAttribute("opacity", clamp((t - 0.2) * 4, 0, 1));
        pl.setAttribute("stroke-dashoffset", 480 * (1 - clamp((t - 0.25) * 1.8, 0, 1)));
        [l1, l2, l3, l4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1)); });
        [ev, evt, evt2, evt3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1)); });
      } };
    });
  step("Stage c: unfreeze gradually, pool the document",
    "last layer first, one epoch each - and only the classifier head starts from scratch",
    function (g) {
      TX(g, 60, 146, "gradual unfreezing (one epoch per layer):", { "font-size": 14, fill: C.sub });
      var layers = ["softmax + L3", "L2", "L1", "embeddings"];
      var ln = [];
      layers.forEach(function (nm, i) {
        var y = 164 + i * 56;
        var bx = S("rect", { x: 60, y: y, width: 200, height: 40, rx: 6, fill: C.line, "fill-opacity": 0.55, stroke: C.line, opacity: 0 }, g);
        var bt = TX(g, 76, y + 25, nm, { "font-size": 13, fill: C.ink, opacity: 0 });
        var st = TX(g, 274, y + 25, "epoch " + (i + 1) + ": trains", { "font-size": 12, fill: C.teal, opacity: 0 });
        ln.push([bx, bt, st]);
      });
      var hint = TX(g, 60, 400, "frozen layers (dim) keep the general knowledge", { "font-size": 13, fill: C.dim, opacity: 0 });
      var pool = S("rect", { x: 60, y: 420, width: 420, height: 52, rx: 8, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g);
      var poolt = TX(g, 76, 442, "classifier input:  h_c = [h_T, maxpool, meanpool]", { "font-size": 13, fill: C.ink, opacity: 0 });
      var poolt2 = TX(g, 76, 462, "signal anywhere in the review is not lost (long docs: BPT3C)", { "font-size": 12, fill: C.dim, opacity: 0 });
      TX(g, 560, 146, "why not just fine-tune everything ('Full')?", { "font-size": 14, fill: C.sub });
      var axx = 580, axy = 330;
      S("line", { x1: axx, y1: axy, x2: 910, y2: axy, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: axx, y1: axy, x2: axx, y2: 170, stroke: C.line, "stroke-width": 2 }, g);
      var ptsF = "580,240 610,225 640,235 670,220 700,230 730,215 760,228 790,212 820,225 850,210 880,222 910,215";
      var ptsU = "580,205 610,195 640,200 670,192 700,196 730,190 760,194 790,188 820,192 850,186 880,190 910,185";
      var pf = S("polyline", { points: ptsF, fill: "none", stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": 500, "stroke-dashoffset": 500, opacity: 0 }, g);
      var pu = S("polyline", { points: ptsU, fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": 500, "stroke-dashoffset": 500, opacity: 0 }, g);
      var lf = TX(g, 700, 258, "'Full': dips fast, then FORGETS", { "font-size": 12, fill: C.blue, opacity: 0 });
      var lu = TX(g, 700, 178, "ULMFiT: flat or improving", { "font-size": 12, fill: C.teal, opacity: 0 });
      var axl = TX(g, 560, 352, "val error over epochs (Fig. 4) - overfitting climbs,", { "font-size": 12, fill: C.dim, opacity: 0 });
      var axl2 = TX(g, 560, 372, "pretrained knowledge overwritten", { "font-size": 12, fill: C.dim, opacity: 0 });
      var ev = S("rect", { x: 560, y: 396, width: 370, height: 76, rx: 8, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g);
      var evt = TX(g, 576, 420, "TREC-6: 'Last'-only 16.09 (underfits)", { "font-size": 13, fill: C.sub, opacity: 0 });
      var evt2 = TX(g, 576, 440, "from scratch 13.36", { "font-size": 13, fill: C.sub, opacity: 0 });
      var evt3 = TX(g, 576, 460, "gradual unfreeze + discr + STLR: 5.69", { "font-size": 13, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        ln.forEach(function (r, i) {
          var o = clamp((t - i * 0.09) * 3, 0, 1);
          r.forEach(function (n) { n.setAttribute("opacity", o); });
          var active = Math.floor(clamp((t - 0.1) * 1.4, 0, 0.999) * 4);
          if (i === active) { r[0].setAttribute("fill", C.teal); r[0].setAttribute("fill-opacity", 0.3); }
          else { r[0].setAttribute("fill", C.line); r[0].setAttribute("fill-opacity", 0.55); }
        });
        [hint, pool, poolt, poolt2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1)); });
        [pf, pu].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.25) * 4, 0, 1)); });
        pf.setAttribute("stroke-dashoffset", 500 * (1 - clamp((t - 0.3) * 1.6, 0, 1)));
        pu.setAttribute("stroke-dashoffset", 500 * (1 - clamp((t - 0.3) * 1.6, 0, 1)));
        [lf, lu].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
        [axl, axl2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1)); });
        [ev, evt, evt2, evt3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1)); });
      } };
    });
  step("What each trick buys: TREC-6 ablation",
    "validation error, IMDb-style small data - every technique pulls its weight",
    function (g) {
      var bars = [
        ["from scratch", 13.36, C.red],
        ["'Last' only", 16.09, C.red],
        ["no pretraining", 10.67, C.dim],
        ["naive full FT", 6.54, C.orange],
        ["+ discr", 6.36, C.blue],
        ["ULMFiT", 5.69, C.teal]
      ];
      var x0 = 80, bw = 100, gap = 46, base = 440, scale = 11;
      bars.forEach(function (b, i) {
        var x = x0 + i * (bw + gap);
        var h = b[1] * scale;
        S("rect", { x: x, y: base - h, width: bw, height: h, rx: 4, fill: b[2], "fill-opacity": 0.85, opacity: 0, "class": "bar" }, g);
      });
      var bn = [];
      bars.forEach(function (b, i) {
        var x = x0 + i * (bw + gap);
        var vl = TX(g, x + bw / 2, base - b[1] * scale - 10, String(b[1]), { "font-size": 14, fill: b[2], "text-anchor": "middle", opacity: 0 });
        var nm = TX(g, x + bw / 2, base + 24, b[0], { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        bn.push([vl, nm]);
      });
      S("line", { x1: 60, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      var ylab = TX(g, 60, 150, "TREC-6 validation error (%) - 5.5k training examples", { "font-size": 14, fill: C.sub, opacity: 0 });
      var pre = TX(g, 60, 180, "pretraining alone: 10.67 -> 5.69   |   AWD-LSTM beats vanilla LM: 7.41 -> 5.69", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note = TX(g, 60, 214, "naive full fine-tuning can be WORSE than not fine-tuning (6.38 -> 6.54, Table 6)", { "font-size": 13, fill: C.red, opacity: 0 });
      var bars2 = g.querySelectorAll("rect[class=bar]");
      return { update: function (t) {
        ylab.setAttribute("opacity", clamp(t * 4, 0, 1));
        bars2.forEach ? bars2.forEach(function (r, i) {
          var b = bars[i];
          var p = clamp((t - i * 0.1) * 2.5, 0, 1);
          var h = b[1] * scale * p;
          r.setAttribute("y", base - h);
          r.setAttribute("height", h);
          r.setAttribute("opacity", 1);
        }) : null;
        bn.forEach(function (r, i) { r.forEach(function (n) { n.setAttribute("opacity", clamp((t - i * 0.1 - 0.12) * 3, 0, 1)); }); });
        [pre, note].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1)); });
      } };
    });
  step("Headline: one recipe, six wins",
    "error rates across the board - and 100 labels go as far as thousands",
    function (g) {
      TX(g, 60, 150, "test error (%), lower is better", { "font-size": 14, fill: C.sub });
      var pairs = [["IMDb", 8.2, 4.6, "-43.9% vs CoVe"], ["AG News", 6.57, 5.01, "-23.7%"], ["TREC-6", 3.9, 3.6, "vs LSTM-CNN"]];
      var pn = [];
      pairs.forEach(function (p, i) {
        var y = 180 + i * 76;
        var w1 = p[1] * 32, w2 = p[2] * 32;
        var b1 = S("rect", { x: 170, y: y, width: w1, height: 20, rx: 3, fill: C.dim, "fill-opacity": 0.8, opacity: 0 }, g);
        var b2 = S("rect", { x: 170, y: y + 24, width: w2, height: 20, rx: 3, fill: C.teal, "fill-opacity": 0.9, opacity: 0 }, g);
        var t0 = TX(g, 60, y + 30, p[0], { "font-size": 14, fill: C.ink, opacity: 0 });
        var t1 = TX(g, 170 + w1 + 10, y + 15, String(p[1]), { "font-size": 13, fill: C.sub, opacity: 0 });
        var t2 = TX(g, 170 + w2 + 10, y + 39, String(p[2]), { "font-size": 13, fill: C.teal, opacity: 0 });
        var t3 = TX(g, 480, y + 30, p[3], { "font-size": 13, fill: C.teal, opacity: 0 });
        pn.push([b1, b2, t0, t1, t2, t3]);
      });
      var fs = S("rect", { x: 600, y: 160, width: 330, height: 130, rx: 10, fill: C.line, "fill-opacity": 0.45, opacity: 0 }, g);
      var fst = TX(g, 620, 190, "the low-shot result", { "font-size": 14, fill: C.teal, opacity: 0 });
      var fst2 = TX(g, 620, 218, "100 labeled examples = from-scratch", { "font-size": 13, fill: C.ink, opacity: 0 });
      var fst3 = TX(g, 620, 240, "trained on 10x (IMDb) / 20x (AG) more data", { "font-size": 13, fill: C.sub, opacity: 0 });
      var fst4 = TX(g, 620, 268, "+ unlabeled task text: 50x / 100x more", { "font-size": 13, fill: C.sub, opacity: 0 });
      var foot = TX(g, 600, 330, "also: bidirectional ensemble IMDb", { "font-size": 13, fill: C.dim, opacity: 0 });
      var foot2 = TX(g, 600, 352, "5.30 -> 4.58  |  18-24% error cut on", { "font-size": 13, fill: C.dim, opacity: 0 });
      var foot3 = TX(g, 600, 374, "most datasets (Tables 2-3)", { "font-size": 13, fill: C.dim, opacity: 0 });
      var big = TX(g, 480, 452, "pretrain a language model, then fine-tune it carefully.", { "font-size": 17, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return { update: function (t) {
        pn.forEach(function (r, i) {
          var o = clamp((t - i * 0.12) * 3, 0, 1);
          r.forEach(function (n) { n.setAttribute("opacity", o); });
          r[0].setAttribute("width", pairs[i][1] * 32 * clamp((t - i * 0.12) * 2, 0, 1));
          r[1].setAttribute("width", pairs[i][2] * 32 * clamp((t - i * 0.12 - 0.06) * 2, 0, 1));
        });
        [fs, fst, fst2, fst3, fst4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1)); });
        [foot, foot2, foot3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1)); });
        big.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
      } };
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
TX(svg, 40, 54, "Universal Language Model Fine-tuning", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Howard & Ruder - ACL 2018", { "font-size": 16, fill: C.sub });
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
