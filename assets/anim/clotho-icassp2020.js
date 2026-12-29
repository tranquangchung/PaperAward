/* Clotho — ICASSP 2020 (Drossos, Lipping, Virtanen; arXiv 1910.09387).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/pyroomacoustics-icassp2018.js.
 * Usage: <script src="assets/anim/clotho-icassp2020.js"></script>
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
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var ts = S("tspan", {}, t);
      if (p.m === "sub") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", 5); }
      else if (p.m === "sup") { ts.setAttribute("font-size", a["font-size"] * 0.68); ts.setAttribute("dy", -8); }
      ts.textContent = p.t;
      if (p.m === "sub") { var gap = S("tspan", { dy: -5 }, t); gap.textContent = ""; }
      if (p.m === "sup") { var gap2 = S("tspan", { dy: 8 }, t); gap2.textContent = ""; }
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---------- scene 1: one sound, five captions ---------- */
  step("One sound, five captions: the dataset in numbers",
    "4,981 Freesound clips, five 8–20 word human captions each; cards 4–5 are illustrative.",
    function (g) {
      var wf = panel(g, 50, 120, 330, 250, { title: "one clip, 15–30 s" });
      var base = 265;
      S("line", { x1: 70, y1: base, x2: 360, y2: base, stroke: C.line, "stroke-width": 1.5 }, wf);
      var bars = [];
      for (var i = 0; i < 38; i++) {
        var hgt = 10 + pr(i) * 62;
        bars.push(S("line", { x1: 74 + i * 7.6, y1: base, x2: 74 + i * 7.6, y2: base,
          stroke: C.teal, "stroke-width": 3.4, opacity: 0.85 }, wf));
        bars[i]._h = hgt;
      }
      var head = S("line", { x1: 74, y1: 195, x2: 74, y2: 340, stroke: C.orange, "stroke-width": 2 }, wf);
      TX(wf, 215, 355, "Freesound: no music, no speech", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var caps = [
        "a door creaks as it slowly revolves back and forth",
        "water pouring into a container with water in it already",
        "several different kinds of birds are chirping and singing",
        "rain is falling steadily on a tin roof outside",
        "a dog barks twice, then whines quietly"
      ];
      var cards = [];
      for (var k = 0; k < 5; k++) {
        var cy = 124 + k * 52;
        var cg = S("g", {}, g);
        S("rect", { x: 420, y: cy, width: 500, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, cg);
        S("circle", { cx: 446, cy: cy + 22, r: 12, fill: "#1b2530", stroke: C.sub, "stroke-width": 1.5 }, cg);
        TX(cg, 446, cy + 27, String(k + 1), { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: C.teal });
        TX(cg, 470, cy + 28, caps[k], { "font-size": 13.5, fill: C.ink });
        cards.push(cg);
      }
      var stats = [
        ["4,981", "audio clips"], ["24,905", "captions total"],
        ["15–30 s", "clip durations"], ["8–20", "words per caption"]
      ];
      var st = [];
      for (var m = 0; m < 4; m++) {
        var sx = 60 + m * 235;
        var sg = S("g", {}, g);
        TX(sg, sx, 438, stats[m][0], { "font-size": 27, "font-weight": 800, fill: C.teal });
        TX(sg, sx, 462, stats[m][1], { "font-size": 13.5, fill: C.sub });
        st.push(sg);
      }
      return {
        update: function (t) {
          wf.setAttribute("opacity", ease(t / 0.12));
          var wp = clamp((t - 0.08) / 0.42, 0, 1);
          for (var i = 0; i < bars.length; i++) {
            var on = clamp((wp * bars.length - i) / 2, 0, 1);
            bars[i].setAttribute("y2", base - bars[i]._h * on);
            bars[i].setAttribute("opacity", on > 0 ? 0.85 : 0);
          }
          head.setAttribute("x1", 74 + 285 * wp);
          head.setAttribute("x2", 74 + 285 * wp);
          head.setAttribute("opacity", wp > 0 && wp < 1 ? 1 : 0);
          for (var k = 0; k < cards.length; k++)
            cards[k].setAttribute("opacity", ease((t - 0.45 - k * 0.07) / 0.14));
          for (var m = 0; m < st.length; m++)
            st[m].setAttribute("opacity", ease((t - 0.82 - m * 0.04) / 0.12));
        }
      };
    });

  /* ---------- scene 2: 12,000 downloads to 9,000 keepers ---------- */
  step("From 12,000 downloads to 9,000 keepers",
    "Strict metadata filters, then normalize, trim −60 dB silence, resample to 44.1 kHz.",
    function (g) {
      var top = S("g", {}, g);
      S("rect", { x: 90, y: 120, width: 260, height: 54, rx: 8, fill: "#141b23", stroke: C.sub, "stroke-width": 1.5 }, top);
      TX(top, 220, 153, "12,000 clips sampled", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.ink });
      var fun = S("g", {}, g);
      S("polygon", { points: "90,186 350,186 258,296 182,296", fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, fun);
      TX(fun, 220, 236, "quality filters", { "text-anchor": "middle", "font-size": 13.5, fill: C.sub });
      var aB = sarr(g, 220, 300, 220, 332, C.teal, 2.5);
      var bot = S("g", {}, g);
      S("rect", { x: 90, y: 336, width: 260, height: 54, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, bot);
      TX(bot, 220, 369, "9,000 kept  (> 15 s)", { "text-anchor": "middle", "font-size": 15.5, "font-weight": 700, fill: C.teal });
      var ntx = TX(g, 220, 420, "N′init = 9,000", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var rp = panel(g, 400, 120, 520, 300, { title: "Sect. 2.1: filter, then process" });
      var rows = [
        "lossless audio, ≥ 44.1 kHz, 16-bit",
        "10–300 s long, spell-checked description",
        "tags exclude music, sound effects, speech",
        "normalize amplitude to [−1, 1]",
        "trim silence 60 dB below max level",
        "resample to 44.1 kHz; keep clips > 15 s"
      ];
      var rowEls = [];
      for (var i = 0; i < rows.length; i++) {
        var rg = S("g", {}, rp);
        TX(rg, 424, 185 + i * 38, "✓", { "font-size": 16, "font-weight": 700, fill: C.teal });
        TX(rg, 452, 185 + i * 38, rows[i], { "font-size": 14.5, fill: C.ink });
        rowEls.push(rg);
      }
      return {
        update: function (t) {
          top.setAttribute("opacity", ease(t / 0.12));
          fun.setAttribute("opacity", ease((t - 0.1) / 0.15));
          for (var i = 0; i < rowEls.length; i++)
            rowEls[i].setAttribute("opacity", ease((t - 0.22 - i * 0.09) / 0.12));
          aB.grow(clamp((t - 0.72) / 0.1, 0, 1));
          bot.setAttribute("opacity", ease((t - 0.76) / 0.12));
          ntx.setAttribute("opacity", ease((t - 0.86) / 0.12));
        }
      };
    });  /* ---------- scene 3: entropy picks the diverse 5,000 ---------- */
  step("Entropy picks the diverse 5,000",
    "Fig. 1: tags sorted by frequency; the 0.01 cut keeps the head, drops the long tail.",
    function (g) {
      var hp = panel(g, 50, 120, 450, 330, { title: "tag frequency in Xmed (Fig. 1)" });
      var base = 400;
      S("line", { x1: 75, y1: base, x2: 480, y2: base, stroke: C.line, "stroke-width": 1.5 }, hp);
      var hs = [235, 198, 168, 142, 120, 100, 84, 70, 58, 48, 30, 22, 16, 12];
      var bars = [];
      for (var i = 0; i < hs.length; i++) {
        var col = i < 10 ? C.teal : C.dim;
        var b = S("line", { x1: 87 + i * 29, y1: base, x2: 87 + i * 29, y2: base,
          stroke: col, "stroke-width": 20, opacity: i < 10 ? 0.9 : 0 }, hp);
        b._h = hs[i];
        bars.push(b);
      }
      TX(hp, 290, 425, "tags sorted by frequency", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
      var tail = TX(hp, 470, 200, "tail below 0.01", { "text-anchor": "end", "font-size": 12, fill: C.dim });
      var rp = panel(g, 530, 120, 390, 330, { title: "maximum-entropy selection" });
      var rows = [
        "strip time / equipment tags",
        "keep tags with normalized freq ≥ 0.01",
        "sample 10⁶ overlapping sets of 5,000 clips",
        "keep the set with maximum tag entropy"
      ];
      var rowEls = [];
      for (var r = 0; r < rows.length; r++) {
        var rg = S("g", {}, rp);
        TX(rg, 552, 172 + r * 34, String(r + 1), { "font-size": 14, "font-weight": 700, fill: C.orange });
        TX(rg, 576, 172 + r * 34, rows[r], { "font-size": 13.5, fill: C.ink });
        rowEls.push(rg);
      }
      var res = S("g", {}, rp);
      S("rect", { x: 552, y: 316, width: 346, height: 112, rx: 8, fill: "#1b2530", stroke: C.teal, "stroke-width": 1.5 }, res);
      TX(res, 572, 344, "Xmed → top tags:", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
      var tags = ["ambient", "water", "nature", "birds", "noise", "rain", "city", "wind", "metal", "people"];
      for (var k = 0; k < 10; k++) {
        TX(res, 572 + (k % 2) * 168, 360 + Math.floor(k / 2) * 13, tags[k], { "font-size": 12.5, fill: C.sub });
      }
      return {
        update: function (t) {
          hp.setAttribute("opacity", ease(t / 0.1));
          for (var i = 0; i < bars.length; i++) {
            var on = ease((t - 0.06 - i * 0.028) / 0.12);
            bars[i].setAttribute("y2", base - bars[i]._h * on);
            if (i >= 10) bars[i].setAttribute("opacity", on * 0.8);
          }
          tail.setAttribute("opacity", ease((t - 0.5) / 0.15));
          for (var r = 0; r < rowEls.length; r++)
            rowEls[r].setAttribute("opacity", ease((t - 0.3 - r * 0.1) / 0.12));
          res.setAttribute("opacity", ease((t - 0.75) / 0.15));
        }
      };
    });

  /* ---------- scene 4: write, correct, score ---------- */
  step("Write, correct, score: five captions per clip",
    "AMT workers hear audio only; sanitization removes entities and speech; N = 4,981 survive.",
    function (g) {
      var boxes = [
        ["1 · Write", ["Ncp annotators", "audio only — no video", "8–20 words each"]],
        ["2 · Correct", ["different annotators", "grammar, typos, rephrase", "pool doubles → 2Ncp"]],
        ["3 · Score", ["3 raters, 1–4 scale", "accuracy + fluency", "keep top 5 per clip"]]
      ];
      var stageG = [];
      for (var b = 0; b < 3; b++) {
        var bp = panel(g, 45 + b * 300, 120, 270, 150, { title: boxes[b][0] });
        var els = [bp];
        for (var r = 0; r < 3; r++)
          els.push(TX(bp, 45 + b * 300 + 22, 190 + r * 28, boxes[b][1][r], { "font-size": 13.5, fill: C.ink }));
        stageG.push(els);
      }
      var a1 = sarr(g, 318, 195, 342, 195, C.teal, 2.5);
      var a2 = sarr(g, 618, 195, 642, 195, C.teal, 2.5);
      var sp = panel(g, 45, 300, 870, 155, { title: "sanitize, then fix the vocabulary (Sect. 2.2)" });
      var chips = [
        ["✂ contractions & hyphenation", 65, 362],
        ["✂ named entities ('Windex')", 380, 362],
        ["✂ speech content ('French')", 65, 414],
        ["hapax: a word seen once → synonym", 380, 414]
      ];
      var chipEls = [];
      for (var c = 0; c < chips.length; c++) {
        var cg = S("g", {}, sp);
        S("rect", { x: chips[c][1], y: chips[c][2], width: 290, height: 36, rx: 8,
          fill: "#1b2530", stroke: C.line, "stroke-width": 1.5 }, cg);
        TX(cg, chips[c][1] + 14, chips[c][2] + 24, chips[c][0], { "font-size": 13, fill: C.ink });
        chipEls.push(cg);
      }
      var stats = S("g", {}, sp);
      TX(stats, 810, 380, "N = 4,981", { "text-anchor": "middle", "font-size": 21, "font-weight": 800, fill: C.teal });
      TX(stats, 810, 406, "samples · 24,905 captions", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          for (var b = 0; b < 3; b++) {
            var e = ease((t - 0.05 - b * 0.16) / 0.16);
            for (var i = 0; i < stageG[b].length; i++) stageG[b][i].setAttribute("opacity", e);
          }
          a1.grow(clamp((t - 0.2) / 0.1, 0, 1));
          a2.grow(clamp((t - 0.36) / 0.1, 0, 1));
          sp.setAttribute("opacity", ease((t - 0.5) / 0.14));
          for (var c = 0; c < chipEls.length; c++)
            chipEls[c].setAttribute("opacity", ease((t - 0.58 - c * 0.07) / 0.12));
          stats.setAttribute("opacity", ease((t - 0.86) / 0.12));
        }
      };
    });  /* ---------- scene 5: splits chosen by score ---------- */
  step("Splits chosen by score, not luck",
    "Eqs. 1–2: per-word tolerance δ; Γ weights deviations so rare words count more.",
    function (g) {
      var lp = panel(g, 50, 120, 420, 330, { title: "60 / 20 / 20 for every word" });
      var rows = [
        ["development", 216, C.teal, "≈ 0.6 · f"],
        ["evaluation", 72, C.orange, "≈ 0.2 · f"],
        ["testing", 72, C.blue, "≈ 0.2 · f"]
      ];
      var bars = [];
      for (var i = 0; i < 3; i++) {
        var y = 185 + i * 78;
        TX(lp, 74, y - 10, rows[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
        var bg = S("rect", { x: 74, y: y, width: 360, height: 26, rx: 5, fill: "#1b2530" }, lp);
        var bar = S("rect", { x: 74, y: y, width: 0, height: 26, rx: 5, fill: rows[i][2], opacity: 0.9 }, lp);
        bar._w = rows[i][1];
        var lbl = TX(lp, 74 + 360 - 8, y + 18, rows[i][3], { "text-anchor": "end", "font-size": 12.5, fill: C.bg, "font-weight": 700, opacity: 0 });
        bars.push([bar, lbl, bg]);
      }
      TX(lp, 260, 425, "shares of one word's total count f", { "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
      var rp = panel(g, 500, 120, 420, 330, { title: "search: score every candidate" });
      var steps = [
        "2,000 draws of 60/40 (iterative stratification)",
        "reject draws where a word sits in one split",
        "keep top 50 by tolerance count (Eq. 1)",
        "keep the best 50; each 40% → 20/20, 1,000 times → 50,000 sets"
      ];
      var stepEls = [];
      for (var s = 0; s < 4; s++) {
        var sg = S("g", {}, rp);
        TX(sg, 522, 172 + s * 32, String(s + 1), { "font-size": 14, "font-weight": 700, fill: C.orange });
        TX(sg, 546, 172 + s * 32, steps[s], { "font-size": 13, fill: C.ink });
        stepEls.push(sg);
      }
      var gEq = TX(rp, 522, 320, "Γ = Σ α|f − f_ideal| − δ   →  pick min", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      var fin = S("g", {}, rp);
      S("rect", { x: 522, y: 348, width: 376, height: 76, rx: 8, fill: "#1b2530", stroke: C.teal, "stroke-width": 1.5 }, fin);
      TX(fin, 710, 380, "final: 2,893 / 1,045 / 1,043", { "text-anchor": "middle", "font-size": 16, "font-weight": 800, fill: C.teal });
      TX(fin, 710, 404, "samples in dev / eval / test", { "text-anchor": "middle", "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          lp.setAttribute("opacity", ease(t / 0.1));
          for (var i = 0; i < 3; i++) {
            var e = ease((t - 0.08 - i * 0.12) / 0.16);
            bars[i][0].setAttribute("width", bars[i][0]._w * e);
            bars[i][1].setAttribute("opacity", e > 0.8 ? 1 : 0);
          }
          for (var s = 0; s < 4; s++)
            stepEls[s].setAttribute("opacity", ease((t - 0.3 - s * 0.1) / 0.12));
          gEq.setAttribute("opacity", ease((t - 0.72) / 0.12));
          fin.setAttribute("opacity", ease((t - 0.82) / 0.14));
        }
      };
    });

  /* ---------- scene 6: headline result ---------- */
  step("Headline: BLEU1 0.42 on both splits",
    "Table 1: the GRU encoder–decoder baseline; content words survive, grammar does not.",
    function (g) {
      var tp = panel(g, 50, 120, 520, 250, { title: "Table 1 — baseline scores" });
      var cols = ["Split", "B1", "B2", "B3", "B4", "C", "M", "R"];
      var cx = [70, 225, 275, 325, 375, 435, 495, 545];
      var headEls = [];
      for (var c = 0; c < cols.length; c++)
        headEls.push(TX(tp, cx[c], 172, cols[c], { "font-size": 13.5, "font-weight": 700, fill: C.sub }));
      var data = [
        ["Evaluation", "0.42", "0.14", "0.06", "0.02", "0.10", "0.09", "0.27"],
        ["Testing", "0.42", "0.14", "0.05", "0.02", "0.09", "0.08", "0.26"]
      ];
      var rowEls = [];
      for (var r = 0; r < 2; r++) {
        var rg = S("g", {}, tp);
        for (var c2 = 0; c2 < cols.length; c2++)
          TX(rg, cx[c2], 212 + r * 38, data[r][c2], { "font-size": 15, fill: c2 === 0 ? C.ink : C.teal, "font-weight": c2 === 0 ? 700 : 400 });
        rowEls.push(rg);
      }
      S("line", { x1: 70, y1: 262, x2: 550, y2: 262, stroke: C.line, "stroke-width": 1 }, tp);
      var hl = TX(tp, 310, 320, "BLEU1 0.42 — near-identical on both splits", { "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: C.teal });
      TX(tp, 310, 350, "Bn = BLEU-n · C = CIDEr · M = METEOR · R = ROUGE-L", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var op = panel(g, 600, 120, 320, 250, { title: "what the baseline learns" });
      var outs = [
        ["system", C.red, ["water is running into a", "container into a"]],
        ["reference", C.teal, ["water pouring into a container", "with water in it already"]]
      ];
      var outEls = [];
      for (var o = 0; o < 2; o++) {
        var og = S("g", {}, op);
        S("rect", { x: 620, y: 170 + o * 96, width: 280, height: 76, rx: 8, fill: "#1b2530", stroke: outs[o][1], "stroke-width": 1.5 }, og);
        TX(og, 636, 194 + o * 96, outs[o][0], { "font-size": 12.5, "font-weight": 700, fill: outs[o][1] });
        TX(og, 636, 218 + o * 96, outs[o][2][0], { "font-size": 12.5, fill: C.ink });
        TX(og, 636, 236 + o * 96, outs[o][2][1], { "font-size": 12.5, fill: C.ink });
        outEls.push(og);
      }
      var band = S("g", {}, g);
      S("rect", { x: 50, y: 396, width: 870, height: 62, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, band);
      TX(band, 485, 434, "content words survive; grammar and word order do not → later models add language priors",
        { "text-anchor": "middle", "font-size": 15.5, fill: C.ink });
      return {
        update: function (t) {
          tp.setAttribute("opacity", ease(t / 0.1));
          for (var c = 0; c < headEls.length; c++)
            headEls[c].setAttribute("opacity", ease((t - 0.06 - c * 0.03) / 0.1));
          for (var r = 0; r < 2; r++)
            rowEls[r].setAttribute("opacity", ease((t - 0.25 - r * 0.14) / 0.14));
          hl.setAttribute("opacity", ease((t - 0.55) / 0.14));
          for (var o = 0; o < 2; o++)
            outEls[o].setAttribute("opacity", ease((t - 0.4 - o * 0.16) / 0.16));
          band.setAttribute("opacity", ease((t - 0.8) / 0.16));
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Clotho (ICASSP 2020)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Drossos, Lipping & Virtanen: 4,981 sounds, five human captions each — and splits chosen by score", { "font-size": 17, fill: C.sub });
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
      b.textContent = label;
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