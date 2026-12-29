/* FairEval - Large Language Models are not Fair Evaluators (ACL 2024) — animated explainer.
   Position bias in LLM judges + BPC / MEC / BPDE calibration fixes. Test with:
   <script src="assets/anim/fair-evaluators-acl2024.js"></script> */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }

  /* ---------- Scene 1: position bias — swap flips the verdict ---------- */
  step("Same answers, swapped order — the verdict flips. LLM judges are position-biased.",
    "FairEval benchmark · 17 datasets, 9 tasks · Table 2",
    function (g) {
      var q = box(g, 330, 112, 300, 52, "Question q  +  two candidate answers", C.blue, 14);
      var p1 = box(g, 70, 208, 360, 96, "ORDER 1\n[A] appears first,  [B] second", C.teal, 14);
      var p2 = box(g, 530, 208, 360, 96, "ORDER 2\n[B] appears first,  [A] second", C.orange, 14);
      var a1 = arrow(g, 420, 164, 260, 208, C.dim);
      var a2 = arrow(g, 540, 164, 700, 208, C.dim);
      var v1 = TX(g, 250, 348, "verdict:  A wins", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var v2 = TX(g, 710, 348, "verdict:  B wins", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var av1 = arrow(g, 250, 304, 250, 326, C.teal);
      var av2 = arrow(g, 710, 304, 710, 326, C.red);
      var s1 = TX(g, 480, 402, "Vicuna-13B vs ChatGPT · GPT-4 as judge:", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var s2 = TX(g, 480, 432, "win rate 51.3% when A is 1st   vs   23.8% when A is 2nd", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show(q, e > 0.02 ? 1 : 0); show(a1, e > 0.18 ? 1 : 0); show(a2, e > 0.18 ? 1 : 0);
          show(p1, e > 0.28 ? 1 : 0); show(p2, e > 0.45 ? 1 : 0);
          show(v1, e > 0.55 ? 1 : 0); show(av1, e > 0.55 ? 1 : 0);
          show(v2, e > 0.7 ? 1 : 0); show(av2, e > 0.7 ? 1 : 0);
          show(s1, e > 0.82 ? 1 : 0); show(s2, e > 0.88 ? 1 : 0);
        }
      };
    });

  /* ---------- Scene 2: conflict rates (Table 2) ---------- */
  step("Swap the order: ChatGPT's verdict changes on 66 of 80 pairs; GPT-4 on 37 of 80.",
    "Table 2 · conflict rate = share of pairs whose verdict flips after swapping",
    function (g) {
      TX(g, 480, 132, "Conflict rate under order swap", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 158, "on 80 comparison pairs (Vicuna-13B vs ChatGPT)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var b1 = bar(g, 250, 400, 110, C.blue, 46.3, 100, 210, "46.3%");
      var b2 = bar(g, 560, 400, 110, C.red, 82.5, 100, 210, "82.5%");
      var j1 = TX(g, 305, 428, "GPT-4 judge", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var j2 = TX(g, 615, 428, "ChatGPT judge", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var n1 = TX(g, 305, 452, "37 / 80 pairs flip", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 615, 452, "66 / 80 pairs flip", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var k = TX(g, 480, 478, "Agreement with humans:  ChatGPT kappa 0.06  ·  GPT-4 kappa 0.24", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          b1.set(clamp(e / 0.45, 0, 1)); b2.set(clamp((e - 0.2) / 0.45, 0, 1));
          show(b1.rect, e > 0.02 ? 1 : 0); show(b1.val, e > 0.02 ? 1 : 0);
          show(b2.rect, e > 0.2 ? 1 : 0); show(b2.val, e > 0.2 ? 1 : 0);
          show([j1, j2], e > 0.45 ? 1 : 0);
          show([n1, n2], e > 0.6 ? 1 : 0); show(k, e > 0.75 ? 1 : 0);
        }
      };
    });

  /* ---------- Scene 3: two cheap fixes — BPC + MEC ---------- */
  step("Two cheap fixes: average both presentation orders (BPC), and write evidence before scoring (MEC).",
    "Equations 2-3 · sampling temperature 0.6 · k = 3 samples is the sweet spot (Fig 4)",
    function (g) {
      var p1 = TX(g, 250, 132, "Position bias", { "font-size": 18, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var p2 = TX(g, 710, 132, "Noise from one sample", { "font-size": 18, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var f1 = box(g, 70, 158, 360, 130, "BPC  ·  Balanced Position Calibration\n\nscore(A) = ( score with A first\n+ score with A second ) / 2", C.teal, 14);
      var f2 = box(g, 530, 158, 360, 130, "MEC  ·  Multiple Evidence Calibration\n\nprompt the model to write the\nevaluation evidence, then the score", C.blue, 14);
      var a1 = arrow(g, 250, 288, 250, 322, C.dim);
      var a2 = arrow(g, 710, 288, 710, 322, C.dim);
      var r1 = TX(g, 250, 350, "order effect largely cancels", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var r2 = TX(g, 710, 350, "reasoning precedes the verdict", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var m = box(g, 250, 384, 460, 74, "k = 3 evidence samples per order, temperature 0.6\nChatGPT conflict rate:  82.5%  ->  35.0%   (Table 5)", C.orange, 14);
      var a3 = arrow(g, 250, 366, 380, 384, C.dim);
      var a4 = arrow(g, 710, 366, 580, 384, C.dim);
      return {
        update: function (e) {
          show(p1, e > 0.02 ? 1 : 0); show(p2, e > 0.02 ? 1 : 0);
          show(f1, e > 0.12 ? 1 : 0); show(f2, e > 0.3 ? 1 : 0);
          show(a1, e > 0.45 ? 1 : 0); show(r1, e > 0.5 ? 1 : 0);
          show(a2, e > 0.6 ? 1 : 0); show(r2, e > 0.65 ? 1 : 0);
          show(a3, e > 0.75 ? 1 : 0); show(a4, e > 0.75 ? 1 : 0);
          show(m, e > 0.82 ? 1 : 0);
        }
      };
    });

  /* ---------- Scene 4: BPDE routing ---------- */
  step("BPDE keeps the LLM verdict when scores are far apart and pays humans only for near ties (Top-beta = 20%).",
    "Equation 5 · beats Vanilla DE and random routing at every threshold (Fig 5)",
    function (g) {
      var h1 = TX(g, 250, 132, "Scores far apart  (e.g. 8 vs 3)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var h2 = TX(g, 710, 132, "Scores nearly tied  (e.g. 6 vs 6)", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var c1 = box(g, 110, 158, 280, 66, "LLM:  A = 8      B = 3\ngap = 5", C.teal, 15);
      var c2 = box(g, 570, 158, 280, 66, "LLM:  A = 6      B = 6\ngap ~ 0", C.orange, 15);
      var a1 = arrow(g, 250, 224, 250, 258, C.teal);
      var a2 = arrow(g, 710, 224, 710, 258, C.orange);
      var r1 = box(g, 90, 258, 320, 80, "KEEP the LLM verdict\nfree — no human needed", C.teal, 15);
      var r2 = box(g, 550, 258, 320, 80, "ROUTE to human annotators\nspend on the Top-20% riskiest pairs", C.red, 15);
      var n = TX(g, 480, 384, "Only ~20% of pairs need humans, yet accuracy tracks full HITLC:", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var n2 = TX(g, 480, 416, "BPDE beats Vanilla DE and Random DE at every threshold", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          show(h1, e > 0.02 ? 1 : 0); show(h2, e > 0.02 ? 1 : 0);
          show(c1, e > 0.1 ? 1 : 0); show(c2, e > 0.1 ? 1 : 0);
          show(a1, e > 0.3 ? 1 : 0); show(r1, e > 0.38 ? 1 : 0);
          show(a2, e > 0.5 ? 1 : 0); show(r2, e > 0.58 ? 1 : 0);
          show(n, e > 0.75 ? 1 : 0); show(n2, e > 0.85 ? 1 : 0);
        }
      };
    });

  /* ---------- Scene 5: FairEval accuracy (Table 4) ---------- */
  step("Calibration lifts accuracy on FairEval: ChatGPT 44.4 to 71.3, GPT-4 52.7 to 73.8 (Table 4).",
    "Agreement with human judgments, % · dashed line = human inter-annotator average 71.7%",
    function (g) {
      var lg1 = S("rect", { x: 330, y: 120, width: 16, height: 16, rx: 3, fill: C.teal }, g);
      var lg1t = TX(g, 354, 133, "ChatGPT", { "font-size": 14, fill: C.sub, opacity: 0 });
      var lg2 = S("rect", { x: 520, y: 120, width: 16, height: 16, rx: 3, fill: C.blue }, g);
      var lg2t = TX(g, 544, 133, "GPT-4", { "font-size": 14, fill: C.sub, opacity: 0 });
      var base = S("line", { x1: 120, y1: 430, x2: 840, y2: 430, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var b1 = bar(g, 200, 430, 46, C.teal, 44.4, 80, 280, "44.4");
      var b2 = bar(g, 254, 430, 46, C.blue, 52.7, 80, 280, "52.7");
      var b3 = bar(g, 430, 430, 46, C.teal, 58.8, 80, 280, "58.8");
      var b4 = bar(g, 484, 430, 46, C.blue, 62.5, 80, 280, "62.5");
      var b5 = bar(g, 660, 430, 46, C.teal, 71.3, 80, 280, "71.3");
      var b6 = bar(g, 714, 430, 46, C.blue, 73.8, 80, 280, "73.8");
      var hl = S("line", { x1: 140, y1: 179, x2: 830, y2: 179, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 6", opacity: 0 }, g);
      var hlt = TX(g, 146, 171, "human avg 71.7%", { "font-size": 13, fill: C.orange, "text-anchor": "start", opacity: 0 });
      var x1 = TX(g, 250, 456, "VANILLA", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var x2 = TX(g, 480, 456, "MEC + BPC", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var x3 = TX(g, 710, 456, "+ HITLC (BPDE)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var bars = [b1, b2, b3, b4, b5, b6];
      return {
        update: function (e) {
          show([lg1, lg1t, lg2, lg2t, base], e > 0.02 ? 1 : 0);
          for (var i = 0; i < bars.length; i++) {
            bars[i].set(clamp((e - 0.08 - i * 0.07) / 0.4, 0, 1));
            show(bars[i].rect, e > 0.08 + i * 0.07 ? 1 : 0);
            show(bars[i].val, e > 0.08 + i * 0.07 ? 1 : 0);
          }
          show([x1, x2, x3], e > 0.55 ? 1 : 0);
          show([hl, hlt], e > 0.68 ? 1 : 0);
        }
      };
    });

  /* ---------- Scene 6: headline ---------- */
  step("ChatGPT + HITLC reaches 71.3% vs 71.7% human average, at 61% of the annotation cost.",
    "Table 4 · BPDE + human-in-the-loop calibration closes the gap with humans",
    function (g) {
      var s1 = box(g, 70, 150, 250, 120, "Agreement\n44.4%  ->  71.3%\n(ChatGPT)", C.teal, 15);
      var s2 = box(g, 355, 150, 250, 120, "Human kappa\n0.06  ->  0.52\n(ChatGPT)", C.blue, 15);
      var s3 = box(g, 640, 150, 250, 120, "Annotation cost\n$30.0  ->  $18.3\n(-39%)", C.orange, 15);
      var t1 = TX(g, 195, 306, "accuracy on FairEval", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var t2 = TX(g, 480, 306, "agreement with humans", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var t3 = TX(g, 765, 306, "per benchmark instance", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var f = box(g, 140, 348, 680, 76, "GPT-4 with BPDE + HITLC reaches 73.8% - above the human average", C.ink, 15);
      return {
        update: function (e) {
          show(s1, e > 0.05 ? 1 : 0); show(s2, e > 0.25 ? 1 : 0); show(s3, e > 0.45 ? 1 : 0);
          show([t1, t2, t3], e > 0.6 ? 1 : 0);
          show(f, e > 0.75 ? 1 : 0);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "FairEval · LLMs are Not Fair Evaluators", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Position bias in LLM judges and three calibration fixes for fair evaluation", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();