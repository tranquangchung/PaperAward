/* Adversarial Discriminative Domain Adaptation (CVPR 2017)
 * — Tzeng, Hoffman, Saenko, Darrell. UC Berkeley / TTIC.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/adda-cvpr2017.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
/* Scene 1 - the pretext task: cut, shuffle, predict */
step(
  "Cut an unlabeled photo into a 3x3 grid, shuffle the tiles, and train a CNN to predict the shuffle - supervision mined from raw pixels.",
  "One image, one puzzle, zero labels: on average 69 valid puzzles per 1000 candidate crops.",
  function (gr) {
    var pl = panel(gr, 40, 112, 430, 360, { title: "The pretext task", tcolor: C.teal });
    var ts = 88, gap = 6, x0 = 90, y0 = 178;
    var fills = ["#233242", "#1d2a38", "#2a3a4c", "#22303f", "#26374a", "#1d2a38", "#233242", "#2a3a4c", "#22303f"];
    var slots = [];
    var i, t;
    for (i = 0; i < 9; i++) {
      var col = i % 3, row = Math.floor(i / 3);
      var g = S("g", {}, pl);
      S("rect", { x: x0 + col * (ts + gap), y: y0 + row * (ts + gap), width: ts, height: ts, rx: 8, fill: fills[i], stroke: C.line, "stroke-width": 1.5 }, g);
      if (i === 2 || i === 5) {
        for (t = 0; t < 4; t++) S("line", { x1: x0 + col * (ts + gap) + 8, y1: y0 + row * (ts + gap) + 16 + t * 16, x2: x0 + col * (ts + gap) + ts - 8, y2: y0 + row * (ts + gap) + 16 + t * 16, stroke: "#3a4c60", "stroke-width": 4 }, g);
      } else if (i % 2 === 0) {
        S("circle", { cx: x0 + col * (ts + gap) + ts / 2, cy: y0 + row * (ts + gap) + ts / 2 + 4, r: 22, fill: "none", stroke: "#3a4c60", "stroke-width": 4 }, g);
      } else {
        S("path", { d: "M " + (x0 + col * (ts + gap) + 16) + " " + (y0 + row * (ts + gap) + 66) + " L " + (x0 + col * (ts + gap) + 44) + " " + (y0 + row * (ts + gap) + 24) + " L " + (x0 + col * (ts + gap) + 72) + " " + (y0 + row * (ts + gap) + 66), fill: "none", stroke: "#3a4c60", "stroke-width": 4 }, g);
      }
      TX(g, x0 + col * (ts + gap) + 10, y0 + row * (ts + gap) + 22, String(i + 1), { "font-size": 14, "font-weight": 700, fill: C.sub });
      slots.push(g);
    }
    var shuf = [5, 2, 8, 1, 7, 3, 9, 4, 6];
    var pr = panel(gr, 490, 112, 430, 360, { title: "Why it forces understanding", tcolor: C.blue });
    var lines = [
      ["crop a 225x225 window, split into 3x3 cells of 75x75", C.sub],
      ["64x64 tile per cell; random shift hides the cut slots", C.sub],
      ["9! = 362,880 possible orders - far too many", C.sub],
      ["so: a curated set of 64, maximal average Hamming distance", C.teal],
      ["one tile alone is ambiguous (stripes on stripes)", C.sub],
      ["tiles are mutually exclusive -> only joint reasoning fits", C.teal],
      ["task: predict which of 64 permutations was applied", C.orange]
    ];
    var lineGs = [];
    for (i = 0; i < lines.length; i++) {
      var lg = S("g", {}, pr);
      TX(lg, 514, 164 + i * 42, "-  " + lines[i][0], { "font-size": 13, fill: lines[i][1] });
      lineGs.push(lg);
    }
    return {
      update: function (e) {
        var k = ease(clamp(e / 0.6, 0, 1));
        for (var j = 0; j < 9; j++) {
          var s = shuf[j] - 1, col = s % 3, row = Math.floor(s / 3);
          var dx = (col - (j % 3)) * (ts + gap) * k;
          var dy = (row - Math.floor(j / 3)) * (ts + gap) * k;
          slots[j].setAttribute("transform", "translate(" + dx.toFixed(1) + "," + dy.toFixed(1) + ")");
        }
        for (var m = 0; m < lineGs.length; m++) lineGs[m].setAttribute("opacity", clamp((e - 0.12 - m * 0.09) * 6, 0, 1).toFixed(2));
      }
    };
  }
);

