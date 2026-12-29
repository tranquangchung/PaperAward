/* RACE: EXAMS AS A REASONING BENCHMARK - animation.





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

  /* ---------- scene 1: why another reading-comprehension set ---------- */
  step("Reading comprehension in 2016 mostly tested retrieval - RACE tested reasoning.",
    "Span-based sets let models copy; RACE answers are often not in the passage at all.", function (g) {
    var b1 = box(g, 40, 120, 420, 170, C.blue);
    txt(g, 60, 150, "THE 2016 BENCHMARKS", { "font-size": 15.5, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 178, "CNN/Daily Mail, SQuAD, NewsQA", { "font-size": 14.5, fill: C.ink });
    txt(g, 60, 202, "answer = a span copied from the passage", { "font-size": 14.5, fill: C.sub });
    txt(g, 60, 226, "strong scores could come from word overlap", { "font-size": 14.5, fill: C.sub });
    txt(g, 60, 256, "21% / 20.5% / 33.9% reasoning questions", { "font-size": 14, fill: C.dim });
    var b2 = box(g, 520, 120, 400, 170, C.teal);
    txt(g, 540, 150, "RACE", { "font-size": 15.5, fill: C.teal, "font-weight": 700 });
    txt(g, 540, 178, "real English exams, ages 12-18 (China)", { "font-size": 14.5, fill: C.ink });
    txt(g, 540, 202, "four-option questions, one gold answer", { "font-size": 14.5, fill: C.sub });
    txt(g, 540, 226, "answers need NOT be spans of the passage", { "font-size": 14.5, fill: C.orange });
    txt(g, 540, 256, "27,933 passages / 97,687 questions", { "font-size": 14, fill: C.dim });
    var ga = arrow(g, 470, 200, 512, 200, C.sub, "5 5");
    var n1 = txt(g, 40, 330, "questions were written by English instructors to test human students -", { "font-size": 15, fill: C.ink });
    var n2 = txt(g, 40, 356, "so the designers of RACE expected machines to fail where matchers succeed", { "font-size": 15, fill: C.ink });
    var n3 = txt(g, 40, 392, "and they did: best 2017 model 43.3%, human ceiling 94.5%", { "font-size": 15.5, fill: C.orange, "font-weight": 700 });
    return { update: function (t) {
      O(b1, F(t, 0, 0.2)); O(ga[0], F(t, 0.2, 0.32)); O(ga[1], F(t, 0.2, 0.32)); O(b2, F(t, 0.25, 0.45));
      O(n1, F(t, 0.5, 0.65)); O(n2, F(t, 0.6, 0.75)); O(n3, F(t, 0.75, 0.9));
    } };
  });

  /* ---------- scene 2: the five question types ---------- */
  step("Every question belongs to one of five types - ordered by how much reasoning they need.",
    "Table 4: type mix from a 1,000-label Amazon Mechanical Turk audit of 500 sampled questions.", function (g) {
    txt(g, 40, 118, "share of questions, RACE (Table 4)", { "font-size": 13.5, fill: C.dim });
    var names = ["Word-Match", "Paraphrase", "Single-Reason", "Multi-Reason", "Ambiguous"];
    var vals = [15.8, 19.2, 33.4, 25.8, 5.8];
    var cols = [C.gray, C.blue, C.orange, C.orange, C.purple];
    var bars = [], vt = [];
    for (var i = 0; i < 5; i++) {
      var x = 70 + i * 175, h = vals[i] * 6.2;
      var b = S("rect", { x: x, y: 380, width: 90, height: 0, fill: cols[i], rx: 4 }, g);
      bars.push([b, h]);
      var v = TX(g, x + 45, 374, "", { "font-size": 14, fill: cols[i] === C.gray ? C.sub : cols[i], "text-anchor": "middle", "font-weight": 700 });
      vt.push([v, vals[i]]);
      txt(g, x + 45, 404, names[i], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 50, y1: 380, x2: 930, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
    var hl = txt(g, 40, 448, "reasoning = Single + Multi = 59.2%", { "font-size": 16, fill: C.orange, "font-weight": 800 });
    var cmp = txt(g, 40, 474, "vs 21% CNN/Daily Mail - 20.5% SQuAD - 33.9% NewsQA;  word-match is RACE's LOWEST easy class (15.8%)", { "font-size": 13.5, fill: C.sub });
    return { update: function (t) {
      for (var i = 0; i < bars.length; i++) {
        var hh = bars[i][1] * F(t, 0.05 + i * 0.06, 0.3 + i * 0.06);
        bars[i][0].setAttribute("height", hh);
        bars[i][0].setAttribute("y", 380 - hh);
        vt[i][0].textContent = (vals[i] * F(t, 0.05 + i * 0.06, 0.3 + i * 0.06)).toFixed(1) + "%";
        vt[i][0].setAttribute("y", 380 - hh - 7);
      }
      O(hl, F(t, 0.55, 0.7)); O(cmp, F(t, 0.68, 0.85));
    } };
  });

  /* ---------- scene 3: why matching fails ---------- */
  step("A world-knowledge question from the paper: no option word appears in the passage.",
    "Section 3.3 subdivision 5 - 'world knowledge': most frequent questions here involve simple arithmetic.", function (g) {
    var ev = box(g, 40, 120, 880, 56, C.line);
    txt(g, 60, 154, "Evidence:  \"The park is open from 8 am to 5 pm.\"", { "font-size": 15.5, fill: C.ink });
    var qq = box(g, 40, 196, 880, 56, C.blue);
    txt(g, 60, 230, "Question:  \"The park is open ______ hours a day.\"", { "font-size": 15.5, fill: C.ink });
    var opts = [["A. eight", C.gray], ["B. nine", C.teal], ["C. ten", C.gray], ["D. eleven", C.gray]];
    var obs = [];
    for (var i = 0; i < 4; i++) {
      var x = 40 + i * 225;
      var ob = box(g, x, 272, 205, 50, opts[i][1]);
      obs.push(ob);
      txt(g, x + 20, 303, opts[i][0], { "font-size": 15, fill: opts[i][1] === C.teal ? C.teal : C.ink, "font-weight": opts[i][1] === C.teal ? 800 : 400 });
    }
    var m = txt(g, 40, 366, "word overlap with the passage:  0 of 4 options   -   a span matcher has nothing to grab", { "font-size": 15, fill: C.red });
    var m2 = txt(g, 40, 392, "\"nine\" must be COMPUTED:  17:00 - 8:00 = 9 hours  (option D \"eleven\" is a distractor for 11-hour readers)", { "font-size": 14.5, fill: C.sub });
    var m3 = txt(g, 40, 434, "attitude questions fail the same way: evidence = a quoted opinion, options = suspicious / positive / enthusiastic / indifferent", { "font-size": 14, fill: C.dim });
    return { update: function (t) {
      O(ev, F(t, 0, 0.15)); O(qq, F(t, 0.12, 0.28));
      for (var i = 0; i < 4; i++) O(obs[i], F(t, 0.25 + i * 0.05, 0.4 + i * 0.05));
      O(m, F(t, 0.5, 0.65)); O(m2, F(t, 0.6, 0.75)); O(m3, F(t, 0.75, 0.9));
    } };
  });

  /* ---------- scene 4: exam-to-benchmark pipeline ---------- */
  step("From scanned exam papers to a benchmark: OCR, clean, split, audit.",
    "Tables 2 and 3: the splits and the statistics that make RACE-H harder than RACE-M.", function (g) {
    var steps = [["EXAMS", "English papers\\nages 12-18", C.purple],
                 ["OCR", "tesseract-ocr\\n+ ABBYY FineReader", C.blue],
                 ["CLEAN + STRUCTURE", "passage, question,\\n4 options, gold", C.blue],
                 ["SPLIT", "RACE-M / RACE-H\\ntrain / dev / test", C.teal]];
    var boxes = [];
    for (var i = 0; i < 4; i++) {
      var x = 40 + i * 232;
      var b = box(g, x, 120, 208, 118, steps[i][2]);
      boxes.push(b);
      txt(g, x + 16, 148, steps[i][0], { "font-size": 14, fill: steps[i][2], "font-weight": 700 });
      var lines = steps[i][1].split("\\n");
      for (var j = 0; j < lines.length; j++)
        txt(g, x + 16, 176 + j * 24, lines[j], { "font-size": 13.5, fill: C.sub });
      if (i < 3) arrow(g, x + 210, 179, x + 230, 179, C.sub);
    }
    var m = box(g, 40, 280, 430, 96, C.line);
    txt(g, 60, 308, "RACE-M  (middle school)", { "font-size": 14, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 332, "6,409 / 368 / 362 passages - vocab 32,811", { "font-size": 13.5, fill: C.ink });
    txt(g, 60, 356, "passages avg 231.1 words", { "font-size": 13.5, fill: C.sub });
    var h = box(g, 490, 280, 430, 96, C.line);
    txt(g, 510, 308, "RACE-H  (high school)", { "font-size": 14, fill: C.purple, "font-weight": 700 });
    txt(g, 510, 332, "18,728 / 1,021 / 1,045 passages - vocab 125,120", { "font-size": 13.5, fill: C.ink });
    txt(g, 510, 356, "passages avg 353.1 words", { "font-size": 13.5, fill: C.sub });
    var a = box(g, 40, 398, 880, 52, C.orange);
    txt(g, 60, 430, "type audit: 100 passages -> 500 questions -> 2 master turkers each -> 1,000 labels ($0.70 / $1.00 per passage)", { "font-size": 14, fill: C.orange });
    return { update: function (t) {
      for (var i = 0; i < 4; i++) O(boxes[i], F(t, 0.05 + i * 0.1, 0.2 + i * 0.1));
      O(m, F(t, 0.5, 0.65)); O(h, F(t, 0.6, 0.75)); O(a, F(t, 0.8, 0.95));
    } };
  });

  /* ---------- scene 5: the attentive-reader scoring path ---------- */
  step("Both neural baselines end the same way: score 4 options, softmax, pick the top.",
    "Stanford AR: bilinear attention (Eq. 1). GA reader: same head on multi-hop representations.", function (g) {
    var p1 = box(g, 40, 120, 250, 120, C.blue);
    txt(g, 60, 148, "passage + question", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 174, "bidirectional GRUs", { "font-size": 13.5, fill: C.sub });
    txt(g, 60, 198, "h_p1..h_pn ,  h_q", { "font-size": 14, fill: C.sub });
    arrow(g, 292, 180, 332, 180, C.sub);
    var p2 = box(g, 336, 120, 270, 120, C.orange);
    txt(g, 356, 148, "bilinear attention", { "font-size": 14.5, fill: C.orange, "font-weight": 700 });
    txt(g, 356, 174, "a_i = softmax((h_pi)^T W1 h_q)", { "font-size": 13.5, fill: C.ink });
    txt(g, 356, 198, "s_p = sum_i a_i h_pi", { "font-size": 13.5, fill: C.ink });
    arrow(g, 608, 180, 648, 180, C.sub);
    var p3 = box(g, 652, 120, 268, 120, C.teal);
    txt(g, 672, 148, "option scoring", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    txt(g, 672, 174, "p_i = softmax_i(h_oi W2 s_d)", { "font-size": 13.5, fill: C.ink });
    txt(g, 672, 198, "i = 1..4 options", { "font-size": 13.5, fill: C.sub });
    var names = ["A", "B", "C", "D"], ps = [0.14, 0.52, 0.19, 0.15];
    var pbar = [], pv = [];
    for (var i = 0; i < 4; i++) {
      var x = 180 + i * 170, hh = ps[i] * 220;
      var b = S("rect", { x: x, y: 420, width: 90, height: 0, fill: i === 1 ? C.teal : C.gray, rx: 4 }, g);
      pbar.push([b, hh]);
      var v = TX(g, x + 45, 414, "", { "font-size": 13.5, fill: i === 1 ? C.teal : C.sub, "text-anchor": "middle" });
      pv.push([v, ps[i]]);
      txt(g, x + 45, 444, names[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 150, y1: 420, x2: 880, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
    txt(g, 40, 268, "gold = B (\"nine\") - the model must rank it above three distractors", { "font-size": 14, fill: C.dim });
    return { update: function (t) {
      O(p1, F(t, 0, 0.15)); O(p2, F(t, 0.15, 0.3)); O(p3, F(t, 0.3, 0.45));
      for (var i = 0; i < 4; i++) {
        var e = F(t, 0.5 + i * 0.05, 0.7 + i * 0.05);
        pbar[i][0].setAttribute("height", pbar[i][1] * e);
        pbar[i][0].setAttribute("y", 420 - pbar[i][1] * e);
        pv[i][0].textContent = (pv[i][1] * e * 100).toFixed(0) + "%";
        pv[i][0].setAttribute("y", 420 - pbar[i][1] * e - 7);
      }
    } };
  });

  /* ---------- scene 6: headline results ---------- */
  step("The gap that defined 2017-2019 machine comprehension: 43 vs 95.",
    "Table 5, pooled RACE accuracy - random is 24.9%.", function (g) {
    txt(g, 40, 118, "accuracy on pooled RACE (Table 5)", { "font-size": 13.5, fill: C.dim });
    var names = ["Random", "Sliding-Win", "Stanford AR", "GA", "Turkers", "Ceiling"];
    var vals = [24.9, 32.2, 43.3, 44.1, 73.3, 94.5];
    var cols6 = [C.gray, C.blue, C.blue, C.orange, C.teal, C.purple];
    var bars = [], vt = [];
    for (var i = 0; i < 6; i++) {
      var x = 70 + i * 148, h = vals[i] * 2.6;
      var b = S("rect", { x: x, y: 400, width: 78, height: 0, fill: cols6[i], rx: 4 }, g);
      bars.push([b, h]);
      var v = TX(g, x + 39, 394, "", { "font-size": 14, fill: cols6[i] === C.gray ? C.sub : cols6[i], "text-anchor": "middle", "font-weight": 700 });
      vt.push([v, vals[i]]);
      txt(g, x + 39, 424, names[i], { "font-size": 12.5, fill: i >= 4 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": i === 5 ? 700 : 400 });
    }
    S("line", { x1: 40, y1: 400, x2: 930, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
    var k1 = txt(g, 40, 458, "best 2017 model 43.3%  -  about half the 94.5% human ceiling  -  turkers in between at 73.3%", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    var pr = txt(g, 40, 484, "per-type analysis (Figure 1): turkers excel at word matching and stumble on reasoning; the neural models stay flat across all five categories", { "font-size": 12.5, fill: C.dim });
    return { update: function (t) {
      var e = ease(Math.min(1, t / 0.7));
      for (var i = 0; i < bars.length; i++) {
        var hh = bars[i][1] * e;
        bars[i][0].setAttribute("height", hh);
        bars[i][0].setAttribute("y", 400 - hh);
        vt[i][0].textContent = (vals[i] * e).toFixed(1);
        vt[i][0].setAttribute("y", 400 - hh - 8);
        O(vt[i][0], e > 0.95 ? 1 : 0);
      }
      O(k1, F(t, 0.75, 0.9)); O(pr, F(t, 0.85, 1.0));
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
    TX(svg, 40, 54, "RACE: EXAMS AS A REASONING BENCHMARK", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lai et al. (EMNLP 2017): 97,687 exam questions where matching fails - models 43.3%, humans 94.5%", { "font-size": 16, fill: C.sub });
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