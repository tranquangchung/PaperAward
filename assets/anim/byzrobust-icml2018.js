/* Byzantine-Robust Distributed Learning: Towards Optimal Statistical Rates (ICML 2018)
 * — Yin, Chen, Ramchandran & Bartlett. Original animation for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries. Engine shared with assets/anim/e2e-ctc-icml2014.js.
 * Usage: <script src="assets/anim/byzrobust-icml2018.js"></script>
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
  /* ---------- Scene 1: one liar breaks the mean ---------- */
  step("One Byzantine machine reporting 5000 drags the mean to ≈ 1000 — a step far too large.",
    "α of the m machines may be Byzantine — arbitrary messages, collusion, full knowledge of the algorithm.",
    function (g) {
      var mp = panel(g, 55, 235, 150, 70, { title: "Master" });
      eqLine(mp, 130, 293, [{ t: "w" }, { t: "t", m: "sub" }], { "font-size": 20, "text-anchor": "middle" });
      TX(g, 250, 128, "broadcast wₜ", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ars = [], wtx = [], i;
      for (i = 0; i < 5; i++) {
        var byz = i === 4;
        var wp = panel(g, 300, 125 + i * 64, 155, 50, { stroke: byz ? C.red : C.line, rx: 8 });
        TX(wp, 310, 143 + i * 64, byz ? "worker 5 · Byzantine" : "worker " + (i + 1),
          { "font-size": 11, fill: byz ? C.red : C.dim });
        wtx.push(TX(wp, 377, 163 + i * 64, byz ? "grad = 5000" : "grad ≈ 1.0",
          { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: byz ? C.red : C.teal }));
        ars.push(sarr(g, 208, 268, 296, 150 + i * 64, C.teal, 2));
      }
      var msg = sarr(g, 462, 278, 630, 278, C.orange, 3);
      TX(g, 546, 264, "messages", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var rp = panel(g, 640, 125, 280, 306, { title: "After one round" });
      var r1 = TX(rp, 660, 175, "4 honest messages ≈ 1.0 each", { "font-size": 15, fill: C.teal });
      var r2 = TX(rp, 660, 201, "1 Byzantine message: 5000", { "font-size": 15, "font-weight": 700, fill: C.red });
      var r3 = eqLine(rp, 660, 238, [{ t: "mean = (4×1.0 + 5000)/5" }], { "font-size": 17 });
      var r4 = TX(rp, 660, 280, "≈ 1000", { "font-size": 27, "font-weight": 800, fill: C.orange });
      var r5 = TX(rp, 660, 318, "the update is 1000× too big", { "font-size": 15, fill: C.red });
      var r6 = TX(rp, 660, 342, "the model diverges", { "font-size": 15, fill: C.sub });
      var r7 = TX(rp, 660, 384, "median / trimmed mean ≈ 1.0", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var r8 = TX(rp, 660, 406, "— next scene", { "font-size": 14, fill: C.dim });
      var strip = TX(g, 480, 470, "Averaging has no defense — a single message steers every future update.",
        { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return { update: function (t) {
        for (i = 0; i < 5; i++) ars[i].grow(ease((t - 0.03 - 0.05 * i) / 0.3));
        for (i = 0; i < 5; i++) wtx[i].setAttribute("opacity", ease((t - 0.15 - 0.05 * i) / 0.2));
        msg.grow(ease((t - 0.42) / 0.18));
        var rows = [r1, r2, r3, r4, r5, r6, r7, r8], k;
        for (k = 0; k < rows.length; k++) rows[k].setAttribute("opacity", ease((t - 0.5 - 0.06 * k) / 0.15));
        strip.setAttribute("opacity", ease((t - 0.9) / 0.1));
      } };
    });

  /* ---------- Scene 2: the middle stays honest ---------- */
  step("Median and trimmed mean both stay at 1.0 — the honest consensus. The mean is dragged to ≈ 1000.",
    "A liar can poison one coordinate, never all d at once — honest machines stay a majority per coordinate.",
    function (g) {
      TX(g, 480, 145, "The same five messages — three estimators, three answers",
        { "text-anchor": "middle", fill: C.ink, "font-size": 20, "font-weight": 700 });
      S("line", { x1: 100, y1: 330, x2: 860, y2: 330, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 860, 356, "gradient value →", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      var hd = [], i;
      for (i = 0; i < 4; i++) hd.push(S("circle", { cx: 288 + i * 8, cy: 330, r: 7, fill: C.teal }, g));
      var liar = S("circle", { cx: 780, cy: 330, r: 8, fill: C.red }, g);
      var llab = TX(g, 780, 390, "Byzantine: 5000", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      var md = S("path", { d: "M 690 318 l 12 12 l -12 12 l -12 -12 z", fill: C.orange }, g);
      var mlab = TX(g, 690, 288, "mean ≈ 1000", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      var med = S("path", { d: "M 300 292 l -9 16 h 18 z", fill: C.teal }, g);
      var medl = TX(g, 300, 278, "median = 1.0", { "font-size": 17, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      var tm = S("rect", { x: 292, y: 342, width: 16, height: 16, rx: 3, fill: C.blue }, g);
      var tml = TX(g, 300, 390, "trimmed mean ≈ 1.0  (β = 0.2)", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      var strip = TX(g, 480, 470, "With honest machines the majority per coordinate, the middle of the data is honest.",
        { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return { update: function (t) {
        var e, k;
        for (k = 0; k < 4; k++) hd[k].setAttribute("opacity", ease((t - 0.04 - 0.05 * k) / 0.15));
        liar.setAttribute("opacity", ease((t - 0.25) / 0.12));
        llab.setAttribute("opacity", ease((t - 0.3) / 0.12));
        e = ease((t - 0.4) / 0.25);
        md.setAttribute("transform", "translate(" + (-390 * (1 - e)) + ",0)");
        md.setAttribute("opacity", e);
        mlab.setAttribute("opacity", ease((t - 0.5) / 0.15));
        med.setAttribute("opacity", ease((t - 0.62) / 0.15));
        medl.setAttribute("opacity", ease((t - 0.66) / 0.15));
        tm.setAttribute("opacity", ease((t - 0.76) / 0.15));
        tml.setAttribute("opacity", ease((t - 0.8) / 0.15));
        strip.setAttribute("opacity", ease((t - 0.9) / 0.1));
      } };
    });

  /* ---------- Scene 3: Algorithm 1 — one robust round ---------- */
  step("Algorithm 1: broadcast, compute locally, aggregate robustly, project — communication O(d) per round.",
    "Option I aggregates with the coordinate-wise median; Option II with the β-trimmed mean (β ≥ α).",
    function (g) {
      var bx = [50, 282, 514, 746];
      var ttl = ["1 · broadcast", "2 · local gradients", "3 · aggregate", "4 · projected step"];
      var boxes = [], i;
      for (i = 0; i < 4; i++) boxes.push(panel(g, bx[i], 150, 180, 120, { title: ttl[i], rx: 9, stroke: i === 2 ? C.teal : C.line }));
      TX(boxes[0], 140, 218, "master sends wₜ", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(boxes[0], 140, 240, "to all m machines", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      TX(boxes[1], 372, 210, "4 workers:", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(boxes[1], 372, 232, "∇Fᵢ(wₜ)", { "font-size": 17, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(boxes[1], 372, 254, "1 Byzantine: anything", { "font-size": 12, "text-anchor": "middle", fill: C.red });
      eqLine(boxes[2], 604, 216, [{ t: "g = med{g" }, { t: "i", m: "sub" }, { t: "}" }],
        { "font-size": 17, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      eqLine(boxes[2], 604, 246, [{ t: "or trmean" }, { t: "β", m: "sub" }, { t: "{g" }, { t: "i", m: "sub" }, { t: "}" }],
        { "font-size": 15, "text-anchor": "middle", fill: C.blue });
      eqLine(boxes[3], 836, 216, [{ t: "Π" }, { t: "W", m: "sub" }, { t: "(w" }, { t: "t", m: "sub" }, { t: " − ηg)" }],
        { "font-size": 16, "text-anchor": "middle" });
      TX(boxes[3], 836, 246, "project into feasible set", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var ars = [];
      for (i = 0; i < 3; i++) ars.push(sarr(g, bx[i] + 180, 210, bx[i + 1], 210, C.teal, 2.5));
      var big = eqLine(g, 480, 355, [{ t: "w" }, { t: "t+1", m: "sub" }, { t: " = " }, { t: "Π" }, { t: "W", m: "sub" },
        { t: "(w" }, { t: "t", m: "sub" }, { t: " − η g(w" }, { t: "t", m: "sub" }, { t: ")" }],
        { "text-anchor": "middle", "font-size": 27 });
      var note = TX(g, 480, 400, "communication per round: O(d) numbers — same as plain SGD",
        { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      var strip = TX(g, 480, 470, "Only the aggregation rule changes — everything else is ordinary distributed SGD.",
        { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return { update: function (t) {
        var k;
        for (k = 0; k < 4; k++) boxes[k].setAttribute("opacity", ease((t - 0.03 - 0.08 * k) / 0.2));
        for (k = 0; k < 3; k++) ars[k].grow(ease((t - 0.28 - 0.1 * k) / 0.15));
        big.setAttribute("opacity", ease((t - 0.62) / 0.18));
        note.setAttribute("opacity", ease((t - 0.75) / 0.15));
        strip.setAttribute("opacity", ease((t - 0.88) / 0.12));
      } };
    });

  /* ---------- Scene 4: rates and the floor ---------- */
  step("Median GD pays an extra 1/n; the trimmed mean needs tails and β ≥ α. Both meet the lower bound.",
    "Ω(α/√n + √(d/nm)): no algorithm — however it communicates — escapes this floor.",
    function (g) {
      var p1 = panel(g, 50, 115, 415, 240, { title: "median GD — Option I", tcolor: C.teal });
      eqLine(p1, 75, 178, [{ t: "Õ(α/√n + 1/√nm + 1/n)" }], { "font-size": 22 });
      TX(p1, 75, 218, "• bounded gradient variance + skewness", { "font-size": 15, fill: C.sub });
      TX(p1, 75, 246, "• α need not be known", { "font-size": 15, fill: C.sub });
      TX(p1, 75, 274, "• extra 1/n vanishes when n ≳ m", { "font-size": 15, fill: C.teal });
      TX(p1, 75, 312, "coordinate-wise median of g₁, …, gₘ", { "font-size": 14, fill: C.dim });
      var p2 = panel(g, 495, 115, 415, 240, { title: "trimmed-mean GD — Option II", tcolor: C.blue });
      eqLine(p2, 520, 178, [{ t: "Õ(α/√n + 1/√nm)" }], { "font-size": 22 });
      TX(p2, 520, 218, "• sub-exponential gradients (light tails)", { "font-size": 15, fill: C.sub });
      TX(p2, 520, 246, "• needs β ≥ α — upper bound on liars", { "font-size": 15, fill: C.sub });
      TX(p2, 520, 274, "• no extra 1/n term — wins for tiny n", { "font-size": 15, fill: C.blue });
      TX(p2, 520, 312, "trim the top and bottom β-fractions", { "font-size": 14, fill: C.dim });
      var p3 = panel(g, 50, 380, 860, 92, { stroke: C.red });
      TX(p3, 480, 410, "lower bound — no algorithm escapes:", { "text-anchor": "middle", "font-size": 15, fill: C.dim });
      eqLine(p3, 480, 448, [{ t: "err ≥ Ω(α/√n + √(d/nm))" }], { "text-anchor": "middle", "font-size": 23, fill: C.red, "font-weight": 700 });
      return { update: function (t) {
        p1.setAttribute("opacity", ease((t - 0.03) / 0.25));
        p2.setAttribute("opacity", ease((t - 0.3) / 0.25));
        p3.setAttribute("opacity", ease((t - 0.6) / 0.25));
      } };
    });

  /* ---------- Scene 5: MNIST under label-flip attack ---------- */
  step("Label-flipped workers (y ↦ 9 − y): robust aggregation recovers most of the clean accuracy.",
    "MNIST — 60,000 training points split evenly over m machines; Byzantine messages kept moderate.",
    function (g) {
      var vals = [[88.0, 76.8, 87.2, 86.9], [94.3, 77.3, 87.4, 90.7]];
      var lbl = [["88.0", "76.8", "87.2", "86.9"], ["94.3", "77.3", "87.4", "90.7"]];
      var cols = [C.blue, C.red, C.teal, C.orange];
      var pxs = [50, 495];
      var ttls = ["logistic — m = 40, α = 0.05", "CNN — m = 10, α = 0.1"];
      var names = ["mean", "mean", "median", "trimmed"], subs = ["(clean)", "(attacked)", "", "mean"];
      var bars = [], labs = [], hts = [], s, i;
      for (s = 0; s < 2; s++) {
        var pn = panel(g, pxs[s], 115, 415, 310, { title: ttls[s] });
        S("line", { x1: pxs[s] + 25, y1: 370, x2: pxs[s] + 395, y2: 370, stroke: C.line }, pn);
        for (i = 0; i < 4; i++) {
          var x = pxs[s] + 45 + i * 90, h = vals[s][i] * 2.3;
          hts.push(h);
          bars.push(S("rect", { x: x, y: 370, width: 58, height: 0, rx: 4, fill: cols[i], opacity: 0.92 }, pn));
          labs.push(TX(pn, x + 29, 370 - h - 8, lbl[s][i],
            { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink }));
          TX(pn, x + 29, 392, names[i], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
          if (subs[i]) TX(pn, x + 29, 408, subs[i], { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        }
      }
      var strip = TX(g, 480, 470, "Robust aggregation recovers most of the clean accuracy — trimmed mean wins the CNN, as its rate predicts.",
        { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return { update: function (t) {
        var k, e;
        for (k = 0; k < 8; k++) {
          e = ease((t - 0.06 - 0.055 * k) / 0.3);
          bars[k].setAttribute("height", hts[k] * e);
          bars[k].setAttribute("y", 370 - hts[k] * e);
          labs[k].setAttribute("opacity", ease((t - 0.28 - 0.055 * k) / 0.2));
        }
      } };
    });

  /* ---------- Scene 6: headline ---------- */
  step("Headline: replace the average with the middle — the statistics say that is as good as it gets.",
    "Yin, Chen, Ramchandran & Bartlett — Byzantine-Robust Distributed Learning — ICML 2018.",
    function (g) {
      var eq = eqLine(g, 480, 200, [{ t: "g(w) = med{g" }, { t: "i", m: "sub" }, { t: "(w)}" }],
        { "text-anchor": "middle", "font-size": 46, fill: C.teal, "font-weight": 800 });
      TX(g, 480, 272, "Robust by the middle.", { "text-anchor": "middle", fill: C.ink, "font-size": 30, "font-weight": 800 });
      TX(g, 480, 318, "error Õ(α/√n + 1/√nm) — matching a lower bound", { "text-anchor": "middle", fill: C.sub, "font-size": 18 });
      var chipTxt = ["median GD", "trimmed mean", "one-round median"];
      var chipCol = [C.teal, C.blue, C.orange];
      var cg = [], i;
      for (i = 0; i < 3; i++) {
        var cx = 95 + i * 270;
        var cp = S("g", {}, g);
        S("rect", { x: cx, y: 362, width: 230, height: 46, rx: 23, fill: "#141b23", stroke: chipCol[i], "stroke-width": 1.5 }, cp);
        TX(cp, cx + 115, 392, chipTxt[i], { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
        cg.push(cp);
      }
      var strip = TX(g, 480, 470, "Two aggregators, one floor — Byzantine-robust distributed learning, settled.",
        { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      return { update: function (t) {
        var k;
        eq.setAttribute("opacity", ease((t - 0.02) / 0.25));
        for (k = 0; k < 3; k++) cg[k].setAttribute("opacity", ease((t - 0.55 - 0.1 * k) / 0.18));
        strip.setAttribute("opacity", ease((t - 0.85) / 0.15));
      } };
    });

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Byzantine-Robust Distributed Learning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yin, Chen, Ramchandran & Bartlett — ICML 2018 — aggregating gradients that liars cannot move", { "font-size": 16, fill: C.sub });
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
