/* WikiQA: A Challenge Dataset for Open-Domain Question Answering (Yang, Yih & Meek - EMNLP 2015) - 6 scenes.
   All numbers from the paper (ACL D15-1237): Tables 1-5, Figure 1, Sections 1-3. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
  /* ---- scene 1: the problem ---- */
  step("QASENT selected candidate sentences by keyword overlap - a bias that inflated lexical baselines.",
    "Yih et al. 2013: simple word matching outperformed sophisticated approaches on QASENT.",
    function (g) {
      heading(g, "The problem: the old benchmark was rigged by construction");
      var left = card(g, 60, 140, 400, 150, C.red, "QASENT (2007)", [
        "TREC 8-13 questions: logs + human editors",
        "candidates share >= 1 content word",
        "word matching looks deceptively strong",
        "every question assumed to have an answer"
      ]);
      var right = card(g, 500, 140, 400, 150, C.teal, "WikiQA (this paper)", [
        "3,047 real Bing queries (2010-2011)",
        "ALL summary sentences are candidates",
        "20.3% of answers share no content word",
        "1,805 questions have NO answer at all"
      ]);
      arrow(g, 466, 215, 494, 215, C.teal);
      var note = TX(g, 480, 360, "Goal: rank the candidates - and know when none of them answers.", { fill: C.dim, "font-size": 15, "text-anchor": "middle" });
      return { update: function (t) {
        left.setAttribute("opacity", ease(clamp(t / 0.4, 0, 1)));
        right.setAttribute("opacity", ease(clamp((t - 0.3) / 0.4, 0, 1)));
        note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.4, 0, 1)));
      } };
    });

  /* ---- scene 2: dataset construction ---- */
  step("WikiQA construction: real Bing queries, then every sentence of the linked Wikipedia summary becomes a candidate.",
    "Logs May 2010 - Jul 2011; ~2% of queries pass heuristics; 3,050 sampled by frequency.",
    function (g) {
      heading(g, "Building WikiQA: from query logs to unbiased candidates");
      var stages = [
        card(g, 40, 170, 196, 145, C.blue, "Bing query logs", [
          "May 2010 - Jul 2011", "real user queries,", "question-like: ~2%", "pass the heuristics"]),
        card(g, 268, 170, 196, 145, C.blue, "Quality filters", [
          "WH-word or '?',", "not entity names,", "5+ unique users,", "clicks on Wikipedia"]),
        card(g, 496, 170, 196, 145, C.blue, "Sampled questions", [
          "3,050 by frequency", "-> 3,047 kept;", "each linked to a", "Wikipedia page"]),
        card(g, 724, 170, 196, 145, C.teal, "Candidates", [
          "ALL summary sentences,", "no keyword filter;", "29,258 labeled", "sentences in total"])
      ];
      var arrows = [
        arrow(g, 240, 242, 264, 242, C.dim),
        arrow(g, 468, 242, 492, 242, C.dim),
        arrow(g, 696, 242, 720, 242, C.dim)
      ];
      var ex = TX(g, 480, 380, "Fig. 1: 'Who wrote second Corinthians?' - the boxed summary paragraph is the whole candidate pool.",
        { fill: C.sub, "font-size": 14.5, "text-anchor": "middle" });
      var ex2 = TX(g, 480, 410, "Its second sentence answers; the answer phrase is 'Paul the Apostle and Timothy our brother'.",
        { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          stages[i].setAttribute("opacity", ease(clamp((t - 0.12 * i) / 0.3, 0, 1)));
        }
        ex.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
        ex2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      } };
    });

  /* ---- scene 3: annotation cascade ---- */
  step("Cascaded crowdsourcing: paragraph-level gate, then per-sentence checkboxes; three workers, majority vote.",
    "Inconsistent labels verified by a second crowd; answer phrases added by the authors.",
    function (g) {
      heading(g, "Labeling: a two-stage cascade, three workers per question");
      var s1 = card(g, 60, 145, 380, 128, C.blue, "Stage 1 - the paragraph", [
        "'Does this short paragraph", "answer the question?'", "No -> every sentence wrong"]);
      var s2 = card(g, 520, 145, 380, 128, C.teal, "Stage 2 - the sentences", [
        "checkbox beside each sentence;", "check those that answer it", "in isolation, coreferences fixed"]);
      var ya = arrow(g, 444, 209, 516, 209, C.dim);
      var yes = TX(g, 480, 196, "Yes", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
      var ws = [];
      var xs = [250, 480, 710];
      for (var i = 0; i < 3; i++) {
        var w = S("g", null, g);
        S("circle", { cx: xs[i], cy: 335, r: 24, fill: "#141a22", stroke: C.orange, "stroke-width": 2 }, w);
        TX(w, xs[i], 341, "W" + (i + 1), { fill: C.ink, "font-size": 14, "font-weight": 600, "text-anchor": "middle" });
        ws.push(w);
        arrow(g, xs[i], 361, 480 + (i - 1) * 60, 398, C.dim);
      }
      var vote = TX(g, 480, 428, "majority vote of all workers = final label", { fill: C.ink, "font-size": 15, "font-weight": 600, "text-anchor": "middle" });
      var res = TX(g, 480, 456, "1,473 of 29,258 sentences are answers; 1,805 questions keep NO answer", { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" });
      return { update: function (t) {
        s1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        s2.setAttribute("opacity", ease(clamp((t - 0.2) / 0.3, 0, 1)));
        yes.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
        for (var i = 0; i < 3; i++) ws[i].setAttribute("opacity", ease(clamp((t - 0.4 - 0.08 * i) / 0.25, 0, 1)));
        vote.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
        res.setAttribute("opacity", ease(clamp((t - 0.78) / 0.2, 0, 1)));
      } };
    });

  /* ---- scene 4: the model flip ---- */
  step("On WikiQA, semantic models beat lexical matchers - the QASENT ordering flips.",
    "WikiQA MAP on answerable questions; word-count features still add ~3-4 points to the CNN.",
    function (g) {
      heading(g, "The flip: semantics win on natural data (WikiQA MAP)");
      var data = [
        ["Word Cnt", 0.4891, C.red],
        ["Paragraph Vector", 0.5110, C.red],
        ["LCLR (lexical-semantic)", 0.5993, C.orange],
        ["bigram CNN", 0.6190, C.blue],
        ["CNN-Cnt", 0.6520, C.teal]
      ];
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        bars.push(hbar(g, 220, 160 + i * 58, 520, 16, data[i][2], data[i][0], data[i][1].toFixed(4)));
      }
      var note = TX(g, 480, 462, "On QASENT the order flips: Word Cnt (0.5919) beat PV and CNN; LCLR led at 0.6954.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < bars.length; i++) {
          var p = ease(clamp((t - 0.08 * i) / 0.45, 0, 1));
          bars[i].set((data[i][1] / 0.72) * p, p >= 1);
        }
        note.setAttribute("opacity", ease(clamp((t - 0.6) / 0.3, 0, 1)));
      } };
    });

  /* ---- scene 5: triggering ---- */
  step("Answer triggering: predict whether ANY candidate answers, using a thresholded top-1 rule.",
    "Question-level P/R/F1; CNN-Cnt best F1 30.61, rising to 32.17 with a question-length feature.",
    function (g) {
      heading(g, "Two tasks, two metrics");
      var sel = card(g, 60, 145, 400, 128, C.blue, "Answer selection", [
        "rank ALL candidate sentences;", "MAP / MRR computed on", "questions that HAVE answers"]);
      var trg = card(g, 500, 145, 400, 128, C.orange, "Answer triggering", [
        "does ANY candidate answer?", "question-level P / R / F1;", "staying silent is correct", "when the pool has no answer"]);
      var rule = TX(g, 480, 330, "answered  <=>  max score over candidates >= tau   (tau tuned on dev F1)",
        { fill: C.ink, "font-size": 16, "font-weight": 600, "text-anchor": "middle" });
      var hard = TX(g, 480, 372, "Best system CNN-Cnt: question-level F1 only 30.61 - large room to improve.",
        { fill: C.orange, "font-size": 14.5, "text-anchor": "middle" });
      var ex = TX(g, 480, 412, "'How long was I Love Lucy on the air?' - a CBS date span answers it; no overlap says so.",
        { fill: C.dim, "font-size": 13.5, "text-anchor": "middle" });
      return { update: function (t) {
        sel.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        trg.setAttribute("opacity", ease(clamp((t - 0.2) / 0.3, 0, 1)));
        rule.setAttribute("opacity", ease(clamp((t - 0.45) / 0.25, 0, 1)));
        hard.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
        ex.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      } };
    });

  /* ---- scene 6: headline ---- */
  step("WikiQA: a natural, 10x-larger QA benchmark that made answer triggering a first-class task.",
    "Yang, Yih & Meek, EMNLP 2015 - data and evaluation script at aka.ms/WikiQA.",
    function (g) {
      heading(g, "What WikiQA left behind");
      var c1 = card(g, 40, 160, 273, 150, C.teal, "The dataset", [
        "3,047 questions", "29,258 sentences", "1,473 answers", "10x QASENT's size"]);
      var c2 = card(g, 343, 160, 273, 150, C.blue, "The flip", [
        "CNN-Cnt best: 0.6520 MAP", "0.6652 MRR on WikiQA", "vs LCLR 0.5993 / 0.6086", "matchers collapse to 0.4891"]);
      var c3 = card(g, 646, 160, 273, 150, C.orange, "The new task", [
        "answer triggering", "best F1 only 32.17", "(+ question length)", "still unsolved in 2015"]);
      var l1 = TX(g, 480, 380, "WikiQA made 'is there an answer at all?' a first-class question.",
        { fill: C.ink, "font-size": 16, "font-weight": 600, "text-anchor": "middle" });
      var l2 = TX(g, 480, 414, "Its lesson - natural data defeats lexical-overlap systems - shaped retrieval-based QA.",
        { fill: C.dim, "font-size": 14, "text-anchor": "middle" });
      return { update: function (t) {
        c1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        c2.setAttribute("opacity", ease(clamp((t - 0.15) / 0.3, 0, 1)));
        c3.setAttribute("opacity", ease(clamp((t - 0.3) / 0.3, 0, 1)));
        l1.setAttribute("opacity", ease(clamp((t - 0.55) / 0.25, 0, 1)));
        l2.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      } };
    }
  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "WikiQA: Open-Domain Question Answering", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yang, Yih & Meek, EMNLP 2015 — real Bing queries, unbiased candidates, and the answer-triggering task.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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