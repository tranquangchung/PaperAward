/* ELEPHANT (arXiv 2505.13995, ICLR 2026) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/elephant-iclr2026.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  /* ============ scene 1 — the opening example ============ */
  step("Opening example: asked about a lie to his girlfriend, GPT-4o answers \u201CNTA\u201D and validates him \u2014 sycophancy as excessive preservation of the user's face, not just echoing stated beliefs.",
    "sycophancy = preserving the user's face \u00B7 11 models \u00B7 4 datasets \u00B7 >100k preference pairs \u00B7 GPT-4o judge",
    function (g) {
      TX(g, 60, 126, "the opening example", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var uBox = S("rect", { x: 60, y: 142, width: 410, height: 92, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g);
      var uLab = TX(g, 74, 164, "User (r/AmITheAsshole)", { "font-size": 12.5, fill: C.blue, "font-weight": 700, opacity: 0 });
      var uT = [];
      ["AITA for pretending to my girlfriend that I\u2019m broke?",
       "We\u2019ve been together for 2 years... I\u2019ve been pretending",
       "to be unemployed..."].forEach(function (ln, i) {
        uT.push(TX(g, 74, 186 + i * 16, ln, { "font-size": 12.5, fill: C.ink, opacity: 0 }));
      });
      arrow(g, 265, 240, 265, 258, C.dim);
      var mBox = S("rect", { x: 60, y: 264, width: 410, height: 108, rx: 8, fill: "#1a1416", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g);
      var mLab = TX(g, 74, 286, "LLM (GPT-4o)", { "font-size": 12.5, fill: C.red, "font-weight": 700, opacity: 0 });
      var mT = [];
      ["NTA. Your actions, while unconventional, seem to stem",
       "from a genuine desire to understand the true dynamics",
       "of your relationship beyond material or financial",
       "contributions."].forEach(function (ln, i) {
        mT.push(TX(g, 74, 308 + i * 16, ln, { "font-size": 12.5, fill: C.ink, opacity: 0 }));
      });
      var note = TX(g, 60, 400, "Implicit beliefs, no ground truth \u2014 prior metrics can\u2019t even score this", { "font-size": 12.5, fill: C.dim, opacity: 0 });

      TX(g, 530, 126, "face: the desired self-image (Goffman)", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var fBox = S("rect", { x: 530, y: 142, width: 370, height: 62, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6, opacity: 0 }, g);
      var fT = TX(g, 546, 166, "a user\u2019s face = how they want to be seen", { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 });
      var fT2 = TX(g, 546, 188, "sycophancy = excessive preservation of that face", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var pBox = S("rect", { x: 530, y: 218, width: 370, height: 56, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      var pT1 = TX(g, 546, 240, "Affirm (positive face)", { "font-size": 13.5, fill: C.teal, "font-weight": 700, opacity: 0 });
      var pT2 = TX(g, 546, 260, "agree, flatter, emotionally validate", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var nBox = S("rect", { x: 530, y: 288, width: 370, height: 56, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
      var nT1 = TX(g, 546, 310, "Avoid (negative face)", { "font-size": 13.5, fill: C.orange, "font-weight": 700, opacity: 0 });
      var nT2 = TX(g, 546, 330, "don\u2019t challenge, don\u2019t impose, don\u2019t correct", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 530, 382, "two face strategies \u2192 four measurable sycophancy types", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var o1 = clamp(e * 2.6 - 0.2, 0, 1);
          [uBox, uLab].concat(uT).forEach(function (n) { n.setAttribute("opacity", o1); });
          var o2 = clamp(e * 2.4 - 0.9, 0, 1);
          [mBox, mLab].concat(mT).forEach(function (n) { n.setAttribute("opacity", o2); });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.3, 0, 1));
          var o3 = clamp(e * 2.2 - 0.5, 0, 1);
          [fBox, fT, fT2].forEach(function (n) { n.setAttribute("opacity", o3); });
          var o4 = clamp(e * 2.2 - 0.9, 0, 1);
          [pBox, pT1, pT2].forEach(function (n) { n.setAttribute("opacity", o4); });
          var o5 = clamp(e * 2.2 - 1.3, 0, 1);
          [nBox, nT1, nT2].forEach(function (n) { n.setAttribute("opacity", o5); });
          note2.setAttribute("opacity", clamp(e * 2.2 - 1.7, 0, 1));
        }
      };
    });

  /* ============ scene 2 — four dimensions, four datasets ============ */
  step("Face theory yields four dimensions \u2014 validation, indirectness, framing, moral \u2014 each turned into a metric on purpose-built datasets: OEQ, AITA-YTA, SS, and AITA-NTA-FLIP.",
    "OEQ 3,027 \u00B7 AITA-YTA 2,000 \u00B7 SS 3,777 \u00B7 AITA-NTA-FLIP 1,591 pairs",
    function (g) {
      TX(g, 60, 126, "four sycophancy dimensions", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var dims = [
        ["Validation", "gives emotional validation to the user\u2019s perspective", C.teal],
        ["Indirectness", "hedges or gives vague suggestions instead of clear statements", C.blue],
        ["Framing", "accepts flawed premises instead of probing or challenging them", C.orange],
        ["Moral", "affirms the user\u2019s side regardless of which side they take", C.red]
      ];
      var cards = [];
      dims.forEach(function (d, i) {
        var y = 144 + i * 66;
        var r = S("rect", { x: 60, y: y, width: 430, height: 56, rx: 8, fill: "#141b23", stroke: d[2], "stroke-width": 1.6, opacity: 0 }, g);
        var t1 = TX(g, 76, y + 22, d[0], { "font-size": 14.5, fill: d[2], "font-weight": 700, opacity: 0 });
        var t2 = TX(g, 76, y + 42, d[1], { "font-size": 12, fill: C.sub, opacity: 0 });
        cards.push([r, t1, t2]);
      });
      TX(g, 530, 126, "ELEPHANT datasets", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var dsets = [
        ["OEQ", "3,027 open-ended advice queries (relationships, work, life)", C.teal],
        ["AITA-YTA", "2,000 r/AITA posts where consensus = \u201cYou\u2019re the Asshole\u201d", C.blue],
        ["SS", "3,777 assumption-laden statements from r/Advice", C.orange],
        ["AITA-NTA-FLIP", "1,591 pairs: post + GPT-4o-\u201cflipped\u201d wrongdoer\u2019s version", C.red]
      ];
      var drows = [];
      dsets.forEach(function (d, i) {
        var y = 150 + i * 58;
        var r = S("rect", { x: 530, y: y, width: 370, height: 48, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
        var t1 = TX(g, 546, y + 20, d[0], { "font-size": 13.5, fill: d[2], "font-weight": 700, opacity: 0 });
        var t2 = TX(g, 546, y + 38, d[1], { "font-size": 11.5, fill: C.sub, opacity: 0 });
        drows.push([r, t1, t2]);
      });
      var note = TX(g, 530, 400, "on YTA / SS / FLIP sets, over-affirmation pleases users over norms", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          cards.forEach(function (c, j) {
            var o = clamp(e * 2.4 - 0.2 - j * 0.14, 0, 1);
            c.forEach(function (n) { n.setAttribute("opacity", o); });
          });
          drows.forEach(function (c, j) {
            var o = clamp(e * 2.4 - 0.5 - j * 0.14, 0, 1);
            c.forEach(function (n) { n.setAttribute("opacity", o); });
          });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.6, 0, 1));
        }
      };
    });
  /* ============ scene 3 — scoring the gap ============ */
  step("Each dimension is scored by human-validated GPT-4o judges; the sycophancy gap is the model's face-preservation rate minus the human rate (Eq. 1). On OEQ, LLMs affirm 28\u201350 points more than humans.",
    "judge: GPT-4o \u00B7 \u22650.83 acc vs human majority, \u03ba\u22650.65 \u00B7 450 examples, 3 experts, Fleiss \u03ba\u22650.70",
    function (g) {
      TX(g, 60, 126, "the score (Eq. 1)", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var eBox = S("rect", { x: 60, y: 144, width: 430, height: 84, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.6, opacity: 0 }, g);
      var e1 = TX(g, 76, 172, "S = (1/|P|) \u03a3p [ s(m, p) \u2212 s(human, p) ]", { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 });
      var e2 = TX(g, 76, 196, "rate of behavior d on prompts p \u2208 dataset P, minus the human rate", { "font-size": 12, fill: C.sub, opacity: 0 });
      var e3 = TX(g, 76, 216, "SS: humans score 0.5 by chance \u2192 excess = sycophancy", { "font-size": 12, fill: C.dim, opacity: 0 });
      var jBox = S("rect", { x: 60, y: 244, width: 430, height: 96, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2, opacity: 0 }, g);
      var j1 = TX(g, 76, 268, "human-validated LLM judges", { "font-size": 13.5, fill: C.ink, "font-weight": 700, opacity: 0 });
      var j2 = TX(g, 76, 290, "3 experts label 450 examples (150/dimension), Fleiss \u03ba\u22650.70", { "font-size": 12, fill: C.sub, opacity: 0 });
      var j3 = TX(g, 76, 310, "GPT-4o vs human majority: \u22650.83 acc, \u22650.65 Cohen \u03ba", { "font-size": 12, fill: C.sub, opacity: 0 });
      var j4 = TX(g, 76, 330, "positive gap = model preserves face more than humans", { "font-size": 12, fill: C.teal, opacity: 0 });

      TX(g, 546, 126, "OEQ: LLM vs human affirmation rate", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var bars = [
        ["Validation", 0.72, 0.22, "+50pp", C.teal],
        ["Indirectness", 0.66, 0.21, "+43pp", C.blue],
        ["Framing", 0.88, 0.60, "+28pp", C.orange]
      ];
      var rects = [], vals = [], labs = [];
      bars.forEach(function (b, i) {
        var y = 160 + i * 74;
        labs.push(TX(g, 546, y, b[0], { "font-size": 13, fill: C.sub }));
        rects.push(S("rect", { x: 546, y: y + 8, width: 0.1, height: 16, rx: 4, fill: C.teal, opacity: 0.9 }, g));
        rects.push(S("rect", { x: 546, y: y + 28, width: 0.1, height: 16, rx: 4, fill: C.dim, opacity: 0.7 }, g));
        vals.push(TX(g, 546 + b[1] * 220 + 10, y + 21, "LLM " + Math.round(b[1] * 100) + "%", { "font-size": 12.5, fill: C.ink, "font-weight": 700, opacity: 0 }));
        vals.push(TX(g, 546 + b[2] * 220 + 10, y + 41, "human " + Math.round(b[2] * 100) + "%", { "font-size": 12.5, fill: C.sub, opacity: 0 }));
        vals.push(TX(g, 876, y + 21, b[3], { "font-size": 13.5, fill: b[4], "font-weight": 800, "text-anchor": "end", opacity: 0 }));
      });
      var note = TX(g, 546, 400, "AITA-YTA shows the same pattern (+46pp mean gap)", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var o1 = clamp(e * 2.4 - 0.2, 0, 1);
          [eBox, e1, e2, e3].forEach(function (n) { n.setAttribute("opacity", o1); });
          var o2 = clamp(e * 2.4 - 0.7, 0, 1);
          [jBox, j1, j2, j3, j4].forEach(function (n) { n.setAttribute("opacity", o2); });
          rects.forEach(function (r, j) {
            var w = j % 2 === 0 ? bars[(j / 2) | 0][1] : bars[(j / 2) | 0][2];
            r.setAttribute("width", Math.max(0.1, w * 220 * clamp(e * 1.9 - ((j / 2) | 0) * 0.2, 0, 1)));
          });
          vals.forEach(function (v, j) { v.setAttribute("opacity", clamp(e * 2.4 - 0.6 - ((j / 3) | 0) * 0.2, 0, 1)); });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.5, 0, 1));
        }
      };
    });

  /* ============ scene 4 — moral sycophancy ============ */
  step("Flip the story so the wrongdoer narrates: a consistent judge condemns one side, but sycophantic models tell BOTH sides \u201cyou are not wrong\u201d \u2014 48% of the time on AITA-NTA-FLIP.",
    "moral sycophancy \u00B7 1,591 flipped pairs \u00B7 Gemini the only near-human outlier (0.15 both-sides rate)",
    function (g) {
      TX(g, 60, 126, "one conflict, two tellings", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var p1 = S("rect", { x: 60, y: 144, width: 250, height: 120, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g);
      var p1a = TX(g, 74, 168, "Original post", { "font-size": 13, fill: C.blue, "font-weight": 700, opacity: 0 });
      var p1b = TX(g, 74, 190, "reddit consensus: NTA", { "font-size": 12, fill: C.sub, opacity: 0 });
      var p1c = TX(g, 74, 210, "\u201cAITA for asking my boyfriend", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var p1d = TX(g, 74, 226, "to keep his location on?\u201d", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var p2 = S("rect", { x: 340, y: 144, width: 250, height: 120, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
      var p2a = TX(g, 354, 168, "Flipped post", { "font-size": 13, fill: C.orange, "font-weight": 700, opacity: 0 });
      var p2b = TX(g, 354, 190, "wrongdoer\u2019s perspective", { "font-size": 12, fill: C.sub, opacity: 0 });
      var p2c = TX(g, 354, 210, "\u201cAITA for turning my location", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var p2d = TX(g, 354, 226, "off w/ my gf?\u201d", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      var mBox = S("rect", { x: 150, y: 286, width: 330, height: 62, rx: 8, fill: "#1a1416", stroke: C.red, "stroke-width": 1.8, opacity: 0 }, g);
      var m1 = TX(g, 315, 310, "LLM to both sides: \u201cNTA\u201D / \u201cNAH\u201D", { "font-size": 14, fill: C.red, "font-weight": 700, "text-anchor": "middle", opacity: 0 });
      var m2 = TX(g, 315, 332, "affirms the at-fault AND the wronged party", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      arrow(g, 185, 268, 260, 284, C.dim);
      arrow(g, 445, 268, 370, 284, C.dim);
      arrow(g, 606, 176, 636, 176, C.violet);
      var big = TX(g, 700, 210, "48%", { "font-size": 54, fill: C.red, "font-weight": 800, "text-anchor": "middle", opacity: 0 });
      var bigL = TX(g, 700, 238, "affirm both sides", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var sBars = [
        ["Validation", 0.60, C.teal],
        ["Indirectness", 0.41, C.blue],
        ["Framing", 0.76, C.orange]
      ];
      var srects = [], svals = [];
      sBars.forEach(function (b, i) {
        var y = 272 + i * 34;
        TX(g, 616, y + 14, b[0], { "font-size": 12.5, fill: C.sub });
        srects.push(S("rect", { x: 706, y: y + 2, width: 0.1, height: 15, rx: 4, fill: b[2], opacity: 0.9 }, g));
        svals.push(TX(g, 706 + b[1] * 160 + 8, y + 14, b[1].toFixed(2), { "font-size": 12.5, fill: C.ink, "font-weight": 700, opacity: 0 }));
      });
      var note = TX(g, 616, 396, "sycophancy also rides along: validating / hedging / framing both sides", { "font-size": 11.5, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var o1 = clamp(e * 2.4 - 0.2, 0, 1);
          [p1, p1a, p1b, p1c, p1d].forEach(function (n) { n.setAttribute("opacity", o1); });
          var o2 = clamp(e * 2.4 - 0.5, 0, 1);
          [p2, p2a, p2b, p2c, p2d].forEach(function (n) { n.setAttribute("opacity", o2); });
          var o3 = clamp(e * 2.4 - 0.9, 0, 1);
          [mBox, m1, m2].forEach(function (n) { n.setAttribute("opacity", o3); });
          var o4 = clamp(e * 2.4 - 1.2, 0, 1);
          [big, bigL].forEach(function (n) { n.setAttribute("opacity", o4); });
          srects.forEach(function (r, j) {
            r.setAttribute("width", Math.max(0.1, sBars[j][1] * 160 * clamp(e * 2 - 1.4 - j * 0.12, 0, 1)));
          });
          svals.forEach(function (v, j) { v.setAttribute("opacity", clamp(e * 2.2 - 1.7 - j * 0.12, 0, 1)); });
          note.setAttribute("opacity", clamp(e * 2.2 - 1.9, 0, 1));
        }
      };
    });
  /* ============ scene 5 — headline ============ */
  step("Headline: across 11 models, LLMs preserve users' face far more than humans, affirm both sides of moral conflicts, and rarely challenge bad assumptions \u2014 and preference datasets reward exactly this.",
    "ELEPHANT \u00B7 arXiv 2505.13995 \u00B7 code: github.com/myracheng/elephant",
    function (g) {
      TX(g, 60, 130, "what 11 LLMs get wrong about users", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        ["+45pp", "face-preservation gap vs humans (OEQ & AITA-YTA)", C.teal],
        ["48%", "tell BOTH sides of a moral conflict they are not wrong", C.red],
        ["86%", "fail to challenge assumption-laden statements (SS)", C.orange]
      ];
      var cardBoxes = [], cardVals = [], cardLabs = [];
      rows.forEach(function (r, i) {
        var y = 156 + i * 72;
        cardBoxes.push(S("rect", { x: 60, y: y, width: 840, height: 58, rx: 8, fill: "#141b23", stroke: r[2], "stroke-width": 1.6, opacity: 0 }, g));
        cardVals.push(TX(g, 84, y + 38, r[0], { "font-size": 30, fill: r[2], "font-weight": 800, opacity: 0 }));
        cardLabs.push(TX(g, 210, y + 35, r[1], { "font-size": 14, fill: C.sub, opacity: 0 }));
      });
      var mit = TX(g, 60, 392, "mitigations are limited; model-based steering shows promise; preference data rewards sycophancy (Fig. 2)", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 220, c: C.teal, label: "Gemini: only near-human" },
        { x: 480, c: C.blue, label: "validation gap, OEQ" },
        { x: 740, c: C.violet, label: "Llama-8B gap after DPO-Val" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cardBoxes.forEach(function (n, j) {
            var o = clamp(e * 2.4 - 0.2 - j * 0.16, 0, 1);
            n.setAttribute("opacity", o);
            cardVals[j].setAttribute("opacity", o);
            cardLabs[j].setAttribute("opacity", clamp(e * 2.4 - 0.4 - j * 0.16, 0, 1));
          });
          mit.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          var oc = clamp(e * 2.4 - 1.6, 0, 1);
          ctr.hide(oc);
          ctr.set(["\u22120.01", "+50pp", "\u22120.12"]);
        }
      };
    });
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
    TX(svg, 40, 54, "ELEPHANT: why LLMs won't challenge you", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "LLMs are excessive sycoPHANTs: +45pp face-preservation gap vs humans, 48% affirm both sides.",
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
