/* MIML-RE: SENTENCE LABELS, TUPLE VETOES - animation.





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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }

  /* ---------- scene 1: the noise problem ---------- */
  step("Distant supervision aligns a database with text - and labels every aligned sentence.",
    "The relation expressed by any single sentence is unknown.", function (g) {
    var db = box(g, 40, 110, 250, 96, C.teal);
    txt(g, 56, 138, "DATABASE FACTS", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    txt(g, 56, 162, "BornIn(Obama, United States)", { "font-size": 14, fill: C.ink });
    txt(g, 56, 184, "EmployedBy(Obama, United States)", { "font-size": 14, fill: C.ink });
    var sents = [
      [370, 108, "44th and current President of the United States.", "expresses NEITHER"],
      [370, 152, "Obama was born in the United States ...", "BornIn"],
      [370, 196, "... meets with Chinese Vice President ...", "naive: EmployedBy"],
      [370, 240, "Obama ran for the US Senate in 2004.", "expresses NEITHER"]
    ];
    var rows = [];
    for (var i = 0; i < sents.length; i++) {
      var r = box(g, sents[i][0], sents[i][1], 400, 36, C.line);
      txt(g, sents[i][0] + 12, sents[i][1] + 23, '"' + sents[i][2] + '"', { "font-size": 13.5, fill: C.sub });
      var bad = sents[i][3].indexOf("NEITHER") >= 0;
      txt(g, 790, sents[i][1] + 23, sents[i][3], { "font-size": 13.5, fill: bad ? C.red : C.teal, "font-weight": 700 });
      rows.push([r, bad]);
    }
    var a1 = arrow(g, 292, 150, 366, 126, C.gray);
    var a2 = arrow(g, 292, 165, 366, 170, C.gray);
    var a3 = arrow(g, 292, 180, 366, 214, C.gray);
    var a4 = arrow(g, 292, 195, 366, 258, C.gray);
    txt(g, 300, 300, "every aligned sentence inherits the DB relation as its training label", { "font-size": 15, fill: C.orange });
    var st1 = txt(g, 40, 340, "up to 31% of Riedel mentions (39% of KBP org mentions) express no relation at all", { "font-size": 15, fill: C.ink });
    var st2 = txt(g, 40, 366, "7.5% of Riedel tuples carry more than one relation - supervision must be multi-label", { "font-size": 15, fill: C.ink });
    var st3 = txt(g, 40, 392, "the fix: treat each tuple as a bag of sentences with LATENT labels", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    return { update: function (t) {
      var v = F(t, 0, 0.25); O(db, v); O(a1[0], v); O(a1[1], v); O(a2[0], v); O(a2[1], v);
      O(a3[0], v); O(a3[1], v); O(a4[0], v); O(a4[1], v);
      for (var i = 0; i < rows.length; i++) O(rows[i][0], F(t, 0.15 + i * 0.08, 0.35 + i * 0.08));
      O(st1, F(t, 0.5, 0.7)); O(st2, F(t, 0.62, 0.82)); O(st3, F(t, 0.75, 0.95));
    } };
  });

  /* ---------- scene 2: bag of mentions, latent labels ---------- */
  step("One tuple = one bag of sentence instances; the label set lives on the tuple, not the sentences.",
    "Supervision arrives only at the object level: P_i from the database, N_i = L minus P_i.", function (g) {
    txt(g, 40, 122, "MENTIONS (instances, latent z)", { "font-size": 13, fill: C.dim, "font-weight": 700 });
    var ms = [
      ["'... President of the United States.'", "z = ?"],
      ["'... was born in the United States ...'", "z = BornIn?"],
      ["'... meets with Chinese Vice President ...'", "z = EmployedBy?"],
      ["'... ran for the US Senate in 2004.'", "z = NIL?"]
    ];
    var mb = [];
    for (var i = 0; i < 4; i++) {
      var b = box(g, 40, 138 + i * 56, 380, 48, C.purple);
      txt(g, 54, 159 + i * 56, ms[i][0], { "font-size": 13, fill: C.sub });
      txt(g, 54, 179 + i * 56, ms[i][1], { "font-size": 13, fill: C.purple, "font-weight": 700 });
      mb.push(b);
    }
    var obj = S("circle", { cx: 500, cy: 240, r: 10, fill: C.ink }, g);
    txt(g, 522, 232, "OBJECT", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    txt(g, 522, 252, "(Barack Obama)", { "font-size": 14, fill: C.sub });
    var lab = box(g, 640, 180, 280, 116, C.teal);
    txt(g, 656, 206, "TUPLE LABEL SET (observed)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    txt(g, 656, 232, "P_i = { BornIn, EmployedBy }", { "font-size": 14.5, fill: C.ink });
    txt(g, 656, 256, "N_i = L minus P_i  (49 known negatives)", { "font-size": 14.5, fill: C.ink });
    txt(g, 656, 278, "z in L U { NIL },  k = 51 relations (Riedel)", { "font-size": 14.5, fill: C.dim });
    var ar = [];
    for (var j = 0; j < 4; j++) ar = ar.concat(arrow(g, 424, 162 + j * 56, 488, 240, C.purple));
    ar = ar.concat(arrow(g, 512, 240, 636, 240, C.teal));
    var note = txt(g, 40, 386, "multi-instance multi-label: instances fan into one object, the object carries several labels", { "font-size": 15, fill: C.orange });
    var note2 = txt(g, 40, 412, "the E-step's job: choose every z so the sentence evidence AND the tuple's label set both survive", { "font-size": 15, fill: C.ink });
    return { update: function (t) {
      for (var i = 0; i < 4; i++) O(mb[i], F(t, i * 0.07, 0.2 + i * 0.07));
      O(obj, F(t, 0.3, 0.45));
      for (var j = 0; j < ar.length; j += 2) O(ar[j], F(t, 0.35 + j * 0.01, 0.5));
      O(lab, F(t, 0.45, 0.62)); O(note, F(t, 0.65, 0.82)); O(note2, F(t, 0.78, 0.95));
    } };
  });

  /* ---------- scene 3: two layers + hard EM ---------- */
  step("Two logistic-regression layers, fit by hard EM on the Eq. 1 lower bound.",
    "E-step assigns latent labels; M-step retrains the k+1 classifiers.", function (g) {
    var xb = box(g, 40, 300, 150, 44, C.line);
    txt(g, 62, 327, "sentences x", { "font-size": 14.5, fill: C.sub });
    var zc = box(g, 240, 292, 210, 60, C.purple);
    txt(g, 258, 316, "mention classifier z", { "font-size": 14.5, fill: C.purple, "font-weight": 700 });
    txt(g, 258, 338, "multi-class: L U {NIL}", { "font-size": 13.5, fill: C.sub });
    var wz = txt(g, 258, 372, "weights w_z", { "font-size": 13.5, fill: C.dim });
    var yb = [];
    for (var i = 0; i < 3; i++) {
      var b = box(g, 560 + i * 120, 150, 104, 46, C.teal);
      txt(g, 578 + i * 120, 178, "y_" + (i + 1) + " binary", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      yb.push(b);
    }
    txt(g, 560, 132, "k relation classifiers (unrolled), weights w_y", { "font-size": 13.5, fill: C.dim });
    var a1 = arrow(g, 194, 322, 236, 322, C.purple);
    var a2 = arrow(g, 454, 300, 590, 200, C.teal);
    var a3 = arrow(g, 454, 322, 710, 200, C.teal);
    var eb = box(g, 60, 186, 400, 74, C.orange);
    txt(g, 76, 212, "E-STEP (Eq. 2): flip mentions in random order", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    txt(g, 76, 234, "z* = argmax p(z|x, w_z) x prod_r p(y_r | z_i', w_y)", { "font-size": 13.5, fill: C.ink });
    var mb2 = box(g, 60, 110, 400, 62, C.blue);
    txt(g, 76, 134, "M-STEP (Eqs. 3-4): retrain k+1 L2 logistic", { "font-size": 13.5, fill: C.blue, "font-weight": 700 });
    txt(g, 76, 156, "regressions on the current hard assignments", { "font-size": 13.5, fill: C.ink });
    var loop = arrow(g, 260, 174, 260, 184, C.blue);
    var loop2 = arrow(g, 260, 262, 260, 288, C.orange, "4 4");
    var nb = txt(g, 500, 300, "the bound splits:", { "font-size": 14, fill: C.dim });
    var nb2 = txt(g, 500, 324, "mention term + relation term", { "font-size": 14, fill: C.sub });
    var nb3 = txt(g, 500, 348, "the observed likelihood is not convex -", { "font-size": 14, fill: C.sub });
    var nb4 = txt(g, 500, 372, "EM on the lower bound is the tractable path", { "font-size": 14, fill: C.sub });
    return { update: function (t) {
      O(xb, F(t, 0, 0.15)); O(zc, F(t, 0.08, 0.25)); O(wz, F(t, 0.2, 0.35));
      for (var i = 0; i < 3; i++) O(yb[i], F(t, 0.15 + i * 0.06, 0.3 + i * 0.06));
      O(a1[0], F(t, 0.1, 0.25)); O(a1[1], F(t, 0.1, 0.25));
      O(a2[0], F(t, 0.2, 0.35)); O(a2[1], F(t, 0.2, 0.35)); O(a3[0], F(t, 0.24, 0.4)); O(a3[1], F(t, 0.24, 0.4));
      O(eb, F(t, 0.4, 0.55)); O(mb2, F(t, 0.5, 0.65));
      O(loop[0], F(t, 0.55, 0.7)); O(loop[1], F(t, 0.55, 0.7));
      O(loop2[0], F(t, 0.6, 0.75)); O(loop2[1], F(t, 0.6, 0.75));
      O(nb, F(t, 0.7, 0.82)); O(nb2, F(t, 0.74, 0.86)); O(nb3, F(t, 0.78, 0.9)); O(nb4, F(t, 0.82, 0.95));
    } };
  });

  /* ---------- scene 4: K-fold bagging ---------- */
  step("Without bagging, the E-step confirms labels the mention classifier memorized.",
    "K mention classifiers; each scores the fold it never trained on.", function (g) {
    var bad = box(g, 40, 120, 420, 120, C.red);
    txt(g, 58, 148, "NAIVE: ONE MENTION CLASSIFIER", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    txt(g, 58, 174, "E-step assigns z to sentence s;", { "font-size": 14, fill: C.sub });
    txt(g, 58, 196, "M-step retrains on (s, z) - the model", { "font-size": 14, fill: C.sub });
    txt(g, 58, 218, "already memorized s, so z was self-made.", { "font-size": 14, fill: C.sub });
    var good = box(g, 500, 120, 420, 120, C.teal);
    txt(g, 518, 148, "BAGGED: K FOLD CLASSIFIERS", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    txt(g, 518, 174, "train tuples split into K folds;", { "font-size": 14, fill: C.sub });
    txt(g, 518, 196, "classifier j scores only fold j during E-steps;", { "font-size": 14, fill: C.sub });
    txt(g, 518, 218, "test: average p(z|x) over all K.", { "font-size": 14, fill: C.sub });
    var folds = [];
    for (var i = 0; i < 5; i++) {
      var f = box(g, 60 + i * 170, 290, 150, 52, i === 2 ? C.orange : C.line);
      txt(g, 76 + i * 170, 312, "fold " + (i + 1), { "font-size": 13.5, fill: C.sub, "font-weight": 700 });
      txt(g, 76 + i * 170, 332, "scored by clf " + (i + 1), { "font-size": 12.5, fill: C.dim });
      folds.push(f);
    }
    var n1 = txt(g, 40, 386, "held-out scoring breaks the self-confirmation loop; bagging is worth ~0.2% over one classifier", { "font-size": 15, fill: C.ink });
    var n2 = txt(g, 40, 412, "mentions are also inspected in randomized order so document order cannot bias the flips", { "font-size": 15, fill: C.dim });
    return { update: function (t) {
      O(bad, F(t, 0, 0.2)); O(good, F(t, 0.25, 0.45));
      for (var i = 0; i < 5; i++) O(folds[i], F(t, 0.45 + i * 0.06, 0.6 + i * 0.06));
      O(n1, F(t, 0.72, 0.86)); O(n2, F(t, 0.82, 0.95));
    } };
  });

  /* ---------- scene 5: the veto, Mexico City ---------- */
  step("The object layer vetoes: for (Mexico City, Mexico), At-Least-One hallucinates 'contains'.",
    "Label-dependency features learn which label pairs co-occur and which cancel.", function (g) {
    txt(g, 40, 124, "TUPLE (Mexico City, Mexico)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var b1 = box(g, 40, 146, 420, 130, C.red);
    txt(g, 58, 172, "MIML-RE AT-LEAST-ONE", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    txt(g, 58, 198, "emits any label any mention supports:", { "font-size": 14, fill: C.sub });
    txt(g, 58, 224, "/location/administrative division/country", { "font-size": 14, fill: C.ink });
    txt(g, 58, 248, "/location/location/contains   <- wrong", { "font-size": 14, fill: C.red, "font-weight": 700 });
    var b2 = box(g, 500, 146, 420, 130, C.teal);
    txt(g, 518, 172, "MIML-RE (FULL)", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    txt(g, 518, 198, "learns a large NEGATIVE weight between", { "font-size": 14, fill: C.sub });
    txt(g, 518, 224, "contains and admin-division/country:", { "font-size": 14, fill: C.sub });
    txt(g, 518, 248, "contains is suppressed, country kept", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    var strike = S("line", { x1: 58, y1: 243, x2: 330, y2: 243, stroke: C.red, "stroke-width": 2 }, g);
    var f1 = txt(g, 40, 320, "at-least-one = 1 feature; the full model adds |L|-1 label-dependency features", { "font-size": 15, fill: C.ink });
    var f2 = txt(g, 40, 346, "that fire when another relation label is predicted jointly on the same tuple", { "font-size": 15, fill: C.sub });
    var f3 = txt(g, 40, 380, "same veto at test time (Eqs. 5-6): incompatible labels cancel, compatible ones reinforce", { "font-size": 15, fill: C.orange });
    return { update: function (t) {
      O(b1, F(t, 0, 0.2)); O(b2, F(t, 0.25, 0.45));
      O(strike, F(t, 0.5, 0.65));
      O(f1, F(t, 0.6, 0.75)); O(f2, F(t, 0.68, 0.82)); O(f3, F(t, 0.78, 0.92));
    } };
  });

  /* ---------- scene 6: headline results ---------- */
  step("Table 2 on hard Riedel tuples (>=10 mentions): the veto buys precision without losing the curve.",
    "Figure 4: MIML-RE dominates Mintz++ across the whole recall range on both corpora.", function (g) {
    var sys = ["Hoffmann", "Mintz++", "At-Least-One", "MIML-RE"];
    var P = [48.6, 43.8, 56.1, 64.8], R = [29.8, 36.8, 32.5, 31.6], F1 = [37.0, 40.0, 41.1, 42.6];
    var cols = [C.teal, C.blue, C.orange];
    var names = ["precision", "recall", "F1"];
    for (var m = 0; m < 3; m++) {
      txt(g, 560 + m * 120, 118, names[m], { "font-size": 13.5, fill: cols[m], "font-weight": 700 });
      S("rect", { x: 540 + m * 120, y: 108, width: 14, height: 14, fill: cols[m] }, g);
    }
    var bars = [], vals = [];
    for (var i = 0; i < 4; i++) {
      txt(g, 96 + i * 210, 408, sys[i], { "font-size": 13.5, fill: i === 3 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": i === 3 ? 700 : 400 });
      for (var j = 0; j < 3; j++) {
        var v = [P, R, F1][j][i];
        var h = v / 70 * 250;
        var b = S("rect", { x: 60 + i * 210 + j * 26, y: 396, width: 22, height: 0, fill: cols[j], rx: 3 }, g);
        var vt = TX(g, 60 + i * 210 + j * 26 + 11, 390, "", { "font-size": 12.5, fill: cols[j], "text-anchor": "middle", "font-weight": 700 });
        bars.push([b, h, i, j]); vals.push([vt, v]);
      }
    }
    S("line", { x1: 40, y1: 396, x2: 920, y2: 396, stroke: C.line, "stroke-width": 1.5 }, g);
    var cnt = makeCounters(g, [
      { x: 200, c: C.teal, label: "MIML-RE precision (Table 2)" },
      { x: 480, c: C.orange, label: "MIML-RE F1 vs 40.0 Mintz++" },
      { x: 760, c: C.blue, label: "max precision gain vs Mintz++ (Riedel)" }
    ]);
    var n2 = txt(g, 40, 150, "90 known-label + 1,410 negative groups; p = 0.0296 over At-Least-One", { "font-size": 14, fill: C.dim });
    return { update: function (t) {
      var e = ease(Math.min(1, t / 0.7));
      for (var k = 0; k < bars.length; k++) {
        var bb = bars[k];
        var hh = bb[1] * e;
        bb[0].setAttribute("height", hh);
        bb[0].setAttribute("y", 396 - hh);
        vals[k][0].textContent = String(vals[k][1]); O(vals[k][0], e > 0.95 ? 1 : 0);
        vals[k][0].setAttribute("y", 396 - hh - 6);
      }
      O(n2, F(t, 0.1, 0.3));
      cnt.set([(64.8 * e).toFixed(1), (42.6 * e).toFixed(1), String(Math.round(25 * e))]);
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
    TX(svg, 40, 54, "MIML-RE: SENTENCE LABELS, TUPLE VETOES", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Surdeanu et al. (EMNLP 2012): hard EM learns latent mention labels + a tuple-level multi-label veto", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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