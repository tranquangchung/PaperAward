/* PaperAward animation — Constrained Bayesian Optimization (ICML 2014), id: cbo-icml2014
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function makeCounters(parent, defs) {
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var vy = d.y !== undefined ? d.y : 442;
      var ly = d.ly !== undefined ? d.ly : 468;
      var v = TX(parent, d.x, vy, d.v0 || "", { "font-size": 38, "font-weight": 800, fill: d.c || C.ink, "text-anchor": "middle" });
      var l = TX(parent, d.x, ly, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      out.push({ v: v, def: d });
    }
    return out;
  }
  function updateCounters(cs, t) {
    for (var i = 0; i < cs.length; i++) {
      var d = cs[i].def;
      if (d.to !== undefined) {
        var p = d.delay ? clamp((t - d.delay) / (1 - d.delay), 0, 1) : ease(t);
        cs[i].v.textContent = d.fmt(d.from + (d.to - d.from) * ease(p));
      }
    }
  }

  /* ---- Scene 1: the constrained problem ---- */
  step("Tuning problems come with rules: error may rise only so much, latency is capped. cBO minimizes l(x) subject to c(x) <= lambda.",
    "One experiment yields both values - the constraint function is learned too, not assumed.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · optimize while obeying", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 150, width: 380, height: 210, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 60, 184, "objective  l(x)", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 60, 210, "what we minimize - lower is better", { "font-size": 14, fill: C.sub });
      TX(g, 60, 246, "LSH tuning: kNN evaluation time", { "font-size": 15, fill: C.ink });
      TX(g, 60, 274, "SVM compression: eval time", { "font-size": 15, fill: C.ink });
      TX(g, 60, 314, "measured on the real system, so slow", { "font-size": 13, fill: C.dim });
      S("rect", { x: 540, y: 150, width: 380, height: 210, rx: 12, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 560, 184, "constraint  c(x) <= lambda", { "font-size": 18, "font-weight": 700, fill: C.red });
      TX(g, 560, 210, "the rule we must obey", { "font-size": 14, fill: C.sub });
      TX(g, 560, 246, "LSH: LOO error <= exact kNN + eps", { "font-size": 15, fill: C.ink });
      TX(g, 560, 274, "SVM: val error <= base x (1 + s)", { "font-size": 15, fill: C.ink });
      TX(g, 560, 314, "often unknown until measured", { "font-size": 13, fill: C.dim });
      var ar1 = S("line", { x1: 230, y1: 364, x2: 396, y2: 392, stroke: C.teal, "stroke-width": 2.5 }, g);
      var ar2 = S("line", { x1: 730, y1: 364, x2: 564, y2: 392, stroke: C.red, "stroke-width": 2.5 }, g);
      var box = S("rect", { x: 330, y: 394, width: 300, height: 40, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.5 }, g);
      var boxTx = TX(g, 480, 419, "1 experiment -> l(x) and c(x)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          var o = ease(t);
          ar1.setAttribute("opacity", 0.35 + 0.65 * o);
          ar2.setAttribute("opacity", 0.35 + 0.65 * ease(clamp(t - 0.2, 0, 1)));
          box.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          boxTx.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 2: blind search wastes the budget ---- */
  step("In 2D simulations, uniform sampling spends most of its budget where the rules are broken - and misses the optimum anyway.",
    "Simulation 1: 22 of 30 uniform samples infeasible. Simulation 2: uniform never finds a feasible point.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · blind search wastes the budget", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 148, width: 880, height: 240, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      var band = S("rect", { x: 40, y: 248, width: 880, height: 50, fill: C.teal, opacity: 0 }, g);
      var bandTx = TX(g, 52, 240, "feasible region  c(x) <= lambda", { "font-size": 13, fill: C.teal });
      bandTx.setAttribute("opacity", 0);
      var inBand = [[120, 262], [210, 280], [330, 258], [450, 288], [560, 265], [640, 282], [760, 259], [850, 276]];
      var outBand = [[90, 175], [160, 205], [240, 170], [300, 225], [380, 190], [420, 165], [500, 215], [540, 175], [610, 195], [680, 170], [720, 225], [800, 185], [870, 210], [190, 355], [270, 315], [350, 365], [430, 330], [510, 360], [590, 325], [660, 355], [740, 320], [820, 360]];
      var dots = [];
      var i;
      for (i = 0; i < outBand.length; i++) dots.push(S("circle", { cx: outBand[i][0], cy: outBand[i][1], r: 5.5, fill: C.red, opacity: 0 }, g));
      for (i = 0; i < inBand.length; i++) dots.push(S("circle", { cx: inBand[i][0], cy: inBand[i][1], r: 5.5, fill: C.teal, opacity: 0 }, g));
      S("circle", { cx: 500, cy: 270, r: 9, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var xmark = S("g", { opacity: 0 }, g);
      S("line", { x1: 248, y1: 188, x2: 264, y2: 204, stroke: C.red, "stroke-width": 3 }, xmark);
      S("line", { x1: 264, y1: 188, x2: 248, y2: 204, stroke: C.red, "stroke-width": 3 }, xmark);
      var xlab = TX(g, 274, 202, "unconstrained min - illegal", { "font-size": 13, fill: C.red });
      xlab.setAttribute("opacity", 0);
      var olab = TX(g, 518, 262, "constrained optimum", { "font-size": 13, fill: C.orange });
      olab.setAttribute("opacity", 0);
      var cs = makeCounters(g, [
        { x: 300, to: 22, from: 0, fmt: function (v) { return Math.round(v) + " / 30"; }, label: "uniform samples landing infeasible (Sim 1)", c: C.red }
      ]);
      var sim2 = TX(g, 680, 442, "0 / 30", { "font-size": 38, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      sim2.setAttribute("opacity", 0);
      var sim2l = TX(g, 680, 468, "feasible points found by uniform (Sim 2)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      sim2l.setAttribute("opacity", 0);
      return {
        update: function (t) {
          band.setAttribute("opacity", 0.10 * ease(clamp(t * 2, 0, 1)));
          bandTx.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
          for (var k = 0; k < dots.length; k++) {
            dots[k].setAttribute("opacity", clamp((t - 0.1 - k * 0.02) * 5, 0, 1));
          }
          var o2 = clamp((t - 0.6) * 3, 0, 1);
          xmark.setAttribute("opacity", o2); xlab.setAttribute("opacity", o2);
          olab.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
          sim2.setAttribute("opacity", o2); sim2l.setAttribute("opacity", o2);
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 3: two GPs and the reference point x+ ---- */
  step("cBO fits two GPs: one for the objective, one for the constraint. The reference is x+, the best FEASIBLE point seen so far.",
    "Infeasible samples are never thrown away - they teach the constraint GP where the boundary is.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · two GPs, one legal reference", { "font-size": 20, "font-weight": 700, fill: C.ink });
      // left plot: objective GP
      S("rect", { x: 60, y: 150, width: 360, height: 160, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 70, 172, "objective GP", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var ptsO = [];
      for (var i = 0; i <= 40; i++) {
        var u = i / 40;
        var mu = 0.55 + 0.28 * Math.sin(u * 5.2 + 1.0) * Math.exp(-u * 1.2);
        ptsO.push((70 + u * 340).toFixed(1) + "," + (300 - mu * 100).toFixed(1));
      }
      var curveO = S("polyline", { points: ptsO.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var obsO = [[120, 268], [210, 296], [300, 240], [360, 258], [330, 200]];
      for (i = 0; i < obsO.length; i++) S("circle", { cx: obsO[i][0], cy: obsO[i][1], r: 4.5, fill: C.teal, opacity: 0, "class": "oo" }, g);
      // right plot: constraint GP with threshold
      S("rect", { x: 540, y: 150, width: 360, height: 160, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 550, 172, "constraint GP", { "font-size": 14, "font-weight": 700, fill: C.red });
      var thr = S("line", { x1: 550, y1: 232, x2: 890, y2: 232, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, 836, 222, "lambda", { "font-size": 13, fill: C.red });
      var obsC = [[600, 210], [660, 244], [700, 200], [770, 238], [820, 208], [880, 226]];
      for (i = 0; i < obsC.length; i++) {
        var above = obsC[i][1] < 232;
        S("circle", { cx: obsC[i][0], cy: obsC[i][1], r: 4.5, fill: above ? C.red : C.teal, opacity: 0 }, g);
      }
      var xl = TX(g, 480, 344, "x+  =  point with smallest l(x) among samples obeying c(x) <= lambda", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var xs = TX(g, 480, 374, "EI is measured against x+ - never against an illegal record", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var oo = g.querySelectorAll(".oo");
      return {
        update: function (t) {
          curveO.setAttribute("opacity", ease(clamp(t * 1.6, 0, 1)));
          for (var k = 0; k < oo.length; k++) oo[k].setAttribute("opacity", clamp((t - 0.25 - k * 0.1) * 5, 0, 1));
          thr.setAttribute("opacity", ease(clamp((t - 0.2) * 2, 0, 1)));
          xl.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
          xs.setAttribute("opacity", clamp((t - 0.65) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 4: expected improvement ---- */
  step("EI asks: how much better than x+ could this candidate be? The closed form trades off the mean and the uncertainty.",
    "EI = sigma * ( Z * Phi(Z) + phi(Z) ) with Z = (l(x+) - mu) / sigma. One GP sample per candidate.",
    function (g) {
      TX(g, 40, 128, "Scene 4 · expected improvement over x+", { "font-size": 20, "font-weight": 700, fill: C.ink });
      // left: bell curve plot
      var x0 = 60, w = 380, base = 380, hgt = 200, mu = 0.62, sig = 0.13;
      S("line", { x1: x0, y1: base, x2: x0 + w, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bell = [];
      for (var i = 0; i <= 60; i++) {
        var u = i / 60;
        var yv = Math.exp(-Math.pow(u - mu, 2) / (2 * sig * sig));
        bell.push((x0 + u * w).toFixed(1) + "," + (base - yv * hgt).toFixed(1));
      }
      var bellPath = S("polyline", { points: bell.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      var xplusX = x0 + 0.42 * w;
      var xp = S("line", { x1: xplusX, y1: base, x2: xplusX, y2: base - hgt, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var xpTx = TX(g, xplusX - 8, base - hgt - 8, "l(x+)", { "font-size": 13, fill: C.orange });
      xpTx.setAttribute("opacity", 0);
      var shade = S("rect", { x: x0, y: base - hgt, width: xplusX - x0, height: hgt, fill: C.teal, opacity: 0 }, g);
      var shadeTx = TX(g, x0 + (xplusX - x0) / 2 - 55, base - 14, "improvement region", { "font-size": 13, fill: C.teal });
      shadeTx.setAttribute("opacity", 0);
      var muTx = TX(g, x0 + mu * w - 30, base + 22, "mu", { "font-size": 13, fill: C.sub });
      // right: formulas
      var f1 = TX(g, 520, 190, "Z = ( l(x+) - mu(x) ) / sigma(x)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var f2 = TX(g, 520, 240, "EI = sigma * [ Z * Phi(Z) + phi(Z) ]", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var s1 = TX(g, 520, 290, "Phi = normal CDF,  phi = normal PDF", { "font-size": 14, fill: C.sub });
      var s2 = TX(g, 520, 318, "high mu or high sigma -> big EI", { "font-size": 14, fill: C.sub });
      var s3 = TX(g, 520, 346, "closed form: no sampling noise, no Monte Carlo", { "font-size": 14, fill: C.sub });
      f1.setAttribute("opacity", 0); f2.setAttribute("opacity", 0);
      s1.setAttribute("opacity", 0); s2.setAttribute("opacity", 0); s3.setAttribute("opacity", 0);
      return {
        update: function (t) {
          shade.setAttribute("opacity", 0.12 * ease(clamp((t - 0.3) * 2, 0, 1)));
          shadeTx.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          xp.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1));
          xpTx.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1));
          f1.setAttribute("opacity", clamp((t - 0.3) * 3, 0, 1));
          f2.setAttribute("opacity", clamp((t - 0.45) * 3, 0, 1));
          s1.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
          s2.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
          s3.setAttribute("opacity", clamp((t - 0.8) * 3, 0, 1));
        }
      };
    });

  /* ---- Scene 5: EIC = P_F x EI ---- */
  step("A great objective score is worthless if the candidate breaks the rules. EIC multiplies EI by the probability of feasibility.",
    "Candidate A wins: 0.213 beats 0.0755 (illustrative numbers). Risky-but-promising can beat safe-but-boring.",
    function (g) {
      TX(g, 40, 128, "Scene 5 · EIC = P_F x EI", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var eq = TX(g, 480, 168, "EIC  =  P_F( x )  x  EI( x )", { "font-size": 22, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      // card A
      var cA = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 190, width: 380, height: 200, rx: 12, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, cA);
      TX(cA, 80, 222, "Candidate A  -  promising, uncertain", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(cA, 80, 258, "EI     = 0.325  (Z = +1)", { "font-size": 17, fill: C.sub });
      TX(cA, 80, 288, "P_F    = Phi(0.4) = 0.6554", { "font-size": 17, fill: C.sub });
      TX(cA, 80, 322, "EIC    = 0.6554 x 0.325 = 0.213", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var winTx = TX(cA, 80, 362, "WINNER", { "font-size": 15, "font-weight": 800, fill: C.teal });
      // card B
      var cB = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 190, width: 380, height: 200, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, cB);
      TX(cB, 540, 222, "Candidate B  -  safe, near the record", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(cB, 540, 258, "EI     = 0.076  (Z = -0.33)", { "font-size": 17, fill: C.sub });
      TX(cB, 540, 288, "P_F    = 0.99", { "font-size": 17, fill: C.sub });
      TX(cB, 540, 322, "EIC    = 0.99 x 0.076 = 0.0755", { "font-size": 17, fill: C.dim });
      var loseTx = TX(cB, 540, 362, "passes, gains little", { "font-size": 14, fill: C.dim });
      var note = TX(g, 480, 420, "P_F comes from the constraint GP: how likely this candidate obeys c(x) <= lambda", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          cA.setAttribute("opacity", clamp((t - 0.15) * 3, 0, 1));
          cB.setAttribute("opacity", clamp((t - 0.4) * 3, 0, 1));
          winTx.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          loseTx.setAttribute("opacity", clamp((t - 0.7) * 4, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
          eq.setAttribute("opacity", ease(clamp(t * 2, 0, 1)));
        }
      };
    });

  /* ---- Scene 6: headline results ---- */
  step("Across LSH tuning, SVM compression and simulations, cBO beat uniform sampling - up to 1248x faster model compression.",
    "13 of 14 datasets faster. COIL: a legal fast setting after 13 iterations. ADULT: 1248x at 1% error budget.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · constrained BO pays off", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var cards = [[50, "13 / 14", C.teal, "datasets cBO beat uniform sampling"],
                   [350, "18.6x", C.blue, "COIL speedup, boundary found in 13 iters"],
                   [650, "1248x", C.orange, "ADULT SVM @ 1% budget, ~10 SVs"]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: cards[i][0], y: 152, width: 260, height: 150, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      }
      var cs = makeCounters(g, [
        { x: 180, y: 236, to: 13, from: 0, fmt: function (v) { return Math.round(v) + " / 14"; }, label: "", c: C.teal },
        { x: 480, y: 236, to: 18.6, from: 0, fmt: function (v) { return v.toFixed(1) + "x"; }, label: "", c: C.blue },
        { x: 780, y: 236, to: 1248, from: 0, fmt: function (v) { return Math.round(v) + "x"; }, label: "", c: C.orange }
      ]);
      for (var k = 0; k < cards.length; k++) {
        TX(g, cards[k][0] + 130, 280, cards[k][3], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var l1 = TX(g, 480, 350, "SVM compression: cBO vs uniform, mean speedup (std)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var l2 = TX(g, 480, 380, "ADULT 1248x (244)  -  W8A 555x (142)  -  MAGIC 273x (84)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var l3 = TX(g, 480, 406, "SPAM 50x (24)  -  IJCNN1 8.7x (0.96)  -  FOREST 79x (42)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      l1.setAttribute("opacity", 0); l2.setAttribute("opacity", 0); l3.setAttribute("opacity", 0);
      return {
        update: function (t) {
          updateCounters(cs, t);
          l1.setAttribute("opacity", clamp((t - 0.5) * 3, 0, 1));
          l2.setAttribute("opacity", clamp((t - 0.6) * 3, 0, 1));
          l3.setAttribute("opacity", clamp((t - 0.7) * 3, 0, 1));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How cBO optimizes under constraints", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "EIC = P_F x EI · ICML 2014 · up to 1248x faster SVM compression", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();