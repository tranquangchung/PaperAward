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
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  // ---- Scene 1: why surveys ----
  step("Long-form research answers are graded by hiring experts, so benchmarks stay in AI.", "ResearchQA swaps experts for survey articles.", function (g) {
    head(g, "Expert evaluation is the bottleneck");
    var L = S("g", {}, g);
    S("rect", { x: 40, y: 160, width: 400, height: 240, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, L);
    TX(L, 60, 190, "Today", { "font-size": 18, "font-weight": 700, fill: C.ink });
    TX(L, 60, 220, "Recruit Ph.D. annotators per field:", { fill: C.sub });
    TX(L, 60, 250, "cheap in AI / NLP, impossible in 75 fields", { fill: C.sub });
    chip(L, 60, 270, 120, 34, "AI: easy", C.teal);
    chip(L, 195, 270, 150, 34, "Medicine: costly", C.orange);
    chip(L, 60, 315, 170, 34, "Humanities: near-zero", C.red);
    var R = S("g", {}, g);
    S("rect", { x: 480, y: 160, width: 440, height: 240, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, R);
    TX(R, 500, 190, "ResearchQA: distill surveys", { "font-size": 18, "font-weight": 700, fill: C.ink });
    var bars = [[615, "615K candidate articles"], [54, "54K true literature reviews"], [21, "21.4K queries + 160K rubric items"]];
    bars.forEach(function (b, i) {
      var w = 30 + 340 * Math.log(1 + b[0]) / Math.log(616);
      var rect = S("rect", { x: 500, y: 215 + i * 52, width: 0, height: 30, rx: 6, fill: [C.blue, C.purple, C.teal][i] }, R);
      TX(R, 500, 208 + i * 52, b[1], { "font-size": 14, fill: C.sub });
      rect.__w = w;
    });
    arrow(g, 445, 280, 475, 280, C.teal);
    chip(g, 40, 430, 880, 44, "Survey expertise is already paid for: mine it instead of hiring graders", C.teal);
    return {
      update: function (t) {
        var e = ease(t);
        R.childNodes.forEach(function (n, i) {
          if (n.tagName === "rect" && n.__w) n.setAttribute("width", n.__w * e);
        });
      }
    };
  });

  // ---- Scene 2: pipeline ----
  step("Four LLM-run stages: venues, surveys, sections, queries.", "Every arrow is a filter checked by gpt-4.1-mini.", function (g) {
    head(g, "Mining pipeline: survey to query");
    var boxes = [
      [40, "Top-20 venues", "per field, 660 total", C.blue],
      [225, "Surveys", "keyword search, 54K", C.purple],
      [410, "Sections", "319K of 886K pass", C.orange],
      [595, "Summary trees", "questions + sentences", C.blue],
      [780, "Queries", "21.4K standalone", C.teal]
    ];
    boxes.forEach(function (b, i) {
      S("rect", { x: b[0], y: 200, width: 150, height: 86, rx: 10, fill: "none", stroke: b[3], "stroke-width": 2 }, g);
      TX(g, b[0] + 75, 232, b[1], { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, b[0] + 75, 258, b[2], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (i < 4) arrow(g, b[0] + 152, 243, b[0] + 183, 243, C.sub);
    });
    TX(g, 40, 330, "Query filters: standaloneness >= 7, answer variability <= 4,", { fill: C.sub });
    TX(g, 40, 352, "no 'this study' wording, reference answer >= 800 chars.", { fill: C.sub });
    TX(g, 40, 384, "Each query keeps the survey's knowledge cut-off date.", { fill: C.orange });
    chip(g, 40, 430, 880, 44, "One model runs generation and filtering at every stage", C.blue);
    return { update: function () {} };
  });

  // ---- Scene 3: hybrid rubric ----
  step("Rubrics come from two views, then merge into top-8 hybrid items.", "Info / depth / citation items sampled 4 + 2 + 2 per view.", function (g) {
    head(g, "Hybrid rubric: union, dedup, rerank, top-8");
    S("rect", { x: 40, y: 165, width: 250, height: 110, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 165, 192, "R_S survey rubrics", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 165, 216, "query + reference answer", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 165, 238, "info x4, depth x2, cite x2", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 40, y: 295, width: 250, height: 110, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 165, 322, "R_P parametric rubrics", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 165, 346, "query only", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 165, 368, "same item families", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 295, 220, 350, 280, C.sub);
    arrow(g, 295, 350, 350, 300, C.sub);
    S("rect", { x: 355, y: 250, width: 170, height: 80, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 440, 282, "dedup + rerank", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 440, 306, "drop unmatchable cites", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 530, 290, 585, 290, C.sub);
    var items = ["cite Razeghi 2022", "examples of studies", "correlation explained", "compare X vs Y"];
    items.forEach(function (s, i) {
      var y = 175 + i * 56;
      S("rect", { x: 590, y: y, width: 330, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 606, y + 27, (i + 1) + ". " + s, { "font-size": 14, fill: C.ink });
    });
    TX(g, 590, 408, "top-8 kept; ~61% from survey view", { "font-size": 13, fill: C.sub });
    chip(g, 40, 430, 880, 44, "Rubric = the query's grading checklist, not a vibe check", C.teal);
    return { update: function () {} };
  });

  // ---- Scene 4: expert validation ----
  step("31 Ph.D. annotators in 8 fields check what mining produced.", "Bars show shares of queries / rubric items passing each test.", function (g) {
    head(g, "Human validation of mined artifacts");
    var rows = [
      ["Queries reflect Ph.D. info needs", 96, C.teal],
      ["Rubric items deserve >= 1 sentence", 87, C.blue],
      ["Queries stylistically natural", 80, C.purple]
    ];
    rows.forEach(function (r, i) {
      var y = 185 + i * 70;
      TX(g, 40, y, r[0], { "font-size": 15, fill: C.ink });
      S("rect", { x: 40, y: y + 12, width: 700, height: 22, rx: 6, fill: "none", stroke: C.line }, g);
      var rect = S("rect", { x: 40, y: y + 12, width: 0, height: 22, rx: 6, fill: r[2] }, g);
      rect.__w = 700 * r[1] / 100;
      rect.__p = r[1];
    });
    TX(g, 40, 400, "Omission of a rubric item would degrade answer quality 69-74% of the time.", { "font-size": 14, fill: C.orange });
    chip(g, 40, 430, 880, 44, "Experts confirm: the mined queries and rubrics match real needs", C.purple);
    return {
      update: function (t) {
        var e = ease(t);
        g.childNodes.forEach(function (n) {
          if (n.tagName === "rect" && n.__w) n.setAttribute("width", n.__w * e);
        });
      }
    };
  });

  // ---- Scene 5: ensemble judge ----
  step("Coverage ratings plus direct wins decide each battle.", "Score = 4 x wins (both orders) + summed coverage; ties allowed.", function (g) {
    head(g, "Ensemble judge: Eq. 1 in action");
    TX(g, 40, 180, "Answer A", { "font-size": 16, "font-weight": 700, fill: C.ink });
    TX(g, 520, 180, "Answer B", { "font-size": 16, "font-weight": 700, fill: C.ink });
    var ca = [4, 2, 1], cb = [3, 1, 1];
    ca.forEach(function (c, i) { chip(g, 40 + i * 90, 195, 76, 34, c + "/4", C.teal); });
    cb.forEach(function (c, i) { chip(g, 520 + i * 90, 195, 76, 34, c + "/4", C.blue); });
    TX(g, 40, 262, "coverage sum 7  ->  Coverage % 58", { "font-size": 14, fill: C.sub });
    TX(g, 520, 262, "coverage sum 5  ->  Coverage % 42", { "font-size": 14, fill: C.sub });
    TX(g, 40, 300, "direct wins: A forward + A reverse = 2", { "font-size": 14, fill: C.sub });
    TX(g, 520, 300, "direct wins: 0", { "font-size": 14, fill: C.sub });
    TX(g, 40, 340, "score A = 4x2 + 7 = 15", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 520, 340, "score B = 4x0 + 5 = 5", { "font-size": 16, "font-weight": 700, fill: C.blue });
    arrow(g, 300, 355, 420, 355, C.ink);
    TX(g, 330, 385, "A wins", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 40, 412, "On expert labels: ensemble 74% vs direct judge 71% vs human ceiling 84%.", { "font-size": 13, fill: C.orange });
    chip(g, 40, 430, 880, 44, "Mixing relational and absolute evidence beats either alone", C.teal);
    return { update: function () {} };
  });

  // ---- Scene 6: tournament ----
  step("18 systems, 7.7K ensemble-judged battles, one leaderboard.", "Bradley-Terry scores; coverage shown beside each bar.", function (g) {
    head(g, "Tournament: agents lead, citations still fail");
    var rows = [
      ["sonar-deep-research", 1505, 75.3, C.teal],
      ["gemini-2.5-pro", 1244, 68.8, C.blue],
      ["claude-4-sonnet+ws", 1149, 69.2, C.blue],
      ["o4-mini-deep-research", 1145, 72.7, C.teal],
      ["gpt-4.1 (retrieval)", 1020, 64.8, C.purple]
    ];
    rows.forEach(function (r, i) {
      var y = 170 + i * 46;
      TX(g, 40, y + 16, r[0], { "font-size": 14, fill: C.ink });
      var rect = S("rect", { x: 250, y: y, width: 0, height: 24, rx: 6, fill: r[3] }, g);
      rect.__w = 480 * r[1] / 1505;
      TX(g, 740, y + 17, r[1] + "  |  " + r[2] + "%", { "font-size": 13, fill: C.sub });
    });
    TX(g, 40, 414, "Citation rubric items: 89.3% not completely covered, even by the winner.", { "font-size": 14, fill: C.red });
    TX(g, 40, 396, "Date cut-offs violated by ~30% of citations; leakage shifts coverage only ~+1.1%.", { "font-size": 13, fill: C.sub });
    chip(g, 40, 430, 880, 44, "Headroom everywhere: nobody covers the rubric the expert would write", C.red);
    return {
      update: function (t) {
        var e = ease(t);
        g.childNodes.forEach(function (n) {
          if (n.tagName === "rect" && n.__w) n.setAttribute("width", n.__w * e);
        });
      }
    };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "ResearchQA: Scholarly QA Benchmarked with Survey-Mined Rubrics", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Surveys distilled into 21K queries and rubrics; an ensemble judge ranks 18 systems.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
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

