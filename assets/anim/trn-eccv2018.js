/* Temporal Relation Networks (Zhou, Andonian, Oliva, Torralba - ECCV 2018):
 * Temporal Relational Reasoning in Videos - relation modules over ordered frame
 * tuples, multi-scale summing, sampling economy, order-vs-co-occurrence results.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/trn-eccv2018.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  step("Same two photos, opposite labels: only the order says covering or uncovering.",
    "TRN - scene 1 of 6: why frames alone are not enough", function (g) {
    var rowA = S("g", { opacity: 0 }, g);
    function thumb(parent, x, y, cloth, box) {
      S("rect", { x: x, y: y, width: 84, height: 56, rx: 5, fill: "#0f151c", stroke: C.line }, parent);
      if (box) S("rect", { x: x + 50, y: y + 32, width: 22, height: 16, fill: C.dim }, parent);
      S("polygon", cloth
        ? { points: (x + 10) + "," + (y + 8) + " " + (x + 44) + "," + (y + 12) + " " + (x + 38) + "," + (y + 26) + " " + (x + 6) + "," + (y + 22), fill: "rgba(230,235,240,0.85)" }
        : { points: (x + 12) + "," + (y + 34) + " " + (x + 46) + "," + (y + 30) + " " + (x + 50) + "," + (y + 44) + " " + (x + 16) + "," + (y + 48), fill: "rgba(230,235,240,0.85)" }, parent);
    }
    thumb(rowA, 90, 140, true, true);
    S("line", { x1: 186, y1: 168, x2: 226, y2: 168, stroke: C.ink, "stroke-width": 2 }, rowA);
    S("line", { x1: 218, y1: 162, x2: 228, y2: 168, stroke: C.ink, "stroke-width": 2 }, rowA);
    thumb(rowA, 240, 140, false, true);
    TX(rowA, 350, 160, "'Covering sth with sth'  (0.997)", { "font-size": 14, fill: C.teal });
    TX(rowA, 350, 182, "cloth falls onto the box", { "font-size": 12, fill: C.dim });
    var rowB = S("g", { opacity: 0 }, g);
    thumb(rowB, 90, 240, false, true);
    S("line", { x1: 186, y1: 268, x2: 226, y2: 268, stroke: C.ink, "stroke-width": 2 }, rowB);
    S("line", { x1: 218, y1: 262, x2: 228, y2: 268, stroke: C.ink, "stroke-width": 2 }, rowB);
    thumb(rowB, 240, 240, true, true);
    TX(rowB, 350, 260, "'Uncovering sth'  (0.987)", { "font-size": 14, fill: C.orange });
    TX(rowB, 350, 282, "cloth lifts off the box", { "font-size": 12, fill: C.dim });
    TX(g, 90, 330, "both rows contain the same two images - a pooled 'bag of frames' scores them identically.",
      { "font-size": 13, fill: C.sub });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 90, 386, "TRN feeds the ordered pair (frame i, frame j) to g-theta:", { "font-size": 13, fill: C.sub });
    TX(bul, 90, 410, "it learns what CHANGED between the two observations, not what they show.", { "font-size": 13, fill: C.teal });
    TX(bul, 90, 440, "shuffle the frames and the relation flips - exactly the control experiment of Figure 6.",
      { "font-size": 12, fill: C.dim });
    return {
      update: function (tt) {
        rowA.setAttribute("opacity", cl01(tt * 3));
        rowB.setAttribute("opacity", cl01(tt * 3 - 0.6));
        bul.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });
  step("Sampled frames feed 2-, 3- and 4-frame relation modules; every scale sums and votes.",
    "TRN - scene 2 of 6: the relation module (Figure 2)", function (g) {
    var tl = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 12; i++) {
      S("rect", { x: 80 + i * 56, y: 130, width: 52, height: 32, rx: 4, fill: "#101820", stroke: C.line }, tl);
      TX(tl, 80 + i * 56 + 20, 151, String(i + 1), { "font-size": 12, fill: C.dim });
    }
    TX(tl, 760, 151, "time", { "font-size": 12, fill: C.sub });
    var grps = S("g", { opacity: 0 }, g);
    function tup(x, y, nums, col, w) {
      for (var k = 0; k < nums.length; k++) {
        S("rect", { x: x + k * (w + 3), y: y, width: w, height: 22, rx: 3, fill: "#101820", stroke: col, "stroke-width": 1.5 }, grps);
        TX(grps, x + k * (w + 3) + w / 2 - 4, y + 15, String(nums[k]), { "font-size": 11, fill: C.ink });
      }
    }
    tup(88, 196, [1, 9], C.blue, 24); tup(150, 196, [5, 10], C.blue, 24);
    tup(286, 196, [3, 8, 12], C.teal, 22); tup(392, 196, [1, 4, 10], C.teal, 22);
    tup(540, 196, [2, 5, 9, 12], C.orange, 20);
    TX(grps, 88, 238, "2-frame tuples", { "font-size": 11, fill: C.blue });
    TX(grps, 286, 238, "3-frame tuples", { "font-size": 11, fill: C.teal });
    TX(grps, 540, 238, "4-frame tuple", { "font-size": 11, fill: C.orange });
    var bars = S("g", { opacity: 0 }, g);
    S("rect", { x: 88, y: 262, width: 150, height: 8, rx: 3, fill: C.blue }, bars);
    S("rect", { x: 286, y: 262, width: 210, height: 8, rx: 3, fill: C.teal }, bars);
    S("rect", { x: 540, y: 262, width: 150, height: 8, rx: 3, fill: C.orange }, bars);
    TX(bars, 88, 292, "g-theta per tuple, summed", { "font-size": 11, fill: C.sub });
    TX(bars, 286, 292, "g-theta per tuple, summed", { "font-size": 11, fill: C.sub });
    TX(bars, 540, 292, "g-theta per tuple", { "font-size": 11, fill: C.sub });
    var hps = S("g", { opacity: 0 }, g);
    S("circle", { cx: 163, cy: 320, r: 11, fill: "none", stroke: C.blue, "stroke-width": 2 }, hps);
    TX(hps, 159, 325, "+", { "font-size": 13, fill: C.blue });
    S("circle", { cx: 391, cy: 320, r: 11, fill: "none", stroke: C.teal, "stroke-width": 2 }, hps);
    TX(hps, 387, 325, "+", { "font-size": 13, fill: C.teal });
    S("circle", { cx: 615, cy: 320, r: 11, fill: "none", stroke: C.orange, "stroke-width": 2 }, hps);
    TX(hps, 611, 325, "+", { "font-size": 13, fill: C.orange });
    TX(hps, 190, 325, "h-phi", { "font-size": 12, fill: C.sub });
    TX(hps, 418, 325, "h-phi", { "font-size": 12, fill: C.sub });
    TX(hps, 642, 325, "h-phi", { "font-size": 12, fill: C.sub });
    var fin = S("g", { opacity: 0 }, g);
    S("line", { x1: 163, y1: 333, x2: 380, y2: 372, stroke: C.line, "stroke-width": 1.5 }, fin);
    S("line", { x1: 391, y1: 333, x2: 391, y2: 372, stroke: C.line, "stroke-width": 1.5 }, fin);
    S("line", { x1: 615, y1: 333, x2: 402, y2: 372, stroke: C.line, "stroke-width": 1.5 }, fin);
    S("circle", { cx: 391, cy: 384, r: 12, fill: "none", stroke: C.ink, "stroke-width": 2 }, fin);
    TX(fin, 386, 389, "+", { "font-size": 14, fill: C.ink });
    TX(fin, 240, 428, "'Pretending to put something next to something'", { "font-size": 14, fill: C.teal });
    TX(fin, 700, 324, "N = 8 scales (2f ... 8f),", { "font-size": 12, fill: C.dim });
    TX(fin, 700, 342, "each with its own MLPs", { "font-size": 12, fill: C.dim });
    var bul = S("g", { opacity: 0 }, g);
    TX(bul, 90, 466, "tuples are sorted by time - the order lives inside g-theta's inputs; the sums that follow are order-blind.",
      { "font-size": 12, fill: C.sub });
    return {
      update: function (tt) {
        tl.setAttribute("opacity", cl01(tt * 3));
        grps.setAttribute("opacity", cl01(tt * 3 - 0.4));
        bars.setAttribute("opacity", cl01(tt * 3 - 0.8));
        hps.setAttribute("opacity", cl01(tt * 3 - 1.2));
        fin.setAttribute("opacity", cl01(tt * 3 - 1.6));
        bul.setAttribute("opacity", cl01(tt * 3 - 2.0));
      }
    };
  });
  step("One CNN pass over 8 frames feeds kN = 24 relation tuples - all scales train end-to-end.",
    "TRN - scene 3 of 6: the sampling economy (Section 2.3)", function (g) {
    var fr = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 8; i++) {
      S("rect", { x: 70 + i * 48, y: 150, width: 40, height: 30, rx: 4, fill: "#101820", stroke: C.line }, fr);
      TX(fr, 70 + i * 48 + 8, 170, "f" + (i + 1), { "font-size": 11, fill: C.dim });
    }
    TX(fr, 70, 205, "N = 8 equidistant frames, one BN-Inception pass", { "font-size": 12, fill: C.sub });
    var cards = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 240, width: 250, height: 84, rx: 6, fill: "#0f151c", stroke: C.blue }, cards);
    TX(cards, 86, 266, "T2:  k = 3 random pairs", { "font-size": 13, fill: C.blue });
    TX(cards, 86, 290, "each subsampled from the 8 frames", { "font-size": 11, fill: C.dim });
    TX(cards, 86, 310, "-> 3 relation tuples", { "font-size": 11, fill: C.sub });
    S("rect", { x: 350, y: 240, width: 250, height: 84, rx: 6, fill: "#0f151c", stroke: C.teal }, cards);
    TX(cards, 366, 266, "T3 ... T7:  k = 3 each", { "font-size": 13, fill: C.teal });
    TX(cards, 366, 290, "shorter scales reuse the same features", { "font-size": 11, fill: C.dim });
    TX(cards, 366, 310, "-> 3 tuples per scale", { "font-size": 11, fill: C.sub });
    S("rect", { x: 630, y: 240, width: 250, height: 84, rx: 6, fill: "#0f151c", stroke: C.orange }, cards);
    TX(cards, 646, 266, "T8:  all 8 frames", { "font-size": 13, fill: C.orange });
    TX(cards, 646, 290, "the full-length relation", { "font-size": 11, fill: C.dim });
    TX(cards, 646, 310, "-> 1 tuple", { "font-size": 11, fill: C.sub });
    var stat = S("g", { opacity: 0 }, g);
    TX(stat, 70, 366, "kN = 24 relation tuples for the price of 8 CNN forward passes", { "font-size": 14, fill: C.teal });
    TX(stat, 70, 394, "100 epochs in under 24 h on a single Titan Xp; partial BN + dropout, gradients flow into the CNN",
      { "font-size": 12, fill: C.sub });
    var q = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 420, width: 810, height: 52, rx: 6, fill: "#0f151c", stroke: C.line }, q);
    TX(q, 90, 442, "test time: each key frame's CNN feature is computed once and enqueued;", { "font-size": 12, fill: C.sub });
    TX(q, 90, 460, "tuples are assembled from the queue on the fly -> real-time streaming on a desktop webcam.",
      { "font-size": 12, fill: C.teal });
    return {
      update: function (tt) {
        fr.setAttribute("opacity", cl01(tt * 3));
        cards.setAttribute("opacity", cl01(tt * 3 - 0.6));
        stat.setAttribute("opacity", cl01(tt * 3 - 1.2));
        q.setAttribute("opacity", cl01(tt * 3 - 1.8));
      }
    };
  });
  step("At matched frame counts, TRN beats TSN - and the gap grows with more frames.",
    "TRN - scene 4 of 6: order vs co-occurrence (Table 2b)", function (g) {
    var base = 440;
    var data = [["2 fr", 22.23, 16.72], ["3 fr", 26.22, 17.30], ["5 fr", 30.39, 18.11], ["7 fr", 31.01, 18.48]];
    S("line", { x1: 90, y1: base, x2: 640, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var gr = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 4; i++) {
      var x = 120 + i * 140;
      var hT = data[i][1] * 10, hS = data[i][2] * 10;
      S("rect", { x: x, y: base - hT, width: 40, height: hT, rx: 3, fill: C.teal }, gr);
      S("rect", { x: x + 48, y: base - hS, width: 40, height: hS, rx: 3, fill: C.dim }, gr);
      TX(gr, x + 2, base - hT - 8, data[i][1].toFixed(2), { "font-size": 12, fill: C.teal });
      TX(gr, x + 50, base - hS - 8, data[i][2].toFixed(2), { "font-size": 12, fill: C.sub });
      TX(gr, x + 14, base + 22, data[i][0], { "font-size": 12, fill: C.sub });
    }
    TX(gr, 120, 490, "top-1 on Something-V1 val - same training recipe for both models", { "font-size": 12, fill: C.dim });
    var side = S("g", { opacity: 0 }, g);
    S("rect", { x: 690, y: 170, width: 220, height: 110, rx: 6, fill: "#0f151c", stroke: C.line }, side);
    TX(side, 706, 196, "TRN (teal)  vs  TSN (grey)", { "font-size": 12, fill: C.ink });
    TX(side, 706, 220, "+5.5 pts at 2 frames", { "font-size": 12, fill: C.teal });
    TX(side, 706, 240, "+12.5 pts at 7 frames", { "font-size": 12, fill: C.teal });
    TX(side, 706, 264, "TSN averages: order is gone", { "font-size": 11, fill: C.dim });
    var ctl = S("g", { opacity: 0 }, g);
    S("rect", { x: 690, y: 300, width: 220, height: 142, rx: 6, fill: "#0f151c", stroke: C.orange }, ctl);
    TX(ctl, 706, 326, "shuffle control (Fig. 6)", { "font-size": 12, fill: C.orange });
    TX(ctl, 706, 350, "Something-Something:", { "font-size": 11, fill: C.sub });
    TX(ctl, 706, 368, "accuracy collapses", { "font-size": 12, fill: C.orange });
    TX(ctl, 706, 392, "UCF101:", { "font-size": 11, fill: C.sub });
    TX(ctl, 706, 410, "no difference - no clear", { "font-size": 11, fill: C.dim });
    TX(ctl, 706, 426, "action boundaries to lose", { "font-size": 11, fill: C.dim });
    return {
      update: function (tt) {
        gr.setAttribute("opacity", cl01(tt * 3));
        side.setAttribute("opacity", cl01(tt * 3 - 0.8));
        ctl.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });
  step("On Jester, accuracy climbs with every extra frame in the relation.",
    "TRN - scene 5 of 6: relation length scales (Table 3a)", function (g) {
    var base = 450;
    var data = [["base", 63.60], ["2-f", 75.65], ["3-f", 81.45], ["4-f", 89.38], ["5-f", 91.40], ["multi", 95.31]];
    S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
    var gr = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 6; i++) {
      var x = 110 + i * 128;
      var h = (data[i][1] - 55) * 8;
      var col = i === 0 ? C.dim : (i === 5 ? C.teal : C.blue);
      S("rect", { x: x, y: base - h, width: 58, height: h, rx: 3, fill: col }, gr);
      TX(gr, x + 4, base - h - 8, data[i][1].toFixed(2), { "font-size": 12, fill: i === 5 ? C.teal : C.sub });
      TX(gr, x + 8, base + 22, data[i][0], { "font-size": 12, fill: C.sub });
    }
    var note = S("g", { opacity: 0 }, g);
    TX(note, 110, 500, "validation top-1: +12.1 from base to 2 frames, +25.8 to 4 frames, +31.7 total", { "font-size": 13, fill: C.teal });
    var side = S("g", { opacity: 0 }, g);
    S("rect", { x: 110, y: 126, width: 300, height: 96, rx: 6, fill: "#0f151c", stroke: C.line }, side);
    TX(side, 126, 152, "gestures are direction-bound:", { "font-size": 12, fill: C.ink });
    TX(side, 126, 174, "'turning hand counterclockwise'", { "font-size": 11, fill: C.dim });
    TX(side, 126, 192, "is the same clip played backwards", { "font-size": 11, fill: C.dim });
    TX(side, 126, 210, "for the other class", { "font-size": 11, fill: C.dim });
    return {
      update: function (tt) {
        gr.setAttribute("opacity", cl01(tt * 3));
        note.setAttribute("opacity", cl01(tt * 3 - 0.8));
        side.setAttribute("opacity", cl01(tt * 3 - 1.4));
      }
    };
  });
  step("Headline: sparse RGB plus relations tops Charades, and lands at 94.78 on Jester test.",
    "TRN - scene 6 of 6: headline results", function (g) {
    var rows = [["Random", 5.9], ["C3D", 10.9], ["AlexNet", 11.3], ["2-Stream", 14.3],
      ["IDT", 17.2], ["TempField", 22.4], ["TRN (ours)", 25.2]];
    var gr = S("g", { opacity: 0 }, g);
    TX(gr, 90, 140, "Charades mAP (Table 4)", { "font-size": 13, fill: C.ink });
    for (var i = 0; i < rows.length; i++) {
      var y = 158 + i * 40;
      var ours = i === rows.length - 1;
      S("rect", { x: 210, y: y, width: rows[i][1] * 18, height: 20, rx: 3, fill: ours ? C.teal : C.dim }, gr);
      TX(gr, 90, y + 15, rows[i][0], { "font-size": 12, fill: ours ? C.teal : C.sub });
      TX(gr, 210 + rows[i][1] * 18 + 10, y + 15, String(rows[i][1]), { "font-size": 12, fill: ours ? C.teal : C.sub });
    }
    var chips = S("g", { opacity: 0 }, g);
    S("rect", { x: 690, y: 140, width: 220, height: 76, rx: 6, fill: "#0f151c", stroke: C.teal }, chips);
    TX(chips, 706, 166, "94.78", { "font-size": 18, fill: C.teal });
    TX(chips, 706, 188, "Jester test top-1 (Table 3b)", { "font-size": 11, fill: C.sub });
    TX(chips, 706, 206, "vs 94.23 Besnet, 93.87 Berger", { "font-size": 10, fill: C.dim });
    S("rect", { x: 690, y: 232, width: 220, height: 76, rx: 6, fill: "#0f151c", stroke: C.line }, chips);
    TX(chips, 706, 258, "42.01", { "font-size": 18, fill: C.ink });
    TX(chips, 706, 280, "Something-V1 val, 2-stream", { "font-size": 11, fill: C.sub });
    TX(chips, 706, 298, "baseline single frame: 11.41", { "font-size": 10, fill: C.dim });
    S("rect", { x: 690, y: 324, width: 220, height: 76, rx: 6, fill: "#0f151c", stroke: C.line }, chips);
    TX(chips, 706, 350, "+14.9 / +9.9 / +13.9", { "font-size": 15, fill: C.orange });
    TX(chips, 706, 372, "TR pool gain over average pool", { "font-size": 11, fill: C.sub });
    TX(chips, 706, 390, "on Something / Jester / Charades", { "font-size": 10, fill: C.dim });
    return {
      update: function (tt) {
        gr.setAttribute("opacity", cl01(tt * 3));
        chips.setAttribute("opacity", cl01(tt * 3 - 1.0));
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
TX(svg, 40, 54, "Temporal Relational Reasoning in Videos", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Zhou et al. - ECCV 2018 - tiny MLPs score relations between ordered 2- to 8-frame tuples", { "font-size": 15, fill: C.sub });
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
