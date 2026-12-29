/* Event Extraction via Dynamic Multi-Pooling CNNs (ACL 2015) - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dmcnn-acl2015.js"></script>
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
  step("One sentence, two events",
    "Classic event extraction trains on single-event sentences - multi-event ones collapse",
    function (g) {
      TX(g, 60, 148, "one sentence can carry more than one event", { "font-size": 15, fill: C.ink });
      var l1 = [["In", 60], ["Baghdad", 100], [",", 176], ["a", 196], ["cameraman", 216], ["died", 320], ["when", 380], ["an", 440]];
      var l2 = [["American", 60], ["tank", 155], ["fired", 215], ["on", 267], ["the", 305], ["Palestine", 352], ["Hotel", 453], [".", 509]];
      l1.forEach(function (p, i) { TX(g, p[1], 200, p[0], { "font-size": 15, fill: i === 5 ? C.teal : C.ink }); });
      l2.forEach(function (p, i) { TX(g, p[1], 245, p[0], { "font-size": 15, fill: i === 2 ? C.orange : C.ink }); });
      var a1 = TX(g, 60, 178, "Die event:  victim = cameraman", { "font-size": 13, fill: C.teal, opacity: 0 });
      var a2 = TX(g, 220, 272, "Attack event:  attacker = American tank", { "font-size": 13, fill: C.orange, opacity: 0 });
      var sh = TX(g, 60, 316, "the two mentions even share three arguments", { "font-size": 14, fill: C.sub, opacity: 0 });
      var b1 = S("rect", { x: 60, y: 350, width: 480, height: 40, rx: 8, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g);
      var b1t = TX(g, 76, 375, "train on 1-event sentences: evidence regions do not collide", { "font-size": 13, fill: C.ink, opacity: 0 });
      var b2 = S("rect", { x: 60, y: 402, width: 480, height: 40, rx: 8, fill: C.line, "fill-opacity": 0.5, opacity: 0 }, g);
      var b2t = TX(g, 76, 427, "multi-event test: one global max keeps ONE event", { "font-size": 13, fill: C.ink, opacity: 0 });
      TX(g, 600, 178, "traditional models, multi-event:", { "font-size": 13, fill: C.sub, opacity: 0 });
      var n1 = TX(g, 600, 210, "trigger F1:  14.3%", { "font-size": 17, fill: C.red, opacity: 0 });
      var n2 = TX(g, 600, 240, "argument F1:  22.2%", { "font-size": 17, fill: C.red, opacity: 0 });
      var ask = TX(g, 600, 300, "can one CNN see both events", { "font-size": 14, fill: C.teal, opacity: 0 });
      var ask2 = TX(g, 600, 322, "in the same sentence matrix?", { "font-size": 14, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        a1.setAttribute("opacity", clamp((t - 0.1) * 3, 0, 1));
        a2.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        sh.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        [b1, b1t].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1)); });
        [b2, b2t].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1)); });
        [n1, n2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1)); });
        [ask, ask2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.72) * 3, 0, 1)); });
      } };
    });
  step("Every column stacks three embeddings",
    "word + distance-to-trigger + distance-to-candidate + event type = one rich column",
    function (g) {
      TX(g, 60, 150, "word embedding", { "font-size": 14, fill: C.ink });
      S("rect", { x: 60, y: 160, width: 150, height: 26, rx: 4, fill: C.blue, "fill-opacity": 0.85 }, g);
      TX(g, 60, 204, "+ distance to trigger", { "font-size": 13, fill: C.sub });
      S("rect", { x: 60, y: 214, width: 40, height: 18, rx: 4, fill: C.teal, "fill-opacity": 0.85 }, g);
      TX(g, 60, 250, "+ distance to candidate arg", { "font-size": 13, fill: C.sub });
      S("rect", { x: 60, y: 260, width: 40, height: 18, rx: 4, fill: C.orange, "fill-opacity": 0.85 }, g);
      TX(g, 60, 296, "+ event-type embedding", { "font-size": 13, fill: C.sub });
      S("rect", { x: 60, y: 306, width: 40, height: 18, rx: 4, fill: C.red, "fill-opacity": 0.85 }, g);
      var eq = TX(g, 60, 360, "d = d_w + 2 d_p + d_e", { "font-size": 17, fill: C.ink, opacity: 0 });
      var det = TX(g, 60, 392, "word: skip-gram, NYT corpus (50-d)", { "font-size": 13, fill: C.dim, opacity: 0 });
      var det2 = TX(g, 60, 414, "distances: 5-d each; type: 5-d", { "font-size": 13, fill: C.dim, opacity: 0 });
      TX(g, 480, 150, "sentence matrix S: one column per word", { "font-size": 14, fill: C.sub });
      var words = ["In", "Baghdad", "a", "cameraman", "died", "fired"];
      words.forEach(function (w, i) { TX(g, 522 + i * 72, 190, w, { "font-size": 12, fill: C.ink, "text-anchor": "middle" }); });
      var cols = [];
      var parts = [
        { y: 200, h: 40, c: C.blue }, { y: 242, h: 16, c: C.teal },
        { y: 260, h: 16, c: C.orange }, { y: 278, h: 16, c: C.red }
      ];
      for (var i = 0; i < 6; i++) {
        var col = S("g", { opacity: 0 }, g);
        parts.forEach(function (p) {
          S("rect", { x: 500 + i * 72, y: p.y, width: 44, height: p.h, rx: 3, fill: p.c, "fill-opacity": i === 4 ? 0.95 : 0.5 }, col);
        });
        cols.push(col);
      }
      var hl = TX(g, 810, 320, "'died' column", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 360, "the trigger position and the candidate", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note2 = TX(g, 480, 382, "argument position tell every column", { "font-size": 13, fill: C.sub, opacity: 0 });
      var note3 = TX(g, 480, 404, "'where am I relative to the event'", { "font-size": 13, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        eq.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
        [det, det2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1)); });
        cols.forEach(function (c, i) { c.setAttribute("opacity", clamp((t - 0.15 - i * 0.06) * 3, 0, 1)); });
        hl.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        [note, note2, note3].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.62) * 3, 0, 1)); });
      } };
    });
  step("Convolution: trigram detectors over the matrix",
    "A width-3 filter slides across columns; each map fires on one role's cue",
    function (g) {
      var words = [["a", 60], ["cameraman", 90], ["died", 180], ["when", 232], ["an", 290], ["American", 320], ["tank", 412], ["fired", 462], ["on", 512], ["the", 544], ["Hotel", 584]];
      var x0 = 60, dx = 74, wy = 165;
      words.forEach(function (p) { TX(g, p[1], wy, p[0], { "font-size": 14, fill: C.ink }); });
      var win = S("rect", { x: 50, y: wy - 26, width: 130, height: 40, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var d1 = TX(g, 90, wy - 36, "cameraman died when -> Victim cue", { "font-size": 12, fill: C.teal, opacity: 0 });
      var d2 = TX(g, 320, wy - 36, "tank fired on -> Attacker cue", { "font-size": 12, fill: C.orange, opacity: 0 });
      TX(g, 60, 250, "one feature map (300 maps per sentence)", { "font-size": 14, fill: C.sub });
      var vals = [0.15, 0.8, 0.3, 0.2, 0.1, 0.25, 0.75, 0.35, 0.2, 0.15, 0.1];
      vals.forEach(function (v, i) {
        S("rect", { x: x0 + i * dx, y: 300, width: 48, height: 100, rx: 4, fill: C.line, "fill-opacity": 0.3 }, g);
        S("rect", { x: x0 + i * dx, y: 300 + 100 - v * 100, width: 48, height: v * 100, rx: 4, fill: v >= 0.7 ? (i < 4 ? C.teal : C.orange) : C.dim, "fill-opacity": 0.85 }, g);
      });
      TX(g, x0 + dx + 24, 310, "0.8", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      TX(g, x0 + 6 * dx + 24, 315, "0.75", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var r1 = TX(g, 60, 438, "window h = 3, tanh nonlinearity, one map per detector", { "font-size": 13, fill: C.sub });
      var r2 = TX(g, 60, 460, "same cue fires at any position in the sentence", { "font-size": 13, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        var idx = Math.min(6, Math.floor(clamp(t * 1.6, 0, 1) * 7));
        var wx = words.map(function (p) { return p[1]; });
        win.setAttribute("x", String(wx[idx] - 10));
        win.setAttribute("width", String(wx[idx + 2] + 44 - wx[idx] + 10));
        d1.setAttribute("opacity", idx === 1 ? 1 : 0);
        d2.setAttribute("opacity", idx === 6 ? 1 : 0);
        r2.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
      } };
    });
  step("Dynamic multi-pooling: cut the map, keep three maxes",
    "The predicted trigger and candidate argument say WHERE to slice the feature map",
    function (g) {
      var words = [["a", 60], ["cameraman", 90], ["died", 180], ["when", 232], ["an", 290], ["American", 320], ["tank", 412], ["fired", 462], ["on", 512], [".", 544]];
      var wy = 150;
      S("rect", { x: 86, y: wy - 20, width: 84, height: 28, rx: 5, fill: C.blue, "fill-opacity": 0.35 }, g);
      S("rect", { x: 458, y: wy - 20, width: 42, height: 28, rx: 5, fill: C.orange, "fill-opacity": 0.4 }, g);
      words.forEach(function (p, i) { TX(g, p[1], wy, p[0], { "font-size": 14, fill: i === 1 ? C.blue : i === 7 ? C.orange : C.ink }); });
      TX(g, 128, wy - 28, "candidate argument", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
      TX(g, 479, wy - 28, "trigger", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
      var vals = [0.3, 0.9, 0.4, 0.2, 0.15, 0.25, 0.5, 0.85, 0.3, 0.2];
      var top = 250, bot = 420;
      var x0 = 60, dx = 64;
      S("rect", { x: x0, y: top, width: 118, height: bot - top, rx: 6, fill: C.teal, "fill-opacity": 0.07 }, g);
      S("rect", { x: 178, y: top, width: 320, height: bot - top, rx: 6, fill: C.blue, "fill-opacity": 0.07 }, g);
      S("rect", { x: 498, y: top, width: 192, height: bot - top, rx: 6, fill: C.orange, "fill-opacity": 0.07 }, g);
      var cut1 = S("line", { x1: 178, y1: 165, x2: 178, y2: 430, stroke: C.sub, "stroke-dasharray": "4 4", "stroke-width": 1.5 }, g);
      var cut2 = S("line", { x1: 498, y1: 165, x2: 498, y2: 430, stroke: C.sub, "stroke-dasharray": "4 4", "stroke-width": 1.5 }, g);
      var maxes = [1, 6, 7];
      vals.forEach(function (v, i) {
        var h = (bot - top - 20) * v;
        S("rect", { x: x0 + i * dx, y: bot - h, width: 44, height: h, rx: 4, fill: maxes.indexOf(i) >= 0 ? (i === 1 ? C.teal : i === 6 ? C.blue : C.orange) : C.dim, "fill-opacity": maxes.indexOf(i) >= 0 ? 0.9 : 0.35 }, g);
        if (maxes.indexOf(i) >= 0) TX(g, x0 + i * dx + 22, bot - h - 8, v.toFixed(2), { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      });
      TX(g, 119, 448, "before the argument", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      TX(g, 338, 448, "between them", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
      TX(g, 594, 448, "after the trigger", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      var r1 = TX(g, 730, 200, "max per section:", { "font-size": 14, fill: C.sub, opacity: 0 });
      var r2 = TX(g, 730, 232, "0.9 | 0.5 | 0.85", { "font-size": 17, fill: C.ink, opacity: 0 });
      var r3 = TX(g, 730, 264, "P in R^{3 x 300}", { "font-size": 14, fill: C.teal, opacity: 0 });
      var r4 = TX(g, 730, 310, "one global max keeps", { "font-size": 13, fill: C.dim, opacity: 0 });
      var r5 = TX(g, 730, 332, "1 number per map;", { "font-size": 13, fill: C.dim, opacity: 0 });
      var r6 = TX(g, 730, 354, "multi-pooling keeps 3 -", { "font-size": 13, fill: C.dim, opacity: 0 });
      var r7 = TX(g, 730, 376, "one per evidence region.", { "font-size": 13, fill: C.dim, opacity: 0 });
      [cut1, cut2].forEach(function (n) { n.setAttribute("opacity", 0); });
      return { update: function (t) {
        var c = clamp((t - 0.15) * 3, 0, 1);
        cut1.setAttribute("opacity", c);
        cut2.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
        [r1, r2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1)); });
        r3.setAttribute("opacity", clamp((t - 0.55) * 3, 0, 1));
        [r4, r5, r6, r7].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.68) * 3, 0, 1)); });
      } };
    });
  step("Ablation: the gain lands on multi-event",
    "Trigger classification, ACE 2005 dev F1 (Table 3)",
    function (g) {
      TX(g, 60, 150, "CNN (single max)", { "font-size": 15, fill: C.ink });
      var rowsC = [["single", 72.5, C.blue], ["multi", 43.1, C.dim], ["avg", 66.3, C.dim]];
      rowsC.forEach(function (r, i) {
        var y = 168 + i * 30;
        S("rect", { x: 250, y: y, width: r[1] * 6.5, height: 22, rx: 4, fill: r[2], "fill-opacity": 0.85 }, g);
        TX(g, 258 + r[1] * 6.5, y + 16, r[1].toFixed(1), { "font-size": 13, fill: C.ink });
        TX(g, 210, y + 16, r[0], { "font-size": 12, fill: C.sub, "text-anchor": "end" });
      });
      TX(g, 60, 290, "DMCNN (multi-pool)", { "font-size": 15, fill: C.ink });
      var rowsD = [["single", 74.3, C.blue], ["multi", 50.9, C.orange], ["avg", 69.1, C.teal]];
      rowsD.forEach(function (r, i) {
        var y = 308 + i * 30;
        S("rect", { x: 250, y: y, width: r[1] * 6.5, height: 22, rx: 4, fill: r[2], "fill-opacity": 0.9 }, g);
        TX(g, 258 + r[1] * 6.5, y + 16, r[1].toFixed(1), { "font-size": 13, fill: C.ink });
        TX(g, 210, y + 16, r[0], { "font-size": 12, fill: C.sub, "text-anchor": "end" });
      });
      var g1 = TX(g, 640, 356, "+7.8 F1 on multi-event", { "font-size": 15, fill: C.orange, opacity: 0 });
      var a1 = TX(g, 60, 430, "argument role, multi-event:  36.6 -> 48.7", { "font-size": 14, fill: C.sub, opacity: 0 });
      var a2 = TX(g, 60, 455, "same convolutions - only the pooling changed", { "font-size": 13, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        g1.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
        [a1, a2].forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1)); });
      } };
    });
  step("Headline: best F1 on the ACE 2005 blind test",
    "No syntactic parser, no tagger - convolution and pooling only (Table 1)",
    function (g) {
      TX(g, 620, 130, "trigger + class F1", { "font-size": 12, fill: C.teal });
      S("rect", { x: 770, y: 120, width: 14, height: 12, rx: 3, fill: C.teal, "fill-opacity": 0.9 }, g);
      TX(g, 620, 152, "argument role F1", { "font-size": 12, fill: C.blue });
      S("rect", { x: 770, y: 142, width: 14, height: 12, rx: 3, fill: C.blue, "fill-opacity": 0.9 }, g);
      var rows = [
        ["Li", 65.9, 43.9], ["Liao", 68.8, 44.6], ["Hong", 68.3, 48.3],
        ["Li+struct", 67.5, 52.7], ["DMCNN", 69.1, 53.5]
      ];
      rows.forEach(function (r, i) {
        var y = 175 + i * 56;
        var hot = r[0] === "DMCNN";
        TX(g, 60, y + 22, r[0], { "font-size": 14, fill: hot ? C.orange : C.sub });
        S("rect", { x: 220, y: y, width: r[1] * 8, height: 20, rx: 4, fill: C.teal, "fill-opacity": hot ? 0.95 : 0.55 }, g);
        TX(g, 228 + r[1] * 8, y + 15, r[1].toFixed(1), { "font-size": 12, fill: C.ink });
        S("rect", { x: 220, y: y + 24, width: r[2] * 8, height: 20, rx: 4, fill: C.blue, "fill-opacity": hot ? 0.95 : 0.55 }, g);
        TX(g, 228 + r[2] * 8, y + 39, r[2].toFixed(1), { "font-size": 12, fill: C.ink });
      });
      var note = TX(g, 60, 470, "DMCNN tops both columns - every baseline needs parsers, tags or structural features", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        note.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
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
TX(svg, 40, 54, "Event Extraction via Dynamic Multi-Pooling CNNs", { "font-size": 30, fill: C.ink });
    TX(svg, 40, 84, "Chen, Xu, Liu, Zeng & Zhao - ACL 2015", { "font-size": 16, fill: C.sub });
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
