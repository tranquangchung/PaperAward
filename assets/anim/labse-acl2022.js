/* Language-agnostic BERT Sentence Embedding (ACL 2022, Feng et al., Google).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/labse-acl2022.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", pink: "#f472b6"
  };

  function arrow(g, x1, y1, x2, y2, color, w) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": w || 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("path", {
      d: "M" + x2 + " " + y2 +
         "L" + (x2 - ah * Math.cos(ang - 0.42)) + " " + (y2 - ah * Math.sin(ang - 0.42)) +
         "L" + (x2 - ah * Math.cos(ang + 0.42)) + " " + (y2 - ah * Math.sin(ang + 0.42)) + "Z",
      fill: color || C.dim, stroke: "none"
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#151c25", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  /* draw colored text segments in a row; returns end x */
  function seg(parent, x, y, parts, size) {
    var cx = x, i, el, w, txt;
    for (i = 0; i < parts.length; i++) {
      txt = parts[i][0];
      if (txt.charAt(0) === " ") txt = "\u00a0" + txt.slice(1);
      if (txt.charAt(txt.length - 1) === " ") txt = txt.slice(0, -1) + "\u00a0";
      el = TX(parent, cx, y, txt, { "font-size": size || 15, fill: parts[i][1] });
      w = 0;
      try { w = el.getComputedTextLength(); } catch (e) { w = 0; }
      cx += (w || txt.length * (size || 15) * 0.5);
    }
    return cx;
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — shared dual encoder, translation ranking ============ */
  step("One BERT encodes the source and the target sentence; the true translation must score higher than every other sentence in the batch. Scores shown are illustrative.",
    "dual encoder translation ranking \u00b7 shared 12-layer BERT \u00b7 [CLS] + L2-norm, score = 10\u00b7cos \u2014 \u00a72.1",
    function (g) {
      var anim = [], i;
      function fade(el, d) { anim.push([el, d]); return el; }

      /* sentence boxes */
      var rows = [
        { y: 124, c: C.teal, fill: "#12271f", lab: "source \u00b7 English", txt: "I love machine learning.", tf: 15 },
        { y: 204, c: C.purple, fill: "#1d1527", lab: "target \u00b7 French", txt: "J\u2019aime l\u2019apprentissage auto.", tf: 13.5 },
        { y: 296, c: C.red, fill: "#2a1520", lab: "not a translation", txt: "Le ciel est bleu.", tf: 15 }
      ];
      for (i = 0; i < rows.length; i++) {
        (function (r, idx) {
          var grp = S("g", null, g);
          box(grp, 40, r.y, 250, 58, r.c, r.fill);
          TX(grp, 56, r.y + 22, r.lab, { "font-size": 12, fill: C.dim });
          TX(grp, 56, r.y + 46, r.txt, { "font-size": r.tf, fill: C.ink });
          arrow(grp, 290, r.y + 29, 346, r.y + 29, r.c);
          fade(grp, idx * 0.25);
        })(rows[i], i);
      }

      /* shared encoders */
      var encY = [121, 201, 293];
      for (i = 0; i < 3; i++) {
        var eg = S("g", null, g);
        box(eg, 350, encY[i], 190, 64, C.pink);
        TX(eg, 445, encY[i] + 27, "12-layer BERT", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(eg, 445, encY[i] + 49, "[CLS] \u2192 768-d, L2-norm", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        fade(eg, 0.35 + i * 0.15);
      }
      var sg = S("g", null, g);
      arrow(sg, 560, 153, 560, 229, C.dim, 1.5);
      arrow(sg, 560, 233, 560, 157, C.dim, 1.5);
      arrow(sg, 560, 237, 560, 319, C.dim, 1.5);
      arrow(sg, 560, 323, 560, 241, C.dim, 1.5);
      TX(sg, 445, 384, "the same encoder for every language", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      fade(sg, 0.8);

      /* score panel */
      var pg = S("g", null, g);
      box(pg, 600, 121, 320, 244, C.line);
      TX(pg, 616, 150, "translation ranking", { "font-size": 14, "font-weight": 700, fill: C.ink });
      seg(pg, 616, 180, [["score(a, p) = ", C.sub], ["10 \u00b7 cos(u, v)", C.teal]], 15);
      TX(pg, 616, 214, "en \u2192 fr \u00b7 true translation", { "font-size": 13, fill: C.sub });
      S("rect", { x: 616, y: 224, width: 288, height: 14, rx: 4, fill: C.line }, pg);
      var bar1 = S("rect", { x: 616, y: 224, width: 0, height: 14, rx: 4, fill: C.teal }, pg);
      TX(pg, 904, 216, "0.92", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      TX(pg, 616, 268, "en \u2192 fr vs another sentence", { "font-size": 13, fill: C.sub });
      S("rect", { x: 616, y: 278, width: 288, height: 14, rx: 4, fill: C.line }, pg);
      var bar2 = S("rect", { x: 616, y: 278, width: 0, height: 14, rx: 4, fill: C.red }, pg);
      TX(pg, 904, 270, "0.21", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "end" });
      TX(pg, 616, 322, "the true pair must top all 4,096 batch rows", { "font-size": 12, fill: C.dim });
      TX(pg, 616, 342, "scores illustrative", { "font-size": 12, fill: C.dim });
      fade(pg, 0.6);

      var counters = makeCounters(g, [
        { x: 240, c: C.teal, label: "languages in one space" },
        { x: 480, c: C.blue, label: "batch size (sentences)" },
        { x: 720, c: C.purple, label: "sentence vector dim" }
      ]);

      return {
        update: function (t) {
          for (var i = 0; i < anim.length; i++) anim[i][0].setAttribute("opacity", clamp(t * 3 - anim[i][1], 0, 1));
          bar1.setAttribute("width", 288 * 0.92 * ease(clamp(t * 2 - 0.8, 0, 1)));
          bar2.setAttribute("width", 288 * 0.21 * ease(clamp(t * 2 - 1, 0, 1)));
          counters.set([String(Math.round(109 * ease(clamp(t * 2.6 - 0.4, 0, 1)))),
                       fmt(4096 * ease(clamp(t * 2.6 - 0.55, 0, 1))),
                       fmt(768 * ease(clamp(t * 2.6 - 0.7, 0, 1)))]);
        }
      };
    });

  /* ============ scene 2 — mined data: CommonCrawl to 6B pairs ============ */
  step("Parallel data is mined from CommonCrawl, scored by a contrastive data-selection model, capped per language pair, and grown to 6 billion pairs. A separate 17B monolingual set drives customized pre-training.",
    "mined corpus \u00b7 CDS threshold keeps pairs 80% rated GOOD \u00b7 cap 100M per pair \u2014 \u00a73.1",
    function (g) {
      var anim = [], i;
      function fade(el, d) { anim.push([el, d]); return el; }

      TX(g, 40, 128, "mining 6B translation pairs from the web", { "font-size": 17, "font-weight": 700, fill: C.ink });

      var st1 = S("g", null, g);
      box(st1, 40, 158, 196, 124, C.line);
      TX(st1, 138, 192, "CommonCrawl +", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(st1, 138, 212, "Wikipedia", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(st1, 138, 240, "web sentences", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(st1, 138, 262, "17B monolingual", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      fade(st1, 0);

      fade(arrow(g, 236, 220, 276, 220, C.teal), 0.2);

      var st2 = S("g", null, g);
      box(st2, 280, 170, 176, 100, C.blue);
      TX(st2, 368, 200, "CDS filter", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(st2, 368, 222, "score each pair", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(st2, 368, 246, "80% rated GOOD", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      fade(st2, 0.35);

      fade(arrow(g, 456, 220, 496, 220, C.teal), 0.55);

      var st3 = S("g", null, g);
      box(st3, 500, 182, 168, 76, C.purple);
      TX(st3, 584, 210, "cap 100M", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(st3, 584, 234, "per language pair", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      fade(st3, 0.7);

      fade(arrow(g, 668, 220, 708, 220, C.teal), 0.9);

      var st4 = S("g", null, g);
      box(st4, 712, 188, 208, 64, C.teal, "#12271f");
      TX(st4, 816, 214, "6B translation pairs", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(st4, 816, 236, "final training corpus", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      fade(st4, 1.05);

      var c1 = S("g", null, g);
      box(c1, 40, 326, 430, 76, C.line);
      TX(c1, 56, 352, "customized pre-training", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(c1, 56, 374, "17B monolingual sentences \u00b7 MLM + TLM", { "font-size": 13, fill: C.sub });
      TX(c1, 56, 394, "needs no parallel data", { "font-size": 12, fill: C.dim });
      fade(c1, 0.5);

      var c2 = S("g", null, g);
      box(c2, 490, 326, 430, 76, C.line);
      TX(c2, 506, 352, "training setup", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(c2, 506, 374, "32 TPU v3 cores \u00b7 batch 4096 \u00b7 128 tokens", { "font-size": 13, fill: C.sub });
      TX(c2, 506, 394, "AdamW \u00b7 lr 1e-3 \u00b7 50k steps with pre-training", { "font-size": 12, fill: C.dim });
      fade(c2, 0.65);

      var counters = makeCounters(g, [
        { x: 240, c: C.teal, label: "translation pairs mined" },
        { x: 480, c: C.blue, label: "monolingual sentences" },
        { x: 720, c: C.purple, label: "max pairs per language pair" }
      ]);

      return {
        update: function (t) {
          for (var i = 0; i < anim.length; i++) anim[i][0].setAttribute("opacity", clamp(t * 3 - anim[i][1], 0, 1));
          counters.set([fmt(6 * ease(clamp(t * 1.8 - 0.9, 0, 1))) + "B",
                       fmt(17 * ease(clamp(t * 1.8 - 0.6, 0, 1))) + "B",
                       fmt(100 * ease(clamp(t * 1.8 - 0.75, 0, 1))) + "M"]);
        }
      };
    });
  /* ============ scene 3 — additive margin softmax, the ablation ============ */
  step("Adding the margin m to positive pairs lifts UN average P@1 from 66.7 to 86.9. Customized pre-training and vocabulary push LaBSE to 89.5 — m = 0.3 works best.",
    "additive margin softmax \u00b7 Table 1 ablation \u00b7 best margin m = 0.3 \u2014 \u00a72.2, \u00a76.1",
    function (g) {
      TX(g, 40, 116, "additive margin softmax \u2014 UN avg P@1", { "font-size": 16, "font-weight": 700, fill: C.ink });
      seg(g, 40, 144, [["L = \u2212log exp(", C.sub], ["s(a,p)\u2212m", C.teal], [") / (exp(s(a,p)\u2212m) + \u03a3 exp(s(a,n)))", C.sub]], 15);
      TX(g, 40, 172, "m is subtracted from the positive score \u2014 positives must separate further", { "font-size": 13, fill: C.dim });

      /* ablation bars */
      var bars = [
        { lab: "Base", v: 66.7, c: C.red, x: 130 },
        { lab: "+AMS", v: 86.9, c: C.blue, x: 240 },
        { lab: "+AMS \u00b7 PT", v: 87.9, c: C.purple, x: 350 },
        { lab: "LaBSE", v: 89.5, c: C.teal, x: 460 }
      ];
      var base = 380, px = 6, off = 60, rects = [], vts = [];
      for (var i = 0; i < bars.length; i++) {
        var r = bars[i];
        rects.push(S("rect", { x: r.x - 32, y: base, width: 64, height: 0, rx: 4, fill: r.c }, g));
        vts.push(TX(g, r.x, base - 10, "", { "font-size": 13, "font-weight": 700, fill: r.c, "text-anchor": "middle" }));
        TX(g, r.x, 402, r.lab, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 66, y1: base, x2: 522, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);

      /* what the margin does */
      var cg = S("g", null, g);
      box(cg, 560, 150, 360, 190, C.line);
      TX(cg, 576, 180, "what the margin does", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(cg, 576, 206, "a harder training target: the gap", { "font-size": 13, fill: C.sub });
      TX(cg, 576, 226, "between positives and negatives", { "font-size": 13, fill: C.sub });
      TX(cg, 576, 246, "must grow before the softmax", { "font-size": 13, fill: C.sub });
      TX(cg, 576, 278, "m = 0.3 works best on UN retrieval", { "font-size": 13, "font-weight": 700, fill: C.teal });
      TX(cg, 576, 306, "AMS alone: 66.7 \u2192 86.9 UN avg P@1", { "font-size": 12.5, fill: C.dim });
      TX(cg, 576, 328, "pre-training adds a further point", { "font-size": 12.5, fill: C.dim });

      var counters = makeCounters(g, [
        { x: 240, c: C.blue, label: "UN avg from AMS alone" },
        { x: 480, c: C.teal, label: "UN avg \u00b7 LaBSE" },
        { x: 720, c: C.orange, label: "best margin value" }
      ]);

      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp(t * 2.2 - i * 0.3, 0, 1));
            var h = (bars[i].v - off) * px * e;
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", base - h);
            vts[i].textContent = (bars[i].v * e).toFixed(1);
            vts[i].setAttribute("y", base - h - 10);
          }
          counters.set([(86.9 * ease(clamp(t * 1.8 - 0.4, 0, 1))).toFixed(1),
                       (89.5 * ease(clamp(t * 1.8 - 0.55, 0, 1))).toFixed(1),
                       (0.3 * ease(clamp(t * 1.8 - 0.7, 0, 1))).toFixed(1)]);
        }
      };
    });

  /* ============ scene 4 — cross-TPU negative sampling ============ */
  step("A single core can only hold a small batch — 127 negatives per sentence. Sharing the score matrix across all 32 TPU cores lifts that to 4,095 negatives.",
    "cross-accelerator negative sampling \u00b7 4096 \u00f7 32 cores = 128 local \u2014 \u00a73.3",
    function (g) {
      var anim = [], i, j;
      function fade(el, d) { anim.push([el, d]); return el; }

      TX(g, 40, 128, "one core \u00b7 local batch 128", { "font-size": 16, "font-weight": 700, fill: C.ink });

      function grid(x0, y0, negFill) {
        var cs = 26, cells = [];
        for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
          var isDiag = i === j;
          cells.push(S("rect", {
            x: x0 + j * cs, y: y0 + i * cs, width: 22, height: 22, rx: 4,
            fill: isDiag ? C.teal : negFill, stroke: isDiag ? "none" : C.line, "stroke-width": 1
          }, g));
          fade(cells[cells.length - 1], (i + j) * 0.015);
        }
        return cells;
      }
      grid(56, 148, "#1a2430");
      TX(g, 40, 336, "each sentence sees only 127 negatives", { "font-size": 13, fill: C.sub });
      TX(g, 40, 356, "memory limits the per-core batch", { "font-size": 12, fill: C.dim });

      fade(arrow(g, 232, 240, 312, 240, C.teal, 2.5), 0.5);
      TX(g, 272, 214, "\u00d732 TPU cores", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });

      TX(g, 360, 128, "32 cores \u00b7 batch 4096", { "font-size": 16, "font-weight": 700, fill: C.ink });
      grid(360, 148, "#1c2a3d");
      grid(520, 148, "#1c2a3d");
      TX(g, 686, 244, "\u2026 \u00d730", { "font-size": 18, fill: C.dim });
      TX(g, 360, 336, "score matrix shared across all cores", { "font-size": 13, fill: C.sub });
      TX(g, 360, 356, "every off-diagonal cell is a negative", { "font-size": 12, fill: C.dim });

      /* legend */
      S("rect", { x: 764, y: 112, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 783, 123, "positive (diagonal)", { "font-size": 12.5, fill: C.sub });
      S("rect", { x: 764, y: 138, width: 13, height: 13, rx: 3, fill: "#1c2a3d", stroke: C.line }, g);
      TX(g, 783, 149, "negative \u2014 any core", { "font-size": 12.5, fill: C.sub });

      var counters = makeCounters(g, [
        { x: 240, c: C.red, label: "negatives \u00b7 one core" },
        { x: 480, c: C.teal, label: "negatives \u00b7 32 cores" },
        { x: 720, c: C.blue, label: "TPU v3 cores" }
      ]);

      return {
        update: function (t) {
          for (var i = 0; i < anim.length; i++) anim[i][0].setAttribute("opacity", clamp(t * 3 - anim[i][1], 0, 1));
          var e1 = ease(clamp(t * 1.8 - 0.4, 0, 1));
          var e2 = ease(clamp(t * 1.8 - 0.6, 0, 1));
          counters.set([String(Math.round(127 * e1)),
                       fmt(127 + (4095 - 127) * e2),
                       String(Math.round(32 * e2))]);
        }
      };
    });

  /* ============ scene 5 — pre-training efficiency ============ */
  step("Customized MLM + TLM pre-training on 17B monolingual sentences cuts fine-tuning from 500k steps to 50k — 80% less parallel data for the same quality.",
    "pre-training efficiency \u00b7 Table 1, Figure 5 \u2014 \u00a73.4, \u00a76.2",
    function (g) {
      TX(g, 40, 116, "fine-tuning steps to the same UN quality", { "font-size": 16, "font-weight": 700, fill: C.ink });

      TX(g, 40, 192, "from scratch", { "font-size": 14, fill: C.sub });
      var b1 = S("rect", { x: 170, y: 172, width: 0, height: 30, rx: 6, fill: C.red }, g);
      var v1 = TX(g, 176, 192, "", { "font-size": 13, "font-weight": 700, fill: C.red });

      TX(g, 40, 262, "with pre-training", { "font-size": 14, fill: C.sub });
      var b2 = S("rect", { x: 170, y: 242, width: 0, height: 30, rx: 6, fill: C.teal }, g);
      var v2 = TX(g, 176, 262, "", { "font-size": 13, "font-weight": 700, fill: C.teal });

      TX(g, 335, 316, "same UN quality \u2014 only 1/10 of the fine-tuning steps", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var cg = S("g", null, g);
      box(cg, 560, 140, 360, 172, C.line);
      TX(cg, 576, 170, "why so much less data?", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(cg, 576, 196, "MLM + TLM on 17B monolingual", { "font-size": 13, fill: C.sub });
      TX(cg, 576, 216, "sentences pre-aligns the two", { "font-size": 13, fill: C.sub });
      TX(cg, 576, 236, "language spaces with no parallel", { "font-size": 13, fill: C.sub });
      TX(cg, 576, 256, "data \u2014 fine-tuning starts ahead", { "font-size": 13, fill: C.sub });
      TX(cg, 576, 288, "80% less parallel data for equal results", { "font-size": 12.5, "font-weight": 700, fill: C.teal });

      var counters = makeCounters(g, [
        { x: 240, c: C.orange, label: "steps \u00b7 from scratch" },
        { x: 480, c: C.teal, label: "steps \u00b7 with pre-training" },
        { x: 720, c: C.purple, label: "less parallel data needed" }
      ]);

      return {
        update: function (t) {
          var e1 = ease(clamp(t * 2 - 0.2, 0, 1));
          var e2 = ease(clamp(t * 2 - 0.5, 0, 1));
          b1.setAttribute("width", 260 * e1);
          b2.setAttribute("width", 26 * e2);
          v1.setAttribute("x", 170 + 260 * e1 + 10);
          v2.setAttribute("x", 170 + 26 * e2 + 10);
          v1.textContent = Math.round(500 * e1) + "k steps";
          v2.textContent = Math.round(50 * e2) + "k steps";
          counters.set([Math.round(500 * e1) + "k", Math.round(50 * e2) + "k",
                       Math.round(80 * ease(clamp(t * 1.8 - 0.7, 0, 1))) + "%"]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("LaBSE tops Tatoeba bitext retrieval with 83.7% average accuracy versus 65.5% for LASER — and reaches 89.5 average P@1 on UN languages, released for 109+ languages.",
    "headline results \u00b7 Tables 1 & 4 \u2014 \u00a75",
    function (g) {
      TX(g, 40, 116, "Tatoeba bitext retrieval \u00b7 average accuracy", { "font-size": 16, "font-weight": 700, fill: C.ink });

      var rows = [
        { lab: "LASER", v: 65.5, c: C.dim, y: 162 },
        { lab: "LaBSE", v: 83.7, c: C.teal, y: 212 }
      ];
      var x0 = 250, px = 4.0, bars = [], vts = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 40, r.y + 20, r.lab, { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: x0, y: r.y, width: 0, height: 30, rx: 6, fill: r.c }, g));
        vts.push(TX(g, x0 + 10, r.y + 20, "", { "font-size": 13, "font-weight": 700, fill: r.c }));
      }
      var delta = TX(g, 40, 278, "+18.2 points over LASER", { "font-size": 14, "font-weight": 700, fill: C.teal });

      /* UN P@1 card */
      var cg = S("g", null, g);
      box(cg, 640, 132, 280, 190, C.line);
      TX(cg, 656, 160, "UN P@1 \u00b7 LaBSE", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var un = [
        { k: "es", v: 91.1 }, { k: "fr", v: 88.3 }, { k: "ru", v: 90.8 }, { k: "zh", v: 87.7 },
        { k: "avg", v: 89.5 }
      ];
      var ub = [], uv = [];
      for (i = 0; i < un.length; i++) {
        var u = un[i], yy = 184 + i * 26, bold = u.k === "avg";
        TX(cg, 656, yy, u.k, { "font-size": 12.5, fill: bold ? C.teal : C.sub, "font-weight": bold ? 700 : 400 });
        ub.push(S("rect", { x: 700, y: yy - 10, width: 0, height: 9, rx: 3, fill: bold ? C.teal : C.blue }, cg));
        uv.push(TX(cg, 862, yy, "", { "font-size": 12, fill: bold ? C.teal : C.sub, "font-weight": bold ? 700 : 400 }));
      }

      /* release banner */
      var bg2 = S("g", null, g);
      box(bg2, 40, 322, 560, 68, C.teal);
      TX(bg2, 56, 350, "released \u00b7 one shared model for 109+ languages", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(bg2, 56, 374, "tfhub.dev/google/LaBSE", { "font-size": 13, fill: C.dim });

      var counters = makeCounters(g, [
        { x: 240, c: C.teal, label: "Tatoeba avg \u00b7 LaBSE" },
        { x: 480, c: C.dim, label: "Tatoeba avg \u00b7 LASER" },
        { x: 720, c: C.purple, label: "languages released" }
      ]);

      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 2 - i * 0.25, 0, 1));
            bars[i].setAttribute("width", rows[i].v * px * e);
            vts[i].setAttribute("x", x0 + rows[i].v * px * e + 10);
            vts[i].textContent = (rows[i].v * e).toFixed(1);
          }
          delta.setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
          for (i = 0; i < un.length; i++) {
            var e2 = ease(clamp(t * 2 - 0.3 - i * 0.12, 0, 1));
            ub[i].setAttribute("width", (un[i].v - 85) * 18 * e2);
            uv[i].textContent = (un[i].v * e2).toFixed(1);
          }
          counters.set([(83.7 * ease(clamp(t * 1.8 - 0.4, 0, 1))).toFixed(1),
                       (65.5 * ease(clamp(t * 1.8 - 0.55, 0, 1))).toFixed(1),
                       String(Math.round(109 * ease(clamp(t * 1.8 - 0.7, 0, 1))))]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return null;
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;background:" + C.bg + ";border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.35)";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" }, null);
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    var titleTx = TX(svg, 40, 54, "Language-agnostic BERT Sentence Embedding", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "Feng et al. \u00b7 ACL 2022 \u2014 one shared dual encoder for 109 languages, trained on mined translation pairs", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      scenes.push(g);
    }

    /* control bar */
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0a0e13;border-top:1px solid " + C.line;
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:8px;border:1px solid " + C.line + ";background:#151c25;color:" + C.ink + ";font-size:15px;cursor:pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("Prev"), playB = btn("Pause"), nextB = btn("Next");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "margin-left:auto;color:" + C.dim + ";font-size:14px;white-space:nowrap";
    bar.appendChild(indTx);
    root.appendChild(bar);
    el.appendChild(root);

    var idx = 0, t = 1, playing = false, last = 0, raf = 0, cur = null;
    var qs = new URLSearchParams(location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= STEPS.length) { idx = stepN - 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    } else if (!stepN) playing = true;

    function show(i) {
      for (var j = 0; j < scenes.length; j++) scenes[j].setAttribute("display", j === i ? "inline" : "none");
      if (cur && cur.destroy) cur.destroy();
      var g = scenes[i];
      while (g.firstChild) g.removeChild(g.firstChild);
      var built = STEPS[i].build(g);
      cur = built;
      footTx.textContent = STEPS[i].footer;
      capTx.textContent = STEPS[i].caption;
      indTx.textContent = "step " + (i + 1) + " / " + STEPS.length;
      built.update(t);
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!playing) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (dt > 200) dt = 16;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
      cur.update(Math.min(t, 1));
    }

    prevB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + STEPS.length - 1) % STEPS.length; t = 0; show(idx); };
    nextB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + 1) % STEPS.length; t = 0; show(idx); };
    playB.onclick = function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
    };

    show(idx);
    last = 0;
    raf = requestAnimationFrame(frame);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
    return root;
  }

  window.PaperAnim = { mount: mount };
})();
