/* A Convolutional Neural Network for Modelling Sentences (ACL 2014) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcnn-acl2014.js"></script>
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
  step("A sentence is not a bag of words",
    "Same words, different meaning - the model must care about order",
    function (g) {
      TX(g, 60, 150, "two sentences, same words", { "font-size": 15, fill: C.ink });
      var s1 = ["dog", "bites", "man"];
      var s2 = ["man", "bites", "dog"];
      s1.forEach(function (w, i) {
        TX(g, 60 + i * 100, 190, w, { "font-size": 16, fill: i === 0 ? C.teal : C.ink });
        TX(g, 60 + i * 100, 236, s2[i], { "font-size": 16, fill: i === 2 ? C.teal : C.ink });
      });
      TX(g, 60, 262, "the dog is the victim", { "font-size": 13, fill: C.teal });
      TX(g, 260, 262, "the dog is the biter", { "font-size": 13, fill: C.teal });
      var bag = TX(g, 60, 320, "bag-of-words:  {dog, bites, man}", { "font-size": 14, fill: C.sub, opacity: 0 });
      var same = TX(g, 60, 348, "one shared vector - both sentences collapse", { "font-size": 13, fill: C.dim, opacity: 0 });
      var nbow = S("rect", { x: 60, y: 372, width: 420, height: 40, rx: 8, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g);
      var nbxt = TX(g, 76, 397, "NBoW: sum embeddings -> one vector", { "font-size": 14, fill: C.ink, opacity: 0 });
      var tdnn = S("rect", { x: 60, y: 424, width: 420, height: 40, rx: 8, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g);
      var tdxt = TX(g, 76, 449, "Max-TDNN: keeps only the single max", { "font-size": 14, fill: C.ink, opacity: 0 });
      var ask = TX(g, 540, 320, "?", { "font-size": 60, fill: C.orange, opacity: 0 });
      var q1 = TX(g, 540, 390, "how do we keep order AND", { "font-size": 14, fill: C.sub, opacity: 0 });
      var q2 = TX(g, 540, 412, "cover the whole sentence?", { "font-size": 14, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        bag.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1));
        same.setAttribute("opacity", clamp((t - 0.25) * 3, 0, 1));
        [nbow, nbxt].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1)); });
        [tdnn, tdxt].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1)); });
        ask.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1));
        [q1, q2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1)); });
      } };
    });
  step("Wide convolution: filters read every window",
    "A width-3 filter slides over the sentence; zero padding reaches the margins",
    function (g) {
      var words = ["The", "cat", "sat", "on", "the", "red", "mat"];
      var x0 = 70, dx = 78, wy = 170;
      words.forEach(function (w, i) {
        TX(g, x0 + i * dx, wy, w, { "font-size": 18, fill: C.ink });
      });
      TX(g, x0, 130, "sentence matrix s: one embedding column per word (d = 4)", { "font-size": 14, fill: C.sub });
      var win = S("rect", { x: x0 - 12, y: wy - 30, width: 212, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 620, 130, "wide conv, m = 3", { "font-size": 14, fill: C.sub });
      var acts = [];
      var labels = [];
      for (var j = 0; j < 9; j++) {
        var ax = 90 + j * 92;
        var v = [0.1, 0.9, 0.3, 0.2, 0.85, 0.3, 0.2, 0.7, 0.15][j];
        S("rect", { x: ax, y: 300, width: 64, height: 120, rx: 5, fill: C.line, "fill-opacity": 0.3 }, g);
        var b = S("rect", { x: ax, y: 420, width: 64, height: 0, rx: 5, fill: j === 4 ? C.orange : C.blue, "fill-opacity": 0.9 }, g);
        acts.push({ b: b, v: v });
        labels.push(TX(g, ax + 32, 448, "", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      TX(g, 620, 170, "c_j = m^T s(j-m+1 : j)", { "font-size": 15, fill: C.ink });
      var e1 = TX(g, 620, 210, "output length s + m - 1 = 9", { "font-size": 13, fill: C.sub, opacity: 0 });
      var e2 = TX(g, 620, 232, "zero padding: margin words", { "font-size": 13, fill: C.sub, opacity: 0 });
      var e3 = TX(g, 620, 254, "still get filtered", { "font-size": 13, fill: C.sub, opacity: 0 });
      var e4 = TX(g, 620, 290, "each filter = an n-gram detector,", { "font-size": 13, fill: C.teal, opacity: 0 });
      var e5 = TX(g, 620, 312, "same phrase anywhere in the sentence", { "font-size": 13, fill: C.teal, opacity: 0 });
      var hl = TX(g, x0 + 2 * dx, 250, "'sat on the' fires 0.85", { "font-size": 13, fill: C.orange, opacity: 0 });
      return { update: function (t) {
        var p = clamp((t - 0.1) * 1.4, 0, 1);
        var idx = Math.min(8, Math.floor(p * 9));
        win.setAttribute("opacity", p > 0 ? 1 : 0);
        win.setAttribute("x", String(x0 - 12 + Math.min(idx, 4) * dx));
        acts.forEach(function (a, i) {
          var q = ease(clamp((t - 0.12 - i * 0.07) * 3, 0, 1));
          a.b.setAttribute("height", (120 * a.v * q).toFixed(1));
          a.b.setAttribute("y", (420 - 120 * a.v * q).toFixed(1));
          labels[i].textContent = a.v.toFixed(2);
          labels[i].setAttribute("y", String(420 - 120 * a.v * q - 8));
          labels[i].setAttribute("opacity", q > 0.9 ? 1 : 0);
        });
        [e1, e2, e3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1)); });
        [e4, e5].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1)); });
        hl.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
      } };
    });
  step("Dynamic k-max pooling: keep the top k, in order",
    "k shrinks with depth: low layers keep many positions, the top keeps a few",
    function (g) {
      TX(g, 60, 150, "max pooling (Max-TDNN)", { "font-size": 15, fill: C.ink });
      var rowA = [0.1, 0.9, 0.3, 0.2, 0.85, 0.3, 0.2, 0.7, 0.15];
      rowA.forEach(function (v, i) {
        var col = v === 0.9 ? C.teal : C.dim;
        S("rect", { x: 60 + i * 44, y: 200 - v * 40, width: 34, height: v * 40, rx: 4, fill: col, "fill-opacity": 0.9 }, g);
      });
      var mx = TX(g, 60, 232, "-> keeps 1 value: 0.9 (how many fired? unknown)", { "font-size": 13, fill: C.sub });
      TX(g, 60, 290, "k-max pooling", { "font-size": 15, fill: C.ink });
      rowA.forEach(function (v, i) {
        var keep = v >= 0.7;
        var col = keep ? C.teal : C.dim;
        S("rect", { x: 60 + i * 44, y: 340 - v * 40, width: 34, height: v * 40, rx: 4, fill: col, "fill-opacity": keep ? 0.9 : 0.35 }, g);
        if (keep) TX(g, 60 + i * 44 + 17, 348 - v * 40 - 8, v.toFixed(2), { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      });
      var km = TX(g, 60, 372, "-> keeps top 3 in original order: 0.9 ... 0.85 ... 0.7", { "font-size": 13, fill: C.sub, opacity: 0 });
      var f1 = TX(g, 560, 170, "k_l = max(k_top, ceil((L - l)/L * s))", { "font-size": 16, fill: C.orange, opacity: 0 });
      var ex = TX(g, 560, 220, "L = 3 layers, s = 18 words, k_top = 3:", { "font-size": 14, fill: C.ink, opacity: 0 });
      var r1 = TX(g, 560, 260, "layer 1:  k1 = 12", { "font-size": 15, fill: C.teal, opacity: 0 });
      var r2 = TX(g, 560, 290, "layer 2:  k2 = 6", { "font-size": 15, fill: C.teal, opacity: 0 });
      var r3 = TX(g, 560, 320, "layer 3:  k3 = k_top = 3", { "font-size": 15, fill: C.teal, opacity: 0 });
      var why = TX(g, 560, 372, "a positive word can appear often;", { "font-size": 13, fill: C.dim, opacity: 0 });
      var why2 = TX(g, 560, 394, "a negated clause appears far less", { "font-size": 13, fill: C.dim, opacity: 0 });
      var bars = [];
      [12, 6, 3].forEach(function (k, i) {
        bars.push(S("rect", { x: 830 + i * 40, y: 440 - k * 8, width: 30, height: k * 8, rx: 4, fill: C.blue, "fill-opacity": 0.85, opacity: 0 }, g));
        TX(g, 845 + i * 40, 458, "l" + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      });
      return { update: function (t) {
        km.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        f1.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        ex.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        r1.setAttribute("opacity", clamp((t - 0.58) * 3, 0, 1));
        r2.setAttribute("opacity", clamp((t - 0.66) * 3, 0, 1));
        r3.setAttribute("opacity", clamp((t - 0.74) * 3, 0, 1));
        [why, why2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1)); });
        bars.forEach(function (b) { b.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
      } };
    });
  step("Layers induce a feature graph - no parser needed",
    "Global pooling lets a width-2 filter high up link words far apart",
    function (g) {
      var words = ["The", "cat", "sat", "on", "the", "red", "mat"];
      var x0 = 80, dx = 100, y0 = 470;
      words.forEach(function (w, i) {
        TX(g, x0 + i * dx, y0, w, { "font-size": 15, fill: C.ink });
        S("circle", { cx: x0 + i * dx, cy: y0 - 34, r: 5, fill: C.sub }, g);
      });
      var l1 = [], l2 = [], l3 = [];
      function node(layer, i, n, y) {
        var x = 130 + i * (700 / Math.max(1, n - 1));
        S("circle", { cx: x, cy: y, r: 5, fill: layer === 3 ? C.teal : C.blue }, g);
        return { x: x, y: y };
      }
      for (var i = 0; i < 5; i++) l1.push(node(2, i, 5, 360));
      for (var j = 0; j < 3; j++) l2.push(node(3, j, 3, 250));
      var root = { x: 480, y: 150 };
      S("circle", { cx: root.x, cy: root.y, r: 6, fill: C.teal }, g);
      var edges = [];
      function edge(a, b, col, delay) {
        var e = S("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
        edges.push({ e: e, delay: delay });
      }
      var wordNodes = words.map(function (w, i) { return { x: x0 + i * dx, y: y0 - 34 }; });
      l1.forEach(function (n, i) { edge(wordNodes[i], n, C.dim, 0.1); edge(wordNodes[i + 1], n, C.dim, 0.12); });
      l2.forEach(function (n, i) { edge(l1[i], n, C.blue, 0.25); edge(l1[i + 1], n, C.blue, 0.27); });
      edge(l2[0], root, C.teal, 0.4);
      edge(l2[1], root, C.teal, 0.42);
      edge(l2[2], root, C.teal, 0.44);
      var far = S("line", { x1: wordNodes[1].x, y1: wordNodes[1].y, x2: l2[2].x, y2: l2[2].y, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var t1 = TX(g, 620, 320, "width-3 conv below:", { "font-size": 13, fill: C.sub, opacity: 0 });
      var t2 = TX(g, 620, 342, "local n-grams", { "font-size": 13, fill: C.sub, opacity: 0 });
      var t3 = TX(g, 620, 392, "width-2 filter above can connect", { "font-size": 13, fill: C.orange, opacity: 0 });
      var t4 = TX(g, 620, 414, "'cat' and 'mat' - a phrase-like", { "font-size": 13, fill: C.orange, opacity: 0 });
      var t5 = TX(g, 620, 436, "relation with no parse tree", { "font-size": 13, fill: C.orange, opacity: 0 });
      var t6 = TX(g, 60, 120, "the induced graph: connected, acyclic, rooted (paper Fig. 1)", { "font-size": 14, fill: C.sub });
      return { update: function (t) {
        edges.forEach(function (o) { o.e.setAttribute("opacity", clamp((t - o.delay) * 4, 0, 1)); });
        far.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        [t1, t2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1)); });
        [t3, t4, t5].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
      } };
    });
  step("Four benchmarks, one architecture",
    "86.8% binary sentiment beats the parse-tree RecNN - with no external structure",
    function (g) {
      function barRow(x, y, w, rows, scale, hi) {
        rows.forEach(function (r, i) {
          var yy = y + i * 34;
          TX(g, x, yy + 15, r.n, { "font-size": 13, fill: i === rows.length - 1 ? C.ink : C.sub });
          S("rect", { x: x + 150, y: yy, width: w, height: 22, rx: 4, fill: C.line, "fill-opacity": 0.3 }, g);
          r.b = S("rect", { x: x + 150, y: yy, width: 0, height: 22, rx: 4, fill: i === rows.length - 1 && hi ? C.teal : C.blue, "fill-opacity": 0.85 }, g);
          r.t = TX(g, x + 158, yy + 16, "", { "font-size": 12, fill: C.ink });
          r.base = x + 150;
          r.w = w;
          r.v = r.vv;
        });
      }
      var sst = [
        { n: "NBOW", vv: 80.5 }, { n: "RECNTN (RecNN)", vv: 85.4 }, { n: "DCNN", vv: 86.8 }
      ];
      TX(g, 60, 140, "SST binary sentiment", { "font-size": 15, fill: C.ink });
      barRow(60, 160, 280, sst, 100, true);
      var fine = [
        { n: "NBOW", vv: 42.4 }, { n: "RECNTN", vv: 45.7 }, { n: "DCNN", vv: 48.5 }
      ];
      TX(g, 60, 290, "SST fine-grained (5 classes)", { "font-size": 15, fill: C.ink });
      barRow(60, 310, 280, fine, 100, true);
      var trec = [
        { n: "MAX-TDNN", vv: 84.4 }, { n: "NBOW", vv: 88.2 }, { n: "DCNN", vv: 93.0 }
      ];
      TX(g, 520, 140, "TREC question type (6-way)", { "font-size": 15, fill: C.ink });
      barRow(520, 160, 220, trec, 100, true);
      var note = TX(g, 520, 290, "matches the 95.0% engineered-feature SVM", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 520, 312, "(p < 0.09: not significant)", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note3 = TX(g, 520, 360, "same filters, same pooling -", { "font-size": 14, fill: C.teal, opacity: 0 });
      var note4 = TX(g, 520, 382, "only embeddings and widths change", { "font-size": 14, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        [sst, fine, trec].forEach(function (grp, gi) {
          grp.forEach(function (r, i) {
            var p = ease(clamp((t - 0.1 - gi * 0.15 - i * 0.06) * 2.6, 0, 1));
            r.b.setAttribute("width", (r.w * (r.vv / 100) * p).toFixed(1));
            r.t.textContent = (r.vv * p).toFixed(1) + "%";
            r.t.setAttribute("x", (r.base + r.w * (r.vv / 100) * p + 6).toFixed(1));
          });
        });
        [note, note2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
        [note3, note4].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1)); });
      } };
    });
  step("Distant supervision: 1.6M weak labels win big",
    "87.4% Twitter sentiment - over 25% relative error reduction vs the best baseline",
    function (g) {
      TX(g, 60, 150, "training data", { "font-size": 15, fill: C.ink });
      var n1 = TX(g, 60, 190, "1.6M tweets", { "font-size": 30, fill: C.orange, opacity: 0 });
      var n2 = TX(g, 60, 220, "labeled automatically by emoticon", { "font-size": 13, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 60, 260, "test: ~400 hand-annotated tweets", { "font-size": 13, fill: C.sub, opacity: 0 });
      var rows = [
        { n: "MAX-TDNN", v: 78.8 }, { n: "SVM", v: 81.6 }, { n: "BINB", v: 82.7 },
        { n: "MAXENT", v: 83.0 }, { n: "NBOW", v: 80.9 }, { n: "DCNN", v: 87.4 }
      ];
      TX(g, 520, 130, "Twitter sentiment accuracy", { "font-size": 15, fill: C.ink });
      rows.forEach(function (r, i) {
        var y = 150 + i * 40;
        TX(g, 520, y + 17, r.n, { "font-size": 13, fill: r.v === 87.4 ? C.ink : C.sub });
        S("rect", { x: 640, y: y, width: 240, height: 24, rx: 4, fill: C.line, "fill-opacity": 0.3 }, g);
        r.b = S("rect", { x: 640, y: y, width: 0, height: 24, rx: 4, fill: r.v === 87.4 ? C.teal : C.blue, "fill-opacity": 0.85 }, g);
        r.t = TX(g, 648, y + 17, "", { "font-size": 12, fill: C.ink });
      });
      var er = TX(g, 60, 320, "error:  17.0  ->  12.6", { "font-size": 18, fill: C.teal, opacity: 0 });
      var er2 = TX(g, 60, 350, "26% relative reduction", { "font-size": 15, fill: C.teal, opacity: 0 });
      var det = TX(g, 60, 410, "learned detectors (288 filters, width 7):", { "font-size": 13, fill: C.sub, opacity: 0 });
      var d1 = TX(g, 60, 434, "sentiment 7-grams", { "font-size": 13, fill: C.orange, opacity: 0 });
      var d2 = TX(g, 60, 456, "negation: 'not', 'n't', 'no'", { "font-size": 13, fill: C.orange, opacity: 0 });
      var d3 = TX(g, 60, 478, "emphasis: 'too ... too'", { "font-size": 13, fill: C.orange, opacity: 0 });
      return { update: function (t) {
        n1.setAttribute("opacity", clamp(t * 3, 0, 1));
        [n2, n3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.1) * 3, 0, 1)); });
        rows.forEach(function (r, i) {
          var p = ease(clamp((t - 0.15 - i * 0.07) * 2.8, 0, 1));
          r.b.setAttribute("width", (240 * (r.v / 100) * p).toFixed(1));
          r.t.textContent = (r.v * p).toFixed(1) + "%";
          r.t.setAttribute("x", (648 + 240 * (r.v / 100) * p).toFixed(1));
        });
        er.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        er2.setAttribute("opacity", clamp((t - 0.75) * 3, 0, 1));
        det.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
        [d1, d2, d3].forEach(function (n, i) { n.setAttribute("opacity", clamp((t - 0.84 - i * 0.04) * 4, 0, 1)); });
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
TX(svg, 40, 54, "A Convolutional Neural Network for Modelling Sentences", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Kalchbrenner, Grefenstette & Blunsom - ACL 2014", { "font-size": 16, fill: C.sub });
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
