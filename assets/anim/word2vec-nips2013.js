/* Distributed Representations of Words and Phrases (NIPS 2013) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/word2vec-nips2013.js"></script>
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
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  /* ============ scene 1 — skip-gram architecture ============ */
  step("Skip-gram: from one centre word, predict every word in a window of c = 5 positions on each side.",
    "eq (1): maximise the corpus-average log p(w_{t+j} | w_t)",
    function (g) {
      TX(g, 60, 124, "skip-gram: guess the neighbours of a centre word", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "objective = (1/T) sum_t sum_{-c<=j<=c} log p(w_{t+j} | w_t)    (eq 1)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var words = ["the", "Louvre", "in", "Paris", "is", "crowded"], i;
      var ctr = 3;
      for (i = 0; i < 6; i++) {
        var x = 70 + i * 105;
        var hot = i === ctr;
        S("rect", { x: x, y: 186, width: 92, height: 36, rx: 6, fill: hot ? "#12251f" : "#1a222c", stroke: hot ? C.teal : C.blue, "stroke-width": hot ? 2.5 : 1.2 }, g);
        TX(g, x + 46, 210, words[i], { "font-size": 15, fill: hot ? C.teal : C.sub, "text-anchor": "middle", "font-weight": hot ? 800 : 400 });
        if (!hot) {
          S("line", { x1: x + 46, y1: 224, x2: 70 + ctr * 105 + 46, y2: 262, stroke: C.slate, "stroke-width": 1, "stroke-dasharray": "3 3" }, g);
        }
      }
      TX(g, 70 + ctr * 105 + 46, 176, "centre w_t", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 90, 344, "window: the other 5 words are the targets", { "font-size": 13, fill: C.dim });

      var proj = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 262, width: 260, height: 46, rx: 8, fill: "#141a21", stroke: C.violet, "stroke-width": 2 }, proj);
      TX(proj, 430, 284, "input vector v(w_t)", { "font-size": 15, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(proj, 430, 302, "300-dim, from matrix W", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 430, y1: 224, x2: 430, y2: 260, stroke: C.violet, "stroke-width": 2 }, proj);

      var out = S("g", { opacity: 0 }, g);
      TX(out, 640, 150, "scores v'_w . v(w_t) for every", { "font-size": 14, fill: C.sub });
      TX(out, 640, 170, "of the 692K words, then softmax:", { "font-size": 14, fill: C.sub });
      var outs = [
        { w: "Louvre", p: 0.31, c: C.teal }, { w: "crowded", p: 0.22, c: C.teal },
        { w: "the", p: 0.04, c: C.slate }, { w: "banana", p: 0.001, c: C.slate }
      ];
      for (i = 0; i < 4; i++) {
        var oy = 228 + i * 30, o = outs[i];
        S("rect", { x: 640, y: oy, width: 220, height: 22, rx: 4, fill: "#1a222c", stroke: C.line, "stroke-width": 1 }, out);
        S("rect", { x: 640, y: oy, width: Math.max(2, o.p * 640), height: 22, rx: 4, fill: o.c, opacity: 0.55 }, out);
        TX(out, 648, oy + 16, o.w, { "font-size": 13, fill: C.ink });
        TX(out, 852, oy + 16, o.p >= 0.01 ? o.p.toFixed(2) : "~0", { "font-size": 12, fill: o.c === C.teal ? C.teal : C.dim, "text-anchor": "end" });
      }
      TX(out, 640, 368, "real neighbours score high; training", { "font-size": 13, fill: C.dim });
      TX(out, 640, 386, "pushes their dot products up", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.blue, label: "vocabulary (words seen >= 5x)" },
        { x: 520, c: C.violet, label: "vector dimensionality" },
        { x: 800, c: C.teal, label: "context window c" }
      ]);
      ctrs.set(["692K", "300", "5"]);
      return {
        update: function (t) {
          proj.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
          out.setAttribute("opacity", ease(clamp((t - 0.35) / 0.35, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — negative sampling ============ */
  step("Negative sampling replaces the 692K-way softmax: label the real pair 1 and k random fakes 0, then run logistic regression.",
    "eq (4): log sigma(v'_O . v_I) + sum_k E_{w~P_n} log sigma(-v'_w . v_I)",
    function (g) {
      TX(g, 60, 124, "negative sampling: one real pair, k fakes", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "loss = log sigma(v'_O . v_I) + sum_{i=1..k} E log sigma(-v'_i . v_I)    (eq 4)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 80, y: 210, width: 130, height: 44, rx: 8, fill: "#12251f", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 145, 238, "Paris (centre)", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var negs = [
        { w: "France", y: 180, c: C.teal, lab: "label 1: push UP" },
        { w: "the", y: 240, c: C.red, lab: "label 0: push DOWN" },
        { w: "bank", y: 288, c: C.red, lab: "label 0: push DOWN" },
        { w: "sleeps", y: 336, c: C.red, lab: "label 0: push DOWN" }
      ];
      var lines = [], i;
      for (i = 0; i < 4; i++) {
        var n = negs[i];
        lines.push(S("line", { x1: 212, y1: 232, x2: 400, y2: n.y + 14, stroke: n.c, "stroke-width": i === 0 ? 2.5 : 1.5, "stroke-dasharray": i === 0 ? "none" : "5 4" }, g));
      }
      for (i = 0; i < 4; i++) {
        var n2 = negs[i];
        S("rect", { x: 402, y: n2.y - 6, width: 130, height: 38, rx: 6, fill: "#1a222c", stroke: n2.c, "stroke-width": 1.6 }, g);
        TX(g, 467, n2.y + 18, n2.w, { "font-size": 15, fill: n2.c, "text-anchor": "middle", "font-weight": 700 });
        TX(g, 548, n2.y + 18, n2.lab, { "font-size": 13, fill: n2.c === C.teal ? C.teal : C.dim });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 80, 296, "fakes are drawn from P_n(w)", { "font-size": 14, fill: C.sub });
      TX(note, 80, 316, "propto U(w)^{3/4} - flattened", { "font-size": 14, fill: C.sub });
      TX(note, 80, 336, "unigram frequencies, so the task", { "font-size": 13, fill: C.dim });
      TX(note, 80, 354, "stays hard and fair", { "font-size": 13, fill: C.dim });
      TX(note, 80, 380, "each update: k+1 rows of W, not 692K", { "font-size": 13, fill: C.orange });
      TX(g, 680, 200, "each true pair is scored against k fakes:", { "font-size": 14, fill: C.sub });
      TX(g, 680, 220, "k random negatives per true pair.", { "font-size": 14, fill: C.sub });
      TX(g, 680, 240, "cheap logistic regression, not", { "font-size": 13, fill: C.dim });
      TX(g, 680, 258, "a 692K-way softmax.", { "font-size": 13, fill: C.dim });
      TX(g, 680, 300, "k: 5-20 on small data,", { "font-size": 14, fill: C.sub });
      TX(g, 680, 322, "2-5 on large data", { "font-size": 14, fill: C.sub });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "real pairs labelled 1" },
        { x: 520, c: C.red, label: "fake pairs labelled 0 (k=15)" },
        { x: 800, c: C.orange, label: "embedding rows touched per update" }
      ]);
      ctrs.set(["1", "k", "k+1"]);
      return {
        update: function (t) {
          note.setAttribute("opacity", ease(clamp((t - 0.4) / 0.4, 0, 1)));
          for (var i = 0; i < lines.length; i++) {
            lines[i].setAttribute("opacity", ease(clamp((t - 0.1 - i * 0.12) / 0.25, 0, 1)));
          }
        }
      };
    });

  /* ============ scene 3 — subsampling ============ */
  step("Subsampling throws away frequent words: 'the' keeps 1% of its copies, 'Paris' keeps 100% - training speeds up 2-10x and gets better.",
    "eq (5): discard w_i with probability 1 - sqrt(t / f(w_i)), t ~ 1e-5",
    function (g) {
      TX(g, 60, 124, "subsampling: keep the interesting words", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "P(discard) = 1 - sqrt(t / f(w)),  t = 1e-5,  f = count / corpus   (eq 5)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var rows = [
        { w: "the", f: "f = 0.1", keep: 0.01, lab: "keep 1%", c: C.red },
        { w: "of", f: "f = 0.05", keep: 0.014, lab: "keep ~1.4%", c: C.orange },
        { w: "Paris", f: "f = 1e-5", keep: 1.0, lab: "keep 100%", c: C.teal }
      ];
      var base = 330, maxH = 120, rcs = [], lbs = [], i;
      S("line", { x1: 80, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < 3; i++) {
        var r = rows[i], bx = 110 + i * 150;
        TX(g, bx + 40, 170, r.w, { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
        TX(g, bx + 40, 190, r.f, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        rcs.push(S("rect", { x: bx, y: base, width: 80, height: 0, fill: r.c, rx: 4, opacity: 0.8 }, g));
        lbs.push(TX(g, bx + 40, base - 8, r.lab, { "font-size": 13, fill: r.c, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      }
      TX(g, 80, 356, "bar height = fraction of copies kept", { "font-size": 13, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 600, 200, "why it helps twice:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(note, 600, 228, "1. speed: far fewer tokens to read -", { "font-size": 14, fill: C.sub });
      TX(note, 600, 248, "   2x-10x faster, one machine", { "font-size": 14, fill: C.sub });
      TX(note, 600, 276, "2. quality: 'the' appeared in almost", { "font-size": 14, fill: C.sub });
      TX(note, 600, 296, "   every window, drowning out the", { "font-size": 14, fill: C.sub });
      TX(note, 600, 316, "   informative contexts of rare words", { "font-size": 14, fill: C.sub });
      TX(note, 600, 352, "NEG-5: 38 min -> 14 min, 59% -> 60%", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(note, 600, 372, "on the analogy task (Table 1)", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.orange, label: "threshold t" },
        { x: 520, c: C.red, label: "'the' copies kept" },
        { x: 800, c: C.teal, label: "training speedup" }
      ]);
      ctrs.set(["1e-5", "1%", "2-10x"]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.7, 0, 1));
          for (var k = 0; k < rcs.length; k++) {
            var h = Math.max(2, rows[k].keep * maxH * e);
            rcs[k].setAttribute("height", h);
            rcs[k].setAttribute("y", base - h);
            lbs[k].setAttribute("y", h > 60 ? base - h + 20 : base - h - 8);
            lbs[k].setAttribute("fill", h > 60 ? C.bg : rows[k].c);
            lbs[k].setAttribute("opacity", e);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.5) / 0.35, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — phrase detection ============ */
  step("Phrases by co-occurrence: score every bigram with equation (6). Toy numbers: 'New York' scores ~500x higher than 'this is'.",
    "eq (6): score = (count(w_i w_j) - delta) / (count(w_i) count(w_j))",
    function (g) {
      TX(g, 60, 124, "phrases: merge words that stick together", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "score(w_i, w_j) = (count(w_i w_j) - delta) / (count(w_i) * count(w_j))    (eq 6)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 186, "co-occurrence, discounted by chance:", { "font-size": 14, fill: C.sub });
      var base = 360, i;
      var bars = [
        { n: "New York", cnt: "2e6 / (1e7 * 3e6)", v: 6.7e-8, lab: "6.7e-8", c: C.teal, w: 420 },
        { n: "this is", cnt: "5e6 / (2e8 * 2e8)", v: 1.25e-10, lab: "1.25e-10", c: C.slate, w: 6 }
      ];
      var rcs = [], lbs = [];
      for (i = 0; i < 2; i++) {
        var b = bars[i], by = 216 + i * 84;
        TX(g, 80, by + 16, b.n, { "font-size": 16, fill: C.ink, "font-weight": 700 });
        TX(g, 190, by + 16, b.cnt, { "font-size": 13, fill: C.dim });
        rcs.push(S("rect", { x: 80, y: by + 26, width: 0, height: 22, fill: b.c, rx: 4 }, g));
        lbs.push(TX(g, 80, by + 66, b.lab, { "font-size": 14, fill: b.c === C.slate ? C.sub : b.c, "font-weight": 700, opacity: 0 }));
      }
      S("line", { x1: 80 + 420 * 0.25, y1: 206, x2: 80 + 420 * 0.25, y2: 330, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 80 + 420 * 0.25, 348, "threshold: above -> one token", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      TX(g, 80, 384, "500x apart in this toy; the real threshold is a tuned parameter", { "font-size": 13, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 600, 216, "2-4 passes, decreasing", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(note, 600, 238, "thresholds: short phrases", { "font-size": 14, fill: C.sub });
      TX(note, 600, 258, "merge first, then longer", { "font-size": 14, fill: C.sub });
      TX(note, 600, 286, "'New York Times' and", { "font-size": 14, fill: C.sub });
      TX(note, 600, 306, "'Toronto Maple Leafs' become", { "font-size": 14, fill: C.sub });
      TX(note, 600, 326, "single tokens - one vector", { "font-size": 14, fill: C.sub });
      TX(note, 600, 354, "for each phrase.", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.orange, label: "passes over the corpus" },
        { x: 520, c: C.teal, label: "phrase analogy test set" },
        { x: 800, c: C.blue, label: "best phrase accuracy" }
      ]);
      ctrs.set(["2-4", "3218", "72%"]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.65, 0, 1));
          for (var k = 0; k < rcs.length; k++) {
            rcs[k].setAttribute("width", bars[k].w * e);
            lbs[k].setAttribute("opacity", ease(clamp((t - 0.3 - k * 0.15) / 0.3, 0, 1)));
          }
          note.setAttribute("opacity", ease(clamp((t - 0.5) / 0.35, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — analogy arithmetic ============ */
  step("Relations become directions: v(Berlin) - v(Germany) + v(France) lands on v(Paris) - the same offsets work for phrases and rivers.",
    "cosine search over the vocabulary answers Berlin : Germany :: France : Paris",
    function (g) {
      TX(g, 60, 124, "relations are parallel directions in vector space", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 60, 152, "answer = argmax_x  cosine(x,  v(Berlin) - v(Germany) + v(France))", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var pts = {
        Germany: [160, 330], France: [400, 330],
        Berlin: [160, 200], Paris: [400, 200]
      };
      var names = Object.keys(pts), i;
      function arrow(x1, y1, x2, y2, col) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5 }, g);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        S("polygon", {
          points: (x2) + "," + (y2) + " " + (x2 - 12 * Math.cos(ang - 0.4)) + "," + (y2 - 12 * Math.sin(ang - 0.4)) + " " + (x2 - 12 * Math.cos(ang + 0.4)) + "," + (y2 - 12 * Math.sin(ang + 0.4)),
          fill: col
        }, g);
      }
      var grp = S("g", { opacity: 0 }, g);
      arrow(160, 318, 160, 214, C.blue);
      arrow(400, 318, 400, 214, C.blue);
      TX(grp, 292, 258, "same offset:", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(grp, 292, 278, "country -> capital", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      for (i = 0; i < 4; i++) {
        var p = pts[names[i]];
        var hot = names[i] === "Paris";
        S("circle", { cx: p[0], cy: p[1], r: hot ? 12 : 9, fill: hot ? C.teal : C.slate }, g);
        TX(g, p[0], p[1] + (p[1] < 260 ? -20 : 30), names[i], { "font-size": 15, fill: hot ? C.teal : C.sub, "text-anchor": "middle", "font-weight": hot ? 800 : 400 });
      }
      var res = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 190, width: 330, height: 150, rx: 10, fill: "#141a21", stroke: C.teal, "stroke-width": 2 }, res);
      TX(res, 580, 220, "nearest neighbours of the sum:", { "font-size": 14, fill: C.sub });
      TX(res, 580, 250, "1. Paris   (correct)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(res, 580, 276, "2. Marseille", { "font-size": 14, fill: C.dim });
      TX(res, 580, 300, "3. Lyon", { "font-size": 14, fill: C.dim });
      TX(res, 580, 326, "also: Russia + river -> Volga River", { "font-size": 13, fill: C.sub });
      TX(g, 60, 384, "no supervised relation labels were ever given - the offsets emerge from predicting windows", { "font-size": 13, fill: C.dim });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "word analogy accuracy (NEG-15+sub)" },
        { x: 520, c: C.blue, label: "phrase analogy accuracy (33B words)" },
        { x: 800, c: C.violet, label: "vector dims of the 72% model" }
      ]);
      ctrs.set(["61%", "72%", "1000"]);
      return {
        update: function (t) {
          grp.setAttribute("opacity", ease(clamp((t - 0.25) / 0.35, 0, 1)));
          res.setAttribute("opacity", ease(clamp((t - 0.55) / 0.35, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("Headline (Table 1): negative sampling with subsampling tops word analogy at 61% total - and the same recipe reaches 72% on phrases with 33B words.",
    "300-dim skip-gram, 1B-word news corpus; subsampling at 1e-5 for the last two bars",
    function (g) {
      TX(g, 60, 124, "word analogy accuracy, 300-dim models (Table 1)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var bars = [
        { n: "HS-Huffman", v: 47, c: C.slate },
        { n: "NCE-5", v: 53, c: C.blue },
        { n: "NEG-5", v: 59, c: C.violet },
        { n: "NEG-5 + sub", v: 60, c: C.orange },
        { n: "NEG-15 + sub", v: 61, c: C.teal }
      ];
      var base = 360, scale = 3.0, i;
      S("line", { x1: 70, y1: base, x2: 640, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var rcs = [], lbs = [];
      for (i = 0; i < 5; i++) {
        var b = bars[i], bx = 90 + i * 112;
        rcs.push(S("rect", { x: bx, y: base, width: 76, height: 0, fill: b.c, rx: 4 }, g));
        lbs.push(TX(g, bx + 38, base - 8, b.v + "%", { "font-size": 16, fill: b.c === C.slate ? C.sub : b.c, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
        TX(g, bx + 38, base + 24, b.n, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      var note = S("g", { opacity: 0 }, g);
      TX(note, 680, 180, "and it is cheap:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(note, 680, 208, "NEG-5 training: 38 -> 14 min", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(note, 680, 228, "with subsampling (Table 1)", { "font-size": 13, fill: C.dim });
      TX(note, 680, 260, "1000-dim Skip-Phrase on >30B", { "font-size": 14, fill: C.sub });
      TX(note, 680, 280, "words: 1 day of training, where", { "font-size": 13, fill: C.dim });
      TX(note, 680, 298, "Collobert's 50-d model took 2 months", { "font-size": 13, fill: C.dim });
      TX(note, 680, 330, "72% phrase analogy  (Section 4.1)", { "font-size": 15, fill: C.orange, "font-weight": 700 });

      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "best total analogy accuracy" },
        { x: 520, c: C.orange, label: "phrase analogy at 33B words" },
        { x: 800, c: C.blue, label: "words read per day, one machine" }
      ]);
      ctrs.set(["61%", "72%", "100B+"]);
      return {
        update: function (t) {
          var e = ease(clamp(t / 0.75, 0, 1));
          for (var k = 0; k < rcs.length; k++) {
            var h = bars[k].v * scale * e;
            rcs[k].setAttribute("height", h);
            rcs[k].setAttribute("y", base - h);
            lbs[k].setAttribute("y", base - h - 8);
            lbs[k].setAttribute("opacity", e);
          }
          note.setAttribute("opacity", ease(clamp((t - 0.55) / 0.35, 0, 1)));
        }
      };
    });

  /* ---------- mount ---------- */
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Distributed Representations of Words and Phrases", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "word2vec (NIPS 2013): negative sampling + subsampling train word vectors on one machine", { "font-size": 17, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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