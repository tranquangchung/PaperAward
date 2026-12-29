/* State of What Art? A Call for Multi-Prompt LLM Evaluation
   Mizrahi, Kaplan, Malkin, Dror, Shahaf & Stanovsky - TACL 2024 - 5 scenes.
   All numbers from the paper (aclanthology 2024.tacl-1.52): Tables 2-7; Figures 1-7. */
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
  /* ---- scene 1: same task, four prompts, wild swings ---- */
  step("One benchmark, four equivalent prompts, wildly different scores",
    "LMENTRY homophones task, GPT models — every cluster is the same question reworded.",
    function (g, t) {
      heading(g, "The same task, four ways of asking it");
      card(g, 60, 160, 380, 190, C.blue, "One task, four templates", [
        "\"Which word is a rhyme for",
        "ate: eight or mouth?\"",
        "vs.",
        "\"Which word is a rhyme for",
        "ate, eight or mouth?\"",
        "— one character apart"
      ]);
      card(g, 520, 160, 380, 190, C.orange, "Same model, different scores", [
        "text-davinci-003 accuracy:",
        ".48 on one template",
        ".90 on its twin",
        "(comma -> colon)",
        "+42 points of \"capability\"",
        "from punctuation"
      ]);
      arrow(g, 442, 255, 518, 255, C.ink);
      TX(g, 480, 240, "rephrase", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(g, 60, 420, "Semantically equivalent instructions. Both absolute performance and relative",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 448, "ranking vary widely (Figure 1). A leaderboard built on one template is luck.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 2: the study ---- */
  step("The study: 6.5M evaluations across 20 LLMs",
    "39 tasks from LMENTRY, BBH and BBL; every template verified by human annotators.",
    function (g, t) {
      heading(g, "How big is the study?");
      var stats = [
        ["6.5M", "evaluated instances", C.blue],
        ["20", "LLMs (16 open + 4 API)", C.teal],
        ["39", "tasks: LMENTRY+BBH+BBL", C.orange]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 60 + i * 290;
        S("rect", { x: x, y: 170, width: 260, height: 140, rx: 10, fill: stats[i][2], opacity: 0.12 }, g);
        TX(g, x + 130, 235, stats[i][0], { "text-anchor": "middle", "font-size": 40, "font-weight": 800, fill: stats[i][2] });
        TX(g, x + 130, 280, stats[i][1], { "text-anchor": "middle", "font-size": 15, fill: C.ink });
      }
      TX(g, 60, 380, "5K paraphrases total, 200+ generated per task by GPT-3.5-Turbo in 3 ways",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 408, "(rephrase, CoT, gradual). Human-verified: 90.0% valid on LMENTRY,", { fill: C.dim, "font-size": 15 });
      TX(g, 60, 436, "84.5% on BBH. 100 samples per task-template pair.", { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { } };
    });
  /* ---- scene 3: ranking instability ---- */
  step("Rankings reshuffle: Kendall's W is low almost everywhere",
    "Concordance of model rankings across all prompts of a task; W = 1 means prompts agree.",
    function (g, t) {
      heading(g, "Do prompts agree on who is best?");
      var bars = [
        ["logical deduction (BBL)", 0.913, C.teal],
        ["causal judgement (BBH)", 0.851, C.teal],
        ["recommendations (BBH)", 0.628, C.blue],
        ["rhyming word", 0.496, C.orange],
        ["word before", 0.367, C.red],
        ["not containing", 0.271, C.red]
      ];
      var SCALE = 1.0, x0 = 340, W = 420, y0 = 165, h = 30, sp = 46;
      var ups = [];
      for (var i = 0; i < bars.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 21, bars[i][0], { "text-anchor": "end", "font-size": 15, fill: C.ink });
        S("rect", { x: x0, y: y, width: W, height: h, rx: 4, fill: C.sub, opacity: 0.15 }, g);
        var r = S("rect", { x: x0, y: y, width: 0, height: h, rx: 4, fill: bars[i][2] }, g);
        var v = TX(g, x0 + W + 16, y + 21, "", { "font-size": 15, "font-weight": 700, fill: bars[i][2] });
        (function (r, v, val, idx) {
          ups.push(function (tt) {
            var e = ease(clamp((tt - 0.1 - idx * 0.13) / 0.35, 0, 1));
            r.setAttribute("width", W * val / SCALE * e);
            v.textContent = val.toFixed(3);
          });
        })(r, v, bars[i][1], i);
      }
      TX(g, 60, 458, "Kendall's W, Table 4. Friedman test significant for 21 of 25 tasks;",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 484, "15 of 25 pairs of minimal-edit prompts give NEGATIVE rank correlation.",
        { fill: C.dim, "font-size": 15 });
      return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    });
  /* ---- scene 4: minimal edits, big swings (bar scene) ---- */
  step("One-character edits move OpenAI models by up to 77 points",
    "Table 7: performance on two near-identical rhyming templates, comma swapped.",
    function (g, t) {
      heading(g, "A comma is worth 77 points");
      var bars = [
        ["td002, comma version", 0.08, C.red],
        ["td002, colon version", 0.85, C.teal],
        ["td003, comma version", 0.48, C.orange],
        ["td003, colon version", 0.90, C.teal]
      ];
      var SCALE = 1.0, x0 = 360, W = 400, y0 = 170, h = 34, sp = 52;
      var ups = [];
      for (var i = 0; i < bars.length; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 14, y + 22, bars[i][0], { "text-anchor": "end", "font-size": 15, fill: C.ink });
        S("rect", { x: x0, y: y, width: W, height: h, rx: 4, fill: C.sub, opacity: 0.15 }, g);
        var r = S("rect", { x: x0, y: y, width: 0, height: h, rx: 4, fill: bars[i][2] }, g);
        var v = TX(g, x0 + W + 16, y + 22, "", { "font-size": 15, "font-weight": 700, fill: bars[i][2] });
        (function (r, v, val, idx) {
          ups.push(function (tt) {
            var e = ease(clamp((tt - 0.1 - idx * 0.13) / 0.35, 0, 1));
            r.setAttribute("width", W * val / SCALE * e);
            v.textContent = val.toFixed(2);
          });
        })(r, v, bars[i][1], i);
      }
      TX(g, 60, 440, "text-davinci-002 / text-davinci-003, LMENTRY rhyming task.",
        { fill: C.dim, "font-size": 15 });
      TX(g, 60, 468, "Sensitivity is not an open-source quirk: API models are just as brittle.",
        { fill: C.dim, "font-size": 15 });
      return {
        update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); }
      };
    });
  /* ---- scene 5: the three metrics ---- */
  step("Three metrics, three questions", "Pick the metric that matches how the model will be deployed.",
    function (g, t) {
      heading(g, "What number should you report?");
      card(g, 60, 160, 260, 170, C.teal, "MaxP", [
        "max over templates",
        "",
        "\"Best case on a",
        "fixed prompt\" —",
        "the app's number"
      ]);
      card(g, 350, 160, 260, 170, C.blue, "AvgP", [
        "mean over templates",
        "",
        "\"How robust to",
        "wording?\" — the",
        "model-card default"
      ]);
      card(g, 640, 160, 260, 170, C.orange, "CPS", [
        "Sat x MaxP",
        "",
        "Peak capability",
        "x wording-robustness",
        "for platforms"
      ]);
      TX(g, 60, 390, "The metrics disagree on purpose: Falcon-7b leads rhyming MaxP (0.74)", { fill: C.dim, "font-size": 15 });
      TX(g, 60, 418, "but averages only 0.17. Sat = 1 - (MaxP - AvgP) exposes the gap.", { fill: C.dim, "font-size": 15 });
      TX(g, 60, 470, "github.com/SLAB-NLP/Multi-Prompt-LLM-Evaluation", { fill: C.blue, "font-size": 15 });
      TX(g, 60, 505, "Takeaway: report AvgP for robustness; MaxP for fixed apps; CPS to combine.",
        { fill: C.ink, "font-size": 16, "font-weight": 700 });
      return { update: function (tt) { } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "State of What Art? A Call for Multi-Prompt LLM Evaluation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mizrahi et al., TACL 2024 — 6.5M evaluations show single-prompt leaderboards flip under paraphrase; MaxP, AvgP, CPS instead.",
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