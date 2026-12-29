/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* coqa-tacl2019 scenes */
step("Why conversation breaks single-turn QA", "SQuAD-style questions are self-contained; CoQA questions are not", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 150, width: 250, height: 130, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 185, 185, "passage", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 185, 212, "Jessica went to sit in her", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 185, 232, "rocking chair. Today was her", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 185, 252, "birthday and she was turning 80...", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 380, y: 150, width: 220, height: 60, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g1);
  TX(g1, 490, 175, "Q2: How old would she be?", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 490, 196, "alone: 'she' has no antecedent", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
  S("rect", { x: 380, y: 250, width: 220, height: 60, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 490, 272, "history: Q1 Who had a birthday?", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 490, 292, "A1: Jessica  →  'she' = Jessica", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  arrow(g2, 316, 200, 372, 182, C.red);
  arrow(g2, 316, 240, 372, 278, C.teal);
  TX(g2, 480, 372, "8,399 conversations, 127k questions: every turn may depend on the turns before it", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("A CoQA conversation", "Each turn: question, free-form answer, rationale span", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [
    ["Q1: Who had a birthday?", "Jessica", "Jessica went to sit in her rocking chair."],
    ["Q2: How old would she be?", "80", "she was turning 80"],
    ["Q3: Did she plan to have visitors?", "Yes", "Her granddaughter Annie was coming over"],
    ["Q4: How many?", "Three", "Annie ... Melanie ... Josh were coming as well"],
    ["Q5: Who?", "Annie, Melanie and Josh", "Her granddaughter Annie was coming over ..."]
  ];
  for (var i = 0; i < 5; i++) {
    var y = 130 + i * 58;
    S("rect", { x: 90, y: y, width: 780, height: 46, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.2 }, g1);
    TX(g1, 110, y + 20, rows[i][0], { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g1, 110, y + 38, "A: " + rows[i][1], { "font-size": 13, "font-weight": 800, fill: i === 3 ? C.teal : C.blue });
    TX(g1, 500, y + 29, "R: " + rows[i][2], { "font-size": 11, fill: C.dim });
  }
  TX(g2, 480, 452, "free-form answers: yes/no, counts, lists - not always passage spans", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Four baselines plus a combination", "Test F1: extractive vs generative reading", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["Seq2seq", 26.3, C.slate], ["PGNet", 44.1, C.blue], ["DrQA", 52.6, C.violet], ["DrQA+PGNet", 65.1, C.teal], ["Augmt. DrQA", 65.4, C.orange], ["Human", 88.8, C.teal]];
  for (var i = 0; i < 6; i++) {
    var y = 130 + i * 50;
    TX(g1, 60, y + 20, rows[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
    S("rect", { x: 220, y: y, width: rows[i][1] * 4.6, height: 26, rx: 6, fill: rows[i][2], opacity: 0.85 }, g1);
    TX(g1, 232 + rows[i][1] * 4.6, y + 19, String(rows[i][1]), { "font-size": 14, "font-weight": 800, fill: rows[i][2] });
  }
  TX(g2, 480, 452, "macro-average F1 of word overlap; max over human answers per question", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Combined model: extract, then naturalize", "DrQA points at evidence, PGNet rewrites it fluently", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 190, width: 200, height: 90, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 160, 225, "passage + history", { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 160, 250, "question: Who came?", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 330, y: 190, width: 250, height: 90, rx: 10, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g1);
  TX(g1, 455, 220, "DrQA: rationale span", { "font-size": 14, "font-weight": 800, fill: C.violet, "text-anchor": "middle" });
  TX(g1, 455, 248, "'Mary and her husband, Rick'", { "font-size": 13, "font-style": "italic", fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 650, y: 190, width: 250, height: 90, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g2);
  TX(g2, 775, 220, "PGNet: naturalize", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g2, 775, 248, "answer: 'Mary and Rick'", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  arrow(g0, 266, 235, 324, 235, C.orange);
  arrow(g1, 586, 235, 644, 235, C.orange);
  TX(g2, 480, 340, "span justifies the answer; generator fixes fluency for counts, yes/no, lists", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("History: two turns are enough", "Dev F1 of Augmt. DrQA vs history size", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var cols = [["0", 62.7], ["1", 66.8], ["2", 67.2], ["all", 64.5]];
  for (var i = 0; i < 4; i++) {
    var x = 180 + i * 160, h = cols[i][1] * 3.2;
    S("rect", { x: x, y: 400 - h, width: 90, height: h, rx: 6, fill: i === 2 ? C.teal : C.slate, opacity: 0.9 }, g1);
    TX(g1, x + 45, 392 - h, String(cols[i][1]), { "font-size": 15, "font-weight": 800, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle" });
    TX(g1, x + 45, 428, "history " + cols[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  }
  S("line", { x1: 140, y1: 400, x2: 820, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g2, 480, 130, "most questions depend on at most two previous turns", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 452, "Seq2seq collapses 27.5 → 21.0 with full history: long context drowns it", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The gap that defined a benchmark", "CoQA test F1, 2019", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg);
  S("rect", { x: 70, y: 140, width: 250, height: 110, rx: 12, fill: C.bg, stroke: C.orange, "stroke-width": 2.5 }, g0);
  TX(g0, 195, 185, "65.4", { "font-size": 34, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
  TX(g0, 195, 215, "best model (Augmt. DrQA)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 355, y: 140, width: 250, height: 110, rx: 12, fill: C.bg, stroke: C.teal, "stroke-width": 2.5 }, g0);
  TX(g0, 480, 185, "88.8", { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 480, 215, "human performance", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 640, y: 140, width: 250, height: 110, rx: 12, fill: C.bg, stroke: C.red, "stroke-width": 2.5 }, g1);
  TX(g1, 765, 185, "23.4", { "font-size": 34, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
  TX(g1, 765, 215, "F1 points behind humans", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 320, "extractive readers fail where answers leave the passage:", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 352, "counting 8.8 vs 24.8, multiple choice 0.0 vs 46.4 (Augmt. DrQA vs DrQA+PGNet)", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 420, "CoQA: 8k conversations · 127k questions · free-form answers · unanswerable questions", { "font-size": 13, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1], clamp(t * 1.6, 0, 1)); } };
});  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CoQA: A Conversational Question Answering Challenge", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Reddy, Chen, Manning - TACL 2019: 8k conversations, 127k free-form questions, 23.4 F1 behind humans", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
