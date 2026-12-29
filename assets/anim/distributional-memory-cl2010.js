/* Distributional Memory (Computational Linguistics 2010) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/distributional-memory-cl2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same scatter */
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
    blue: "#5aa7f0", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.sub, "stroke-width": 1.5 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + Math.cos(a1) * 9, y2: y2 + Math.sin(a1) * 9, stroke: color || C.sub, "stroke-width": 1.5 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + Math.cos(a2) * 9, y2: y2 + Math.sin(a2) * 9, stroke: color || C.sub, "stroke-width": 1.5 }, parent);
  }

  /* ============ scene 1 — corpus to tuples ============ */
  step("A 2.83-billion-word corpus is parsed into lemmas; every sentence yields word-link-word tuples.",
    "ukWaC 1.915B + Wikipedia 820M + BNC 95M tokens; TreeTagger lemmas + MaltParser dependencies",
    function (g) {
      TX(g, 40, 122, "the corpus", { "font-size": 16, fill: C.sub });
      var srcs = [
        { y: 140, label: "ukWaC · 1.915B tokens" },
        { y: 186, label: "Wikipedia · 820M tokens" },
        { y: 232, label: "BNC · 95M tokens" }
      ];
      var srcRects = [], i;
      for (i = 0; i < srcs.length; i++) {
        srcRects.push(S("rect", { x: 40, y: srcs[i].y, width: 210, height: 34, rx: 6, fill: C.line, stroke: C.dim }, g));
        TX(g, 52, srcs[i].y + 22, srcs[i].label, { "font-size": 15, fill: C.sub });
      }
      TX(g, 40, 300, "≈ 2.83B tokens total", { "font-size": 15, fill: C.teal });
      arrow(g, 258, 200, 306, 200);
      S("rect", { x: 314, y: 158, width: 170, height: 88, rx: 10, fill: "none", stroke: C.orange }, g);
      TX(g, 330, 188, "TreeTagger", { "font-size": 16, fill: C.orange });
      TX(g, 330, 212, "+ MaltParser", { "font-size": 16, fill: C.orange });
      TX(g, 330, 234, "lemmas + dependencies", { "font-size": 13, fill: C.dim });
      arrow(g, 492, 200, 540, 200);
      TX(g, 548, 122, "tuples  <w1, link, w2>", { "font-size": 16, fill: C.sub });
      var tuples = [
        { y: 140, w1: "marine", link: "own", w2: "bomb", c: C.teal },
        { y: 196, w1: "sergeant", link: "use", w2: "gun", c: C.blue },
        { y: 252, w1: "teacher", link: "use", w2: "book", c: C.purple }
      ];
      var chips = [];
      for (i = 0; i < tuples.length; i++) {
        var tp = tuples[i];
        chips.push(S("rect", { x: 548, y: tp.y, width: 110, height: 32, rx: 6, fill: C.line, stroke: tp.c }, g));
        TX(g, 603, tp.y + 21, tp.w1, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        arrow(g, 664, tp.y + 16, 756, tp.y + 16, tp.c);
        TX(g, 710, tp.y + 8, tp.link, { "font-size": 14, fill: tp.c, "text-anchor": "middle" });
        chips.push(S("rect", { x: 762, y: tp.y, width: 110, height: 32, rx: 6, fill: C.line, stroke: tp.c }, g));
        TX(g, 817, tp.y + 21, tp.w2, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 548, 320, "30,693 content lemmas · 25,336 TypeDM links", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "corpus tokens" },
        { x: 480, c: C.teal, label: "lemmas in the vocabulary" },
        { x: 780, c: C.blue, label: "TypeDM link types" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < srcRects.length; i2++)
            srcRects[i2].setAttribute("opacity", clamp(e * 3 - i2 * 0.5, 0, 1));
          for (i2 = 0; i2 < chips.length; i2++)
            chips[i2].setAttribute("opacity", clamp(e * 2 - 0.4 - i2 * 0.08, 0, 1));
          ctr.set(["2.83B", fmt(30693), fmt(25336)]);
        }
      };
    });

  /* ============ scene 2 — LMI weighting ============ */
  step("Each count is re-weighted by local mutual information — keep what beats chance, zero the rest.",
    "x = O · log(O / E); E = expected under independence; negatives clipped to 0 (schematic ratios)",
    function (g) {
      TX(g, 40, 126, "x(i,j,k)  =  O · log( O / E )", { "font-size": 27, fill: C.teal, "font-weight": 700 });
      TX(g, 40, 154, "E = count expected if the two lemmas were independent; below-chance tuples become 0", { "font-size": 14, fill: C.dim });
      var rows = [
        { y: 190, label: "tuple A · O = 12× E", obs: 300, col: C.teal, verdict: "KEEP — strongly surprising", vc: C.teal },
        { y: 252, label: "tuple B · O = 1.4× E", obs: 84, col: C.orange, verdict: "keep — weak signal", vc: C.orange },
        { y: 314, label: "tuple C · O = 0.5× E", obs: 34, col: C.red, verdict: "→ 0 (below chance)", vc: C.red }
      ];
      var obsBars = [], verdicts = [], i;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 40, r.y + 4, r.label, { "font-size": 15, fill: C.sub });
        S("rect", { x: 250, y: r.y - 12, width: 60, height: 14, rx: 3, fill: C.line }, g);
        TX(g, 318, r.y, "E", { "font-size": 13, fill: C.dim });
        obsBars.push(S("rect", { x: 250, y: r.y + 6, width: 0, height: 16, rx: 3, fill: r.col }, g));
        verdicts.push(TX(g, 580, r.y + 20, r.verdict, { "font-size": 15, fill: r.vc }));
      }
      TX(g, 40, 380, "what survives is distinctive co-occurrence, not frequency", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "non-zero tuples (TypeDM)" },
        { x: 480, c: C.teal, label: "tensor density" },
        { x: 780, c: C.blue, label: "stored memory (vs 21 GB corpus)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < obsBars.length; i2++) {
            var w = rows[i2].obs * clamp(e * 1.8 - i2 * 0.35, 0, 1);
            obsBars[i2].setAttribute("width", Math.max(2, w));
            verdicts[i2].setAttribute("opacity", clamp(e * 2 - 0.8 - i2 * 0.3, 0, 1));
          }
          ctr.set(["130M", "0.0005%", "1.1 GB"]);
        }
      };
    });

  /* ============ scene 3 — the labeled tensor ============ */
  step("The weighted tuples form one labeled tensor: 30,693 words × 25,336 links × 30,693 words.",
    "30,693 × 25,336 × 30,693 cells; ~130M non-zero; density 0.0005%; one cell: marine-own-gun = 85.3",
    function (g) {
      /* isometric cube */
      var fx = 220, fy = 160, fw = 260, fh = 190, dx = 74, dy = -52;
      S("polygon", { points: (fx) + "," + (fy) + " " + (fx + dx) + "," + (fy + dy) + " " + (fx + fw + dx) + "," + (fy + dy) + " " + (fx + fw) + "," + (fy), fill: "#1a222c", stroke: C.line }, g);
      S("polygon", { points: (fx + fw) + "," + (fy) + " " + (fx + fw + dx) + "," + (fy + dy) + " " + (fx + fw + dx) + "," + (fy + fh + dy) + " " + (fx + fw) + "," + (fy + fh), fill: "#151c24", stroke: C.line }, g);
      S("rect", { x: fx, y: fy, width: fw, height: fh, fill: "#111820", stroke: C.line }, g);
      /* grid on front face */
      var i, j;
      for (i = 1; i < 5; i++) S("line", { x1: fx + i * fw / 5, y1: fy, x2: fx + i * fw / 5, y2: fy + fh, stroke: C.line, "stroke-width": 1 }, g);
      for (j = 1; j < 4; j++) S("line", { x1: fx, y1: fy + j * fh / 4, x2: fx + fw, y2: fy + j * fh / 4, stroke: C.line, "stroke-width": 1 }, g);
      /* sparse non-zero cells scattered on the front face */
      var sr = mulberry32(11), cells = [];
      for (i = 0; i < 26; i++) {
        var cx = fx + 12 + Math.floor(sr() * 5) * fw / 5 + 8, cy = fy + 12 + Math.floor(sr() * 4) * fh / 4 + 8;
        cells.push(S("rect", { x: cx, y: cy, width: 12, height: 12, rx: 2, fill: C.teal, opacity: 0 }, g));
      }
      /* highlighted cell: marine-own-gun = 85.3 (x112) */
      var hx = fx + 12 + 1 * fw / 5 + 8, hy = fy + 12 + 1 * fh / 4 + 8;
      var hot = S("rect", { x: hx, y: hy, width: 14, height: 14, rx: 2, fill: C.orange }, g);
      arrow(g, hx + 16, hy + 6, 640, 150, C.orange);
      TX(g, 648, 140, "one cell: marine —own→ gun = 85.3", { "font-size": 15, fill: C.orange });
      TX(g, 648, 164, "(x112 in Table 2)", { "font-size": 13, fill: C.dim });
      /* axis labels */
      TX(g, fx + fw / 2, fy + fh + 30, "mode 1 · words (30,693)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 640, 380, "mode 3 · words (30,693)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 210, "mode 2 · links (25,336)", { "font-size": 15, fill: C.sub });
      TX(g, 700, 234, "the depth of the cube", { "font-size": 13, fill: C.dim });
      arrow(g, 692, 216, fx + fw + dx - 10, fy + dy + 40, C.sub);
      TX(g, 648, 280, "every non-zero cell is a surprising", { "font-size": 14, fill: C.dim });
      TX(g, 648, 300, "word–link–word fact about the corpus", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "mode-1 lemmas" },
        { x: 480, c: C.teal, label: "mode-2 links" },
        { x: 780, c: C.blue, label: "mode-3 lemmas" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < cells.length; i2++)
            cells[i2].setAttribute("opacity", clamp(e * 2 - i2 / cells.length, 0, 0.85));
          hot.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set([fmt(30693), fmt(25336), fmt(30693)]);
        }
      };
    });

  /* ============ scene 4 — four matricized spaces ============ */
  step("Matricizing the tensor folds it four ways — attributional, relational, slot-filling, link-selection — for free.",
    "Eq. 1 column map: j = 1 + sum over k not n of (i_k - 1) · product of D_m (m < k, m ≠ n) — same counts, new views",
    function (g) {
      /* small cube on the left */
      var fx = 70, fy = 190, fw = 110, fh = 90, dx = 34, dy = -24;
      S("polygon", { points: fx + "," + fy + " " + (fx + dx) + "," + (fy + dy) + " " + (fx + fw + dx) + "," + (fy + dy) + " " + (fx + fw) + "," + fy, fill: "#1a222c", stroke: C.line }, g);
      S("polygon", { points: (fx + fw) + "," + fy + " " + (fx + fw + dx) + "," + (fy + dy) + " " + (fx + fw + dx) + "," + (fy + fh + dy) + " " + (fx + fw) + "," + (fy + fh), fill: "#151c24", stroke: C.line }, g);
      S("rect", { x: fx, y: fy, width: fw, height: fh, fill: "#111820", stroke: C.line }, g);
      TX(g, fx + fw / 2, fy + fh + 26, "one memory", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, fx + fw / 2, fy + fh + 46, "T (W1 × L × W2)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* four panels */
      var panels = [
        { x: 330, y: 130, title: "W1 × LW2", sub: "attributional · word by link-word", c: C.teal },
        { x: 630, y: 130, title: "W1W2 × L", sub: "relational · word-pair by link", c: C.blue },
        { x: 330, y: 268, title: "W1L × W2", sub: "slot-filling · kill-obj vs die-subj", c: C.purple },
        { x: 630, y: 268, title: "L × W1W2", sub: "link selection by word-pair", c: C.orange }
      ];
      var pRects = [], pTexts = [], grids = [], i, j;
      var pr = mulberry32(29);
      for (i = 0; i < panels.length; i++) {
        var p = panels[i];
        pRects.push(S("rect", { x: p.x, y: p.y, width: 250, height: 96, rx: 8, fill: "none", stroke: p.c, opacity: 0 }, g));
        pTexts.push(TX(g, p.x + 14, p.y + 26, p.title, { "font-size": 17, fill: p.c, "font-weight": 700, opacity: 0 }));
        pTexts.push(TX(g, p.x + 14, p.y + 48, p.sub, { "font-size": 13, fill: C.sub, opacity: 0 }));
        var cells = [];
        for (j = 0; j < 14; j++) {
          cells.push(S("rect", {
            x: p.x + 14 + (j % 7) * 16, y: p.y + 60 + Math.floor(j / 7) * 14,
            width: 11, height: 9, rx: 2, fill: pr() < 0.55 ? p.c : C.line, opacity: 0
          }, g));
        }
        grids.push(cells);
      }
      /* arrows from cube to panels */
      var arrowsG = S("g", { opacity: 0 }, g);
      arrow(arrowsG, 190, 210, 322, 170, C.teal);
      arrow(arrowsG, 190, 240, 322, 300, C.purple);
      S("path", { d: "M 190 178 L 190 112 L 755 112", stroke: C.blue, fill: "none", "stroke-width": 1.5, opacity: 0.9 }, arrowsG);
      arrow(arrowsG, 755, 112, 755, 124, C.blue);
      S("path", { d: "M 190 262 L 190 376 L 755 376", stroke: C.orange, fill: "none", "stroke-width": 1.5, opacity: 0.9 }, arrowsG);
      arrow(arrowsG, 755, 376, 755, 366, C.orange);
      TX(g, 330, 396, "matricization rearranges counts — it never adds data (Eq. 1)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "views of the same tuples" },
        { x: 480, c: C.orange, label: "extra data collected" },
        { x: 780, c: C.blue, label: "the whole memory" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, k;
          arrowsG.setAttribute("opacity", clamp(e * 2, 0, 1));
          for (i2 = 0; i2 < panels.length; i2++) {
            var on = clamp(e * 2.2 - 0.4 - i2 * 0.35, 0, 1);
            pRects[i2].setAttribute("opacity", on);
            for (k = 0; k < pTexts.length; k++) {
              if (k >= i2 * 2 && k < i2 * 2 + 2) pTexts[k].setAttribute("opacity", on);
            }
            for (k = 0; k < grids[i2].length; k++)
              grids[i2][k].setAttribute("opacity", on * 0.9);
          }
          ctr.set(["4", "0", "1.1 GB"]);
        }
      };
    });

  /* ============ scene 5 — one relational signature ============ */
  step("The same relational signature: the sergeant-gun pair runs nearly parallel to the teacher-book pair.",
    "Table 2 fibers: x*11 = (40.0, 16.7, 5.2);  x32* = (7.0, 4.7, 53.6);  x112 = 85.3",
    function (g) {
      /* two nearly-parallel vector pairs */
      function pair(ox, oy, label, c1, c2) {
        arrow(g, ox, oy, ox + 150, oy - 46, c1);
        arrow(g, ox, oy, ox + 146, oy - 34, c2);
        TX(g, ox - 6, oy + 24, label, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      pair(140, 240, "<sergeant, gun>", C.teal, C.blue);
      pair(580, 230, "<teacher, book>", C.teal, C.purple);
      TX(g, 350, 140, "same link structure,", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      TX(g, 350, 164, "different content — one relational signature", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      S("path", { d: "M320 200 Q375 178 430 200", stroke: C.orange, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      /* fiber bars */
      var base = 380, sc = 1.9;
      TX(g, 60, 292, "x*11 · fiber under <own, bomb>", { "font-size": 13, fill: C.dim });
      var left = [
        { x: 60, h: 40.0, c: C.teal, label: "marine" },
        { x: 120, h: 16.7, c: C.blue, label: "sergt" },
        { x: 180, h: 5.2, c: C.dim, label: "teacher" }
      ];
      TX(g, 330, 266, "x32* · teacher-use fiber", { "font-size": 13, fill: C.dim });
      var right = [
        { x: 330, h: 7.0, c: C.dim, label: "bomb" },
        { x: 390, h: 4.7, c: C.dim, label: "gun" },
        { x: 450, h: 53.6, c: C.orange, label: "book" }
      ];
      var bars = [], i;
      for (i = 0; i < left.length; i++) {
        bars.push({ r: S("rect", { x: left[i].x, y: base, width: 34, height: 0, rx: 3, fill: left[i].c }, g), h: left[i].h * sc });
        TX(g, left[i].x + 17, base + 18, left[i].label, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      for (i = 0; i < right.length; i++) {
        bars.push({ r: S("rect", { x: right[i].x, y: base, width: 34, height: 0, rx: 3, fill: right[i].c }, g), h: right[i].h * sc });
        TX(g, right[i].x + 17, base + 18, right[i].label, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 560, 306, "marine dominates <own, bomb>", { "font-size": 14, fill: C.sub });
      TX(g, 560, 330, "(40.0 vs 16.7 vs 5.2)", { "font-size": 13, fill: C.dim });
      TX(g, 560, 358, "teacher-use peaks on book:", { "font-size": 14, fill: C.sub });
      TX(g, 560, 382, "(53.6 vs 7.0 vs 4.7)", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "top of x*11 (marine)" },
        { x: 480, c: C.orange, label: "top of x32* (book)" },
        { x: 780, c: C.blue, label: "sergeant:gun vs teacher:book" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var h = bars[i2].h * clamp(e * 1.8 - i2 * 0.12, 0, 1);
            bars[i2].r.setAttribute("height", Math.max(1, h));
            bars[i2].r.setAttribute("y", base - Math.max(1, h));
          }
          ctr.set(["40.0", "53.6", "parallel"]);
        }
      };
    });

  /* ============ scene 6 — identical task recipes ============ */
  step("Every task is a small recipe on one space: subspace, centroid, cosine — or CLUTO clustering.",
    "identical parameters for all fifteen evaluations; e.g. selectional preferences: subject slots, top n = 20",
    function (g) {
      var boxes = [
        { x: 40, t: "pick a space", s: "of the four views" },
        { x: 225, t: "project subspace", s: "e.g. subject slots" },
        { x: 410, t: "centroid", s: "average of golds" },
        { x: 595, t: "cosine rank", s: "similarity to centroid" },
        { x: 780, t: "CLUTO", s: "clustering + purity" }
      ];
      var rects = [], texts = [], i;
      for (i = 0; i < boxes.length; i++) {
        rects.push(S("rect", { x: boxes[i].x, y: 150, width: 140, height: 76, rx: 10, fill: "none", stroke: C.teal }, g));
        texts.push(TX(g, boxes[i].x + 70, 182, boxes[i].t, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }));
        texts.push(TX(g, boxes[i].x + 70, 206, boxes[i].s, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
        if (i < boxes.length - 1) arrow(g, boxes[i].x + 144, 188, boxes[i + 1].x - 4, 188);
      }
      TX(g, 40, 274, "the same five boxes run fifteen benchmarks:", { "font-size": 16, fill: C.sub });
      var tasks = ["RG65 relatedness", "TOEFL synonyms", "AP / Battig / ESSLLI clustering",
        "selectional preferences", "SAT analogies", "relation classification",
        "qualia structure", "property generation", "verb alternations"];
      var chips = [];
      for (i = 0; i < tasks.length; i++) {
        var cx = 40 + (i % 3) * 300, cy = 292 + Math.floor(i / 3) * 36;
        chips.push(S("rect", { x: cx, y: cy, width: 280, height: 28, rx: 14, fill: C.line, opacity: 0 }, g));
        chips.push(TX(g, cx + 140, cy + 19, tasks[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "benchmarks evaluated" },
        { x: 480, c: C.teal, label: "parameter settings" },
        { x: 780, c: C.blue, label: "per-task training loops" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rects.length; i2++)
            rects[i2].setAttribute("opacity", clamp(e * 3 - i2 * 0.4, 0, 1));
          for (i2 = 0; i2 < texts.length; i2++)
            texts[i2].setAttribute("opacity", clamp(e * 3 - 0.5 - Math.floor(i2 / 2) * 0.4, 0, 1));
          for (i2 = 0; i2 < chips.length; i2++)
            chips[i2].setAttribute("opacity", clamp(e * 2 - 1 - (i2 / 2) * 0.06, 0, 1));
          ctr.set(["15", "1", "0"]);
        }
      };
    });

  /* ============ scene 7 — headline results ============ */
  step("Identical parameters, fifteen benchmarks: TypeDM is competitive on most — and tops SemEval-2007 Task 4.",
    "Tables 4, 5, 9: RG65 82 · TOEFL 76.87 (human 64.50) · SemEval-T4 macro-F 66.4 (best rival 64.8)",
    function (g) {
      var x0 = 250, sc = 4.6;
      var groups = [
        { y: 126, title: "RG65 relatedness (% variance)", rows: [
          { n: "TypeDM", v: 82, c: C.teal, lab: "82" },
          { n: "Win", v: 65, c: C.dim, lab: "65" },
          { n: "LexDM", v: 53, c: C.dim, lab: "53" } ] },
        { y: 232, title: "TOEFL synonyms (% correct)", rows: [
          { n: "TypeDM", v: 76.87, c: C.teal, lab: "76.87" },
          { n: "Human", v: 64.5, c: C.orange, lab: "64.50" } ] },
        { y: 338, title: "SemEval-2007 Task 4 (macro F)", rows: [
          { n: "TypeDM", v: 66.4, c: C.teal, lab: "66.4" },
          { n: "UCD-FC", v: 64.8, c: C.dim, lab: "64.8" } ] }
      ];
      var bars = [], i, j;
      for (i = 0; i < groups.length; i++) {
        TX(g, 40, groups[i].y, groups[i].title, { "font-size": 16, fill: C.sub });
        for (j = 0; j < groups[i].rows.length; j++) {
          var r = groups[i].rows[j], by = groups[i].y + 10 + j * 26;
          TX(g, x0 - 10, by + 14, r.n, { "font-size": 13, fill: C.dim, "text-anchor": "end" });
          bars.push({
            r: S("rect", { x: x0, y: by, width: 0, height: 18, rx: 3, fill: r.c }, g),
            w: r.v * sc,
            lab: TX(g, x0 + r.v * sc + 8, by + 14, r.lab, { "font-size": 14, fill: r.c, opacity: 0 })
          });
        }
      }
      TX(g, 40, 408, "One un-tuned tensor — competitive on most tasks.", { "font-size": 19, fill: C.teal, "font-weight": 800 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "RG65 % variance (Table 4)" },
        { x: 480, c: C.blue, label: "TOEFL % correct (Table 5)" },
        { x: 780, c: C.orange, label: "SemEval-T4 macro F (Table 9)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var w = bars[i2].w * clamp(e * 1.7 - i2 * 0.1, 0, 1);
            bars[i2].r.setAttribute("width", Math.max(2, w));
            bars[i2].lab.setAttribute("opacity", clamp(e * 2 - 1.1 - i2 * 0.08, 0, 1));
          }
          ctr.set(["82", "76.87", "66.4"]);
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Distributional Memory: one tensor, four spaces", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Baroni & Lenci (CL 2010) · ACL 2020 Test-of-Time · one corpus, many views.",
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