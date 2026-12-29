/* Visual Denotations (TACL 2014): From image descriptions to visual denotations
 * - animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/visual-denotations-tacl2014.js"></script>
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
  /* ---------- scene 1: the data ---------- */
  step("Meaning starts as data: Flickr photos, each with five crowd captions",
    "31,783 images x up to 5 captions = 158,915 descriptions to ground meaning in",
    function (g) {
      TX(g, 60, 132, "One image, five independent describers", { "font-size": 15, fill: C.ink });
      S("rect", { x: 60, y: 158, width: 150, height: 110, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1.4 }, g);
      S("circle", { cx: 100, cy: 196, r: 12, fill: "none", stroke: C.dim, "stroke-width": 1.6 }, g);
      S("line", { x1: 80, y1: 248, x2: 190, y2: 248, stroke: C.dim, "stroke-width": 1.6 }, g);
      S("polygon", { points: "80,248 110,214 140,240 170,220 190,248", fill: "none", stroke: C.dim, "stroke-width": 1.6 }, g);
      TX(g, 135, 290, "Flickr photo", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var caps = [
        ["a man in a yellow tie", 158], ["business meeting", 208],
        ["a frustrated look", 258], ["rubbing the back of his neck", 308],
        ["a worried expression", 358]
      ];
      var chips = [];
      for (var i = 0; i < caps.length; i++) {
        var row = S("g", { opacity: 0 }, g);
        S("line", { x1: 214, y1: caps[i][1] + 6, x2: 252, y2: caps[i][1] + 6, stroke: C.sub, "stroke-width": 1.2 }, row);
        S("rect", { x: 258, y: caps[i][1] - 12, width: 268, height: 34, rx: 8, fill: "#182029", stroke: i === 3 ? C.teal : C.sub, "stroke-width": 1.3 }, row);
        TX(row, 270, caps[i][1] + 10, caps[i][0], { "font-size": 12.5, fill: C.ink });
        chips.push(row);
      }
      var st = S("g", { opacity: 0 }, g);
      S("rect", { x: 570, y: 170, width: 330, height: 150, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, st);
      TX(st, 594, 204, "31,783", { "font-size": 26, fill: C.teal });
      TX(st, 706, 204, "images", { "font-size": 14, fill: C.sub });
      TX(st, 594, 240, "158,915", { "font-size": 26, fill: C.ink });
      TX(st, 726, 240, "captions", { "font-size": 14, fill: C.sub });
      TX(st, 594, 274, "extends Hodosh 2013: 8,092 images", { "font-size": 12.5, fill: C.dim });
      TX(st, 594, 298, "5 captions/image -> real denotations", { "font-size": 12.5, fill: C.dim });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 60, 420, "Each caption is true of its image: that set of images is its visual denotation.", { "font-size": 13.5, fill: C.sub });
      TX(note, 60, 448, "Many describers per image keeps denotations independent of any one phrasing.", { "font-size": 12.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) {
            chips[i].setAttribute("opacity", clamp((t - 0.15 - i * 0.12) * 4, 0, 1));
          }
          st.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
        }
      };
    });

  /* ---------- scene 2: denotations ---------- */
  step("A caption denotes a set of images; entailment is subset inclusion",
    "P(s) = |denotation| / N turns set size into a probability",
    function (g) {
      TX(g, 60, 132, "Denotations are image sets", { "font-size": 15, fill: C.ink });
      S("rect", { x: 60, y: 160, width: 420, height: 250, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.8 }, g);
      TX(g, 76, 188, "U  = all images", { "font-size": 13, fill: C.blue });
      S("rect", { x: 100, y: 214, width: 340, height: 170, rx: 10, fill: "#182029", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 116, 240, "denotation of  a dog runs", { "font-size": 12.5, fill: C.teal });
      var inner = S("rect", { x: 140, y: 258, width: 190, height: 110, rx: 8, fill: "#1d2a35", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g);
      TX(g, 156, 282, "a poodle runs on the beach", { "font-size": 12, fill: C.orange });
      var sub = S("g", { opacity: 0 }, g);
      TX(sub, 156, 306, "every beach-poodle image", { "font-size": 11.5, fill: C.dim });
      TX(sub, 156, 326, "is also a dog image:", { "font-size": 11.5, fill: C.dim });
      TX(sub, 156, 350, "set  is a  subset", { "font-size": 13, fill: C.orange });
      var fr = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 170, width: 380, height: 120, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, fr);
      TX(fr, 544, 204, "P(s)  =  |s| / N", { "font-size": 20, fill: C.ink });
      TX(fr, 544, 236, "chance a random image matches s", { "font-size": 12.5, fill: C.sub });
      TX(fr, 544, 262, "P(s, s') counts images both describe", { "font-size": 12.5, fill: C.sub });
      var ex = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 310, width: 380, height: 100, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, ex);
      TX(ex, 544, 342, "soccer player : 251 images", { "font-size": 13.5, fill: C.teal });
      TX(ex, 544, 368, "play soccer : 234 images", { "font-size": 13.5, fill: C.teal });
      TX(ex, 544, 394, "soccer game : 119 images", { "font-size": 13.5, fill: C.teal });
      TX(g, 60, 452, "Entailment between captions = one denotation inside the other.", { "font-size": 13.5, fill: C.sub });
      return {
        update: function (t) {
          inner.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
          sub.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
          fr.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
          ex.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
        }
      };
    });

  /* ---------- scene 3: rewrite operations ---------- */
  step("Three rewrite operations only ever generalize a caption",
    "Drop optional material, extract constituents, substitute corpus-supported hypernyms",
    function (g) {
      TX(g, 60, 132, "omega: operations that cannot shrink the image set", { "font-size": 15, fill: C.ink });
      var boxes = [
        [60, 190, 250, "a poodle runs on the beach", C.teal],
        [380, 190, 230, "a poodle runs", C.blue],
        [680, 190, 220, "a dog runs", C.orange]
      ];
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        S("rect", { x: b[0], y: b[1], width: b[2], height: 52, rx: 8, fill: "#182029", stroke: b[4], "stroke-width": 1.5 }, g);
        TX(g, b[0] + 14, b[1] + 31, b[3], { "font-size": 13, fill: C.ink });
      }
      var a1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 314, y1: 216, x2: 372, y2: 216, stroke: C.sub, "stroke-width": 1.6 }, a1);
      S("polygon", { points: "372,216 360,210 360,222", fill: C.sub }, a1);
      TX(a1, 343, 180, "drop PP", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 614, y1: 216, x2: 672, y2: 216, stroke: C.sub, "stroke-width": 1.6 }, a2);
      S("polygon", { points: "672,216 660,210 660,222", fill: C.sub }, a2);
      TX(a2, 643, 180, "hypernym", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 60, y: 292, width: 840, height: 86, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 84, 322, "drop optional material:  \"on the beach\" can go", { "font-size": 13, fill: C.sub });
      TX(g, 84, 348, "extract constituents:  verb phrase out of the full sentence", { "font-size": 13, fill: C.sub });
      TX(g, 84, 370, "hypernym substitution:  poodle -> dog, via a frequency-filtered WordNet lexicon", { "font-size": 12, fill: C.dim });
      var warn = S("g", { opacity: 0 }, g);
      TX(warn, 60, 424, "Each operation can only enlarge the denotation, so s subsumes s'.", { "font-size": 13.5, fill: C.teal });
      TX(warn, 60, 450, "That is exactly the entailment relation the graph will store.", { "font-size": 12.5, fill: C.dim });
      return {
        update: function (t) {
          a1.setAttribute("opacity", clamp((t - 0.2) * 3, 0, 1));
          a2.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
          warn.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
        }
      };
    });
  /* ---------- scene 4: growing the graph ---------- */
  step("A caption becomes a graph node only after 2+ captions generated it",
    "The two-caption rule filters noise: 1.75M nodes, but only 230,811 survive twice",
    function (g) {
      TX(g, 60, 132, "Queue discipline: expand only well-supported nodes", { "font-size": 15, fill: C.ink });
      S("rect", { x: 60, y: 170, width: 240, height: 52, rx: 8, fill: "#182029", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 74, 192, "a poodle runs", { "font-size": 13, fill: C.ink });
      TX(g, 74, 212, "captions(s) = 1", { "font-size": 11.5, fill: C.dim });
      var leaf = S("g", { opacity: 0 }, g);
      TX(leaf, 316, 200, "leaf: not expandable yet", { "font-size": 12, fill: C.dim });
      var arr = S("g", { opacity: 0 }, g);
      S("line", { x1: 180, y1: 226, x2: 180, y2: 268, stroke: C.sub, "stroke-width": 1.6 }, arr);
      S("polygon", { points: "180,268 174,256 186,256", fill: C.sub }, arr);
      TX(arr, 196, 252, "2nd caption arrives", { "font-size": 12, fill: C.sub });
      S("rect", { x: 60, y: 272, width: 240, height: 52, rx: 8, fill: "#182029", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 74, 294, "a poodle runs", { "font-size": 13, fill: C.ink });
      TX(g, 74, 314, "captions(s) = 2  ->  expand", { "font-size": 11.5, fill: C.teal });
      var kids = [];
      var kdefs = [[380, 170, "a dog runs"], [430, 240, "runs"], [470, 310, "a poodle runs on the beach"]];
      for (var i = 0; i < kdefs.length; i++) {
        var k = S("g", { opacity: 0 }, g);
        S("line", { x1: 300, y1: 298, x2: kdefs[i][0] - 6, y2: kdefs[i][1] + 24, stroke: C.sub, "stroke-width": 1.2 }, k);
        S("rect", { x: kdefs[i][0], y: kdefs[i][1], width: 250, height: 44, rx: 8, fill: "#182029", stroke: C.blue, "stroke-width": 1.3 }, k);
        TX(k, kdefs[i][0] + 12, kdefs[i][1] + 27, kdefs[i][2], { "font-size": 12, fill: C.ink });
        kids.push(k);
      }
      var st = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 360, width: 660, height: 66, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, st);
      TX(st, 84, 388, ">=1 image: 1,749,096 captions", { "font-size": 13, fill: C.teal });
      TX(st, 330, 388, ">=2: 230,811", { "font-size": 13, fill: C.sub });
      TX(st, 480, 388, ">=10: 22,683", { "font-size": 13, fill: C.sub });
      TX(st, 84, 412, ">=100: 1,921", { "font-size": 13, fill: C.dim });
      TX(st, 330, 412, ">=1000: 161", { "font-size": 13, fill: C.dim });
      TX(g, 760, 200, "denotation inherited", { "font-size": 12, fill: C.dim });
      TX(g, 760, 220, "from generating captions", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          leaf.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1) * (1 - clamp((t - 0.4) * 4, 0, 1)));
          arr.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          for (var i = 0; i < kids.length; i++) {
            kids[i].setAttribute("opacity", clamp((t - 0.55 - i * 0.1) * 4, 0, 1));
          }
          st.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
    });

  /* ---------- scene 5: denotational features ---------- */
  step("Similarity = counted image overlap, not shared words",
    "Directed conditionals catch inference that symmetric vector cosines miss",
    function (g) {
      TX(g, 60, 132, "P(h | p): fraction of premise images where h also holds", { "font-size": 15, fill: C.ink });
      var rows = [
        ["sit | eat lunch", 0.962], ["play guitar | strum", 0.846],
        ["surf | catch wave", 0.811], ["listen | sit in classroom", 0.700]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 168 + i * 52;
        TX(g, 60, y + 17, rows[i][0], { "font-size": 13, fill: C.ink });
        var b = S("rect", { x: 300, y: y, width: 0, height: 22, rx: 4, fill: i === 0 ? C.teal : C.blue }, g);
        bars.push(b);
      }
      var vals = [];
      for (var j = 0; j < rows.length; j++) {
        var v = TX(g, 310, 185 + j * 52, rows[j][1].toFixed(3), { "font-size": 12.5, fill: C.sub, opacity: 0 });
        vals.push(v);
      }
      var asym = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 386, width: 840, height: 76, rx: 10, fill: "#141b22", stroke: C.line, "stroke-width": 1.2 }, asym);
      TX(asym, 84, 414, "walk up the stairs:  ascend 32.0 / descend 0.0", { "font-size": 13, fill: C.sub });
      TX(asym, 84, 440, "walk down the stairs:  ascend 0.0 / descend 30.8  ->  direction matters", { "font-size": 13, fill: C.sub });
      TX(g, 60, 360, "sit and eat lunch share no words, yet 0.962 of lunch images show sitting.", { "font-size": 12.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var k = clamp((t - 0.15 - i * 0.12) * 3, 0, 1);
            bars[i].setAttribute("width", 560 * rows[i][1] * k);
            vals[i].setAttribute("opacity", k);
            vals[i].setAttribute("x", 310 + 560 * rows[i][1] * k);
          }
          asym.setAttribute("opacity", clamp((t - 0.7) * 3.5, 0, 1));
        }
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("Result: denotational features beat lexical and compositional baselines",
    "Approximate Entailment (VP) accuracy - and the same features lift MSRvid STS to r = 0.890",
    function (g) {
      TX(g, 60, 140, "VP entailment accuracy, MaxEnt features (Table 2)", { "font-size": 15, fill: C.ink });
      var rows = [["BoW", 58.7], ["BoW-H", 59.0], ["cos All", 67.5], ["Sigma", 67.8], ["nPMI", 74.9], ["nPMI+P", 75.5]];
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var x = 80 + i * 145;
        var h = rows[i][1] * 2.0;
        var b = S("rect", { x: x, y: 420, width: 90, height: 0, rx: 4, fill: i >= 4 ? C.teal : C.dim }, g);
        bars.push(b);
        TX(g, x + 45, 444, rows[i][0], { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
        var v = TX(g, x + 45, 414 - h, rows[i][1].toFixed(1), { "font-size": 13, fill: i >= 4 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 });
        vals.push(v);
      }
      var ban = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 168, width: 840, height: 58, rx: 10, fill: "#141b22", stroke: C.teal, "stroke-width": 1.5 }, ban);
      TX(ban, 84, 194, "MSRvid STS:  DKPro 0.868  ->  + denotational features 0.890", { "font-size": 14.5, fill: C.ink });
      TX(ban, 84, 216, "Same graph, two tasks: inference and relatedness both improve.", { "font-size": 12, fill: C.dim });
      TX(g, 60, 466, "Counting pictures beats counting words.", { "font-size": 14, fill: C.teal });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var h = rows[i][1] * 2.0;
            var k = clamp((t - 0.15 - i * 0.1) * 3, 0, 1);
            bars[i].setAttribute("height", h * k);
            bars[i].setAttribute("y", 420 - h * k);
            vals[i].setAttribute("opacity", k);
          }
          ban.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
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
TX(svg, 40, 54, "From image descriptions to visual denotations", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Young, Lai, Hodosh & Hockenmaier - TACL 2014 - meaning as the set of images a caption denotes", { "font-size": 15, fill: C.sub });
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
