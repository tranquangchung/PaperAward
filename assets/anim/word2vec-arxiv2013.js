/* assets/anim/word2vec-arxiv2013.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/word2vec-arxiv2013.js"></script>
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ============ scene 1 — two self-supervised games ============ */
  step("Step 1: two self-supervised games. CBOW guesses a word from its neighbors; skip-gram guesses neighbors from a word.",
    "the corpus labels itself — no humans needed",
    function (g) {
      TX(g, 255, 150, "CBOW — guess the center", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 705, 150, "skip-gram — guess neighbors", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ctxs = [[120, 195], [300, 195], [120, 330], [300, 330]];
      var words = ["the", "cat", "on", "the"];
      var cx = 255, cy = 277, i, x, y, dx, dy, len, ux, uy, bx;
      for (i = 0; i < 4; i++) {
        x = ctxs[i][0]; y = ctxs[i][1];
        dx = cx - x; dy = cy - y; len = Math.sqrt(dx * dx + dy * dy); ux = dx / len; uy = dy / len;
        arrow(g, x + ux * 44, y + uy * 26, cx - ux * 72, cy - uy * 34, C.blue);
      }
      /* right panel arrows: from center outward */
      for (i = 0; i < 4; i++) {
        x = ctxs[i][0] + 450; y = ctxs[i][1];
        dx = x - 705; dy = y - 277; len = Math.sqrt(dx * dx + dy * dy); ux = dx / len; uy = dy / len;
        arrow(g, 705 + ux * 72, 277 + uy * 34, x - ux * 44, y - uy * 26, C.orange);
      }
      var cb = [];
      for (i = 0; i < 4; i++) {
        bx = ctxs[i][0];
        cb.push(S("rect", { x: bx - 48, y: ctxs[i][1] - 17, width: 96, height: 34, rx: 8, fill: "#16202b", stroke: C.line }, g));
        cb.push(TX(g, bx, ctxs[i][1] + 6, words[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" }));
        bx = ctxs[i][0] + 450;
        cb.push(S("rect", { x: bx - 48, y: ctxs[i][1] - 17, width: 96, height: 34, rx: 8, fill: "#16202b", stroke: C.line }, g));
        cb.push(TX(g, bx, ctxs[i][1] + 6, words[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" }));
      }
      S("rect", { x: 195, y: 255, width: 120, height: 44, rx: 8, fill: "#16202b", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 255, 284, "sat", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 700, "font-family": "monospace" });
      S("rect", { x: 645, y: 255, width: 120, height: 44, rx: 8, fill: "#16202b", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 705, 284, "sat", { "font-size": 20, fill: C.orange, "text-anchor": "middle", "font-weight": 700, "font-family": "monospace" });
      TX(g, 255, 392, "average context vectors → predict center", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 705, 392, "center vector → predict each neighbor", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "guessing games" },
        { x: 480, c: C.blue, label: "context window (paper)" },
        { x: 780, c: C.teal, label: "vocabulary V" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < cb.length; i++) cb[i].setAttribute("opacity", e > 0.1 + (i % 16) * 0.04 ? 1 : 0);
          ctr.set([e > 0.15 ? "2" : "—", e > 0.4 ? "4+4" : "—", e > 0.65 ? "1M" : "—"]);
        }
      };
    });

  /* ============ scene 2 — sliding window, free labels ============ */
  step("Step 2: slide a window over the corpus. The center word plus its neighbors become free training labels.",
    "paper: C = 10 is the maximum window; the actual window is sampled per word",
    function (g) {
      var toks = ["the", "quick", "brown", "fox", "jumps", "over", "the", "lazy", "dog", "near", "the", "park"];
      var x0 = 60, cw = 68, i;
      for (i = 0; i < 12; i++) {
        S("rect", { x: x0 + i * cw, y: 200, width: 62, height: 34, rx: 6, fill: "#16202b", stroke: C.line }, g);
      }
      var ttx = [];
      for (i = 0; i < 12; i++)
        ttx.push(TX(g, x0 + i * cw + 31, 222, toks[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" }));
      var win = S("rect", { x: x0, y: 194, width: 5 * cw, height: 46, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 60, 172, "corpus (Google News, ~6B words)", { "font-size": 15, fill: C.dim });
      TX(g, 60, 278, "free labels for this position:", { "font-size": 14, fill: C.dim });
      var chips = [], chtx = [];
      for (i = 0; i < 5; i++) {
        chips.push(S("rect", { x: x0 + i * cw, y: 292, width: 62, height: 34, rx: 6, fill: "#1b2530", stroke: C.line }, g));
        chtx.push(TX(g, x0 + i * cw + 31, 314, "", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" }));
      }
      TX(g, 60, 366, "center + neighbors = one training pair; every position annotates the text", { "font-size": 15, fill: C.sub });
      TX(g, 60, 392, "no humans, no labels — the text labels itself", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "examples emitted" },
        { x: 480, c: C.ink, label: "labels from humans" },
        { x: 780, c: C.blue, label: "corpus words" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var c = Math.min(9, 2 + Math.floor(e * 7.99));
          win.setAttribute("x", x0 + (c - 2) * cw - 3);
          for (i = 0; i < 12; i++) {
            ttx[i].setAttribute("fill", i === c ? C.teal : (i >= c - 2 && i <= c + 2 ? C.ink : C.dim));
            ttx[i].setAttribute("font-weight", i === c ? 700 : 400);
            if (i < 5) {
              chtx[i].textContent = toks[Math.min(11, c - 2 + i)];
              chtx[i].setAttribute("fill", i === 2 ? C.teal : C.ink);
            }
          }
          ctr.set([fmt(c - 1), "0", e > 0.5 ? "1.6B" : "—"]);
        }
      };
    });

  /* ============ scene 3 — one toy training example ============ */
  step("Step 3: one toy training example (toy numbers). Average the context vectors, score the vocabulary, take −log P.",
    "window 2, D = 2 and P = 0.30 are toy; the paper uses window 4+4, D = 300, V = 1M",
    function (g) {
      var st = ["the", "cat", "sat", "on", "the", "mat"];
      var hl = [0, 1, 3, 4], i;
      for (i = 0; i < 6; i++) {
        S("rect", { x: 60 + i * 74, y: 122, width: 70, height: 32, rx: 6,
          fill: i === 2 ? "#16202b" : "#16202b",
          stroke: i === 2 ? C.teal : (hl.indexOf(i) >= 0 ? C.blue : C.line),
          "stroke-width": i === 2 ? 2 : 1 }, g);
        TX(g, 60 + i * 74 + 35, 143, st[i], { "font-size": 15, fill: i === 2 ? C.teal : (hl.indexOf(i) >= 0 ? C.ink : C.dim), "text-anchor": "middle", "font-family": "monospace" });
      }
      TX(g, 60, 178, "center = sat (teal) · context = blue · 5-word toy vocab", { "font-size": 14, fill: C.dim });
      S("rect", { x: 60, y: 190, width: 240, height: 190, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      S("path", { d: "M95 350 L285 350 M95 350 L95 205", fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var mx = 95 + 0.4 * 220, my = 350 - 0.6 * 220;
      arrow(g, 95, 350, mx, my, C.teal);
      dot(g, mx, my, 5, C.teal);
      TX(g, 183, 204, "mean (0.4, 0.6) · toy", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var probs = [["sat", 0.30, C.teal], ["the", 0.175, "#3d4956"], ["cat", 0.175, "#3d4956"], ["on", 0.175, "#3d4956"], ["mat", 0.175, "#3d4956"]];
      var bars = [], vals = [];
      TX(g, 345, 214, "score all 5 toy words (dot + softmax)", { "font-size": 15, fill: C.dim });
      for (i = 0; i < 5; i++) {
        TX(g, 345, 238 + i * 30, probs[i][0], { "font-size": 15, fill: probs[i][2] === C.teal ? C.teal : C.sub, "font-family": "monospace" });
        bars.push(S("rect", { x: 430, y: 224 + i * 30, width: 0, height: 18, rx: 4, fill: probs[i][2] }, g));
        vals.push(TX(g, 440, 238 + i * 30, "", { "font-size": 14, fill: C.sub }));
      }
      var loss = TX(g, 345, 392, "", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "P('sat') (toy)" },
        { x: 480, c: C.orange, label: "loss −log P (toy)" },
        { x: 780, c: C.blue, label: "context words" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 5; i++) {
            var w = clamp((e - 0.15 - i * 0.1) * 3, 0, 1) * probs[i][1] * 900;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", 438 + w);
            vals[i].textContent = e > 0.3 + i * 0.1 ? (probs[i][1] === 0.30 ? "0.30" : "0.175") : "";
          }
          loss.textContent = e > 0.75 ? "loss = −log 0.30 ≈ 1.20  (toy)" : "";
          ctr.set([e > 0.2 ? "0.30" : "—", e > 0.75 ? "1.20" : "—", "4"]);
        }
      };
    });

  /* ============ scene 4 — one-hot becomes 300 dense numbers ============ */
  step("Step 4: each word owns one row of the input matrix — 300 dense numbers instead of a 1M-long one-hot.",
    "hierarchical softmax scores the vocabulary in ~20 steps, not 1,000,000",
    function (g) {
      var r = mulberry32(11), i;
      TX(g, 150, 152, "one-hot: V = 1,000,000", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 120, y: 170, width: 60, height: 210, rx: 4, fill: "#16202b", stroke: C.line }, g);
      var cell = S("rect", { x: 120, y: 232, width: 60, height: 6, fill: C.teal }, g);
      TX(g, 150, 400, "1 cell on, the rest are 0", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 240, 272, 380, 272, C.ink);
      TX(g, 310, 256, "becomes", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 670, 152, "dense: D = 300 numbers (one row of W_in)", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var cells = [], base = [];
      for (i = 0; i < 280; i++) {
        var col = i % 20, row = Math.floor(i / 20);
        base.push(0.25 + r() * 0.75);
        cells.push(S("rect", { x: 500 + col * 17, y: 166 + row * 16, width: 13, height: 12, rx: 2,
          fill: C.teal, opacity: 0 }, g));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "one-hot dims" },
        { x: 480, c: C.teal, label: "dense dims (paper)" },
        { x: 780, c: C.blue, label: "softmax steps" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          cell.setAttribute("opacity", e > 0.15 ? 1 : 0);
          for (i = 0; i < cells.length; i++)
            cells[i].setAttribute("opacity", e * 300 > i ? base[i] : 0);
          ctr.set([e > 0.2 ? "1M" : "—", e > 0.5 ? "300" : "—", e > 0.8 ? "~20" : "—"]);
        }
      };
    });

  /* ============ scene 5 — co-occurring words get pulled together ============ */
  step("Step 5: async SGD pulls co-occurring words together. 'sat' drifts next to 'stood', 'waited', 'lay'.",
    "lr 0.025 → 0 linear · 1–3 epochs · more words beat more passes",
    function (g) {
      S("path", { d: "M80 130 L80 390 L560 390", fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      var near = [["stood", 350, 250], ["waited", 395, 292], ["lay", 330, 302], ["ran", 378, 213]];
      var far = [["cat", 505, 195], ["mat", 480, 330]];
      var i;
      for (i = 0; i < near.length; i++) {
        dot(g, near[i][1], near[i][2], 5, C.teal);
        TX(g, near[i][1] + 12, near[i][2] + 5, near[i][0], { "font-size": 14, fill: C.teal, "font-family": "monospace" });
      }
      for (i = 0; i < far.length; i++) {
        dot(g, far[i][1], far[i][2], 5, "#3d4956");
        TX(g, far[i][1] + 12, far[i][2] + 5, far[i][0], { "font-size": 14, fill: C.dim, "font-family": "monospace" });
      }
      var path = S("path", { d: "M140 355 Q 220 340 300 295 T 352 268", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 6" }, g);
      var sat = dot(g, 140, 355, 7, C.orange);
      var satTx = TX(g, 152, 360, "sat", { "font-size": 15, fill: C.orange, "font-family": "monospace", "font-weight": 700 });
      S("rect", { x: 600, y: 150, width: 300, height: 220, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 750, 186, "async SGD + Adagrad", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 750, 222, "lr 0.025 → 0, linear", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 750, 252, "1–3 epochs over the corpus", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 750, 282, "100+ replicas (DistBelief)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 750, 316, "more words > more passes:", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 750, 342, "1 epoch on 1.6B ≈ 3 on 783M", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "start lr → 0" },
        { x: 480, c: C.teal, label: "words, 1 epoch" },
        { x: 780, c: C.blue, label: "DistBelief replicas" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var x = lerp(140, 352, e), y = lerp(355, 268, e) - Math.sin(e * Math.PI) * 22;
          sat.setAttribute("cx", x); sat.setAttribute("cy", y);
          satTx.setAttribute("x", x + 12); satTx.setAttribute("y", y + 5);
          path.setAttribute("opacity", e > 0.05 ? 0.9 : 0);
          ctr.set([e > 0.2 ? "0.025" : "—", e > 0.5 ? "1.6B" : "—", e > 0.8 ? "100+" : "—"]);
        }
      };
    });

  /* ============ scene 6 — vector arithmetic answers analogies ============ */
  step("Step 6: meanings compose linearly. v(biggest) − v(big) + v(small) lands nearest to 'smallest'.",
    "also: paris − france + italy → rome · the answer is the cosine-nearest word",
    function (g) {
      S("path", { d: "M80 140 L80 390 L520 390", fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 300, 124, "x = v(biggest) − v(big) + v(small)", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var big = [150, 330], bigg = [270, 250], small = [190, 355], xend = [310, 275], smalll = [340, 258];
      dot(g, big[0], big[1], 5, C.sub); TX(g, big[0] - 6, big[1] + 24, "big", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      dot(g, bigg[0], bigg[1], 5, C.sub); TX(g, bigg[0] + 4, bigg[1] - 14, "biggest", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      dot(g, small[0], small[1], 5, C.blue); TX(g, small[0] - 10, small[1] + 24, "small", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      dot(g, smalll[0], smalll[1], 5, C.teal); TX(g, smalll[0] + 10, smalll[1] - 12, "smallest", { "font-size": 14, fill: C.teal });
      arrow(g, big[0], big[1], bigg[0], bigg[1], C.orange);
      var a2 = arrow(g, small[0], small[1], xend[0], xend[1], C.orange, "5 6");
      var xd = dot(g, xend[0], xend[1], 7, C.orange);
      var xtx = TX(g, xend[0] + 14, xend[1] + 6, "x", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      var ring = S("circle", { cx: smalll[0], cy: smalll[1], r: 14, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("rect", { x: 560, y: 150, width: 340, height: 220, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 730, 186, "cosine-nearest word:", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 730, 226, "smallest", { "font-size": 28, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      S("path", { d: "M600 252 L860 252", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 730, 286, "paris − france + italy", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 730, 316, "→ rome", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 730, 350, "total accuracy 53.3% (Tables 3 & 6)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "total analogy accuracy" },
        { x: 480, c: C.blue, label: "nearest-neighbor rule" },
        { x: 780, c: C.ink, label: "vector space" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          a2[0].setAttribute("opacity", e > 0.2 ? 1 : 0);
          a2[1].setAttribute("opacity", e > 0.55 ? 1 : 0);
          var px = lerp(small[0], xend[0], clamp((e - 0.2) / 0.4, 0, 1));
          var py = lerp(small[1], xend[1], clamp((e - 0.2) / 0.4, 0, 1));
          xd.setAttribute("cx", px); xd.setAttribute("cy", py);
          xtx.setAttribute("x", px + 14); xtx.setAttribute("y", py + 6);
          xtx.setAttribute("opacity", e > 0.6 ? 1 : 0);
          ring.setAttribute("opacity", e > 0.75 ? 1 : 0);
          ctr.set([e > 0.3 ? "53.3%" : "—", e > 0.55 ? "cos" : "—", e > 0.8 ? "300-D" : "—"]);
        }
      };
    });

  /* ============ scene 7 — headline results (Tables 3 & 6) ============ */
  step("Step 7 (Tables 3 & 6): skip-gram trained on billions of words beats every earlier model on word-relationship tests.",
    "DistBelief skip-gram, 1000d on 6B words: 66.1% semantic, 65.1% syntactic",
    function (g) {
      legend(g, [{ c: C.teal, label: "semantic" }, { c: C.blue, label: "syntactic" }], 118);
      var rows = [
        ["RNNLM · 640d · 320M", 9, 36],
        ["NNLM · 640d · 320M", 23, 53],
        ["CBOW · 640d · 320M", 24, 64],
        ["skip-gram · 640d · 320M", 55, 59],
        ["skip-gram · 1000d · 6B (DistBelief)", 66.1, 65.1]
      ];
      var X0 = 330, W = 520, v0 = 0, v1 = 70;
      function X(v) { return X0 + (v - v0) / (v1 - v0) * W; }
      var i, k;
      for (k = 0; k <= 7; k++) {
        S("path", { d: "M" + X(k * 10) + " 388 l0 6", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, X(k * 10), 408, String(k * 10), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      var bars = [], vals = [];
      for (i = 0; i < 5; i++) {
        TX(g, 60, 140 + i * 52 + 12, rows[i][0], { "font-size": 14, fill: i === 4 ? C.ink : C.sub });
        bars.push(S("rect", { x: X0, y: 140 + i * 52, width: 0, height: 14, rx: 3, fill: C.teal }, g));
        bars.push(S("rect", { x: X0, y: 140 + i * 52 + 18, width: 0, height: 14, rx: 3, fill: C.blue }, g));
        vals.push(TX(g, 0, 140 + i * 52 + 12, "", { "font-size": 14, fill: C.teal, "font-weight": 700 }));
        vals.push(TX(g, 0, 140 + i * 52 + 30, "", { "font-size": 14, fill: C.blue, "font-weight": 700 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "semantic, DistBelief" },
        { x: 480, c: C.blue, label: "syntactic, DistBelief" },
        { x: 780, c: C.ink, label: "words vs 320M baselines" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 10; i++) {
            var row = Math.floor(i / 2), v = rows[row][i % 2 + 1];
            var f = clamp((e - row * 0.12) * 2.4, 0, 1);
            var w = (X(v) - X0) * f;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", X0 + w + 8);
            vals[i].textContent = f > 0.9 ? String(v) : "";
          }
          ctr.set([e > 0.3 ? "66.1" : "—", e > 0.55 ? "65.1" : "—", e > 0.8 ? "6B" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "WORD2VEC: WORDS BECOME VECTORS", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Two tiny nets play fill-in-the-blank over 1.6B words — meaning ends up as 300 numbers per word", { "font-size": 17, fill: C.sub });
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