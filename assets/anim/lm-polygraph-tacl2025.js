/* LM-Polygraph (TACL 2025) - benchmarking uncertainty quantification for LLMs */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    if (!a.fill) a.fill = C.sub;
    if (!a["font-size"]) a["font-size"] = 16;
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: what the benchmark covers ---- */
  step("LM-Polygraph benchmarks 30+ uncertainty quantification methods across 3 tasks and 11 datasets.",
    "Benchmark: 7 QA / generation datasets, 5-language claim fact-checking, and calibration.",
    function (g) {
      var cards = [];
      var data = [
        { t: "Selective QA & generation", c: C.teal, l: ["7 datasets: CoQA, TriviaQA,", "MMLU, GSM8k, XSum, WMT'14/19.", "Metric: PRR over risk-coverage.", "Can scores rank answers", "by correctness?"] },
        { t: "Claim fact-checking", c: C.blue, l: ["100 individuals, 5 languages", "(EN, AR, RU, ZH + Jais EN).", "Metric: ROC-AUC / PR-AUC.", "Can scores flag unsupported", "claims from the model?"] },
        { t: "Confidence calibration", c: C.orange, l: ["Linear vs quantile vs binned", "vs new isotonic PCC.", "Metric: calibration MSE.", "Which rescaling makes stated", "confidence match correctness?"] }
      ];
      for (var i = 0; i < 3; i++) {
        var x = 55 + i * 290;
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 125, width: 270, height: 215, rx: 12, fill: "#131a22", stroke: C.line }, cg);
        S("rect", { x: x, y: 125, width: 270, height: 6, rx: 3, fill: data[i].c }, cg);
        TX(cg, x + 18, 163, data[i].t, { "font-size": 18, "font-weight": 700, fill: C.ink });
        for (var j = 0; j < data[i].l.length; j++) TX(cg, x + 18, 195 + j * 24, data[i].l[j], { "font-size": 15 });
        cards.push(cg);
      }
      var models = S("g", { opacity: 0 }, g);
      TX(models, 55, 385, "Models", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(models, 130, 385, "white-box: Mistral 7B v0.2, Stable LM 2 12B   |   black-box: instruct versions, GPT-4o-mini", { "font-size": 15 });
      var prr = S("g", { opacity: 0 }, g);
      S("rect", { x: 55, y: 410, width: 850, height: 56, rx: 10, fill: "#101820", stroke: C.line }, prr);
      TX(prr, 75, 435, "PRR = (AUC_unc - AUC_rnd) / (AUC_oracle - AUC_rnd)", { "font-size": 17, "font-weight": 700, fill: C.teal });
      TX(prr, 75, 457, "fraction of the random-to-oracle gap a scorer captures: 1 = perfect ranker, 0 = random, <0 = worse than random", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) cards[i].setAttribute("opacity", ease((t - i * 0.15) / 0.2));
          models.setAttribute("opacity", ease((t - 0.5) / 0.2));
          prr.setAttribute("opacity", ease((t - 0.65) / 0.25));
        }
      };
    });

  /* ---- Scene 2: two families of scores ---- */
  step("Two families: cheap one-pass token scores vs expensive sample-diversity scores.",
    "Information-based needs 1 forward pass; diversity methods sample K answers and measure disagreement.",
    function (g) {
      S("rect", { x: 55, y: 120, width: 400, height: 330, rx: 12, fill: "#131a22", stroke: C.line }, g);
      S("rect", { x: 515, y: 120, width: 390, height: 330, rx: 12, fill: "#131a22", stroke: C.line }, g);
      TX(g, 75, 155, "Information-based - 1 forward pass", { "font-size": 18, "font-weight": 700, fill: C.blue });
      TX(g, 535, 155, "Sample diversity - K samples", { "font-size": 18, "font-weight": 700, fill: C.teal });
      /* left: token probability bars */
      var probs = [0.62, 0.21, 0.11, 0.06], toks = ["y1", "y2", "y3", "y4"];
      var bars = [];
      for (var i = 0; i < 4; i++) {
        var bx = 105 + i * 85, bh = probs[i] * 200;
        var bg = S("g", { opacity: 0 }, g);
        S("rect", { x: bx, y: 380 - bh, width: 52, height: bh, rx: 4, fill: i === 0 ? C.blue : C.grey }, bg);
        TX(bg, bx + 26, 400, toks[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        TX(bg, bx + 26, 370 - bh, probs[i].toFixed(2), { "font-size": 14, fill: i === 0 ? C.blue : C.sub, "text-anchor": "middle" });
        bars.push(bg);
      }
      var mspTx = TX(g, 75, 430, "", { "font-size": 15, fill: C.sub });
      mspTx.textContent = "MSP = max prob = 0.62.  Also PPL, PMI: no sampling.";
      /* right: 4 sampled paths clustering into 3 semantic clusters */
      var qg = S("g", { opacity: 0 }, g);
      S("circle", { cx: 570, cy: 280, r: 26, fill: "#1b2530", stroke: C.sub }, qg);
      TX(qg, 570, 286, "x", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ansY = [190, 245, 320, 380], ansC = [C.teal, C.teal, C.orange, C.purple], ansL = ["y1", "y2", "y3", "y4"];
      var paths = [];
      for (var k = 0; k < 4; k++) {
        var pg = S("g", { opacity: 0 }, g);
        S("path", { d: "M 596 280 Q 700 " + ansY[k] + " 800 " + ansY[k], fill: "none", stroke: ansC[k], "stroke-width": 2.5 }, pg);
        S("circle", { cx: 812, cy: ansY[k], r: 7, fill: ansC[k] }, pg);
        TX(pg, 830, ansY[k] + 5, ansL[k], { "font-size": 15, fill: ansC[k] });
        paths.push(pg);
      }
      var clTx = TX(g, 535, 430, "", { "font-size": 15, fill: C.sub });
      clTx.textContent = "3 semantic clusters from K samples -> high semantic entropy.";
      var famTx = TX(g, 535, 185, "", { "font-size": 14, fill: C.dim });
      famTx.textContent = "Semantic Entropy, DegMat, RDE, SAR, LexSim";
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) bars[i].setAttribute("opacity", ease((t - i * 0.1) / 0.25));
          qg.setAttribute("opacity", ease(t / 0.2));
          for (var k = 0; k < 4; k++) paths[k].setAttribute("opacity", ease((t - 0.25 - k * 0.12) / 0.2));
        }
      };
    });

  /* ---- Scene 3: risk-coverage curves and PRR ---- */
  step("PRR rewards scorers whose error rate stays low as more answers are kept.",
    "Toy scorer from the walkthrough: good risks 0.0/0.25/0.33/0.5 at 25/50/75/100% coverage; a flipped scorer is worse than random.",
    function (g) {
      var X = function (cov) { return 140 + cov / 100 * 640; };
      var Y = function (r) { return 430 - r * 250; };
      S("line", { x1: 140, y1: 430, x2: 800, y2: 430, stroke: C.sub, "stroke-width": 1.5 }, g);
      S("line", { x1: 140, y1: 160, x2: 140, y2: 430, stroke: C.sub, "stroke-width": 1.5 }, g);
      for (var tk = 25; tk <= 100; tk += 25) {
        TX(g, X(tk), 452, tk + "%", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        S("line", { x1: X(tk), y1: 430, x2: X(tk), y2: 434, stroke: C.sub }, g);
      }
      TX(g, 140, 152, "risk (error rate)", { "font-size": 14, fill: C.dim });
      TX(g, 700, 476, "coverage ->", { "font-size": 14, fill: C.dim });
      var rnd = S("line", { x1: X(0), y1: Y(0.5), x2: X(100), y2: Y(0.5), stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "6 6", opacity: 0 }, g);
      TX(g, X(100) - 4, Y(0.5) - 8, "random", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var good = [[25, 0.0], [50, 0.25], [75, 0.33], [100, 0.5]];
      var bad = [[25, 1.0], [50, 0.75], [75, 0.67], [100, 0.5]];
      function poly(pts, color, width) {
        var d = pts.map(function (p, i) { return (i ? "L" : "M") + X(p[0]) + " " + Y(p[1]); }).join(" ");
        return S("path", { d: d, fill: "none", stroke: color, "stroke-width": width }, g);
      }
      var badP = poly(bad, C.red, 3), goodP = poly(good, C.teal, 3);
      var dots = [];
      good.forEach(function (p) { dots.push(S("circle", { cx: X(p[0]), cy: Y(p[1]), r: 4.5, fill: C.teal, opacity: 0 }, g)); });
      bad.forEach(function (p) { dots.push(S("circle", { cx: X(p[0]), cy: Y(p[1]), r: 4.5, fill: C.red, opacity: 0 }, g)); });
      var lg = S("g", { opacity: 0 }, g);
      S("rect", { x: 170, y: 175, width: 250, height: 66, rx: 8, fill: "#101820", stroke: C.line }, lg);
      S("line", { x1: 185, y1: 197, x2: 215, y2: 197, stroke: C.teal, "stroke-width": 3 }, lg);
      TX(lg, 225, 202, "good scorer: keeps risk low", { "font-size": 14, fill: C.sub });
      S("line", { x1: 185, y1: 222, x2: 215, y2: 222, stroke: C.red, "stroke-width": 3 }, lg);
      TX(lg, 225, 227, "flipped scorer: worse than random", { "font-size": 14, fill: C.sub });
      var lenG = 700, lenB = 700;
      return {
        update: function (t) {
          var rv = ease(t / 0.7);
          badP.setAttribute("stroke-dasharray", lenB); badP.setAttribute("stroke-dashoffset", (1 - rv) * lenB);
          goodP.setAttribute("stroke-dasharray", lenG); goodP.setAttribute("stroke-dashoffset", (1 - rv) * lenG);
          rnd.setAttribute("opacity", ease((t - 0.2) / 0.2));
          lg.setAttribute("opacity", ease((t - 0.5) / 0.25));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", ease((t - 0.6 - i * 0.04) / 0.15));
        }
      };
    });

  /* ---- Scene 4: claim-level fact-checking, CCP vs MSP ---- */
  step("For claim-level fact-checking, CCP beats MSP in almost every language pair.",
    "ROC-AUC over 5 languages; CCP leads on 4/5 pairs (Chinese: CCP ties fine-tuned P(True)).",
    function (g) {
      var rows = [
        ["EN - Mistral 7B", 0.74, 0.65],
        ["EN - Jais 13B", 0.68, 0.65],
        ["AR - Jais 13B", 0.73, 0.60],
        ["RU - Vikhr 7B", 0.67, 0.59],
        ["ZH - Yi 7B", 0.61, 0.51]
      ];
      TX(g, 75, 150, "ROC-AUC: unsupported vs supported claims", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var X0 = 300, W = 480, bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 175 + i * 52;
        TX(g, 75, y + 24, rows[i][0], { "font-size": 15, fill: C.sub });
        var ccp = S("rect", { x: X0, y: y, width: 0, height: 16, rx: 3, fill: C.teal }, g);
        var msp = S("rect", { x: X0, y: y + 20, width: 0, height: 16, rx: 3, fill: C.blue }, g);
        var cct = TX(g, X0 + 8, y + 13, "", { "font-size": 13, fill: C.bg, "font-weight": 700 });
        var mspt = TX(g, X0 + 8, y + 33, "", { "font-size": 13, fill: C.bg, "font-weight": 700 });
        bars.push([ccp, msp, cct, mspt, rows[i][1], rows[i][2], i]);
      }
      var lgd = S("g", { opacity: 0 }, g);
      S("rect", { x: X0, y: 445, width: 14, height: 14, rx: 3, fill: C.teal }, lgd);
      TX(lgd, X0 + 22, 457, "CCP (NLI consistency of True/False)", { "font-size": 14, fill: C.sub });
      S("rect", { x: X0 + 290, y: 445, width: 14, height: 14, rx: 3, fill: C.blue }, lgd);
      TX(lgd, X0 + 312, 457, "MSP (max token prob)", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], rv = ease((t - b[6] * 0.08) / 0.4);
            b[0].setAttribute("width", b[4] * W * rv);
            b[1].setAttribute("width", b[5] * W * rv);
            b[2].textContent = rv > 0.55 ? b[4].toFixed(2) : "";
            b[3].textContent = rv > 0.55 ? b[5].toFixed(2) : "";
          }
          lgd.setAttribute("opacity", ease((t - 0.6) / 0.25));
        }
      };
    });

  /* ---- Scene 5: headline - mean ranks on Mistral 7B ---- */
  step("Headline: sample-diversity SAR tops the mean rank on Mistral 7B; token scores win only on short outputs.",
    "Mean rank across 4 selective-QA datasets (Table 7); on Stable LM 2 12B LexSim ranks best (6.25).",
    function (g) {
      var rows = [
        ["SAR", 4.88, C.teal, "BEST"],
        ["MSP", 6.38, C.blue, ""],
        ["CCP", 7.50, C.purple, ""],
        ["DegMat (NLI)", 7.62, C.purple, ""],
        ["HUQ-MD", 7.88, C.purple, ""],
        ["P(True)", 24.50, C.grey, "worst"]
      ];
      TX(g, 75, 150, "Mean rank across datasets - lower is better (Mistral 7B v0.2)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var X0 = 260, W = 560, MAXR = 25;
      for (var c = 0; c <= MAXR; c += 5) {
        var cx = X0 + c / MAXR * W;
        S("line", { x1: cx, y1: 170, x2: cx, y2: 400, stroke: C.line }, g);
        TX(g, cx, 420, String(c), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 180 + i * 36;
        TX(g, 75, y + 17, rows[i][0], { "font-size": 15, fill: rows[i][3] === "BEST" ? C.teal : C.sub, "font-weight": rows[i][3] ? 700 : 400 });
        var bar = S("rect", { x: X0, y: y, width: 0, height: 22, rx: 4, fill: rows[i][2] }, g);
        var vt = TX(g, X0 + 8, y + 16, "", { "font-size": 13, fill: C.bg, "font-weight": 700 });
        bars.push([bar, vt, rows[i][1], i]);
      }
      var best = TX(g, X0 + 4.88 / MAXR * W + 12, 197, "mean PRR 0.48", { "font-size": 14, fill: C.teal, opacity: 0 });
      var take = TX(g, 75, 465, "", { "font-size": 16, fill: C.ink, opacity: 0 });
      take.textContent = "Long outputs: sample diversity wins. Short outputs: cheap token scores are enough.";
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], rv = ease((t - i * 0.09) / 0.35);
            b[0].setAttribute("width", b[2] / MAXR * W * rv);
            b[1].textContent = rv > 0.6 ? b[2].toFixed(2) : "";
          }
          best.setAttribute("opacity", ease((t - 0.65) / 0.2));
          take.setAttribute("opacity", ease((t - 0.75) / 0.25));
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
    TX(svg, 40, 54, "LM-Polygraph: can you tell when an LLM is wrong?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Benchmarking 30+ uncertainty quantification methods on QA, fact-checking and calibration.", { "font-size": 17, fill: C.sub });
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