/* Scene 2 - CFN: nine shared rows, context only at fc6 */
step(
  "The Context Free Network: nine weight-sharing AlexNet rows, one per tile, kept apart until fc6 - context enters only at the fully connected layers.",
  "Shared encoder x9 -> concat fc6 -> fc7 -> fc8 -> softmax over 64 permutations.",
  function (gr) {
    var pl = panel(gr, 40, 112, 620, 360, { title: "Context Free Network (CFN)", tcolor: C.teal });
    var i, xs = [];
    var rows = [];
    for (i = 0; i < 9; i++) {
      var x = 66 + i * 64;
      xs.push(x);
      S("rect", { x: x, y: 150, width: 52, height: 44, rx: 7, fill: "#22303f", stroke: C.line, "stroke-width": 1.5 }, pl);
      TX(pl, x + 14, 178, "T" + (i + 1), { "font-size": 13, fill: C.sub });
      rows.push(S("rect", { x: x + 10, y: 210, width: 32, height: 130, rx: 8, fill: "#1a2430", stroke: C.teal, "stroke-width": 1.2 }, pl));
    }
    TX(pl, 66, 280, "ONE shared AlexNet", { "font-size": 13, fill: C.teal, transform: "rotate(-90 66 280)" });
    var conc = S("g", {}, pl);
    S("rect", { x: 190, y: 390, width: 200, height: 40, rx: 9, fill: "#12352c", stroke: C.teal, "stroke-width": 1.5 }, conc);
    TX(conc, 216, 415, "concat fc6 outputs", { "font-size": 14, "font-weight": 700, fill: C.teal });
    var arrows = [];
    for (i = 0; i < 9; i++) arrows.push(sarr(pl, xs[i] + 26, 344, 285, 388, C.dim, 1.5));
    var chx = 452, chy = 410;
    var labels = ["fc7", "fc8", "softmax 64"];
    var chipGs = [];
    sarr(pl, 390, 410, 446, 410, C.dim, 1.5);
    for (i = 0; i < 3; i++) {
      var g2 = S("g", {}, pl);
      S("rect", { x: chx + i * 66, y: chy - 18, width: 60, height: 36, rx: 8, fill: "#1a2430", stroke: C.line, "stroke-width": 1.2 }, g2);
      TX(g2, chx + i * 66 + 9, chy + 5, labels[i], { "font-size": i === 2 ? 10.5 : 13, fill: i === 2 ? C.orange : C.sub });
      chipGs.push(g2);
      if (i < 2) sarr(pl, chx + i * 66 + 60, chy, chx + (i + 1) * 66, chy, C.dim, 1.5);
    }
    var pr = panel(gr, 680, 112, 240, 360, { title: "Design choices", tcolor: C.orange });
    var facts = [
      ["stride 2 in conv1 while", C.sub], ["training puzzles (4 for", C.sub], ["the AlexNet transfer)", C.sub],
      ["27.5M parameters total", C.teal], ["vs 61M for AlexNet", C.sub],
      ["no tile sees another tile:", C.sub], ["so descriptions are content,", C.sub], ["never absolute position", C.teal]
    ];
    var fGs = [];
    for (i = 0; i < facts.length; i++) {
      var fg = S("g", {}, pr);
      TX(fg, 700, 166 + i * 34, facts[i][0], { "font-size": 12.5, fill: facts[i][1] });
      fGs.push(fg);
    }
    return {
      update: function (e) {
        for (var j = 0; j < 9; j++) {
          var k = ease(clamp((e - j * 0.04) * 3, 0, 1));
          rows[j].setAttribute("opacity", k.toFixed(2));
          arrows[j].grow(clamp((e - 0.35 - j * 0.03) * 4, 0, 1));
        }
        var pulse = 0.6 + 0.4 * Math.abs(Math.sin(e * 6));
        conc.setAttribute("opacity", (ease(clamp((e - 0.5) * 3, 0, 1)) * pulse).toFixed(2));
        for (var m = 0; m < 3; m++) chipGs[m].setAttribute("opacity", clamp((e - 0.6 - m * 0.08) * 5, 0, 1).toFixed(2));
        for (var n = 0; n < fGs.length; n++) fGs[n].setAttribute("opacity", clamp((e - 0.1 - n * 0.08) * 6, 0, 1).toFixed(2));
      }
    };
  }
);

