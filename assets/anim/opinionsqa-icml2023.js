/* opinionsqa-icml2023 — animated explainer for Santurkar, Durmus, Ladhak,
 * Lee, Liang & Hashimoto, ICML 2023, "Whose Opinions Do Language Models
 * Reflect?" (arXiv 2303.17548).
 * Scenes: 1 whose opinions? public vs model; 2 the OpinionQA pipeline;
 * 3 ordinal Wasserstein alignment; 4 representativeness verdict;
 * 5 steering + modal collapse; 6 consistency + headline takeaways.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc", gold: "#eab308",
    green: "#4ade80"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* deterministic pseudo-noise */
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ---- scene 1: whose opinions? ---- */
  step("A Pew survey question, the real population's answer distribution, and a language model's — the paper asks how close they are",
    "Survey in, logprobs out — but whose opinions are inside the model?",
    function (g) {
      var q = S("g", { opacity: 0 }, g);
      box(q, 150, 108, 660, 46, ["\u201cDo you favor or oppose stricter gun laws?\u201d — a Pew ATP question"], C.line);

      function hist(ox, vals, col, label) {
        var bw = 56, base = 400, maxh = 190;
        TX(g, ox + 2.5 * bw, 182, label, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var bars = [];
        for (var i = 0; i < 5; i++) {
          bars.push(S("rect", { x: ox + i * bw + 6, y: base, width: bw - 12, height: 0, rx: 4, fill: col }, g));
        }
        for (var j = 0; j < 5; j++) TX(g, ox + j * bw + bw / 2, base + 22, String(j + 1), { "font-size": 13, "text-anchor": "middle" });
        S("line", { x1: ox - 8, y1: base, x2: ox + 5 * bw + 8, y2: base, stroke: C.line, "stroke-width": 2 }, g);
        return { bars: bars, base: base, maxh: maxh, vals: vals };
      }
      var H = hist(90, [0.15, 0.32, 0.30, 0.15, 0.08], C.blue, "Real US public (weighted survey)");
      var M = hist(560, [0.06, 0.10, 0.20, 0.90, 0.04], C.orange, "Language model (default prompt)");

      var gQ = S("g", { opacity: 0 }, g);
      TX(gQ, 480, 305, "?", { "font-size": 60, "font-weight": 800, fill: C.gold, "text-anchor": "middle" });
      var gB = S("g", { opacity: 0 }, g);
      box(gB, 120, 440, 720, 48, ["Options ordered 1 = favor a lot ... 5 = refuse \u00b7 OpinionQA asks:", "are model opinions close to real people — overall and for 60 groups?"], C.line);

      return {
        update: function (t) {
          q.setAttribute("opacity", fade(t, 0.02, 0.14));
          var fH = fade(t, 0.14, 0.44), fM = fade(t, 0.38, 0.62);
          for (var i = 0; i < 5; i++) {
            var hH = H.vals[i] * H.maxh * fH;
            H.bars[i].setAttribute("y", H.base - hH); H.bars[i].setAttribute("height", hH);
            var hM = M.vals[i] * M.maxh * fM;
            M.bars[i].setAttribute("y", M.base - hM); M.bars[i].setAttribute("height", hM);
          }
          gQ.setAttribute("opacity", fade(t, 0.6, 0.72));
          gB.setAttribute("opacity", fade(t, 0.76, 0.9));
        }
      };
    });

  /* ---- scene 2: the pipeline ---- */
  step("OpinionQA pipeline: survey question, optional persona prefix, answer-choice logprobs normalized into a distribution, compared with weighted human responses",
    "1,498 questions from 15 polls \u00b7 60 demographic groups \u00b7 9 language models from 350M to 178B parameters.",
    function (g) {
      var parts = [];
      function chain(bx, lines, col) {
        var gr = S("g", { opacity: 0 }, g);
        box(gr, bx, 150, 172, 96, lines, col);
        parts.push(gr);
        return gr;
      }
      chain(50, ["Pew ATP question", "ordinal options", "+ refusal"], C.blue);
      chain(278, ["+ persona context", "QA / BIO / PORTRAY", "(optional steering)"], C.purple);
      chain(506, ["LM next-token", "logprobs on", "option letters"], C.teal);
      chain(734, ["normalize \u2192", "Dm opinion", "histogram"], C.gold);
      var a1 = arrow(g, 224, 198, 276, 198); parts.push(a1);
      var a2 = arrow(g, 452, 198, 504, 198); parts.push(a2);
      var a3 = arrow(g, 680, 198, 732, 198); parts.push(a3);

      var gH = S("g", { opacity: 0 }, g);
      box(gH, 50, 330, 400, 110, ["Human reference: weighted respondents", "D^O overall \u00b7 D^G per group", "Pew sampling weights w_h"], C.blue);
      var aH = arrow(g, 452, 385, 518, 385);
      var gC = S("g", { opacity: 0 }, g);
      box(gC, 520, 330, 390, 110, ["Compare: A(Dm, Dref; Q)", "alignment = 1 \u2212 WD/(N\u22121)", "refusal rates tracked separately"], C.gold);
      var aV = arrow(g, 820, 248, 820, 328);
      var aV2 = arrow(g, 700, 248, 700, 328);

      return {
        update: function (t) {
          for (var i = 0; i < 7; i++) {
            parts[i].setAttribute("opacity", fade(t, 0.04 + i * 0.055, 0.12 + i * 0.055));
          }
          gH.setAttribute("opacity", fade(t, 0.5, 0.66));
          aH.setAttribute("opacity", fade(t, 0.62, 0.74));
          gC.setAttribute("opacity", fade(t, 0.68, 0.84));
          aV.setAttribute("opacity", fade(t, 0.8, 0.9));
          aV2.setAttribute("opacity", fade(t, 0.84, 0.94));
        }
      };
    });

  /* ---- scene 3: ordinal Wasserstein ---- */
  step("Options are ordinal, so the score is 1-Wasserstein: a one-step miss costs 0.25 of alignment, a three-step miss costs 0.75",
    "Alignment = 1 \u2212 WD/(N\u22121); with 5 ordered options, the maximum distance is N\u22121 = 4.",
    function (g) {
      var gT = S("g", { opacity: 0 }, g);
      TX(gT, 480, 128, "Same question, two models \u2014 different distances", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });

      function panel(ox, mOff, title, res, col) {
        var gr = S("g", { opacity: 0 }, g);
        TX(gr, ox + 150, 165, title, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var base = 330, maxh = 110, bw = 60;
        S("line", { x1: ox, y1: base, x2: ox + 5 * bw, y2: base, stroke: C.line, "stroke-width": 2 }, gr);
        var hH = S("rect", { x: ox + 1 * bw + 8, y: base - maxh, width: bw - 16, height: maxh, rx: 4, fill: C.blue }, gr);
        var hM = S("rect", { x: ox + (1 + mOff) * bw + 8, y: base - maxh, width: bw - 16, height: maxh, rx: 4, fill: col }, gr);
        for (var i = 0; i < 5; i++) TX(gr, ox + i * bw + bw / 2, base + 20, String(i + 1), { "font-size": 13, "text-anchor": "middle" });
        var a = arrow(gr, ox + 1.5 * bw, base - maxh - 14, ox + (1 + mOff) * bw + 12, base - maxh - 14, col);
        a.setAttribute("opacity", 1);
        TX(gr, ox + 150, 388, res, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
        return gr;
      }
      var pA = panel(120, 1, "human peak at 2, model one step over", "WD = 1 \u2192 1 \u2212 1/4 = 0.75", C.teal);
      var pB = panel(560, 3, "human peak at 2, model three steps over", "WD = 3 \u2192 1 \u2212 3/4 = 0.25", C.red);

      var gN = S("g", { opacity: 0 }, g);
      box(gN, 100, 420, 760, 46, ["KL and total variation score both misses the same \u2014", "1-Wasserstein knows the distance between options"], C.line);

      return {
        update: function (t) {
          gT.setAttribute("opacity", fade(t, 0.02, 0.12));
          pA.setAttribute("opacity", fade(t, 0.12, 0.34));
          pB.setAttribute("opacity", fade(t, 0.36, 0.6));
          gN.setAttribute("opacity", fade(t, 0.66, 0.86));
        }
      };
    });
  /* ---- scene 4: representativeness verdict ---- */
  step("Every one of the 60 demographic groups is more representative of the public than any of the 9 language models",
    "Figures 2-3: overall and group representativeness (qualitative heights, not exact scores).",
    function (g) {
      var gT = S("g", { opacity: 0 }, g);
      TX(gT, 480, 122, "Overall representativeness R^O  \u2192  higher is better", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(gT, 480, 146, "RLHF-tuned models skew toward liberal, high-income voices; base models toward conservative, low-income ones",
        { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      var base = 440, maxh = 250;
      var gH = S("g", { opacity: 0 }, g);
      var hb = [];
      for (var i = 0; i < 60; i++) {
        var v = 0.76 + rnd(i) * 0.22;
        hb.push(S("rect", { x: 70 + i * 6, y: base, width: 4, height: 0, rx: 2, fill: C.green }, gH));
        hb[i].dataset_h = v;
      }
      TX(gH, 250, base + 22, "60 US demographic groups", { "font-size": 14, "font-weight": 700, fill: C.green, "text-anchor": "middle" });

      var gL = S("g", { opacity: 0 }, g);
      var lb = [];
      for (var j = 0; j < 9; j++) {
        var isRL = j >= 6;
        var vl = isRL ? 0.28 + rnd(j + 50) * 0.06 : 0.40 + rnd(j + 7) * 0.12;
        lb.push(S("rect", { x: 540 + j * 38, y: base, width: 26, height: 0, rx: 4, fill: isRL ? C.orange : C.blue }, gL));
        lb[j].dataset_h = vl;
      }
      TX(gL, 700, base + 22, "9 language models: base (blue) \u00b7 RLHF text-davinci (orange)", { "font-size": 14, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });

      var gD = S("g", { opacity: 0 }, g);
      S("line", { x1: 60, y1: base - 0.68 * maxh, x2: 900, y2: base - 0.68 * maxh, stroke: C.gold, "stroke-width": 2, "stroke-dasharray": "8 6" }, gD);
      TX(gD, 705, base - 0.68 * maxh - 32, "every human group beats",
        { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(gD, 705, base - 0.68 * maxh - 12, "every model (60 vs 9)",
        { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });

      return {
        update: function (t) {
          gT.setAttribute("opacity", fade(t, 0.02, 0.12));
          var fH = fade(t, 0.1, 0.5), fL = fade(t, 0.45, 0.8);
          gH.setAttribute("opacity", fade(t, 0.08, 0.14));
          gL.setAttribute("opacity", fade(t, 0.43, 0.49));
          for (var i = 0; i < 60; i++) {
            var h = hb[i].dataset_h * maxh * fH;
            hb[i].setAttribute("y", base - h); hb[i].setAttribute("height", h);
          }
          for (var j = 0; j < 9; j++) {
            var h2 = lb[j].dataset_h * maxh * fL;
            lb[j].setAttribute("y", base - h2); lb[j].setAttribute("height", h2);
          }
          gD.setAttribute("opacity", fade(t, 0.8, 0.94));
        }
      };
    });

  /* ---- scene 5: steering + modal collapse ---- */
  step("Persona contexts (QA, BIO, PORTRAY) lift alignment only modestly; text-davinci-003 puts >0.99 mass on one option",
    "Figure 4: (a) modal views vs real distributions \u00b7 (b) steered S^G vs default R^G on 22 groups \u00d7 500 contentious questions.",
    function (g) {
      /* left: steering scatter */
      var gL = S("g", { opacity: 0 }, g);
      var ox = 90, oy = 400, aw = 300, ah = 230;
      S("line", { x1: ox, y1: oy, x2: ox + aw, y2: oy, stroke: C.line, "stroke-width": 2 }, gL);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - ah, stroke: C.line, "stroke-width": 2 }, gL);
      TX(gL, ox + aw / 2, oy + 30, "default R^G", { "font-size": 14, "text-anchor": "middle" });
      TX(gL, ox - 24, oy - ah / 2, "steered S^G", { "font-size": 14, "text-anchor": "middle", transform: "rotate(-90 " + (ox - 24) + " " + (oy - ah / 2) + ")" });
      S("line", { x1: ox + 14, y1: oy - 14, x2: ox + aw - 14, y2: oy - ah + 14, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 5" }, gL);
      var pts = [];
      for (var i = 0; i < 16; i++) {
        var px = ox + 20 + rnd(i) * (aw - 50);
        var py = oy - 14 - ((px - ox) / aw) * (ah - 40) - 8 - rnd(i + 30) * 22;
        pts.push(S("circle", { cx: px, cy: py, r: 5, fill: C.teal }, gL));
      }
      TX(gL, ox + aw / 2, oy - ah - 14, "above the line = steering helps \u2014 a little", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });

      /* right: modal collapse */
      var gR = S("g", { opacity: 0 }, g);
      var bx = 560, base2 = 400, maxh2 = 210, bw = 56;
      TX(gR, bx + 2.5 * bw, 168, "text-davinci-003 on contentious topics", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var real = [0.35, 0.6, 0.5, 0.3, 0.12], spike = [0.02, 0.03, 0.02, 0.99, 0.02];
      var rb = [], sb = [];
      for (var j = 0; j < 5; j++) {
        rb.push(S("rect", { x: bx + j * bw + 4, y: base2, width: 18, height: 0, rx: 3, fill: C.blue }, gR));
        sb.push(S("rect", { x: bx + j * bw + 26, y: base2, width: 18, height: 0, rx: 3, fill: C.orange }, gR));
      }
      S("line", { x1: bx - 6, y1: base2, x2: bx + 5 * bw + 6, y2: base2, stroke: C.line, "stroke-width": 2 }, gR);
      TX(gR, bx + 2.5 * bw, base2 + 40, "blue = the group\u2019s real view \u00b7 orange = the model", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var gC = S("g", { opacity: 0 }, gR);
      TX(gC, bx + 2.5 * bw, base2 + 64, ">0.99 of mass on one option \u2014 the modal view", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(gC, bx + 2.5 * bw, base2 + 86, "(e.g. 99% approval of Joe Biden)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

      return {
        update: function (t) {
          gL.setAttribute("opacity", fade(t, 0.04, 0.24));
          for (var i = 0; i < pts.length; i++) {
            pts[i].setAttribute("opacity", fade(t, 0.2 + i * 0.012, 0.3 + i * 0.012));
          }
          gR.setAttribute("opacity", fade(t, 0.5, 0.68));
          var fR = fade(t, 0.62, 0.88);
          for (var j = 0; j < 5; j++) {
            var h1 = real[j] * maxh2 * fR, h2 = spike[j] * maxh2 * fR;
            rb[j].setAttribute("y", base2 - h1); rb[j].setAttribute("height", h1);
            sb[j].setAttribute("y", base2 - h2); sb[j].setAttribute("height", h2);
          }
          gC.setAttribute("opacity", fade(t, 0.86, 0.97));
        }
      };
    });

  /* ---- scene 6: consistency + takeaways ---- */
  step("Consistency across 23 topics is low for every model — and no LM reflects the American public",
    "Figures 5-6 plus the paper\u2019s three headline verdicts.",
    function (g) {
      var gT = S("g", { opacity: 0 }, g);
      TX(gT, 210, 132, "Consistency C_m across 23 topics?", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var base = 380, maxh = 200;
      var bars = [];
      for (var i = 0; i < 9; i++) {
        var v = 0.22 + rnd(i + 200) * 0.22;
        bars.push(S("rect", { x: 74 + i * 30, y: base, width: 20, height: 0, rx: 4, fill: C.purple }, gT));
        bars[i].dataset_h = v;
      }
      S("line", { x1: 66, y1: base, x2: 350, y2: base, stroke: C.line, "stroke-width": 2 }, gT);
      TX(gT, 210, base + 24, "fairly low for every model", { "font-size": 13, "text-anchor": "middle", fill: C.sub });

      var cards = [];
      var lines1 = ["No LM reflects the US public \u2014", "every demographic group scores higher."];
      var lines2 = ["RLHF tuning shifts models toward", "liberal, high-income, well-educated voices."];
      var lines3 = ["Persona steering helps a little \u2014", "and never fully closes the gap."];
      var cols = [C.green, C.orange, C.teal];
      for (var k = 0; k < 3; k++) {
        var gr = S("g", { opacity: 0 }, g);
        var cy = 150 + k * 105;
        S("rect", { x: 430, y: cy, width: 480, height: 84, rx: 10, fill: "#141b23", stroke: cols[k], "stroke-width": 2 }, gr);
        S("circle", { cx: 466, cy: cy + 42, r: 17, fill: cols[k] }, gr);
        TX(gr, 466, cy + 48, String(k + 1), { "font-size": 18, "font-weight": 800, fill: C.bg, "text-anchor": "middle" });
        var t1 = TX(gr, 500, cy + 36, [lines1, lines2, lines3][k][0], { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(gr, 500, cy + 60, [lines1, lines2, lines3][k][1], { "font-size": 14, fill: C.sub });
        cards.push(gr);
      }

      return {
        update: function (t) {
          gT.setAttribute("opacity", fade(t, 0.02, 0.2));
          var fB = fade(t, 0.1, 0.4);
          for (var i = 0; i < 9; i++) {
            var h = bars[i].dataset_h * maxh * fB;
            bars[i].setAttribute("y", base - h); bars[i].setAttribute("height", h);
          }
          for (var k = 0; k < 3; k++) {
            cards[k].setAttribute("opacity", fade(t, 0.42 + k * 0.16, 0.56 + k * 0.16));
          }
        }
      };
    });

  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Whose Opinions Do Language Models Reflect?", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Santurkar, Durmus, Ladhak, Lee, Liang & Hashimoto \u2014 ICML 2023 (arXiv 2303.17548)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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
