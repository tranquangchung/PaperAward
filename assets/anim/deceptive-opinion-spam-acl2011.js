/* DCGAN (arXiv 1511.06434, ICLR 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dcgan-iclr2016.js"></script>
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
  /* ============ scene 1 — manufacture the labels ============ */
  step("Step 1: pay crowdworkers to fabricate - deception that is true by construction.",
    "400 AMT HITs, one submission per Turker, $1 each, US workers with >=90% approval, ~14 days",
    function (g) {
      TX(g, 60, 126, "Manufacturing the deceptive half (Sec. 3.1)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var hit = S("g", {}, g);
      box(hit, 60, 150, 250, 140, C.blue, "");
      TX(hit, 185, 178, "AMT HIT - 400 posts", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(hit, 78, 206, "role-play: marketing employee", { "font-size": 12, fill: C.sub });
      TX(hit, 78, 226, "writing a positive hotel review", { "font-size": 12, fill: C.sub });
      TX(hit, 78, 246, "$1  |  max 30 min  |  US only", { "font-size": 12, fill: C.sub });
      TX(hit, 78, 266, ">=90% approval, 1 per Turker", { "font-size": 12, fill: C.sub });
      arrow(hit, 314, 220, 358, 220, C.blue);
      var coll = S("g", {}, g);
      coll.setAttribute("opacity", 0);
      box(coll, 362, 150, 230, 140, C.teal, "");
      TX(coll, 477, 178, "400 deceptive reviews", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(coll, 477, 206, "20 most popular", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(coll, 477, 224, "Chicago hotels", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(coll, 477, 250, "collected over ~14 days", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ev = S("g", {}, g);
      ev.setAttribute("opacity", 0);
      box(ev, 636, 150, 264, 140, C.orange, "");
      TX(ev, 768, 178, "They really fabricated:", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(ev, 654, 208, "mean length 115.75 words (s=61.3)", { "font-size": 12, fill: C.sub });
      TX(ev, 654, 228, "12% submitted in under 1 minute", { "font-size": 12, fill: C.sub });
      TX(ev, 654, 248, "fastest: 114 words in 5 seconds", { "font-size": 12, fill: C.sub });
      TX(ev, 654, 272, "imagination, not experience", { "font-size": 12, fill: C.dim });
      arrow(ev, 596, 220, 632, 220, C.orange);
      TX(g, 60, 330, "One submission per Turker means the same person can never", { "font-size": 13, fill: C.sub });
      TX(g, 60, 350, "appear in both classes - labels are clean by design.", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "fabricated reviews" },
        { x: 480, c: C.blue, label: "Chicago hotels covered" },
        { x: 720, c: C.orange, label: "mean length (words)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          hit.setAttribute("opacity", clamp(e * 4, 0, 1));
          coll.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          ev.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          ctr.set(["400", "20", "115.75"]);
        }
      };
    });

  /* ============ scene 2 — mine the truth, match lengths ============ */
  step("Step 2: mine real 5-star reviews, then sample so length cannot cheat.",
    "6,977 mined -> 4 filters -> 2,124 -> draw 400 from a log-normal fit to the fake lengths",
    function (g) {
      TX(g, 60, 126, "Manufacturing the truthful half (Sec. 3.2-3.3)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var src = S("g", {}, g);
      box(src, 60, 150, 170, 96, C.blue, "");
      TX(src, 145, 180, "5-star reviews", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(src, 145, 206, "6,977 mined", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(src, 145, 228, "same 20 hotels", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      arrow(src, 234, 198, 274, 198, C.blue);
      var fil = S("g", {}, g);
      fil.setAttribute("opacity", 0);
      box(fil, 278, 150, 250, 130, C.violet, "");
      TX(fil, 403, 176, "Filter contamination", { "font-size": 14, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(fil, 296, 200, "-3,130 not 5-star", { "font-size": 12, fill: C.sub });
      TX(fil, 296, 218, "-1,607 first-time authors", { "font-size": 12, fill: C.sub });
      TX(fil, 296, 236, "-75 shorter than 150 chars", { "font-size": 12, fill: C.sub });
      TX(fil, 296, 254, "-41 not English", { "font-size": 12, fill: C.sub });
      TX(fil, 296, 272, "-> 2,124 remain", { "font-size": 12, fill: C.violet, "font-weight": 700 });
      arrow(fil, 532, 198, 572, 198, C.violet);
      var smp = S("g", {}, g);
      smp.setAttribute("opacity", 0);
      box(smp, 576, 150, 324, 130, C.teal, "");
      TX(smp, 738, 176, "Balanced by construction", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(smp, 594, 200, "fit left-truncated log-normal to", { "font-size": 12, fill: C.sub });
      TX(smp, 594, 218, "deceptive lengths (R: GAMLSS);", { "font-size": 12, fill: C.sub });
      TX(smp, 594, 236, "draw 400 truthful from it, 20/hotel.", { "font-size": 12, fill: C.sub });
      TX(smp, 594, 260, "length is now uninformative -", { "font-size": 12, fill: C.dim });
      TX(smp, 594, 276, "the classifier must find real cues", { "font-size": 12, fill: C.dim });
      /* tiny matched-distribution sketch inside bottom band */
      var dist = S("g", {}, g);
      dist.setAttribute("opacity", 0);
      TX(dist, 60, 322, "400 truthful + 400 deceptive, same length distribution:", { "font-size": 13, fill: C.sub });
      var base = 388;
      for (var i = 0; i < 22; i++) {
        var h1 = 30 * Math.exp(-Math.pow(i - 7, 2) / 18) + 4;
        var h2 = 30 * Math.exp(-Math.pow(i - 9, 2) / 22) + 4;
        var b1 = S("rect", { x: 60 + i * 9, y: base - h1, width: 7, height: h1, fill: C.blue, opacity: 0.75 }, dist);
        var b2 = S("rect", { x: 60 + i * 9, y: base - h2, width: 7, height: h2, fill: C.orange, opacity: 0.45 }, dist);
      }
      TX(dist, 280, 384, "truthful (blue)", { "font-size": 11, fill: C.blue });
      TX(dist, 380, 384, "deceptive (orange)", { "font-size": 11, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 480, c: C.blue, label: "5-star reviews mined" },
        { x: 640, c: C.violet, label: "after filtering" },
        { x: 820, c: C.teal, label: "truthful reviews sampled" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          src.setAttribute("opacity", clamp(e * 4, 0, 1));
          fil.setAttribute("opacity", clamp(e * 4 - 1, 0, 1));
          smp.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
          dist.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
          ctr.set(["6,977", "2,124", "400"]);
        }
      };
    });

  /* ============ scene 3 — three feature sets ============ */
  step("Step 3: three hypotheses about what lies look like - all on the same 800 reviews.",
    "Same classifiers (NB + linear SVM, Eq. 1-3), same unit-length vectors, nested 5-fold CV over hotel-disjoint folds",
    function (g) {
      TX(g, 60, 126, "Three detection approaches (Sec. 4)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        { c: C.blue, t: "Genre identification - POSSVM", s: "POS-tag frequencies (Stanford Parser) + SVM", a: "73.0%" },
        { c: C.violet, t: "Psycholinguistic - LIWCSVM", s: "80 LIWC dictionary dimensions + SVM", a: "76.8%" },
        { c: C.teal, t: "Text categorization", s: "UNIGRAMS / BIGRAMS+ / TRIGRAMS+ -> NB & SVM", a: "87.6-89.8%" }
      ];
      var gs = [];
      for (var i = 0; i < 3; i++) {
        var r = rows[i];
        var y = 148 + i * 78;
        var rg = S("g", {}, g);
        rg.setAttribute("opacity", 0);
        box(rg, 60, y, 480, 64, r.c, "");
        TX(rg, 78, y + 26, r.t, { "font-size": 15, fill: r.c, "font-weight": 700 });
        TX(rg, 78, y + 48, r.s, { "font-size": 11, fill: C.dim });
        TX(rg, 524, y + 42, r.a, { "font-size": 19, fill: r.c, "font-weight": 800, "text-anchor": "end" });
        gs.push(rg);
      }
      var eqg = S("g", {}, g);
      eqg.setAttribute("opacity", 0);
      box(eqg, 580, 148, 320, 70, C.ink, "");
      TX(eqg, 740, 178, "y_hat = argmax_c Pr(x | y=c)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(eqg, 740, 202, "Eq. 2 - uniform prior on balanced data", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      box(eqg, 580, 232, 320, 70, C.ink, "");
      TX(eqg, 740, 262, "y_hat = sign(w . x + b)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(eqg, 740, 286, "Eq. 3 - linear SVM (SVMlight)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 392, "unit-length normalized vectors; test hotels unseen in every fold.", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "POSSVM accuracy" },
        { x: 480, c: C.violet, label: "LIWCSVM accuracy" },
        { x: 720, c: C.teal, label: "best: LIWC+BIGRAMS+ SVM" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          gs.forEach(function (rg, j) { rg.setAttribute("opacity", clamp(e * 4 - 1 - j * 0.7, 0, 1)); });
          eqg.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set(["73.0%", "76.8%", "89.8%"]);
        }
      };
    });
  /* ============ scene 4 — humans near chance ============ */
  step("Step 4: the human baseline - judges barely beat a coin flip (Table 2).",
    "160-opinion fold: 3 unpaid judges + 2 meta-judges; chance is 50%; Fleiss kappa = 0.11 (slight)",
    function (g) {
      TX(g, 60, 126, "Can people spot a fabricated review? (Sec. 3.4)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var data4 = [
        { t: "JUDGE 1", v: 61.9, c: C.blue },
        { t: "JUDGE 2", v: 56.9, c: C.blue },
        { t: "JUDGE 3", v: 53.1, c: C.blue },
        { t: "MAJORITY", v: 58.1, c: C.violet },
        { t: "SKEPTIC", v: 60.6, c: C.violet }
      ];
      var x0 = 80, bw = 60, gap = 30, top = 150, bh = 190;
      var axis = S("g", {}, g);
      arrow(axis, x0 - 20, top + bh, x0 + 5 * (bw + gap) + 10, top + bh, C.dim);
      /* chance line at 50% */
      var y50 = top + bh * (1 - 0.5);
      var ch = S("g", {}, g);
      ch.setAttribute("opacity", 0);
      arrow(ch, x0 - 20, y50, x0 + 5 * (bw + gap), y50, C.red);
      TX(ch, x0 + 5 * (bw + gap) + 16, y50 + 5, "chance 50%", { "font-size": 12, fill: C.red });
      var bars = [];
      for (var i = 0; i < 5; i++) {
        var d = data4[i];
        var bg = S("g", {}, g);
        var h = bh * (d.v / 100);
        var rect = S("rect", { x: x0 + i * (bw + gap), y: top + bh - h, width: bw, height: h, fill: d.c, opacity: 0.85, rx: 3 }, bg);
        var lab = TX(bg, x0 + i * (bw + gap) + bw / 2, top + bh - h - 10, d.v.toFixed(1) + "%", { "font-size": 15, fill: d.c, "text-anchor": "middle", "font-weight": 700 });
        TX(bg, x0 + i * (bw + gap) + bw / 2, top + bh + 24, d.t, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        bars.push({ rect: rect, lab: lab, h: h, y: top + bh - h });
      }
      var notes = S("g", {}, g);
      notes.setAttribute("opacity", 0);
      box(notes, 640, 150, 260, 130, C.orange, "");
      TX(notes, 658, 178, "Why so bad?", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(notes, 658, 202, "Fleiss kappa 0.11 - judges barely", { "font-size": 12, fill: C.sub });
      TX(notes, 658, 220, "agree with each other", { "font-size": 12, fill: C.sub });
      TX(notes, 658, 242, "JUDGE 2: only 18.8% deceptive recall", { "font-size": 12, fill: C.sub });
      TX(notes, 658, 260, "- truth bias, everything looks real", { "font-size": 12, fill: C.sub });
      TX(g, 640, 320, "Only JUDGE 1 beats chance significantly", { "font-size": 13, fill: C.sub });
      TX(g, 640, 340, "(binomial p = 0.003; others p = 0.10, 0.48).", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "best judge accuracy" },
        { x: 480, c: C.violet, label: "MAJORITY meta-judge" },
        { x: 720, c: C.orange, label: "Fleiss kappa" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ch.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          notes.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          bars.forEach(function (b, j) {
            var p = clamp(e * 3 - j * 0.25, 0, 1);
            var hh = b.h * p;
            b.rect.setAttribute("height", hh);
            b.rect.setAttribute("y", top + bh - hh);
            b.lab.setAttribute("y", top + bh - hh - 10);
            b.lab.setAttribute("opacity", p);
          });
          ctr.set(["61.9%", "58.1%", "0.11"]);
        }
      };
    });

  /* ============ scene 5 — headline: machines win big ============ */
  step("Step 5: the headline - n-gram text categorization wins by ~30 points (Table 3).",
    "Nested 5-fold CV, hotel-disjoint folds; LIWC+BIGRAMS+ 89.8% best; humans repeat from fold 1 for scale",
    function (g) {
      TX(g, 60, 126, "Results: what actually detects deception (Table 3)", { "font-size": 18, fill: C.ink, "font-weight": 800 });
      var rows = [
        { t: "SKEPTIC (human)", v: 60.6, c: C.dim },
        { t: "JUDGE 1 (human)", v: 61.9, c: C.dim },
        { t: "POSSVM", v: 73.0, c: C.blue },
        { t: "LIWCSVM", v: 76.8, c: C.violet },
        { t: "TRIGRAMS+ NB", v: 87.6, c: C.teal },
        { t: "BIGRAMS+ SVM", v: 89.6, c: C.teal },
        { t: "LIWC+BIGRAMS+ SVM", v: 89.8, c: C.orange }
      ];
      var x0 = 290, wmax = 560, lo = 50, hi = 95;
      var axis = S("g", {}, g);
      for (var a = 50; a <= 90; a += 10) {
        var ax = x0 + wmax * (a - lo) / (hi - lo);
        arrow(axis, ax, 140, ax, 148, C.dim);
        TX(axis, ax, 164, a + "%", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var y = 172 + i * 30;
        var bg = S("g", {}, g);
        TX(bg, x0 - 14, y + 15, r.t, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
        var wFull = wmax * (r.v - lo) / (hi - lo);
        var rect = S("rect", { x: x0, y: y, width: 0, height: 20, fill: r.c, opacity: r.c === C.dim ? 0.5 : 0.9, rx: 3 }, bg);
        var val = TX(bg, x0 + wFull + 10, y + 15, r.v.toFixed(1) + "%", { "font-size": 13, fill: r.c === C.dim ? C.dim : r.c, "font-weight": 700 });
        bars.push({ rect: rect, val: val, w: wFull });
      }
      TX(g, 60, 396, "n-gram systems beat genre/psych features by 14.6-16.6 points; LIWC adds nothing significant over BIGRAMS+ alone.", { "font-size": 13, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.orange, label: "best: LIWC+BIGRAMS+ SVM" },
        { x: 480, c: C.dim, label: "best human judge" },
        { x: 720, c: C.teal, label: "gap (percentage points)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bars.forEach(function (b, j) {
            var p = clamp(e * 3 - j * 0.18, 0, 1);
            b.rect.setAttribute("width", b.w * p);
            b.val.setAttribute("opacity", clamp(p * 2 - 1, 0, 1));
          });
          ctr.set(["89.8%", "61.9%", "+27.9"]);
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
    TX(svg, 40, 54, "Deceptive Opinion Spam, ACL 2011", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ott, Choi, Cardie & Hancock — pay for fakes, mine real; machines ~90%, humans near chance.",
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