/* Scene 3 - blocking the shortcuts */
step(
  "Two cheats would ruin the task: memorizing where tiles were cut, and keying on color. Random gaps and chromatic-aberration blocking remove both.",
  "Table 5: blocking lowers puzzle accuracy (98% -> 88%) but raises detection mAP (47.7% -> 52.6%).",
  function (gr) {
    var pl = panel(gr, 40, 112, 430, 360, { title: "Cheat 1 - location memorization", tcolor: C.red });
    var i, g1 = S("g", {}, pl), g2 = S("g", {}, pl);
    for (i = 0; i < 9; i++) {
      var c = i % 3, r = Math.floor(i / 3);
      S("rect", { x: 80 + c * 44, y: 180 + r * 44, width: 44, height: 44, fill: i % 2 ? "#22303f" : "#1d2a38", stroke: C.red, "stroke-width": 1 }, g1);
      S("rect", { x: 290 + c * 47, y: 180 + r * 47, width: 41, height: 41, fill: i % 2 ? "#22303f" : "#1d2a38", stroke: C.teal, "stroke-width": 1 }, g2);
    }
    TX(pl, 80, 340, "tiles touch: slot visible", { "font-size": 12.5, fill: C.red });
    TX(pl, 290, 340, "random gaps: slot hidden", { "font-size": 12.5, fill: C.teal });
    var eqg = S("g", {}, pl);
    eqLine(eqg, 66, 400, [
      { t: "p(L" }, { t: "1", m: "sub" }, { t: ",...,L" }, { t: "9", m: "sub" }, { t: "|F" }, { t: "1", m: "sub" }, { t: ",...,F" }, { t: "9", m: "sub" }, { t: ") = " },
      { t: "∏" }, { t: " p(L" }, { t: "i", m: "sub" }, { t: "|F" }, { t: "i", m: "sub" }, { t: ")" }
    ], { "font-size": 15, fill: C.ink });
    TX(eqg, 66, 436, "the shortcut: each location decided from ONE tile alone", { "font-size": 12.5, fill: C.sub });
    var pr = panel(gr, 490, 112, 430, 360, { title: "Cheat 2 - color statistics", tcolor: C.red });
    var sw = S("g", {}, pr), mix = S("g", {}, pr);
    var cols = ["#c25b4e", "#4e8fc2", "#6fae5c"];
    for (i = 0; i < 3; i++) S("rect", { x: 520 + i * 40, y: 170, width: 32, height: 32, rx: 6, fill: cols[i] }, sw);
    sarr(pr, 650, 186, 690, 186, C.dim, 1.5);
    S("rect", { x: 700, y: 170, width: 32, height: 32, rx: 6, fill: "#5d6570" }, mix);
    S("rect", { x: 700, y: 170, width: 32, height: 32, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, mix);
    TX(pr, 520, 236, "input = 30% grayscale + 70% color", { "font-size": 13, fill: C.sub });
    TX(pr, 520, 266, "color channels jittered by ±0, ±1, ±2 px", { "font-size": 13, fill: C.sub });
    TX(pr, 520, 296, "plus per-patch mean/std normalization", { "font-size": 13, fill: C.sub });
    var res = S("g", {}, pr);
    TX(res, 520, 350, "without blocking: conv1 filters lock onto color", { "font-size": 12.5, fill: C.red });
    TX(res, 520, 380, "with blocking: filters specialize on texture/shape", { "font-size": 12.5, fill: C.teal });
    TX(res, 520, 424, "-> features transfer, not just colors", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
    return {
      update: function (e) {
        var k = ease(clamp(e / 0.5, 0, 1));
        g2.setAttribute("opacity", k.toFixed(2));
        g1.setAttribute("opacity", (1 - 0.6 * k).toFixed(2));
        sw.setAttribute("opacity", clamp((e - 0.2) * 4, 0, 1).toFixed(2));
        mix.setAttribute("opacity", clamp((e - 0.45) * 4, 0, 1).toFixed(2));
        eqg.setAttribute("opacity", clamp((e - 0.1) * 4, 0, 1).toFixed(2));
        res.setAttribute("opacity", clamp((e - 0.55) * 4, 0, 1).toFixed(2));
      }
    };
  }
);/* Scene 4 - permutation-set ablation (Table 4) */
step(
  "Make the puzzle easier and features do NOT get better: shrinking the permutation set to 6 lifts puzzle accuracy to 99%, yet detection stays flat.",
  "Table 4: jigsaw accuracy is a proxy, not the goal - transfer measures what the features contain.",
  function (gr) {
    var pl = panel(gr, 40, 112, 880, 360, { title: "Permutation-set ablation (Table 4)", tcolor: C.blue });
    var cats = ["1000", "100", "35", "10", "6"];
    var acc = [71, 88, 94, 97, 99];
    var det = [53.2, 52.6, 52.6, 49.2, 49.7];
    var bx = 110, bw = 40, bgap = 100, base = 420, hmax = 250;
    var bars = [], vals = [];
    TX(pl, 60, base + 44, "# permutations in the set  ->", { "font-size": 12, fill: C.dim });
    for (var i = 0; i < 5; i++) {
      var x = bx + i * bgap;
      TX(pl, x + 14, base + 20, cats[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var b1 = S("rect", { x: x, y: base, width: bw, height: 0, rx: 4, fill: C.teal }, pl);
      var b2 = S("rect", { x: x + bw + 6, y: base, width: bw, height: 0, rx: 4, fill: C.orange }, pl);
      var v1 = TX(pl, x + bw / 2, base - 6, "", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle" });
      var v2 = TX(pl, x + bw + 6 + bw / 2, base - 6, "", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle" });
      bars.push([b1, b2]); vals.push([v1, v2]);
    }
    S("rect", { x: 640, y: 150, width: 16, height: 16, rx: 4, fill: C.teal }, gr);
    TX(gr, 664, 163, "jigsaw accuracy %", { "font-size": 13, fill: C.sub });
    S("rect", { x: 640, y: 180, width: 16, height: 16, rx: 4, fill: C.orange }, gr);
    TX(gr, 664, 193, "detection mAP %", { "font-size": 13, fill: C.sub });
    var note = TX(gr, 640, 250, "", { "font-size": 13, fill: C.ink });
    var note2 = TX(gr, 640, 280, "", { "font-size": 13, fill: C.ink });
    var note3 = TX(gr, 640, 310, "", { "font-size": 13, fill: C.dim });
    return {
      update: function (e) {
        for (var j = 0; j < 5; j++) {
          var k = ease(clamp((e - j * 0.1) * 2.2, 0, 1));
          bars[j][0].setAttribute("height", (acc[j] / 100 * hmax * k).toFixed(1));
          bars[j][0].setAttribute("y", (base - acc[j] / 100 * hmax * k).toFixed(1));
          bars[j][1].setAttribute("height", (det[j] / 100 * hmax * k).toFixed(1));
          bars[j][1].setAttribute("y", (base - det[j] / 100 * hmax * k).toFixed(1));
          vals[j][0].textContent = k > 0.9 ? acc[j] + "" : "";
          vals[j][0].setAttribute("y", (base - acc[j] / 100 * hmax - 6).toFixed(1));
          vals[j][1].textContent = k > 0.9 ? det[j].toFixed(1) : "";
          vals[j][1].setAttribute("y", (base - det[j] / 100 * hmax - 6).toFixed(1));
        }
        note.textContent = clamp((e - 0.6) * 4, 0, 1) > 0 ? "puzzle accuracy: 71 -> 99" : "";
        note2.textContent = clamp((e - 0.7) * 4, 0, 1) > 0 ? "detection mAP: barely moves" : "";
        note3.textContent = clamp((e - 0.8) * 4, 0, 1) > 0 ? "harder puzzles teach more" : "";
      }
    };
  }
);

/* Scene 5 - shortcut-blocking ablation (Table 5) */
step(
  "Every blocking trick makes the puzzle HARDER for the network yet the features BETTER: puzzle accuracy falls while detection mAP climbs.",
  "Table 5: full configuration - 88% puzzle accuracy (lowest) but 52.6% detection (highest).",
  function (gr) {
    var pl = panel(gr, 40, 112, 880, 360, { title: "Shortcut-blocking ablation (Table 5)", tcolor: C.orange });
    var rows = [
      ["no gaps", "98", "47.7", false],
      ["no normalization", "90", "43.5", false],
      ["no color jitter", "89", "51.1", false],
      ["full configuration", "88", "52.6", true]
    ];
    var base = 190, rh = 62;
    TX(pl, 330, base - 14, "jigsaw accuracy %", { "font-size": 12.5, fill: C.teal });
    TX(pl, 640, base - 14, "detection mAP %", { "font-size": 12.5, fill: C.orange });
    var bars = [], labs = [];
    for (var i = 0; i < 4; i++) {
      var y = base + i * rh;
      var lg = S("g", {}, pl);
      TX(lg, 70, y + 20, rows[i][0], { "font-size": 14, fill: rows[i][3] ? C.teal : C.sub, "font-weight": rows[i][3] ? 700 : 400 });
      labs.push(lg);
      S("rect", { x: 330, y: y, width: 260, height: 22, rx: 5, fill: "#1a2430" }, pl);
      var b1 = S("rect", { x: 330, y: y, width: 1, height: 22, rx: 5, fill: C.teal }, pl);
      var v1 = TX(pl, 600, y + 17, "", { "font-size": 13, fill: C.ink });
      S("rect", { x: 640, y: y, width: 260, height: 22, rx: 5, fill: "#1a2430" }, pl);
      var b2 = S("rect", { x: 640, y: y, width: 1, height: 22, rx: 5, fill: rows[i][3] ? C.orange : C.dim }, pl);
      var v2 = TX(pl, 910, y + 17, "", { "font-size": 13, "font-weight": rows[i][3] ? 700 : 400, fill: rows[i][3] ? C.orange : C.ink, "text-anchor": "end" });
      bars.push([b1, b2, v1, v2]);
    }
    var msg = TX(pl, 330, base + 4 * rh + 26, "", { "font-size": 15, "font-weight": 700, fill: C.ink });
    return {
      update: function (e) {
        for (var j = 0; j < 4; j++) {
          var k = ease(clamp((e - j * 0.12) * 2, 0, 1));
          var a = parseFloat(rows[j][1]), d = parseFloat(rows[j][2]);
          bars[j][0].setAttribute("width", Math.max(1, a / 100 * 260 * k).toFixed(1));
          bars[j][1].setAttribute("width", Math.max(1, d / 100 * 260 * k).toFixed(1));
          bars[j][2].textContent = k > 0.9 ? a + "" : "";
          bars[j][3].textContent = k > 0.9 ? d.toFixed(1) : "";
          labs[j].setAttribute("opacity", clamp((e - j * 0.12) * 5, 0, 1).toFixed(2));
        }
        msg.textContent = clamp((e - 0.65) * 4, 0, 1) > 0 ? "accuracy down, transfer up: block the cheats" : "";
      }
    };
  }
);

/* Scene 6 - headline: transfer payoff */
step(
  "The payoff: jigsaw-trained features beat every prior self-supervised method on VOC classification, detection and locked-layer ImageNet probes.",
  "2.5 days of pretraining on unlabeled images - no class labels, no video, no sensors.",
  function (gr) {
    function barsPanel(x, title, rows, scale, fmt, hl) {
      var pg = S("g", {}, gr);
      S("rect", { x: x, y: 112, width: 280, height: 300, rx: 12, fill: "#12181f", stroke: C.line }, pg);
      TX(pg, x + 22, 144, title, { "font-size": 15, "font-weight": 700, fill: C.ink });
      var out = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], by = 170 + i * 56;
        var isHl = r[2] === true;
        TX(pg, x + 22, by, r[0], { "font-size": 13, fill: isHl ? C.teal : C.sub, "font-weight": isHl ? 700 : 400 });
        S("rect", { x: x + 22, y: by + 8, width: 236, height: 16, rx: 5, fill: "#1a2430" }, pg);
        var bar = S("rect", { x: x + 22, y: by + 8, width: 1, height: 16, rx: 5, fill: isHl ? C.teal : C.dim }, pg);
        var val = TX(pg, x + 258, by, "", { "font-size": 13, "font-weight": isHl ? 700 : 400, fill: isHl ? C.teal : C.ink, "text-anchor": "end" });
        out.push({ bar: bar, val: val, r: r });
      }
      return out;
    }
    var groups = [];
    groups = groups.concat(barsPanel(40, "VOC 2007 classification", [
      ["Wang and Gupta", 58.4], ["Doersch et al.", 55.3], ["Pathak et al.", 56.5], ["CFN (jigsaw)", 67.6, true]
    ], 100, function (v) { return v.toFixed(1) + "%"; }));
    groups = groups.concat(barsPanel(340, "VOC 2007 detection", [
      ["Wang and Gupta", 44.0], ["Pathak et al.", 44.5], ["Doersch et al.", 46.6], ["CFN (jigsaw)", 53.2, true]
    ], 100, function (v) { return v.toFixed(1) + "%"; }));
    groups = groups.concat(barsPanel(640, "ImageNet top-1, convs locked", [
      ["random weights", 12.0], ["Wang and Gupta", 29.8], ["Doersch et al.", 30.4], ["CFN (jigsaw)", 34.6, true]
    ], 100, function (v) { return v.toFixed(1) + "%"; }));
    var head = TX(gr, 480, 460, "", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var sub = TX(gr, 480, 486, "", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    return {
      update: function (e) {
        for (var j = 0; j < groups.length; j++) {
          var gg = groups[j];
          var k = ease(clamp((e - j * 0.04) * 1.6, 0, 1));
          gg.bar.setAttribute("width", Math.max(1, gg.r[1] * 236 / 100 * k).toFixed(1));
          gg.val.textContent = k > 0.85 ? (gg.r[1].toFixed(1) + "%") : "";
        }
        head.textContent = clamp((e - 0.6) * 4, 0, 1) > 0 ? "self-supervised jigsaw features: best transfer of their day" : "";
        sub.textContent = clamp((e - 0.7) * 4, 0, 1) > 0 ? "67.6% classification vs 78.2% for supervised AlexNet" : "";
      }
    };
  }
);function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "Unsupervised Visual Features via Jigsaw Puzzles", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Noroozi and Favaro - Univ. of Bern - ECCV 2016 - predict the tile shuffle to learn transferable features", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();
