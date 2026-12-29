/* VSR (TACL 2022): Visual Spatial Reasoning - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vsr-tacl2022.js"></script>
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
  /* ---------- scene 1: contrastive pairs ---------- */
  function cl01(v) { return clamp(v, 0, 1); }
  step("VSR is built contrastively: two COCO photos, one template, one true + one false item",
    "12,809 generated points survive 2/3 validator agreement as 10,972 items over 66 relations",
    function (g) {
      TX(g, 60, 138, "Annotator sees a pair of photos and fills the blank", { "font-size": 15, fill: C.ink });
      var p1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 158, width: 210, height: 140, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.2 }, p1);
      S("rect", { x: 92, y: 242, width: 72, height: 40, rx: 4, fill: "#33404d" }, p1);
      S("circle", { cx: 196, cy: 258, r: 17, fill: "#8a6d4e" }, p1);
      TX(p1, 178, 236, "cat", { "font-size": 11, fill: C.sub });
      TX(g, 60, 322, "photo 1: cat in front of the laptop", { "font-size": 12, fill: C.dim });
      var p2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 300, y: 158, width: 210, height: 140, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.2 }, p2);
      S("circle", { cx: 342, cy: 256, r: 17, fill: "#8a6d4e" }, p2);
      S("rect", { x: 356, y: 232, width: 88, height: 50, rx: 4, fill: "#33404d" }, p2);
      TX(p2, 326, 234, "cat", { "font-size": 11, fill: C.sub });
      TX(g, 300, 322, "photo 2: cat hidden behind the laptop", { "font-size": 12, fill: C.dim });
      var tpl = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 346, width: 450, height: 64, rx: 10, fill: "#141b22", stroke: C.teal, "stroke-width": 1.6 }, tpl);
      TX(tpl, 84, 374, "The cat (is)", { "font-size": 16, fill: C.ink });
      var blank = TX(tpl, 196, 374, "behind", { "font-size": 16, fill: C.orange });
      TX(tpl, 262, 374, "the laptop.", { "font-size": 16, fill: C.ink });
      TX(tpl, 84, 398, "relation chosen from a fixed list of 71 (66 used)", { "font-size": 12, fill: C.dim });
      var chipT = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 158, width: 360, height: 46, rx: 8, fill: "#141b22", stroke: C.teal, "stroke-width": 1.4 }, chipT);
      TX(chipT, 562, 187, "photo 2 + \u201cbehind\u201d", { "font-size": 14, fill: C.ink });
      TX(chipT, 770, 187, "True", { "font-size": 15, fill: C.teal });
      var chipF = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 216, width: 360, height: 46, rx: 8, fill: "#141b22", stroke: C.red, "stroke-width": 1.4 }, chipF);
      TX(chipF, 562, 245, "photo 1 + \u201cbehind\u201d", { "font-size": 14, fill: C.ink });
      TX(chipF, 770, 245, "False", { "font-size": 15, fill: C.red });
      var st = S("g", { opacity: 0 }, g);
      S("rect", { x: 540, y: 282, width: 360, height: 156, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, st);
      TX(st, 562, 312, "12,809", { "font-size": 17, fill: C.ink });
      TX(st, 660, 312, "raw points, 6,940 COCO images", { "font-size": 12.5, fill: C.sub });
      TX(st, 562, 342, "39,507", { "font-size": 17, fill: C.ink });
      TX(st, 660, 342, "validation labels (\u22653 per point)", { "font-size": 12.5, fill: C.sub });
      TX(st, 562, 372, "\u2265 2/3", { "font-size": 17, fill: C.orange });
      TX(st, 660, 372, "agreement required to keep", { "font-size": 12.5, fill: C.sub });
      TX(st, 562, 408, "10,972", { "font-size": 20, fill: C.teal });
      TX(st, 660, 408, "final items \u00b7 66 of 71 relations", { "font-size": 12.5, fill: C.sub });
      TX(g, 60, 442, "contrast forces the caption to hinge on the spatial difference - no trivial \u201cnear to\u201d", { "font-size": 12.5, fill: C.dim });
      return { update: function (t) {
        p1.setAttribute("opacity", cl01(t * 3));
        p2.setAttribute("opacity", cl01(t * 3 - 0.3));
        tpl.setAttribute("opacity", cl01(t * 2.4 - 0.6));
        blank.setAttribute("opacity", 0.55 + 0.45 * Math.sin(t * 7));
        chipT.setAttribute("opacity", cl01(t * 2.4 - 1.1));
        chipF.setAttribute("opacity", cl01(t * 2.4 - 1.35));
        st.setAttribute("opacity", cl01(t * 2.2 - 1.2));
      } };
    });
  /* ---------- scene 2: frames of reference ---------- */
  step("The subtle rule: a caption is True if it holds in EITHER frame - so orientation must be inferred",
    "annotators used the relative frame 84% of the time, the intrinsic frame 11%",
    function (g) {
      TX(g, 60, 138, "Top view: a bench faces you; a potted plant sits beside it", { "font-size": 15, fill: C.ink });
      var scene = S("g", { opacity: 0 }, g);
      S("rect", { x: 330, y: 170, width: 180, height: 74, rx: 8, fill: "#3a2f24", stroke: "#6b5638", "stroke-width": 1.4 }, scene);
      TX(scene, 386, 212, "bench", { "font-size": 13, fill: C.ink });
      S("path", { d: "M 420 244 l 0 26 M 412 262 l 8 10 l 8 -10", fill: "none", stroke: C.orange, "stroke-width": 2 }, scene);
      TX(scene, 432, 268, "faces viewer", { "font-size": 11, fill: C.orange });
      S("circle", { cx: 262, cy: 200, r: 24, fill: "#2c4a33", stroke: "#4c7a56", "stroke-width": 1.4 }, scene);
      TX(scene, 240, 168, "plant", { "font-size": 11, fill: C.sub });
      S("circle", { cx: 420, cy: 330, r: 7, fill: C.blue }, scene);
      TX(scene, 436, 335, "you (viewer)", { "font-size": 11, fill: C.blue });
      S("path", { d: "M 412 322 L 280 212", fill: "none", stroke: C.blue, "stroke-width": 1.2, "stroke-dasharray": "5 4", opacity: 0.7 }, scene);
      S("path", { d: "M 412 322 L 420 246", fill: "none", stroke: C.blue, "stroke-width": 1.2, "stroke-dasharray": "5 4", opacity: 0.7 }, scene);
      var rel = S("g", { opacity: 0 }, g);
      TX(rel, 60, 380, "from you: the plant is at the bench\u2019s LEFT", { "font-size": 14, fill: C.blue });
      var intr = S("g", { opacity: 0 }, g);
      TX(intr, 60, 406, "from the bench\u2019s own view: it is on the RIGHT", { "font-size": 14, fill: C.orange });
      var rule = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 170, width: 340, height: 128, rx: 10, fill: "#141b22", stroke: C.teal, "stroke-width": 1.5 }, rule);
      TX(rule, 582, 200, "VSR labelling rule", { "font-size": 14, fill: C.teal });
      TX(rule, 582, 226, "True if the caption holds in either frame;", { "font-size": 12.5, fill: C.ink });
      TX(rule, 582, 246, "False only when it fails under both.", { "font-size": 12.5, fill: C.ink });
      TX(rule, 582, 276, "pixel location alone cannot decide left/right", { "font-size": 11.5, fill: C.dim });
      var stats = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 316, width: 340, height: 110, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, stats);
      TX(stats, 582, 344, "616 true left/right statements:", { "font-size": 12.5, fill: C.sub });
      TX(stats, 582, 370, "84% relative", { "font-size": 14, fill: C.blue });
      TX(stats, 700, 370, "11% intrinsic", { "font-size": 14, fill: C.orange });
      TX(stats, 838, 370, "5% both", { "font-size": 14, fill: C.sub });
      TX(stats, 582, 400, "a person in the scene shifts intrinsic use 9% \u2192 16% (p=0.0054)", { "font-size": 11.5, fill: C.dim });
      TX(g, 60, 442, "the task is well-defined: simulating both frames solves it perfectly", { "font-size": 12.5, fill: C.dim });
      return { update: function (t) {
        scene.setAttribute("opacity", cl01(t * 2.6));
        rel.setAttribute("opacity", cl01(t * 2.4 - 0.5));
        intr.setAttribute("opacity", cl01(t * 2.4 - 0.9));
        rule.setAttribute("opacity", cl01(t * 2.2 - 1.0));
        stats.setAttribute("opacity", cl01(t * 2.2 - 1.3));
      } };
    });
  /* ---------- scene 3: the probe itself ---------- */
  step("The probe: one image, one caption, one binary decision - no generation, no open-ended QA",
    "VisualBERT / LXMERT / ViLT fine-tuned (3 seeds, dev-selected); CLIP prompted, not fine-tuned",
    function (g) {
      TX(g, 60, 140, "Image + caption go in; a single True/False comes out", { "font-size": 15, fill: C.ink });
      var img = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 170, width: 150, height: 100, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.2 }, img);
      S("rect", { x: 86, y: 222, width: 48, height: 28, rx: 3, fill: "#33404d" }, img);
      S("circle", { cx: 92, cy: 236, r: 11, fill: "#8a6d4e" }, img);
      TX(img, 86, 258, "image I", { "font-size": 11.5, fill: C.dim });
      var cap = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 292, width: 150, height: 62, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.2 }, cap);
      TX(cap, 74, 316, "The cat (is)", { "font-size": 12, fill: C.ink });
      TX(cap, 74, 334, "behind the laptop.", { "font-size": 12, fill: C.ink });
      var enc = S("g", { opacity: 0 }, g);
      S("rect", { x: 280, y: 200, width: 200, height: 130, rx: 10, fill: "#141b22", stroke: C.blue, "stroke-width": 1.5 }, enc);
      TX(enc, 316, 232, "cross-encoder", { "font-size": 14, fill: C.blue });
      TX(enc, 316, 256, "image tokens +", { "font-size": 12.5, fill: C.sub });
      TX(enc, 316, 274, "caption tokens", { "font-size": 12.5, fill: C.sub });
      TX(enc, 316, 300, "attend to each other", { "font-size": 11.5, fill: C.dim });
      S("path", { d: "M 210 220 L 278 250 M 210 322 L 278 280", fill: "none", stroke: C.dim, "stroke-width": 1.4, "marker-end": "" }, enc);
      var out = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 200, width: 340, height: 60, rx: 8, fill: "#141b22", stroke: C.teal, "stroke-width": 1.5 }, out);
      TX(out, 584, 226, "P(true) vs P(false)", { "font-size": 14, fill: C.ink });
      TX(out, 584, 248, "y\u0302 = argmax", { "font-size": 12, fill: C.dim });
      var yes = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 276, width: 340, height: 46, rx: 8, fill: "#141b22", stroke: C.teal, "stroke-width": 1.3 }, yes);
      TX(yes, 584, 305, "prediction: True", { "font-size": 14, fill: C.teal });
      TX(yes, 764, 305, "score: correct", { "font-size": 12, fill: C.sub });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 840, height: 74, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, note);
      TX(note, 84, 408, "CLIP (no head): predict True iff similarity(I, caption) > similarity(I, negated caption)", { "font-size": 12.5, fill: C.ink });
      TX(note, 84, 432, "test sets: 2,195 items (random split) \u00b7 616 items (concept zero-shot) \u00b7 human ceiling 95.4%", { "font-size": 12.5, fill: C.sub });
      return { update: function (t) {
        img.setAttribute("opacity", cl01(t * 3));
        cap.setAttribute("opacity", cl01(t * 3 - 0.25));
        enc.setAttribute("opacity", cl01(t * 2.6 - 0.55));
        out.setAttribute("opacity", cl01(t * 2.6 - 0.9));
        yes.setAttribute("opacity", cl01(t * 2.6 - 1.15));
        note.setAttribute("opacity", cl01(t * 2.2 - 1.25));
      } };
    });  /* ---------- scene 4: positional encodings matter ---------- */
  step("First result: models WITHOUT explicit position info collapse toward chance",
    "LXMERT and ViLT beat position-free VisualBERT by more than 10 points on both splits",
    function (g) {
      var base = 420, scale = 2.7;
      TX(g, 60, 140, "Test accuracy, random split (2,195 items)", { "font-size": 15, fill: C.ink });
      var bars = [
        { x: 120, v: 55.2, c: "#5c6773", n: "VisualBERT", d: "no explicit positions" },
        { x: 360, v: 69.3, c: C.blue, n: "ViLT", d: "patch position encodings" },
        { x: 600, v: 70.1, c: C.teal, n: "LXMERT", d: "object coordinates as input" }
      ];
      var yChance = base - 50 * scale;
      var ch = S("path", { d: "M 60 " + yChance + " L 900 " + yChance, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "7 5", fill: "none", opacity: 0 }, g);
      TX(g, 838, yChance - 8, "chance 50%", { "font-size": 12, fill: C.red });
      var nodes = [];
      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        var h = b.v * scale;
        var r = S("rect", { x: b.x, y: base - h, width: 130, height: h, rx: 5, fill: b.c, opacity: 0 }, g);
        var vt = TX(g, b.x + 65, base - h - 10, b.v.toFixed(1), { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        TX(g, b.x + 65, base + 26, b.n, { "font-size": 14, "text-anchor": "middle", fill: C.ink });
        TX(g, b.x + 65, base + 44, b.d, { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
        nodes.push([r, h, vt]);
      }
      var gap = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 168, width: 380, height: 40, rx: 8, fill: "#141b22", stroke: C.orange, "stroke-width": 1.3 }, gap);
      TX(gap, 80, 194, ">10 points come from position encoding alone", { "font-size": 13, fill: C.orange });
      return { update: function (t) {
        ch.setAttribute("opacity", cl01(t * 3));
        for (var i = 0; i < nodes.length; i++) {
          var q = cl01(t * 2.4 - 0.4 - i * 0.25);
          nodes[i][0].setAttribute("opacity", q);
          nodes[i][0].setAttribute("height", nodes[i][1] * q);
          nodes[i][0].setAttribute("y", base - nodes[i][1] * q);
          nodes[i][2].setAttribute("opacity", cl01(t * 2.4 - 0.7 - i * 0.25));
        }
        gap.setAttribute("opacity", cl01(t * 2.2 - 1.4));
      } };
    });
  /* ---------- scene 5: where it breaks ---------- */
  step("Per-relation analysis: hard relations stay hard no matter how much data you add",
    "orientation hovers near chance; proximity falls from ~75% (random) to chance (zero-shot)",
    function (g) {
      TX(g, 60, 140, "Orientation: the worst category on the random split", { "font-size": 15, fill: C.ink });
      var A = S("g", { opacity: 0 }, g);
      var baseA = 300, hgt = [38, 46, 42];
      var cols = ["#5c6773", C.blue, C.teal];
      var labs = ["VisualBERT", "ViLT", "LXMERT"];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 90 + i * 150, y: baseA - hgt[i], width: 90, height: hgt[i], rx: 4, fill: cols[i] }, A);
        TX(A, 135 + i * 150, baseA + 22, labs[i], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      S("path", { d: "M 60 " + baseA + " L 500 " + baseA, stroke: C.red, "stroke-width": 1.3, "stroke-dasharray": "6 4", fill: "none" }, A);
      TX(A, 60, baseA - 8, "chance", { "font-size": 11.5, fill: C.red });
      TX(A, 60, baseA + 46, "\u201cfacing\u201d, \u201cparallel to\u201d, left/right \u2192 average performance close to chance", { "font-size": 12, fill: C.dim });
      var B = S("g", { opacity: 0 }, g);
      TX(g, 540, 140, "Proximity: collapses when concepts are unseen", { "font-size": 15, fill: C.ink });
      var baseB = 300;
      S("rect", { x: 600, y: baseB - 120, width: 90, height: 120, rx: 4, fill: C.blue }, B);
      S("rect", { x: 760, y: baseB - 80, width: 90, height: 80, rx: 4, fill: "#43506088", stroke: C.red, "stroke-width": 1.2 }, B);
      TX(B, 645, baseB - 130, "~75%", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(B, 805, baseB - 90, "\u2248chance", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(B, 645, baseB + 22, "random split", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(B, 805, baseB + 22, "zero-shot split", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      S("path", { d: "M 698 192 C 718 200, 738 208, 754 216", fill: "none", stroke: C.orange, "stroke-width": 1.6 }, B);
      TX(B, 540, baseB + 46, "\u201cclose to\u201d depends on the concept\u2019s usual context (oven vs truck)", { "font-size": 12, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 396, width: 840, height: 58, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, note);
      TX(note, 84, 420, "by-relation accuracy barely correlates with the number of training examples -", { "font-size": 13, fill: C.ink });
      TX(note, 84, 442, "some relations are fundamentally hard, not data-starved (sample-efficiency curves plateau too)", { "font-size": 13, fill: C.sub });
      return { update: function (t) {
        A.setAttribute("opacity", cl01(t * 2.6));
        B.setAttribute("opacity", cl01(t * 2.6 - 0.5));
        note.setAttribute("opacity", cl01(t * 2.2 - 1.0));
      } };
    });
  /* ---------- scene 6: headline ---------- */
  step("Headline: every model scores above chance, but humans still lead by more than 25 points",
    "LXMERT 70.1 vs human 95.4 on the random split; concept zero-shot hurts everyone",
    function (g) {
      var base = 430, scale = 2.9;
      var rows = [
        { v: 55.2, c: "#5c6773", n: "VisualBERT", z: "51.0" },
        { v: 56.0, c: "#7d6a9e", n: "CLIP (prompted)", z: "54.5" },
        { v: 69.3, c: C.blue, n: "ViLT", z: "63.0" },
        { v: 70.1, c: C.teal, n: "LXMERT", z: "61.2" },
        { v: 95.4, c: C.orange, n: "humans", z: "-" }
      ];
      var yChance = base - 50 * scale;
      S("path", { d: "M 60 " + yChance + " L 900 " + yChance, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "7 5", fill: "none" }, g);
      TX(g, 852, yChance - 8, "chance 50%", { "font-size": 12, fill: C.red });
      TX(g, 60, 128, "Table 4 - accuracy on the VSR test set", { "font-size": 14, fill: C.sub });
      var nodes = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var x = 90 + i * 160;
        var h = r.v * scale;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: base - h, width: 110, height: h, rx: 5, fill: r.c }, grp);
        TX(grp, x + 55, base - h - 12, r.v.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(grp, x + 55, base + 26, r.n, { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
        TX(grp, x + 55, base + 46, "zero-shot: " + r.z, { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
        nodes.push(grp);
      }
      return { update: function (t) {
        for (var i = 0; i < nodes.length; i++) {
          nodes[i].setAttribute("opacity", cl01(t * 2.6 - 0.2 - i * 0.22));
        }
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
TX(svg, 40, 54, "VSR: Visual Spatial Reasoning", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Liu, Emerson & Collier - TACL 2022 - can a VLM say where things are? Humans 95.4%, models ~70%", { "font-size": 15, fill: C.sub });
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
