/* OLID ("Predicting the Type and Target of Offensive Posts in Social Media")
 * Zampieri, Malmasi, Nakov, Rosenthal, Farra, Kumar - NAACL 2019.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/distilling-step-by-step-acl2023.js.
 * Usage: <script src="assets/anim/olid-naacl2019.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 + L * Math.sin(ang + sp) * -1]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---- Scene 1: collect tweets by keyword ---- */
  step(
    "Step 1: OLID starts from keyword search, not hand-picking - Twitter's safe filter OFF gave the densest offensive content.",
    "Step 1 of 6 — collect by keyword",
    function (g) {
      var q = S("g", { opacity: 0 }, g);
      CARD(q, 50, 125, 400, 290, C.blue);
      TX(q, 72, 158, "Twitter API search", { "font-size": 18, "font-weight": 800, fill: C.blue });
      TX(q, 72, 192, '"she is"  "he is"', { "font-size": 15, fill: C.ink });
      TX(q, 72, 218, '"to:BreitBartNews"', { "font-size": 15, fill: C.ink });
      TX(q, 72, 244, '"gun control"  "MAGA"', { "font-size": 15, fill: C.ink });
      TX(q, 72, 270, '"antifa"  "conservatives"', { "font-size": 15, fill: C.ink });
      TX(q, 72, 306, "safe filter OFF = more offense", { "font-size": 14, fill: C.dim });
      TX(q, 72, 330, "tuned toward ~30% offensive", { "font-size": 14, fill: C.dim });
      TX(q, 72, 354, "then 50% political / 50% not", { "font-size": 14, fill: C.dim });

      var arrow = ARR(g, 462, 265, 532, 265, C.dim, 3);

      var n = S("g", { opacity: 0 }, g);
      CARD(n, 540, 150, 190, 210, C.teal);
      TX(n, 635, 200, "14,100", { "font-size": 30, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(n, 635, 234, "English tweets", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(n, 635, 276, "anonymized:", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(n, 635, 296, "no IDs, no metadata,", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(n, 635, 316, "placeholders for links", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var tri = S("g", { opacity: 0 }, g);
      CARD(tri, 740, 165, 180, 180, C.orange);
      TX(tri, 830, 205, "trial round", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(tri, 830, 240, "300 instances", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(tri, 830, 264, "6 experts, 9 keywords", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(tri, 830, 300, "fixes tagset +", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(tri, 830, 320, "gold test Qs", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 430, 870, 52, C.line);
      TX(note, 485, 462, "Fleiss kappa .83 on Layer A in the trial - experts agreed far beyond chance.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          q.setAttribute("opacity", ph(t, 0, 0.3));
          arrow.setAttribute("opacity", ph(t, 0.32, 0.45));
          n.setAttribute("opacity", ph(t, 0.45, 0.65));
          tri.setAttribute("opacity", ph(t, 0.66, 0.82));
          note.setAttribute("opacity", ph(t, 0.84, 0.98));
        }
      };
    }
  );

  /* ---- Scene 2: three-layer annotation scheme ---- */
  step(
    "Step 2: every tweet gets three labels - is it offensive? is it targeted? who is the target?",
    "Step 2 of 6 — the three-layer scheme",
    function (g) {
      var a = S("g", { opacity: 0 }, g);
      CARD(a, 60, 130, 250, 130, C.blue);
      TX(a, 185, 162, "Layer A", { "font-size": 17, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(a, 185, 196, "OFF  /  NOT", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(a, 185, 230, "offensive or not at all", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var b = S("g", { opacity: 0 }, g);
      CARD(b, 360, 130, 250, 130, C.purple);
      TX(b, 485, 162, "Layer B (OFF only)", { "font-size": 16, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(b, 485, 196, "TIN  /  UNT", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(b, 485, 230, "targeted insult vs swearing", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var c = S("g", { opacity: 0 }, g);
      CARD(c, 660, 130, 250, 130, C.teal);
      TX(c, 785, 162, "Layer C (TIN only)", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(c, 785, 196, "IND  GRP  OTH", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(c, 785, 230, "individual / group / org", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var a1 = ARR(g, 310, 195, 358, 195, C.dim, 3);
      var a2 = ARR(g, 610, 195, 658, 195, C.dim, 3);

      var ex = S("g", { opacity: 0 }, g);
      CARD(ex, 60, 300, 850, 120, C.line);
      TX(ex, 84, 334, '"you are a complete idiot"', { "font-size": 17, "font-weight": 700, fill: C.orange });
      TX(ex, 84, 366, "OFF (offensive)  -  TIN (someone is being targeted)  -  IND (one individual, not a group)", { "font-size": 15, fill: C.ink });
      TX(ex, 84, 396, "one vague judgment becomes three well-defined questions", { "font-size": 13, fill: C.dim });

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 60, 438, 850, 44, C.line);
      TX(note, 485, 466, "each layer = one clean classification sub-task (OffensEval made them the three shared tasks)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          a.setAttribute("opacity", ph(t, 0, 0.22));
          a1.setAttribute("opacity", ph(t, 0.24, 0.34));
          b.setAttribute("opacity", ph(t, 0.32, 0.52));
          a2.setAttribute("opacity", ph(t, 0.54, 0.62));
          c.setAttribute("opacity", ph(t, 0.6, 0.78));
          ex.setAttribute("opacity", ph(t, 0.78, 0.92));
          note.setAttribute("opacity", ph(t, 0.9, 0.99));
        }
      };
    }
  );

  /* ---- Scene 3: crowdsourced annotation with quality control ---- */
  step(
    "Step 3: experienced crowd annotators, gold test questions, two independent labels - ~60% agree, the rest get a third.",
    "Step 3 of 6 — label with quality control",
    function (g) {
      var f = S("g", { opacity: 0 }, g);
      CARD(f, 50, 130, 260, 160, C.blue);
      TX(f, 180, 162, "Figure Eight crowd", { "font-size": 16, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(f, 180, 194, "experienced annotators", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(f, 180, 220, "gold test questions", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(f, 180, 246, "fail them -> discarded", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(f, 180, 270, "(from the trial round)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

      var two = S("g", { opacity: 0 }, g);
      CARD(two, 360, 130, 260, 160, C.purple);
      TX(two, 490, 162, "2 annotations", { "font-size": 16, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(two, 490, 194, "each labels all 3 layers", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(two, 490, 224, "agree on all layers", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(two, 490, 248, "only counts as agreement", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(two, 490, 274, "~60% of the time", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });

      var three = S("g", { opacity: 0 }, g);
      CARD(three, 670, 130, 250, 160, C.orange);
      TX(three, 795, 162, "disagreement", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(three, 795, 194, "3rd annotation", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(three, 795, 220, "majority of three wins", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(three, 795, 250, "never more than three", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var a1 = ARR(g, 312, 210, 358, 210, C.dim, 3);
      var a2 = ARR(g, 622, 210, 668, 210, C.dim, 3);

      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 330, 870, 60, C.line);
      TX(note, 485, 356, "Subjective task: disagreement is normal, so the design assumes it,", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 378, "filters careless labels, and resolves the rest by majority vote.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          f.setAttribute("opacity", ph(t, 0, 0.24));
          a1.setAttribute("opacity", ph(t, 0.26, 0.36));
          two.setAttribute("opacity", ph(t, 0.34, 0.56));
          a2.setAttribute("opacity", ph(t, 0.58, 0.68));
          three.setAttribute("opacity", ph(t, 0.66, 0.86));
          note.setAttribute("opacity", ph(t, 0.86, 0.98));
        }
      };
    }
  );

  /* ---- Scene 4: the imbalance that forces macro-F1 ---- */
  step(
    "Step 4: the final split is brutal - 9,460 NOT tweets vs 551 UNT and 430 TIN-OTH. Accuracy would hide that.",
    "Step 4 of 6 — Table 3: the class imbalance",
    function (g) {
      var hdr = S("g", { opacity: 0 }, g);
      TX(hdr, 320, 120, "total tweets per class", { "font-size": 16, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      var wMax = 380, rows = [
        ["NOT", 9460, C.blue, 0.0],
        ["TIN-IND", 2507, C.teal, 0.14],
        ["TIN-GRP", 1152, C.teal, 0.28],
        ["UNT", 551, C.purple, 0.42],
        ["TIN-OTH", 430, C.purple, 0.56],
        ["ALL 14,100", 14100, C.dim, 0.70]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 50, 150 + i * 50 + 14, r[0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        var y = 150 + i * 50;
        var bar = BAR(grp, 160, y, wMax, 26, r[2]);
        TX(grp, 160 + wMax + 14, y + 19, String(r[1]).replace(/\B(?=(\d{3})+(?!\d))/g, ","), { "font-size": 14, fill: C.sub });
        bars.push({ grp: grp, bar: bar, at: r[3], w: r[1] / 14100 });
      }
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 436, 870, 54, C.line);
      TX(note, 485, 458, "A model that always predicts NOT scores ~2/3 accuracy and zero recall on offense.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 480, "That is why the paper reports macro-F1 over all classes - it cannot be faked by the big one.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          hdr.setAttribute("opacity", ph(t, 0, 0.12));
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            b.grp.setAttribute("opacity", ph(t, b.at, b.at + 0.1));
            b.bar.set(ph(t, b.at + 0.02, b.at + 0.14) * b.w);
          }
          note.setAttribute("opacity", ph(t, 0.86, 0.98));
        }
      };
    }
  );

  /* ---- Scene 5: three models, macro-F1 per layer ---- */
  step(
    "Step 5: SVM, BiLSTM and CNN on top of bag-of-ngrams/char-ngrams features - macro-F1 per layer.",
    "Step 5 of 6 — models and Layer A/B scores",
    function (g) {
      var hdr = S("g", { opacity: 0 }, g);
      TX(hdr, 320, 118, "macro-F1 by layer", { "font-size": 16, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      var models = [["SVM", 0.69, 0.64], ["BiLSTM", 0.75, 0.66], ["CNN", 0.80, 0.69]];
      var wMax = 340, bars = [];
      for (var i = 0; i < 3; i++) {
        var m = models[i], yA = 140 + i * 88, yB = yA + 34;
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 50, yA + 18, m[0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        var barA = BAR(grp, 160, yA, wMax, 26, C.teal);
        TX(grp, 160 + wMax + 14, yA + 19, "A  " + m[1].toFixed(2), { "font-size": 14, fill: C.sub });
        var barB = BAR(grp, 160, yB, wMax, 26, C.purple);
        TX(grp, 160 + wMax + 14, yB + 19, "B  " + m[2].toFixed(2), { "font-size": 14, fill: C.sub });
        bars.push({ grp: grp, barA: barA, barB: barB, a: m[1], b: m[2], at: i * 0.18 });
      }
      var leg = S("g", { opacity: 0 }, g);
      TX(leg, 160, 404, "A = offensive or not", { "font-size": 14, fill: C.teal });
      TX(leg, 420, 404, "B = targeted or not (OFF tweets)", { "font-size": 14, fill: C.purple });
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 418, 870, 56, C.line);
      TX(note, 485, 440, "Layer B is harder: TIN vs UNT splits 4,623 targeted tweets from 551 untargeted.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(note, 485, 462, "SVM nails TIN (.91) but collapses on UNT (.22); the deep nets trade TIN for UNT.", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          hdr.setAttribute("opacity", ph(t, 0, 0.12));
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            b.grp.setAttribute("opacity", ph(t, b.at, b.at + 0.14));
            b.barA.set(ph(t, b.at + 0.02, b.at + 0.14) * b.a);
            b.barB.set(ph(t, b.at + 0.14, b.at + 0.26) * b.b);
          }
          leg.setAttribute("opacity", ph(t, 0.6, 0.72));
          note.setAttribute("opacity", ph(t, 0.78, 0.96));
        }
      };
    }
  );

  /* ---- Scene 6: Layer C and the OTH lesson ---- */
  step(
    "Step 6: Layer C macro-F1 tops out near .47 - and TIN-OTH gets F1 = 0.00 from every model. 395 training tweets is too few.",
    "Step 6 of 6 — Layer C, and the rare-class lesson",
    function (g) {
      var hdr = S("g", { opacity: 0 }, g);
      TX(hdr, 320, 118, "Layer C: macro-F1 (TIN tweets only)", { "font-size": 16, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
      var models = [["SVM", 0.45, 0.0], ["BiLSTM", 0.47, 0.16], ["CNN", 0.47, 0.32]];
      var wMax = 340, bars = [];
      for (var i = 0; i < 3; i++) {
        var m = models[i], y = 140 + i * 66;
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 50, y + 18, m[0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        var barM = BAR(grp, 160, y, wMax, 26, C.teal);
        TX(grp, 160 + wMax + 14, y + 19, "macro  " + m[1].toFixed(2), { "font-size": 14, fill: C.sub });
        bars.push({ grp: grp, barM: barM, m: m[1], at: i * 0.16 });
      }
      var oth = S("g", { opacity: 0 }, g);
      CARD(oth, 50, 330, 870, 88, C.red);
      TX(oth, 485, 360, "TIN-OTH: F1 = 0.00 for BiLSTM and CNN, 0.05 for SVM", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(oth, 485, 386, "Only 395 training tweets carry this class; the baselines that predict the", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(oth, 485, 406, "majority classes score .18 GRP / .21 IND / .09 OTH - macro-F1 exposes it.", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var take = S("g", { opacity: 0 }, g);
      CARD(take, 50, 432, 870, 44, C.line);
      TX(take, 485, 460, "Rare classes are where annotation quality and dataset size decide the ceiling.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          hdr.setAttribute("opacity", ph(t, 0, 0.12));
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i];
            b.grp.setAttribute("opacity", ph(t, b.at, b.at + 0.12));
            b.barM.set(ph(t, b.at + 0.02, b.at + 0.14) * b.m);
          }
          oth.setAttribute("opacity", ph(t, 0.58, 0.78));
          take.setAttribute("opacity", ph(t, 0.82, 0.96));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "Spot offense, label the target, in three layers", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "14,100 tweets, three annotation layers, macro-F1 everywhere - the dataset behind OffensEval.", { "font-size": 17, fill: C.sub });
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