/* SeeClick: Harnessing GUI Grounding for Advanced Visual GUI Agents (Cheng et al. — ACL 2024, 2024.acl-long.505) — 6 scenes.
   All numbers from the paper (arXiv 2401.10935): Tables 1–5, Sections 3–5. */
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
  /* Scene 1 — the problem: text-based GUI agents vs screenshot-only */
  step("Two ways to see a screen", "Text-based agents read HTML trees; SeeClick acts on pixels alone.", function (g) {
    heading(g, "GUI agents usually see structured text - and break when it is missing");
    card(g, 60, 160, 400, 190, C.red, "Text-based agents", [
      "read HTML / accessibility trees,",
      "pick named elements to act on.",
      "",
      "Fails when structured text is",
      "inaccessible: desktop & iOS apps,",
      "verbose, layout-fragile."
    ]);
    card(g, 500, 160, 400, 190, C.teal, "SeeClick: screenshot-only", [
      "looks at the interface screenshot,",
      "like a human, and clicks directly.",
      "",
      "Works on any app, any OS -",
      "no DOM, no access APIs,",
      "no extra perception channel."
    ]);
    TX(g, 480, 262, "vs", { fill: C.dim, "font-size": 20, "text-anchor": "middle" });
    var note = TX(g, 480, 400, "The gap: off-the-shelf LVLMs click correctly on only 16.2% of", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    var note2 = TX(g, 480, 424, "real GUI instructions (GPT-4V on ScreenSpot). GUI grounding is the missing skill.", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    note.setAttribute("opacity", 0); note2.setAttribute("opacity", 0);
    return { update: function (t) { var o = ease(t); note.setAttribute("opacity", o); note2.setAttribute("opacity", o); } };
  });

  /* Scene 2 — grounding as text generation */
  step("Grounding = writing coordinates", "Coordinates are plain text: 'click (0.49, 0.40)'.", function (g) {
    heading(g, "GUI grounding, formalized as one generation task");
    /* screenshot mock */
    S("rect", { x: 70, y: 160, width: 240, height: 300, rx: 8, fill: "#131a22", stroke: C.line }, g);
    TX(g, 190, 185, "screenshot  I", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
    S("rect", { x: 95, y: 210, width: 190, height: 26, rx: 4, fill: C.line }, g);
    TX(g, 105, 227, "search...", { fill: C.dim, "font-size": 12 });
    S("rect", { x: 95, y: 255, width: 90, height: 60, rx: 6, fill: "#1b2836" }, g);
    TX(g, 103, 290, "album art", { fill: C.dim, "font-size": 11 });
    var box = S("rect", { x: 92, y: 252, width: 96, height: 66, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    box.setAttribute("opacity", 0);
    var dot = S("circle", { cx: 208, cy: 315, r: 6, fill: C.red }, g);
    dot.setAttribute("opacity", 0);
    TX(g, 190, 350, "instruction:  \"View the new album", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    TX(g, 190, 368, "of Jony J\"", { fill: C.sub, "font-size": 12, "text-anchor": "middle" });
    TX(g, 190, 400, "\"In the UI, where should I click", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    TX(g, 190, 418, "if I want to <instruction>?\"", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
    arrow(g, 330, 300, 420, 300, C.teal);
    /* model */
    card(g, 430, 230, 200, 140, C.blue, "LVLM  f_theta", [
      "no new tokens,",
      "no coordinate bins -",
      "numbers are language."
    ]);
    arrow(g, 650, 300, 730, 300, C.teal);
    var out = TX(g, 745, 285, "click (0.49, 0.40)", { fill: C.teal, "font-size": 17, "font-weight": 600 });
    out.setAttribute("opacity", 0);
    var out2 = TX(g, 745, 315, "normalized to [0,1]", { fill: C.sub, "font-size": 13 });
    out2.setAttribute("opacity", 0);
    var loss = TX(g, 745, 360, "loss: cross-entropy on the", { fill: C.dim, "font-size": 13 });
    var loss2 = TX(g, 745, 380, "target string, token by token", { fill: C.dim, "font-size": 13 });
    loss.setAttribute("opacity", 0); loss2.setAttribute("opacity", 0);
    var form = TX(g, 480, 480, "p_hat_i  =  f_theta ( I ,  e_i )      trained with L_CE = - sum_t log P(y_t | y_<t, I, e)", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    form.setAttribute("opacity", 0);
    return { update: function (t) {
      var o1 = clamp((t - 0.15) / 0.3, 0, 1), o2 = clamp((t - 0.45) / 0.3, 0, 1), o3 = clamp((t - 0.75) / 0.25, 0, 1);
      out.setAttribute("opacity", o1); out2.setAttribute("opacity", o1);
      box.setAttribute("opacity", o1); dot.setAttribute("opacity", o1);
      loss.setAttribute("opacity", o2); loss2.setAttribute("opacity", o2);
      form.setAttribute("opacity", o3);
    } };
  });

  /* Scene 3 — data curation funnel */
  step("Free supervision at scale", "~300k web pages + reversed mobile captions + LLaVA data = 1M mix.", function (g) {
    heading(g, "Grounding data curated automatically, not by annotators");
    card(g, 60, 130, 270, 104, C.blue, "Web (Common Crawl)", [
      "~300k pages mined from HTML:",
      "visible-text elements +",
      "'title' hover attributes."
    ]);
    card(g, 60, 246, 270, 104, C.blue, "Mobile (reversed)", [
      "widget captioning flipped:",
      "20k shots / 40k widgets /",
      "100k descriptions + RICO."
    ]);
    card(g, 60, 362, 270, 104, C.dim, "General (LLaVA)", [
      "conversation, description,",
      "reasoning - keeps natural",
      "image ability intact."
    ]);
    arrow(g, 340, 182, 420, 290, C.teal);
    arrow(g, 340, 298, 420, 305, C.teal);
    arrow(g, 340, 414, 420, 330, C.teal);
    card(g, 430, 240, 190, 130, C.teal, "1M-example mix", [
      "30 prompt templates",
      "per GUI task;",
      "grounding + reverse OCR",
      "+ summarization."
    ]);
    arrow(g, 630, 305, 700, 305, C.teal);
    card(g, 710, 210, 200, 190, C.orange, "Continual pre-train", [
      "Qwen-VL-Chat (448x448):",
      "LoRA on LLM, visual",
      "encoder gradients open,",
      "AdamW lr 3e-5, batch 64,",
      "~10k steps (1 epoch),",
      "24h on 8x A100."
    ]);
    var res = TX(g, 480, 488, "Result: SeeClick - one model that reads a screen and writes where to click.", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    res.setAttribute("opacity", 0);
    return { update: function (t) { res.setAttribute("opacity", ease(t)); } };
  });
  /* Scene 4 — ScreenSpot results */
  step("ScreenSpot: grounding benchmark", "Click accuracy %, mobile/desktop/web x text/icon.", function (g) {
    heading(g, "ScreenSpot: 600+ screenshots, 1200+ instructions, icons included");
    var rows = [
      ["SeeClick (9.6B)", 53.4, C.teal],
      ["CogAgent (18B)", 47.4, C.blue],
      ["Fuyu (8B)", 19.5, C.dim],
      ["GPT-4V", 16.2, C.dim],
      ["MiniGPT-v2 (7B)", 5.7, C.dim],
      ["Qwen-VL (9.6B)", 5.2, C.dim]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      bars.push(hbar(g, 300, 170 + i * 52, 420, 24, rows[i][2], rows[i][0], rows[i][1].toFixed(1) + "%"));
    }
    var note = TX(g, 480, 480, "SeeClick (9.6B) beats CogAgent (18B) on average: 53.4% vs 47.4%.", { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
    note.setAttribute("opacity", 0);
    return { update: function (t) {
      var f = ease(clamp(t / 0.7, 0, 1));
      for (var i = 0; i < bars.length; i++) bars[i].set(f * rows[i][1] / 60, f >= 1);
      note.setAttribute("opacity", clamp((t - 0.7) / 0.3, 0, 1));
    } };
  });

  /* Scene 5 — transfer to agent suites */
  step("Grounding transfers to agents", "MiniWob, AITW, Mind2Web: fine-tuned per suite, screenshots only.", function (g) {
    heading(g, "The same model, fine-tuned, beats baselines on three agent suites");
    card(g, 60, 160, 270, 210, C.teal, "MiniWob (web)", [
      "SeeClick      73.6%",
      "WebGUM (2.8K) 65.5%",
      "Pix2Act (1.3M) 64.6%",
      "Qwen-VL       48.4%",
      "",
      "Same 2.8K episodes as",
      "WebGUM - but pixels only."
    ]);
    card(g, 350, 160, 270, 210, C.teal, "AITW (Android)", [
      "SeeClick   59.3 overall",
      "           66.4 ClickAcc",
      "Qwen-VL    54.3 / 57.4",
      "GPT-4V     50.5",
      "",
      "Instruction-wise split:",
      "unseen instructions only."
    ]);
    card(g, 640, 160, 270, 224, C.teal, "Mind2Web (real web)", [
      "Step SR:  SeeClick 25.5%",
      "          Qwen-VL  13.3%",
      "Ele.Acc:  28.3 vs 15.9",
      "",
      "First purely visual agent",
      "on 137 real websites -",
      "still trails HTML-based",
      "MindAct (52.0%)."
    ]);
    var note = TX(g, 480, 420, "Unified training across all three suites slightly hurts (64.1 / 57.1 / 19.5):", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    var note2 = TX(g, 480, 444, "interfaces differ too much for one shared action space - per-suite training wins.", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
    note.setAttribute("opacity", 0); note2.setAttribute("opacity", 0);
    return { update: function (t) { var o = clamp((t - 0.6) / 0.4, 0, 1); note.setAttribute("opacity", o); note2.setAttribute("opacity", o); } };
  });

  /* Scene 6 — headline: grounding drives agents */
  step("Headline: grounding is the lever", "Better clicks -> better agents, across every checkpoint.", function (g) {
    heading(g, "Grounding improvements track agent improvements");
    var rows = [
      ["ScreenSpot avg (vs Qwen-VL)", 53.4, 5.2, C.teal],
      ["MiniWob score (vs Qwen-VL)", 67.0, 48.4, C.teal],
      ["AITW ClickAcc (vs Qwen-VL)", 66.4, 57.4, C.blue],
      ["Mind2Web step SR (vs Qwen-VL)", 25.5, 13.3, C.blue]
    ];
    TX(g, 300, 168, "metric", { fill: C.dim, "font-size": 13 });
    TX(g, 740, 168, "baseline -> SeeClick", { fill: C.dim, "font-size": 13, "text-anchor": "end" });
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 190 + i * 62;
      TX(g, 60, y + 16, rows[i][0], { fill: C.sub, "font-size": 14 });
      TX(g, 700, y + 16, rows[i][2].toFixed(1) + "%", { fill: C.dim, "font-size": 14, "text-anchor": "end" });
      TX(g, 712, y + 16, "->", { fill: C.dim, "font-size": 14 });
      bars.push(hbar(g, 740, y, 160, 22, rows[i][3], "", rows[i][1].toFixed(1) + "%"));
    }
    var head = TX(g, 480, 480, "GUI grounding is the bottleneck - train it, and every GUI agent gets better.", { fill: C.ink, "font-size": 18, "font-weight": 600, "text-anchor": "middle" });
    head.setAttribute("opacity", 0);
    return { update: function (t) {
      var f = ease(clamp(t / 0.6, 0, 1));
      for (var i = 0; i < bars.length; i++) bars[i].set(f * rows[i][1] / 70, f >= 1);
      head.setAttribute("opacity", ease(clamp((t - 0.6) / 0.4, 0, 1)));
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
    TX(svg, 40, 54, "SeeClick: GUI Grounding for Visual GUI Agents", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cheng et al., ACL 2024 — a screenshot-only agent: grounding clicks as text, pre-trained on 1M auto-curated pairs.",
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