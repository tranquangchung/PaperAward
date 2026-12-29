/* ATTENTION IS NOT NOT EXPLANATION - animation.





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

  /* ---------- scene 1: the Jain-Wallace challenge ---------- */
  step("Jain & Wallace (2019): swap the attention, keep the predictions - therefore 'not explanation'.",
    "Wiegreffe & Pinter answer: that test gives the adversary too much freedom.", function (g) {
    var b1 = box(g, 40, 112, 420, 180, C.red);
    txt(g, 60, 140, "JAIN & WALLACE 2019", { "font-size": 15, fill: C.red, "font-weight": 700 });
    txt(g, 60, 168, "replace learned attention with uniform", { "font-size": 14, fill: C.ink });
    txt(g, 60, 190, "or per-instance adversarial weights", { "font-size": 14, fill: C.ink });
    txt(g, 60, 218, "predictions barely change", { "font-size": 14, fill: C.sub });
    txt(g, 60, 246, "=> attention is not needed for the label", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    txt(g, 60, 272, "=> 'attention is not explanation'", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    arrow(g, 470, 200, 512, 200, C.sub, true);
    var b2 = box(g, 520, 112, 400, 180, C.blue);
    txt(g, 540, 140, "WIEGREFFE & PINTER 2019", { "font-size": 15, fill: C.blue, "font-weight": 700 });
    txt(g, 540, 168, "the test lets any prediction-preserving", { "font-size": 14, fill: C.ink });
    txt(g, 540, 190, "distribution count as a counterexample", { "font-size": 14, fill: C.ink });
    txt(g, 540, 218, "the claim depends on your definition", { "font-size": 14, fill: C.sub });
    txt(g, 540, 240, "of 'explanation' - and ignores the", { "font-size": 14, fill: C.sub });
    txt(g, 540, 262, "rest of the model; four tests needed", { "font-size": 14, fill: C.sub });
    var chips = [["1  uniform baseline", C.blue], ["2  seed variance", C.purple],
                 ["3  guided MLP", C.orange], ["4  consistent adversary", C.teal]];
    txt(g, 40, 330, "four controlled tests of attention as explanation:", { "font-size": 14.5, fill: C.ink });
    var cs = [];
    for (var i = 0; i < 4; i++) {
      var x = 40 + i * 224;
      var b = box(g, x, 346, 208, 42, chips[i][1]);
      cs.push(b);
      txt(g, x + 16, 373, chips[i][0], { "font-size": 13.5, fill: chips[i][1], "font-weight": 700 });
    }
    var v = txt(g, 40, 436, "verdict: attention IS manipulable - but trained weights are not arbitrary", { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    return { update: function (t) {
      O(b1, F(t, 0, 0.15)); O(b2, F(t, 0.2, 0.35));
      for (var i = 0; i < 4; i++) O(cs[i], F(t, 0.45 + i * 0.08, 0.58 + i * 0.08));
      O(v, F(t, 0.85, 0.97));
    } };
  });

  /* ---------- scene 2: test 1 - the uniform baseline (Table 2) ---------- */
  step("Test 1 (Table 2): retrain with uniform attention weights - does F1 hold?",
    "If frozen attention predicts just as well, it is no evidence against explanation.", function (g) {
    var groups = [["AgNews", 0.964, 0.960], ["20News", 0.942, 0.934],
                  ["IMDb", 0.902, 0.879], ["Diabetes", 0.775, 0.706]];
    var bars = [], vt = [];
    S("line", { x1: 40, y1: 400, x2: 930, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
    txt(g, 40, 122, "F1, positive class - learned attention (teal) vs uniform weights (gray)", { "font-size": 13.5, fill: C.dim });
    for (var i = 0; i < 4; i++) {
      var x0 = 100 + i * 210;
      for (var j = 0; j < 2; j++) {
        var v = groups[i][j + 1];
        var b = S("rect", { x: x0 + j * 62, y: 400, width: 52, height: 0,
          fill: j === 0 ? C.teal : C.gray, rx: 4 }, g);
        bars.push([b, v * 270]);
        var lab = TX(g, x0 + j * 62 + 26, 394, "", { "font-size": 13, fill: j === 0 ? C.teal : C.sub,
          "text-anchor": "middle", "font-weight": 700 });
        vt.push([lab, v]);
      }
      txt(g, x0 + 57, 426, groups[i][0], { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
    }
    var n1 = txt(g, 40, 456, "news tasks lose only 0.004 / 0.008 F1 - uniform attention is nearly as good there", { "font-size": 14.5, fill: C.ink });
    var n2 = txt(g, 40, 480, "Diabetes drops 0.069, but its scores are noisy - see test 2 before blaming attention", { "font-size": 13.5, fill: C.dim });
    return { update: function (t) {
      var e = ease(Math.min(1, t / 0.7));
      for (var i = 0; i < bars.length; i++) {
        var hh = bars[i][1] * e;
        bars[i][0].setAttribute("height", hh);
        bars[i][0].setAttribute("y", 400 - hh);
        vt[i][0].textContent = (vt[i][1] * e).toFixed(3);
        vt[i][0].setAttribute("y", 400 - hh - 7);
        O(vt[i][0], e > 0.9 ? 1 : 0);
      }
      O(n1, F(t, 0.75, 0.88)); O(n2, F(t, 0.86, 0.98));
    } };
  });

  /* ---------- scene 3: test 2 - seed variance (Figure 3) ---------- */
  step("Test 2: eight training seeds - how far does attention drift by pure chance?",
    "Figure 3: max JS divergence from base attention (x) vs max attention weight (y).", function (g) {
    var ax = box(g, 60, 130, 380, 260, C.line, "#0e1217");
    S("line", { x1: 90, y1: 350, x2: 410, y2: 350, stroke: C.sub, "stroke-width": 1.4 }, g);
    S("line", { x1: 90, y1: 350, x2: 90, y2: 150, stroke: C.sub, "stroke-width": 1.4 }, g);
    txt(g, 250, 376, "max JSD from base  (bound 0.693)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    txt(g, 66, 250, "max attn", { "font-size": 12.5, fill: C.dim, transform: "rotate(-90 66 250)", "text-anchor": "middle" });
    var sd = S("ellipse", { cx: 165, cy: 276, rx: 42, ry: 62, fill: C.blue, opacity: 0 }, g);
    var ad = S("ellipse", { cx: 320, cy: 256, rx: 55, ry: 38, fill: C.red, opacity: 0 }, g);
    var l1 = txt(g, 165, 168, "8 seeds: left-heavy =", { "font-size": 13, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    var l2 = txt(g, 165, 186, "attention stays near base", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle" });
    var l3 = txt(g, 320, 168, "J&W adversary:", { "font-size": 13, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
    var l4 = txt(g, 320, 186, "'pulls right' = manip", { "font-size": 12.5, fill: C.red, "text-anchor": "middle" });
    var f1 = txt(g, 480, 150, "SST: surprisingly robust to seed", { "font-size": 14.5, fill: C.ink });
    var f2 = txt(g, 480, 176, "change - keeps attention honest", { "font-size": 14.5, fill: C.sub });
    var f3 = txt(g, 480, 216, "Diabetes negatives: already", { "font-size": 14.5, fill: C.ink });
    var f4 = txt(g, 480, 242, "arbitrary across seeds", { "font-size": 14.5, fill: C.sub });
    var f5 = txt(g, 480, 282, "=> J&W's extreme adversaries there", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    var f6 = txt(g, 480, 306, "'seem less impressive'", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    var note = txt(g, 480, 352, "a divergence only counts as manipulation", { "font-size": 14, fill: C.dim });
    var note2 = txt(g, 480, 374, "if it exceeds the seed noise floor", { "font-size": 14, fill: C.dim });
    return { update: function (t) {
      O(sd, F(t, 0.05, 0.2) * 0.55); O(ad, F(t, 0.2, 0.35) * 0.55);
      O(l1, F(t, 0.1, 0.2)); O(l2, F(t, 0.1, 0.2)); O(l3, F(t, 0.25, 0.35)); O(l4, F(t, 0.25, 0.35));
      O(f1, F(t, 0.4, 0.5)); O(f2, F(t, 0.4, 0.5)); O(f3, F(t, 0.55, 0.65)); O(f4, F(t, 0.55, 0.65));
      O(f5, F(t, 0.7, 0.8)); O(f6, F(t, 0.7, 0.8)); O(note, F(t, 0.85, 0.95)); O(note2, F(t, 0.85, 0.95));
    } };
  });

  /* ---------- scene 4: test 3 - the guided MLP (Table 3) ---------- */
  step("Test 3 (Table 3): a frozen LSTM + MLP reads the sentence only through its attention guide.",
    "Diabetes, F1 on the positive class. If attention were useless, every guide would score the same.", function (g) {
    var names = ["UNIFORM", "TRAINED", "BASE LSTM", "ADVERSARY"];
    var vals = [0.404, 0.699, 0.753, 0.503];
    var cols4 = [C.gray, C.teal, C.blue, C.red];
    var bars = [], vt = [];
    txt(g, 40, 122, "F1 - the attention guide is the only bridge between frozen features and the label", { "font-size": 13.5, fill: C.dim });
    S("line", { x1: 40, y1: 400, x2: 930, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
    for (var i = 0; i < 4; i++) {
      var x = 110 + i * 210, h = vals[i] * 300;
      var b = S("rect", { x: x, y: 400, width: 96, height: 0, fill: cols4[i], rx: 4 }, g);
      bars.push([b, h]);
      var lab = TX(g, x + 48, 394, "", { "font-size": 14, fill: cols4[i], "text-anchor": "middle", "font-weight": 700 });
      vt.push([lab, vals[i]]);
      txt(g, x + 48, 426, names[i], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      if (i === 3) txt(g, x + 48, 444, "(lambda = 0.001)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    }
    var k1 = txt(g, 40, 462, "learned guide 0.699 near the full model's 0.753; uniform 0.404 is near chance - the guide carries signal", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    var k2 = txt(g, 40, 484, "adversary-guided 0.503: perturbed attention deprives the model of structure it learned from data", { "font-size": 13.5, fill: C.dim });
    return { update: function (t) {
      var e = ease(Math.min(1, t / 0.7));
      for (var i = 0; i < bars.length; i++) {
        var hh = bars[i][1] * e;
        bars[i][0].setAttribute("height", hh);
        bars[i][0].setAttribute("y", 400 - hh);
        vt[i][0].textContent = (vt[i][1] * e).toFixed(3);
        vt[i][0].setAttribute("y", 400 - hh - 7);
        O(vt[i][0], e > 0.9 ? 1 : 0);
      }
      O(k1, F(t, 0.75, 0.88)); O(k2, F(t, 0.86, 0.98));
    } };
  });

  /* ---------- scene 5: test 4 - the consistent adversary (Figure 5, Table 4) ---------- */
  step("Test 4: one adversary trained per dataset with L = tvd(y_a, y_b) - lambda * kl(a_a || a_b).",
    "Minimized jointly: predictions stay put (low tvd) while attention is pushed apart (high kl).", function (g) {
    var lb = box(g, 40, 108, 880, 58, C.purple);
    txt(g, 480, 144, "L  =  tvd( y_a , y_b )  -  lambda * kl( a_a || a_b )        (minimize)", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    var b1 = txt(g, 60, 200, "low tvd  ->  same predictions as the base model", { "font-size": 14.5, fill: C.ink });
    var b2 = txt(g, 60, 226, "high kl  ->  attention moved far away (JSD, bounded at ~0.693)", { "font-size": 14.5, fill: C.sub });
    var b3 = txt(g, 60, 252, "lambda dials the tradeoff: prediction fidelity vs attention divergence", { "font-size": 14.5, fill: C.sub });
    var f1 = txt(g, 60, 292, "convex frontier => JSD easily manipulated; concave => divergence costs accuracy", { "font-size": 14.5, fill: C.ink });
    var f2 = txt(g, 60, 318, "J&W's per-instance points (+) sit well below our lambda-sweep curve - 'a considerable exaggeration'", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    var th = txt(g, 60, 362, "best models with instance-average JSD > 0.4 (Table 4):", { "font-size": 13.5, fill: C.dim });
    var rows = [["Diabetes", "2e-4", "0.775", "0.015", "0.409"],
                ["Anemia", "5e-4", "0.942", "0.017", "0.481"],
                ["SST", "5.25e-4", "0.823", "0.036", "0.514"],
                ["IMDb", "8e-4", "0.906", "0.014", "0.405"]];
    var rts = [];
    var colx = [60, 180, 270, 350, 430];
    var hdrs = ["dataset", "lambda", "F1", "TVD", "JSD"];
    for (var c = 0; c < 5; c++) {
      var hc = txt(g, colx[c], 384, hdrs[c], { "font-size": 12.5, fill: C.dim });
      rts.push(hc);
    }
    for (var i = 0; i < 4; i++) {
      for (var c2 = 0; c2 < 5; c2++) {
        var rc = txt(g, colx[c2], 406 + i * 20, rows[i][c2], { "font-size": 13, fill: C.ink });
        rts.push(rc);
      }
    }
    var note = txt(g, 560, 384, "all F1 scores on par with", { "font-size": 13.5, fill: C.teal });
    var note2 = txt(g, 560, 404, "the base models of Table 2 -", { "font-size": 13.5, fill: C.teal });
    var note3 = txt(g, 560, 424, "the adversary imitates the", { "font-size": 13.5, fill: C.sub });
    var note4 = txt(g, 560, 444, "base predictions on test too", { "font-size": 13.5, fill: C.sub });
    return { update: function (t) {
      O(lb, F(t, 0, 0.12)); O(b1, F(t, 0.12, 0.22)); O(b2, F(t, 0.2, 0.3)); O(b3, F(t, 0.28, 0.38));
      O(f1, F(t, 0.4, 0.5)); O(f2, F(t, 0.5, 0.6));
      O(th, F(t, 0.6, 0.68));
      for (var i = 0; i < rts.length; i++) {
        var row = i < 5 ? 0 : 1 + Math.floor((i - 5) / 5);
        O(rts[i], F(t, 0.6 + row * 0.07, 0.7 + row * 0.07));
      }
      O(note, F(t, 0.85, 0.93)); O(note2, F(t, 0.85, 0.93)); O(note3, F(t, 0.9, 0.97)); O(note4, F(t, 0.9, 0.97));
    } };
  });

  /* ---------- scene 6: headline - the IMDb attention maps (Figure 2) ---------- */
  step("Figure 2, IMDb: three attention maps on one review - all predict positive with score > 0.998.",
    "\"brilliant and moving performances by tom and peter finch\" - the consistent adversary is bounded by training.", function (g) {
    var toks = ["brilliant", "and", "moving", "performances", "by", "tom", "and", "peter", "finch"];
    var rows6 = [
      ["Base model", C.blue, [0.30, 0.50, 0.55, 0.80, 0.35, 0.50, 0.35, 0.65, 0.30]],
      ["Jain & Wallace 2019", C.red, [0.04, 0.04, 0.04, 1.00, 0.04, 0.04, 0.04, 0.04, 0.04]],
      ["Our adversary", C.teal, [0.50, 0.70, 0.60, 0.55, 0.65, 0.60, 0.55, 0.75, 0.40]]];
    var chips = [];
    for (var r = 0; r < 3; r++) {
      var y = 132 + r * 86;
      var lab = txt(g, 40, y, rows6[r][0], { "font-size": 14, fill: rows6[r][1], "font-weight": 700 });
      chips.push(lab);
      for (var i = 0; i < 9; i++) {
        var x = 40 + i * 98;
        var inten = rows6[r][2][i];
        var bg = S("rect", { x: x, y: y + 8, width: 90, height: 30, rx: 6,
          fill: rows6[r][1], "fill-opacity": 0.08 + 0.82 * inten, stroke: C.line, "stroke-width": 1 }, g);
        var tt = txt(g, x + 45, y + 28, toks[i], { "font-size": 12.5,
          fill: inten > 0.5 ? "#0e1217" : C.sub, "text-anchor": "middle" });
        chips.push(bg); chips.push(tt);
      }
    }
    var n1 = txt(g, 40, 414, "J&W's per-instance adversary stacks everything on 'performances' - a distant, inconsistent outlier", { "font-size": 14.5, fill: C.red });
    var n2 = txt(g, 40, 440, "our consistent adversary spreads weight over many tokens and never reaches that extreme", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    var n3 = txt(g, 40, 470, "attention is manipulable - yet bounded: trained weights carry structure the adversary cannot fully erase", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      for (var i = 0; i < chips.length; i++)
        O(chips[i], F(t, 0.03 + (i % 10) * 0.02 + Math.floor(i / 10) * 0.12, 0.15 + (i % 10) * 0.02 + Math.floor(i / 10) * 0.12));
      O(n1, F(t, 0.6, 0.72)); O(n2, F(t, 0.7, 0.82)); O(n3, F(t, 0.85, 0.97));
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
    TX(svg, 40, 54, "ATTENTION IS NOT NOT EXPLANATION", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wiegreffe & Pinter (EMNLP 2019): four tests show trained attention is manipulable but not arbitrary", { "font-size": 16, fill: C.sub });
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