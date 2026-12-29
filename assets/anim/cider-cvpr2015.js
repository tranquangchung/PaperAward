/* cider-cvpr2015.js — animation for "CIDEr: Consensus-based Image
   Description Evaluation" — Vedantam, Zitnick, Parikh — CVPR 2015.
   6 scenes: consensus -> triplet ground truth -> TF-IDF weights ->
   cosine averaging -> CIDEr-D hardening -> headline results. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }

  /* ================= Scene 1 — consensus target ================= */
  step("Step 1: Fifty people describe the same image, and only some sentences capture the consensus. The metric's job is to reward captions that agree with that consensus, not with any single reference.",
    "consensus, not one reference, is the target",
    function (g) {
      TX(g, 60, 122, "One image, fifty humans — which caption counts?", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* image card */
      S("rect", { x: 60, y: 142, width: 190, height: 128, rx: 8, fill: "#171d26", stroke: C.blue, "stroke-width": 1.4 }, g);
      TX(g, 155, 200, "photo", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 155, 218, "man riding a horse", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, 155, 234, "in a field", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* sentences */
      var rows = [
        ["A man is riding a horse in a field.", true],
        ["A person rides a brown horse outdoors.", true],
        ["A man on a horse, in open country.", true],
        ["The horse jumps over a hurdle.", false],
        ["Mike is sad that he must leave.", false]
      ];
      var els = [];
      for (var i = 0; i < rows.length; i++) {
        var ry = 152 + i * 26;
        var grp = S("g", { opacity: 0 }, g);
        S("circle", { cx: 282, cy: ry - 4, r: 4, fill: rows[i][1] ? C.teal : C.grey }, grp);
        TX(grp, 296, ry, rows[i][0], { "font-size": 12.5, "font-weight": rows[i][1] ? 700 : 400, fill: rows[i][1] ? C.ink : C.dim });
        els.push(grp);
      }
      TX(g, 282, 292, "bold = consensus descriptions (as in Figure 1)", { "font-size": 10.5, fill: C.dim });
      /* left vs one reference */
      S("rect", { x: 60, y: 310, width: 840, height: 64, rx: 8, fill: "#141a22", stroke: C.line }, g);
      TX(g, 76, 334, "Score against ONE reference and you miss the other 49 opinions;", { "font-size": 12.5, fill: C.sub });
      TX(g, 76, 354, "score against all 50 and the caption that agrees with most humans wins.", { "font-size": 12.5, fill: C.sub });
      strip(g, 400, "PASCAL-50S: 1,000 images x 50 sentences   |   ABSTRACT-50S: 500 images x 50 sentences", C.line);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            var lt = clamp((t - 0.08 * i) * 6, 0, 1);
            els[i].setAttribute("opacity", ease(lt));
          }
        }
      };
    });

  /* ================= Scene 2 — triplet ground truth ================= */
  step("Step 2: Ground truth comes from triplets: reference A anchors the comparison and workers pick which candidate, B or C, is more similar to A. Three judgments per triplet, majority vote.",
    "triplet comparisons -> majority-vote winners",
    function (g) {
      TX(g, 60, 122, "Triplet annotation (Figure 2): compare, do not rate", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* A */
      S("rect", { x: 60, y: 150, width: 210, height: 96, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 165, 172, "Reference A", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 165, 194, "A bald eagle sits", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 165, 210, "on a perch.", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      TX(g, 165, 232, "any of R1..R50", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      /* B and C */
      S("rect", { x: 320, y: 140, width: 250, height: 52, rx: 8, fill: "#171d26", stroke: C.blue }, g);
      TX(g, 332, 160, "B: An eagle is perched", { "font-size": 11.5, fill: C.ink });
      TX(g, 332, 176, "    among trees.", { "font-size": 11.5, fill: C.ink });
      S("rect", { x: 320, y: 202, width: 250, height: 52, rx: 8, fill: "#171d26", stroke: C.blue }, g);
      TX(g, 332, 222, "C: A picture of a bald eagle", { "font-size": 11.5, fill: C.ink });
      TX(g, 332, 238, "    on a rope stem.", { "font-size": 11.5, fill: C.ink });
      arrowHead(284, 176, "r", C.sub, g);
      arrowHead(284, 228, "r", C.sub, g);
      /* judgments */
      TX(g, 620, 152, "Amazon Mechanical Turk:", { "font-size": 11.5, fill: C.sub });
      TX(g, 620, 170, "3 judgments per triplet", { "font-size": 11.5, fill: C.sub });
      var dots = [];
      for (var i = 0; i < 3; i++) {
        dots.push(S("circle", { cx: 630 + i * 26, cy: 190, r: 8, fill: C.grey }, g));
      }
      TX(g, 716, 195, "2 of 3 pick B", { "font-size": 11.5, fill: C.dim });
      var win = S("g", { opacity: 0 }, g);
      S("rect", { x: 612, y: 210, width: 150, height: 40, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, win);
      TX(win, 687, 235, "B wins the triplet", { "font-size": 11.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      /* flow note */
      S("rect", { x: 60, y: 286, width: 840, height: 64, rx: 8, fill: "#141a22", stroke: C.line }, g);
      TX(g, 76, 310, "Each candidate pair is matched against the reference sentences one by one to form triplets;", { "font-size": 12.5, fill: C.sub });
      TX(g, 76, 330, "a relative question is easier and more objective than an absolute similarity rating.", { "font-size": 12.5, fill: C.sub });
      strip(g, 392, "4,000 PASCAL-50S pairs (HC / HI / HM / MM)   +   400 ABSTRACT-50S pairs (HC / HI)", C.line);
      return {
        update: function (t) {
          for (var i = 0; i < dots.length; i++) {
            dots[i].setAttribute("fill", t > 0.25 + 0.15 * i ? C.teal : C.grey);
          }
          win.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)));
        }
      };
    });

  /* ================= Scene 3 — TF-IDF weights ================= */
  step("Step 3: Every n-gram gets a TF-IDF weight: frequent within the sentence but rare across images. Boilerplate like 'a man' is discounted; content words carry the score.",
    "g(w) = TF(w) x log( M / #images containing w )",
    function (g) {
      TX(g, 60, 122, "TF-IDF weighting of n-grams (Eq. 1)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* sentence + n-gram chips */
      S("rect", { x: 60, y: 140, width: 400, height: 34, rx: 6, fill: "#141a22", stroke: C.line }, g);
      TX(g, 72, 162, "a man rides a horse in a field", { "font-size": 13, fill: C.ink });
      var chips = ["man", "rides", "horse", "field", "a man", "rides a horse"];
      for (var i = 0; i < chips.length; i++) {
        var cx = 60 + (i % 3) * 140, cy = 192 + Math.floor(i / 3) * 30;
        S("rect", { x: cx, y: cy, width: 128, height: 24, rx: 5, fill: "#171d26", stroke: C.grey }, g);
        TX(g, cx + 64, cy + 16, chips[i], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      /* weight bars */
      TX(g, 520, 152, "weight g(w)  (illustrative)", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
      var bars = [
        ["a man", 0.18, C.grey, "in 900 images -> low IDF"],
        ["man", 0.42, C.orange, "in 700 images -> medium IDF"],
        ["horse", 0.86, C.teal, "in 120 images -> high IDF"],
        ["field", 0.64, C.teal, "in 260 images -> high IDF"]
      ];
      var rectEls = [];
      for (var j = 0; j < bars.length; j++) {
        var by = 168 + j * 44;
        TX(g, 520, by + 12, bars[j][0], { "font-size": 12, "font-weight": 700, fill: C.ink });
        S("rect", { x: 580, y: by, width: 260, height: 14, rx: 4, fill: "#171d26" }, g);
        rectEls.push(S("rect", { x: 580, y: by, width: 0, height: 14, rx: 4, fill: bars[j][2] }, g));
        TX(g, 580, by + 30, bars[j][3], { "font-size": 10, fill: C.dim });
      }
      S("rect", { x: 60, y: 268, width: 400, height: 88, rx: 8, fill: "#141a22", stroke: C.line }, g);
      TX(g, 76, 292, "TF: share of the sentence's n-gram mass", { "font-size": 12, fill: C.sub });
      TX(g, 76, 312, "IDF: log( M / #images whose references", { "font-size": 12, fill: C.sub });
      TX(g, 76, 330, "       contain w at least once )", { "font-size": 12, fill: C.sub });
      TX(g, 76, 350, "M = 1,000 PASCAL-50S images", { "font-size": 11, fill: C.dim });
      strip(g, 392, "typical of the sentence AND rare across images = high weight", C.line);
      return {
        update: function (t) {
          for (var j = 0; j < rectEls.length; j++) {
            var lt = ease(clamp((t - 0.1 - 0.12 * j) * 4, 0, 1));
            rectEls[j].setAttribute("width", 260 * bars[j][1] * lt);
          }
        }
      };
    });
  /* ================= Scene 4 — cosine averaging ================= */
  step("Step 4: Score = cosine between TF-IDF n-gram vectors, averaged over the m references and summed over n = 1..4. The average over references is what turns similarity into consensus.",
    "CIDEr = sum over n of (1/m) sum_i cos( g^n(c), g^n(S_i) )",
    function (g) {
      TX(g, 60, 122, "CIDEr: average the cosines, then sum over n (Eqs. 2-3)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* candidate */
      S("rect", { x: 60, y: 146, width: 250, height: 66, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 76, 170, "candidate c", { "font-size": 12, "font-weight": 700, fill: C.teal });
      TX(g, 76, 190, "TF-IDF n-gram vector g(c)", { "font-size": 11, fill: C.sub });
      /* references */
      var refs = [["S1", 0.91], ["S2", 0.84], ["S3", 0.88]];
      var cosEls = [];
      for (var i = 0; i < 3; i++) {
        var ry = 232 + i * 46;
        S("rect", { x: 60, y: ry, width: 250, height: 36, rx: 6, fill: "#141a22", stroke: C.blue }, g);
        TX(g, 76, ry + 23, "reference " + refs[i][0] + "  (of m = 50)", { "font-size": 11, fill: C.sub });
        arrowHead(322, ry + 18, "r", C.sub, g);
        var ce = TX(g, 344, ry + 23, "cos = " + refs[i][1].toFixed(2), { "font-size": 12, "font-weight": 700, fill: C.blue, opacity: 0 });
        cosEls.push(ce);
      }
      /* average + sum */
      var avg = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 232, width: 380, height: 82, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-width": 1.4 }, avg);
      TX(avg, 536, 258, "average over references  ->  CIDEr_n", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      TX(avg, 536, 280, "0.91 + 0.84 + 0.88  /  3   =  0.88", { "font-size": 12, fill: C.ink });
      TX(avg, 536, 300, "(shown for 3 refs; the papers use 50)", { "font-size": 10, fill: C.dim });
      var sum = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 330, width: 380, height: 62, rx: 8, fill: "#1c1726", stroke: C.purple, "stroke-width": 1.4 }, sum);
      TX(sum, 536, 354, "CIDEr = CIDEr_1 + ... + CIDEr_4", { "font-size": 12.5, "font-weight": 700, fill: C.purple });
      TX(sum, 536, 376, "uniform weights, N = 4", { "font-size": 11, fill: C.sub });
      S("rect", { x: 60, y: 396, width: 840, height: 44, rx: 8, fill: "#141a22", stroke: C.line }, g);
      TX(g, 76, 414, "A candidate missing n-grams of the references loses on every reference that has them:", { "font-size": 11.5, fill: C.sub });
      TX(g, 76, 432, "precision-only scores would ignore the omission - averaging over references keeps recall.", { "font-size": 11.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < cosEls.length; i++) {
            cosEls[i].setAttribute("opacity", ease(clamp((t - 0.1 - 0.12 * i) * 5, 0, 1)));
          }
          avg.setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)));
          sum.setAttribute("opacity", ease(clamp((t - 0.7) * 4, 0, 1)));
        }
      };
    });

  /* ================= Scene 5 — CIDEr-D hardening ================= */
  step("Step 5: CIDEr-D blocks gaming: no stemming, n-gram counts clipped to reference counts, and a Gaussian length penalty. Rankings survive the patches: Spearman 0.94 with plain CIDEr.",
    "CIDEr-D = clip + length penalty - stemming; the COCO server metric",
    function (g) {
      TX(g, 60, 122, "Three patches make the metric hard to game (Sec. 8)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var cards = [
        ["1  No stemming", ["'fished', 'fishing', 'fishes'", "stay three different words:", "correct forms are required."], C.blue],
        ["2  Clip counts", ["count = min(g^n(c), g^n(s))", "repeating a confident word", "past reference freq adds 0."], C.teal],
        ["3  Length penalty", ["exp( -(lc - ls)^2 / 2s^2 )", "Gaussian, s = 6, factor 10:", "padding shrinks the score."], C.orange]
      ];
      var els = [];
      for (var i = 0; i < 3; i++) {
        var cx = 60 + i * 290;
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: cx, y: 148, width: 270, height: 128, rx: 10, fill: "#141a22", stroke: cards[i][3], "stroke-width": 1.5 }, grp);
        TX(grp, cx + 16, 176, cards[i][0], { "font-size": 13.5, "font-weight": 700, fill: cards[i][3] });
        for (var j = 0; j < 3; j++) {
          TX(grp, cx + 16, 202 + j * 20, cards[i][1][j], { "font-size": 11, fill: C.sub });
        }
        els.push(grp);
      }
      S("rect", { x: 60, y: 296, width: 840, height: 62, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.2 }, g);
      TX(g, 76, 320, "Ranking fidelity kept: Spearman 0.94 between CIDEr and CIDEr-D;", { "font-size": 12.5, fill: C.ink });
      TX(g, 76, 340, "CIDEr-D ships inside the MS COCO captioning evaluation server.", { "font-size": 12.5, fill: C.ink });
      strip(g, 396, "stemming off + clipping + Gaussian length penalty = CIDEr-D", C.line);
      return {
        update: function (t) {
          for (var i = 0; i < els.length; i++) {
            els[i].setAttribute("opacity", ease(clamp((t - 0.08 - 0.18 * i) * 5, 0, 1)));
          }
        }
      };
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: CIDEr agrees with human triplet winners 84% of the time at 48 references, ahead of BLEU1 (76%) and ROUGE1 (74%), and ranks captioning systems exactly as humans do (Pearson 0.98).",
    "84% vs 74-76% for BLEU1/ROUGE1; humans themselves 90%",
    function (g) {
      TX(g, 60, 122, "Agreement with human triplet winners (%)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* chart 1: refs study */
      var ch1 = [
        ["BLEU1", 76, C.orange, "@5 refs"],
        ["ROUGE1", 74, C.red, "@5 refs"],
        ["CIDEr", 84, C.teal, "@48 refs"]
      ];
      var b1 = [];
      for (var i = 0; i < 3; i++) {
        var bx = 70 + i * 90;
        S("rect", { x: bx, y: 150, width: 56, height: 240, rx: 4, fill: "#171d26" }, g);
        b1.push(S("rect", { x: bx, y: 390, width: 56, height: 0, rx: 4, fill: ch1[i][2] }, g));
        TX(g, bx + 28, 408, ch1[i][0], { "font-size": 11.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, bx + 28, 424, ch1[i][3], { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, 140, "Fig. 3(b): more references help CIDEr", { "font-size": 11, fill: C.sub });
      /* chart 2: human vs machine */
      var ch2 = [
        ["Human", 90, C.grey],
        ["CIDEr", 82, C.teal]
      ];
      var b2 = [];
      for (var k = 0; k < 2; k++) {
        var hx = 380 + k * 90;
        S("rect", { x: hx, y: 150, width: 56, height: 240, rx: 4, fill: "#171d26" }, g);
        b2.push(S("rect", { x: hx, y: 390, width: 56, height: 0, rx: 4, fill: ch2[k][2] }, g));
        TX(g, hx + 28, 408, ch2[k][0], { "font-size": 11.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      TX(g, 370, 140, "Sec. 7.4: all pairs, 24 refs", { "font-size": 11, fill: C.sub });
      /* value labels */
      var vals = [];
      for (var v = 0; v < 3; v++) {
        vals.push(TX(g, 70 + v * 90 + 28, 380 - 2.4 * ch1[v][1], String(ch1[v][1]), { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      for (var w = 0; w < 2; w++) {
        vals.push(TX(g, 380 + w * 90 + 28, 380 - 2.4 * ch2[w][1], String(ch2[w][1]), { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      /* facts card */
      S("rect", { x: 590, y: 150, width: 310, height: 240, rx: 10, fill: "#141a22", stroke: C.line }, g);
      var facts = [
        "CIDEr best in 5 of 6 pair types",
        "(Table 1); METEOR wins only HM.",
        "",
        "Win-fraction ranking of 5 caption",
        "systems: Pearson 0.98 with humans",
        "(Fig. 4): midge > babytalk > video+",
        "> video > story for both.",
        "",
        "CIDEr-D: Spearman 0.94, on the",
        "MS COCO captioning server."
      ];
      for (var f = 0; f < facts.length; f++) {
        if (facts[f]) TX(g, 606, 178 + f * 22, facts[f], { "font-size": 11.5, fill: C.sub });
      }
      strip(g, 440, "consensus evaluation: the metric a caption is judged by, tuned against humans", C.line);
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            b1[i].setAttribute("height", 240 * (ch1[i][1] / 100) * ease(clamp((t - 0.05 - 0.1 * i) * 4, 0, 1)));
            b1[i].setAttribute("y", 390 - 240 * (ch1[i][1] / 100) * ease(clamp((t - 0.05 - 0.1 * i) * 4, 0, 1)));
          }
          for (var k = 0; k < 2; k++) {
            b2[k].setAttribute("height", 240 * (ch2[k][1] / 100) * ease(clamp((t - 0.3 - 0.1 * k) * 4, 0, 1)));
            b2[k].setAttribute("y", 390 - 240 * (ch2[k][1] / 100) * ease(clamp((t - 0.3 - 0.1 * k) * 4, 0, 1)));
          }
          for (var v = 0; v < vals.length; v++) {
            vals[v].setAttribute("opacity", ease(clamp((t - 0.5) * 4, 0, 1)));
          }
        }
      };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CIDEr: Consensus-based Image Description Evaluation", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Vedantam, Zitnick, Parikh — CVPR 2015 — TF-IDF n-gram agreement with 50 human references", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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