/* assets/anim/fasttext-tacl2017.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/word2vec-arxiv2013.js.
 * Usage: <script src="assets/anim/fasttext-tacl2017.js"></script>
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
  function box(g, x, y, w, h, txt, col, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#16202b", stroke: col || C.line, "stroke-width": col ? 2 : 1 }, g);
    return TX(g, x + w / 2, y + h / 2 + (fs || 15) * 0.35, txt, { "font-size": fs || 15, fill: col || C.sub, "text-anchor": "middle", "font-family": "monospace" });
  }

  /* ============ scene 1 — one vector per word: rare & unseen hurt ============ */
  step("Step 1: word2vec gives every known word one vector. Rare words get noisy vectors; unseen words get nothing at all.",
    "fix: look inside the word — at its spelling",
    function (g) {
      var words = [["chip", "1,204,331", C.teal], ["sat", "892,004", C.teal], ["unluck", "17", C.orange],
                   ["microcircuit", "3", C.orange], ["zyxq", "0", C.red]];
      var i, x, bx;
      TX(g, 60, 140, "one vocabulary matrix: 1 word = 1 row", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 5; i++) {
        x = 60 + i * 176;
        bx = box(g, x, 165, 160, 44, words[i][0], C.line, 16);
        if (words[i][0] === "microcircuit") bx.setAttribute("stroke", C.orange);
        if (words[i][0] === "zyxq") { bx.setAttribute("stroke", C.red); bx.setAttribute("fill", "#241420"); }
        TX(g, x + 80, 236, words[i][1] + "×", { "font-size": 15, fill: words[i][2], "text-anchor": "middle", "font-weight": 700 });
        TX(g, x + 80, 258, "times in corpus", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      S("path", { d: "M60 290 L900 290", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 60, 330, "rare word → trained on a handful of examples → noisy vector", { "font-size": 16, fill: C.orange });
      TX(g, 60, 362, "unseen word → no row in the matrix at all → vector = ∅", { "font-size": 16, fill: C.red, "font-weight": 700 });
      TX(g, 60, 400, "morphology makes it worse: every declension of a Czech noun is a new word", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "vectors for known words" },
        { x: 480, c: C.orange, label: "'microcircuit' (3×)" },
        { x: 780, c: C.red, label: "'zyxq' (unseen)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.15 ? "1" : "—", e > 0.45 ? "noisy" : "—", e > 0.7 ? "∅" : "—"]);
        }
      };
    });

  /* ============ scene 2 — wrap and chop into n-grams ============ */
  step("Step 2: wrap the word in boundary symbols, then chop it into character n-grams. The word itself is one of its own units.",
    "paper's example: 'where', n = 3 → five pieces + the whole word",
    function (g) {
      TX(g, 60, 132, "1. wrap", { "font-size": 15, fill: C.dim });
      box(g, 420, 110, 120, 40, "where", C.ink, 18);
      arrow(g, 480, 150, 480, 168, C.dim);
      var wrapT = TX(g, 480, 196, "", { "font-size": 20, "text-anchor": "middle", "font-family": "monospace", fill: C.ink, "font-weight": 700 });
      wrapT.textContent = "<where>";
      wrapT.setAttribute("fill", C.teal);
      TX(g, 560, 190, "boundaries mark the edges", { "font-size": 13, fill: C.dim });
      TX(g, 60, 246, "2. chop (n = 3)", { "font-size": 15, fill: C.dim });
      var pieces = ["<wh", "whe", "her", "ere", "re"];
      var pb = [], i;
      for (i = 0; i < 5; i++) {
        pb.push(box(g, 60 + i * 168, 262, 148, 42, pieces[i], C.blue, 17));
      }
      TX(g, 60, 330, "plus the whole word <where> as a 6th unit (n = 3…6 all go in one bag)", { "font-size": 15, fill: C.sub });
      var flash = TX(g, 60, 372, "", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      flash.textContent = "shared piece 'her' also lives inside 'here' and 'her' — pieces cross words";
      TX(g, 60, 404, "boundary trick: <her> (the word) ≠ tri-gram 'her' inside 'where'", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "units for 'where'" },
        { x: 480, c: C.blue, label: "n-gram lengths" },
        { x: 780, c: C.orange, label: "piece shared with 'here'" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          wrapT.setAttribute("opacity", e > 0.12 ? 1 : 0);
          for (i = 0; i < pb.length; i++) {
            var el = pb[i].previousSibling;
            el.setAttribute("opacity", e > 0.25 + i * 0.08 ? 1 : 0.12);
          }
          flash.setAttribute("opacity", e > 0.75 ? 1 : 0);
          ctr.set([e > 0.7 ? "6" : "—", e > 0.45 ? "3–6" : "—", e > 0.85 ? "her" : "—"]);
        }
      };
    });

  /* ============ scene 3 — hash every piece into 2M buckets ============ */
  step("Step 3: each piece is hashed with FNV-1a into one of K = 2,000,000 buckets. Every bucket owns one vector z_g.",
    "no giant n-gram dictionary — memory stays bounded; collisions just share a vector",
    function (g) {
      var pieces = ["<wh", "whe", "her", "ere", "re", "<where>"];
      var i;
      TX(g, 60, 136, "pieces of 'where'", { "font-size": 15, fill: C.dim });
      for (i = 0; i < 6; i++) box(g, 60, 152 + i * 44, 130, 36, pieces[i], C.blue, 15);
      S("rect", { x: 300, y: 210, width: 170, height: 88, rx: 10, fill: "#1b2530", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 385, 246, "FNV-1a", { "font-size": 19, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 385, 272, "hash(g) mod K", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      for (i = 0; i < 6; i++) arrow(g, 195, 170 + i * 44, 296, 236 + (i - 2.5) * 8, C.dim);
      TX(g, 540, 136, "buckets", { "font-size": 15, fill: C.dim });
      var buckets = [["1,842,913", C.teal], ["44,201", C.teal], ["1,842,913", C.teal], ["908,776", C.blue], ["351,002", C.blue]];
      var bb = [];
      for (i = 0; i < 5; i++) {
        bb.push(box(g, 540, 152 + i * 48, 300, 40, "z" + "[" + buckets[i][0] + "]", buckets[i][1], 15));
      }
      var cols = [[3, 4], [0], [1], [2], [5]];
      for (i = 0; i < 5; i++) arrow(g, 474, 236 + (i - 2.5) * 8, 536, 172 + i * 48, C.dim);
      TX(g, 540, 404, "collisions are harmless — the shared vector learns both", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "pieces hashed" },
        { x: 480, c: C.orange, label: "buckets K" },
        { x: 780, c: C.teal, label: "memory" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bb.length; i++) bb[i].previousSibling.setAttribute("opacity", e > 0.3 + i * 0.1 ? 1 : 0.15);
          ctr.set([e > 0.25 ? "6" : "—", e > 0.55 ? "2,000,000" : "—", e > 0.85 ? "bounded" : "—"]);
        }
      };
    });

  /* ============ scene 4 — sum the pieces, train the scorer ============ */
  step("Step 4: the word vector is the sum of its pieces' vectors. Train with skip-gram + negative sampling, exactly like word2vec.",
    "paper: d = 300 · 5 negatives · window 1–5 · 5 Wikipedia passes · Hogwild-parallel SGD",
    function (g) {
      var rows = [["<wh", "(0.1, 0.4)"], ["whe", "(0.3, 0.2)"], ["her", "(0.2, 0.1)"],
                  ["ere", "(0.1, 0.1)"], ["re", "(0.2, 0.0)"], ["<where>", "(0.2, 0.1)"]];
      var i;
      TX(g, 60, 136, "sum (toy 2-D vectors):", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 6; i++) {
        box(g, 60, 152 + i * 36, 130, 30, rows[i][0], C.blue, 14);
        TX(g, 205, 173 + i * 36, "+ " + rows[i][1], { "font-size": 14, fill: C.sub, "font-family": "monospace" });
      }
      var u = TX(g, 60, 396, "", { "font-size": 20, fill: C.teal, "font-weight": 800 });
      u.textContent = "u = (1.1, 0.9)";
      TX(g, 330, 396, "← six vectors added", { "font-size": 14, fill: C.dim });
      S("rect", { x: 520, y: 130, width: 380, height: 260, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 710, 166, "then the same game as word2vec:", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 560, 202, "the cat", { "font-size": 16, fill: C.dim, "font-family": "monospace" });
      TX(g, 636, 202, "sat", { "font-size": 16, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      TX(g, 680, 202, "near where", { "font-size": 16, fill: C.dim, "font-family": "monospace" });
      TX(g, 560, 236, "s(where, sat) = u · v_sat", { "font-size": 18, fill: C.teal, "font-family": "monospace", "font-weight": 700 });
      TX(g, 560, 268, "real context 'sat': raise the score", { "font-size": 15, fill: C.sub });
      TX(g, 560, 296, "5 random negatives: push them down", { "font-size": 15, fill: C.sub });
      TX(g, 560, 330, "gradients flow into every shared piece —", { "font-size": 13, fill: C.dim });
      TX(g, 560, 352, "so rare words borrow strength from common ones", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "pieces summed" },
        { x: 480, c: C.ink, label: "vector dims (paper)" },
        { x: 780, c: C.teal, label: "u (toy)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          u.setAttribute("opacity", e > 0.5 ? 1 : 0);
          ctr.set([e > 0.3 ? "6" : "—", e > 0.55 ? "300" : "—", e > 0.8 ? "(1.1, 0.9)" : "—"]);
        }
      };
    });

  /* ============ scene 5 — unseen words ride the same path ============ */
  step("Step 5: an unseen word sums the vectors of pieces it shares with known words — a real vector, for free.",
    "paper examples: chip ↔ microcircuit via micro-/circuit- · rarity ↔ scarceness via -ness/-ity",
    function (g) {
      box(g, 60, 120, 240, 44, "microcircuits (unseen)", C.red, 15);
      arrow(g, 180, 164, 180, 186, C.dim);
      TX(g, 60, 210, "its pieces were seen inside known words:", { "font-size": 14, fill: C.dim });
      var pieces = ["micro", "microc", "circ", "ircuit"];
      var i, pb = [];
      for (i = 0; i < 4; i++) {
        pb.push(box(g, 60, 224 + i * 40, 120, 34, pieces[i], C.blue, 14));
        arrow(g, 184, 241 + i * 40, 268, 250 + i * 26, C.dim);
      }
      var z = box(g, 272, 224, 150, 140, "z_g buckets", C.teal, 15);
      var uo = box(g, 470, 262, 190, 64, "u = Σ z_g", C.teal, 15);
      TX(g, 565, 316, "→ vector exists", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      arrow(g, 426, 294, 466, 294, C.teal);
      S("rect", { x: 690, y: 130, width: 230, height: 260, rx: 10, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 805, 166, "shared pieces carry", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 805, 186, "meaning across words:", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 710, 226, "chip ↔ microcircuit", { "font-size": 15, fill: C.ink, "font-family": "monospace" });
      TX(g, 710, 250, "via micro-, circuit-", { "font-size": 13, fill: C.dim });
      TX(g, 710, 286, "rarity ↔ scarceness", { "font-size": 15, fill: C.ink, "font-family": "monospace" });
      TX(g, 710, 310, "via -ness, -ity", { "font-size": 13, fill: C.dim });
      TX(g, 710, 346, "preadolescent ↔ young", { "font-size": 15, fill: C.ink, "font-family": "monospace" });
      TX(g, 710, 370, "via -adolesc-", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "unseen word's vector" },
        { x: 480, c: C.orange, label: "Ru HJ, sisg (Table 1)" },
        { x: 780, c: C.dim, label: "sisg- = zero vectors" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < pb.length; i++) pb[i].previousSibling.setAttribute("opacity", e > 0.15 + i * 0.1 ? 1 : 0.15);
          uo.setAttribute("opacity", e > 0.6 ? 1 : 0);
          ctr.set([e > 0.65 ? "free" : "—", e > 0.4 ? "66" : "—", e > 0.8 ? "60" : "—"]);
        }
      };
    });

  /* ============ scene 6 — syntactic analogy accuracy (Table 2) ============ */
  step("Step 6 (Table 2): syntactic analogy accuracy, %. Subword vectors win on syntax — Czech jumps +22.8 points.",
    "semantic tasks stay flat or dip (De 66.8 → 62.3): spelling captures form more than meaning",
    function (g) {
      legend(g, [{ c: C.blue, label: "cbow" }, { c: C.teal, label: "sisg (fastText)" }], 118);
      var rows = [["Czech", 55.0, 77.8], ["German", 45.0, 56.4], ["English", 69.9, 74.9], ["Italian", 51.8, 62.7]];
      var X0 = 330, W = 520;
      function X(v) { return X0 + (v - 40) / 40 * W; }
      var i, k;
      for (k = 0; k <= 4; k++) {
        S("path", { d: "M" + X(40 + k * 10) + " 356 l0 6", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, X(40 + k * 10), 376, String(40 + k * 10), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      var bars = [], vals = [];
      for (i = 0; i < 4; i++) {
        TX(g, 60, 148 + i * 56 + 12, rows[i][0], { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: X0, y: 140 + i * 56, width: 0, height: 14, rx: 3, fill: C.blue }, g));
        bars.push(S("rect", { x: X0, y: 140 + i * 56 + 18, width: 0, height: 14, rx: 3, fill: C.teal }, g));
        vals.push(TX(g, 0, 140 + i * 56 + 12, "", { "font-size": 14, fill: C.blue, "font-weight": 700 }));
        vals.push(TX(g, 0, 140 + i * 56 + 30, "", { "font-size": 14, fill: C.teal, "font-weight": 700 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "Czech syntactic gain" },
        { x: 480, c: C.blue, label: "best cbow" },
        { x: 780, c: C.teal, label: "fastText sisg" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 8; i++) {
            var row = Math.floor(i / 2), v = rows[row][i % 2 + 1];
            var f = clamp((e - row * 0.12) * 2.4, 0, 1);
            var w = (X(v) - X0) * f;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", X0 + w + 8);
            vals[i].textContent = f > 0.9 ? String(v) : "";
          }
          ctr.set([e > 0.3 ? "+22.8" : "—", e > 0.55 ? "55.0" : "—", e > 0.8 ? "77.8" : "—"]);
        }
      };
    });

  /* ============ scene 7 — headline: similarity wins, one loss (Table 1) ============ */
  step("Step 7 (Table 1): word-similarity Spearman ×100, cbow → sisg. fastText wins 9 of 10 datasets; English WS353 is the one loss.",
    "9 Wikipedia languages · d = 300 · 5 passes · about 1.5× slower than word2vec",
    function (g) {
      legend(g, [{ c: C.blue, label: "cbow" }, { c: C.teal, label: "sisg (fastText)" }], 118);
      var rows = [
        ["De · Gur350", 62, 70], ["Ru · HJ", 60, 66], ["En · RW", 43, 47],
        ["En · WS353", 73, 71], ["Es · WS353", 58, 59]
      ];
      var X0 = 330, W = 520;
      function X(v) { return X0 + (v - 40) / 40 * W; }
      var i, k;
      for (k = 0; k <= 4; k++) {
        S("path", { d: "M" + X(40 + k * 10) + " 372 l0 6", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, X(40 + k * 10), 390, String(40 + k * 10), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      var bars = [], vals = [];
      for (i = 0; i < 5; i++) {
        TX(g, 60, 130 + i * 50 + 12, rows[i][0], { "font-size": 15, fill: C.sub });
        bars.push(S("rect", { x: X0, y: 130 + i * 50, width: 0, height: 14, rx: 3, fill: C.blue }, g));
        bars.push(S("rect", { x: X0, y: 130 + i * 50 + 18, width: 0, height: 14, rx: 3, fill: rows[i][2] < rows[i][1] ? C.red : C.teal }, g));
        vals.push(TX(g, 0, 130 + i * 50 + 12, "", { "font-size": 14, fill: C.blue, "font-weight": 700 }));
        vals.push(TX(g, 0, 130 + i * 50 + 30, "", { "font-size": 14, fill: rows[i][2] < rows[i][1] ? C.red : C.teal, "font-weight": 700 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "datasets won" },
        { x: 480, c: C.teal, label: "German Gur350" },
        { x: 780, c: C.teal, label: "Russian HJ" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < 10; i++) {
            var row = Math.floor(i / 2), v = rows[row][i % 2 + 1];
            var f = clamp((e - row * 0.1) * 2.4, 0, 1);
            var w = (X(v) - X0) * f;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", X0 + w + 8);
            vals[i].textContent = f > 0.9 ? String(v) : "";
          }
          ctr.set([e > 0.3 ? "9 / 10" : "—", e > 0.55 ? "62→70" : "—", e > 0.8 ? "60→66" : "—"]);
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
    TX(svg, 40, 54, "FASTTEXT: EMBEDDINGS FROM SPELLING", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Words become sums of character n-gram vectors — rare and unseen words get embeddings for free", { "font-size": 17, fill: C.sub });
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