/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);

  /* ============ Scene 1: private alignment data ============ */
  step("Alignment data is a private commodity", "Table 1 — public SFT sets trail the official model", function (g) {
    var left = S("g", {}, g), right = S("g", {}, g), bot = S("g", {}, g);
    card(left, 40, 110, 430, 168, C.red);
    TX(left, 60, 140, "Official recipe — never released", { "font-size": 16, "font-weight": 800, fill: C.red });
    TX(left, 60, 172, "Llama-3-8B-Instruct trained on", { "font-size": 14, fill: C.sub });
    TX(left, 60, 198, ">10M SFT + preference instances", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(left, 60, 224, "(SFT + DPO, private Meta data)", { "font-size": 13, fill: C.dim });
    TX(left, 60, 254, "Public sets must recreate it", { "font-size": 13, fill: C.dim });
    card(right, 490, 110, 430, 168, C.blue);
    TX(right, 510, 140, "Public instruction sets", { "font-size": 16, "font-weight": 800, fill: C.blue });
    TX(right, 510, 172, "ShareGPT 112K · WildChat 652K", { "font-size": 14, fill: C.ink });
    TX(right, 510, 198, "OpenHermes 2.5 1M · GenQA 6.47M", { "font-size": 14, fill: C.ink });
    TX(right, 510, 224, "seeded prompts, user logs, distillation", { "font-size": 13, fill: C.dim });
    TX(right, 510, 254, "ShareGPT SFT: 9.73 LC vs 22.92 official", { "font-size": 13, "font-weight": 700, fill: C.orange });
    strip(bot, 330, "Gap: on AlpacaEval 2 the best public SFT set (WildChat) reaches 14.62 LC vs 22.92 official (Table 1).", C.line);
    strip(bot, 374, "And preference-tuned public sets (UltraFeedback DPO: 18.36 LC) still trail.", C.line);
    return { update: function (t) {
      left.setAttribute("opacity", clamp(t / 0.35, 0, 1));
      right.setAttribute("opacity", clamp((t - 0.35) / 0.35, 0, 1));
      bot.setAttribute("opacity", clamp((t - 0.7) / 0.3, 0, 1));
    } };
  });

  /* ============ Scene 2: the pre-query trick ============ */
  step("Feed the aligned LLM its own user template", "Sec. 2: autoregressive completion from the pre-query template", function (g) {
    var a = S("g", {}, g), b = S("g", {}, g), c = S("g", {}, g);
    card(a, 40, 120, 250, 64, C.blue);
    TX(a, 52, 146, "<|start_header_id|>user", { "font-size": 13, "font-weight": 700, fill: C.blue });
    TX(a, 52, 168, "<|end_header_id|>", { "font-size": 13, "font-weight": 700, fill: C.blue });
    S("line", { x1: 300, y1: 152, x2: 372, y2: 152, stroke: C.sub, "stroke-width": 2 }, a);
    arrowHead(380, 152, "r", C.sub, a);
    blob(a, 450, 152, 62, 44, 0, C.purple);
    TX(a, 450, 157, "aligned LLM", { "font-size": 14, "font-weight": 800, fill: "#160b22", "text-anchor": "middle" });
    S("line", { x1: 522, y1: 152, x2: 594, y2: 152, stroke: C.teal, "stroke-width": 2 }, b);
    arrowHead(602, 152, "r", C.teal, b);
    card(b, 610, 112, 310, 82, C.teal);
    TX(b, 626, 142, "“What materials should", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(b, 626, 166, "I use to build a nest?”", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(b, 626, 186, "← the model writes its own user turn", { "font-size": 12, fill: C.dim });
    card(c, 40, 240, 880, 108, C.line);
    TX(c, 60, 270, "· no seed questions, no prompt engineering", { "font-size": 14, fill: C.sub });
    TX(c, 60, 296, "· hypothesis: instruction loss is masked in alignment,", { "font-size": 14, fill: C.sub });
    TX(c, 76, 318, "yet the template still elicits memorized queries", { "font-size": 14, fill: C.sub });
    TX(c, 60, 340, "· repeat the call → millions of instructions", { "font-size": 14, "font-weight": 700, fill: C.teal });
    strip(c, 380, "Step 1: generate until EOS from the pre-query template alone; each run yields one instruction.", C.line);
    return { update: function (t) {
      a.setAttribute("opacity", clamp(t / 0.3, 0, 1));
      b.setAttribute("opacity", clamp((t - 0.35) / 0.3, 0, 1));
      c.setAttribute("opacity", clamp((t - 0.7) / 0.3, 0, 1));
    } };
  });

  /* ============ Scene 3: two steps + extensions ============ */
  step("Two steps build the pair; four knobs extend it", "Sec. 2-3: pipeline, filters, MT, DPO, system prompts", function (g) {
    var r1 = S("g", {}, g), r2 = S("g", {}, g), r3 = S("g", {}, g);
    card(r1, 40, 110, 190, 52, C.blue);
    TX(r1, 135, 141, "pre-query template", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    S("line", { x1: 238, y1: 136, x2: 288, y2: 136, stroke: C.sub, "stroke-width": 2 }, r1);
    arrowHead(296, 136, "r", C.sub, r1);
    card(r1, 304, 110, 120, 52, C.purple);
    TX(r1, 364, 141, "LLM (1)", { "font-size": 14, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    S("line", { x1: 432, y1: 136, x2: 482, y2: 136, stroke: C.sub, "stroke-width": 2 }, r1);
    arrowHead(490, 136, "r", C.sub, r1);
    card(r1, 498, 110, 160, 52, C.teal);
    TX(r1, 578, 141, "instruction", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("path", { d: "M 578 170 L 578 192 L 165 192 L 165 200", stroke: C.sub, "stroke-width": 2, fill: "none" }, r1);
    arrowHead(165, 208, "d", C.sub, r1);
    card(r2, 40, 212, 250, 52, C.orange);
    TX(r2, 165, 243, "wrap: post-query template", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    S("line", { x1: 298, y1: 238, x2: 348, y2: 238, stroke: C.sub, "stroke-width": 2 }, r2);
    arrowHead(356, 238, "r", C.sub, r2);
    card(r2, 364, 212, 120, 52, C.purple);
    TX(r2, 424, 243, "LLM (2)", { "font-size": 14, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    S("line", { x1: 492, y1: 238, x2: 542, y2: 238, stroke: C.teal, "stroke-width": 2 }, r2);
    arrowHead(550, 238, "r", C.teal, r2);
    card(r2, 558, 212, 160, 52, C.teal);
    TX(r2, 638, 243, "response", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var chips = [
      ["Filters · 8 metrics", C.blue], ["Magpie-MT · multi-turn", C.purple],
      ["Magpie-DPO · k=5 + RM", C.teal], ["system prompt · domain", C.orange]
    ];
    chips.forEach(function (ch, i) {
      card(r3, 40 + i * 225, 300, 205, 48, ch[1]);
      TX(r3, 142 + i * 225, 329, ch[0], { "font-size": 13, "font-weight": 700, fill: ch[1], "text-anchor": "middle" });
    });
    strip(r3, 380, "Same model fills both turns; filters rank, MT appends the template again, DPO samples k=5 responses.", C.line);
    return { update: function (t) {
      r1.setAttribute("opacity", clamp(t / 0.35, 0, 1));
      r2.setAttribute("opacity", clamp((t - 0.3) / 0.35, 0, 1));
      r3.setAttribute("opacity", clamp((t - 0.65) / 0.35, 0, 1));
    } };
  });  /* ============ Scene 4: dataset scale, cost, safety ============ */
  step("4M conversations, cheap, mostly safe", "Table 4 + Sec. 3.4: generation cost and quality", function (g) {
    var a = S("g", {}, g), b = S("g", {}, g), c = S("g", {}, g);
    TX(a, 40, 128, "GPU hours to generate (vLLM, 4×A100-80GB)", { "font-size": 14, "font-weight": 700, fill: C.sub });
    TX(a, 40, 158, "Air 3M", { "font-size": 13, fill: C.ink });
    hbar(a, 130, 146, 300, 206 / 614, C.blue, "206 h");
    TX(a, 40, 190, "Pro 1M", { "font-size": 13, fill: C.ink });
    hbar(a, 130, 178, 300, 1, C.teal, "614 h");
    TX(a, 40, 226, "Cloud cost per 1K instances:  Air $0.12 · Pro $1.10", { "font-size": 13, fill: C.sub });
    card(a, 40, 248, 430, 96, C.line);
    TX(a, 60, 276, "Air = Llama-3-8B-Instruct generator", { "font-size": 13, fill: C.sub });
    TX(a, 60, 300, "Pro = Llama-3-70B-Instruct generator", { "font-size": 13, fill: C.sub });
    TX(a, 60, 326, "Also: Qwen2, Gemma-2, Phi-3, DeepSeek, Qwen2-Math", { "font-size": 13, "font-weight": 700, fill: C.teal });
    card(b, 500, 110, 420, 234, C.line);
    TX(b, 520, 140, "Quality audits", { "font-size": 15, "font-weight": 800, fill: C.ink });
    TX(b, 520, 170, "· quality: mostly average or better", { "font-size": 13, fill: C.sub });
    TX(b, 520, 194, "· difficulty: mostly easy (Fig. 3)", { "font-size": 13, fill: C.sub });
    TX(b, 520, 218, "· t-SNE: Pro spans Alpaca/Evol/UltraChat areas", { "font-size": 13, fill: C.sub });
    TX(b, 520, 242, "· Llama-Guard-2: <1% potentially harmful", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(b, 520, 266, "· >half of tasks information-seeking", { "font-size": 13, fill: C.sub });
    TX(b, 520, 296, "3M Air + 1M Pro conversations,", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(b, 520, 316, "tokens/turn avg: 426.39 Air · 478.00 Pro", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(b, 520, 336, "482.35 for Llama-3.1 (Table 4)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    strip(c, 380, "Filtering (8 metrics) then picks 300K for SFT; raw 300K already works.", C.line);
    return { update: function (t) {
      a.setAttribute("opacity", clamp(t / 0.4, 0, 1));
      b.setAttribute("opacity", clamp((t - 0.35) / 0.4, 0, 1));
      c.setAttribute("opacity", clamp((t - 0.75) / 0.25, 0, 1));
    } };
  });

  /* ============ Scene 5: transfers to Qwen + MagpieLM ============ */
  step("The recipe transfers to other families", "Table 2: AlpacaEval 2 WR vs official aligned model as reference", function (g) {
    var a = S("g", {}, g), b = S("g", {}, g);
    var rows = [
      ["Qwen2-1.5B", 50, 66.27], ["Qwen1.5-4B", 50, 72.42], ["Qwen1.5-7B", 50, 58.53]
    ];
    rows.forEach(function (r, i) {
      var y = 130 + i * 62;
      TX(a, 40, y + 13, r[0], { "font-size": 14, "font-weight": 700, fill: C.ink });
      hbar(a, 200, y, 300, r[1] / 100, C.grey, "official " + r[1]);
      hbar(a, 200, y + 24, 300, r[2] / 100, C.teal, "+Magpie " + r[2]);
    });
    card(b, 40, 330, 880, 62, C.line);
    TX(b, 60, 356, "MagpieLM-4B/8B-Chat: SFT 550K + DPO 200K from the Magpie family,", { "font-size": 14, fill: C.sub });
    TX(b, 60, 380, "ranks first among open-source instruction models under 10B (Fig. 6).", { "font-size": 14, "font-weight": 700, fill: C.teal });
    strip(b, 420, "Base + Magpie beats each official aligned model on win rate (Table 2).", C.line);
    return { update: function (t) {
      a.setAttribute("opacity", clamp(t / 0.5, 0, 1));
      b.setAttribute("opacity", clamp((t - 0.5) / 0.5, 0, 1));
    } };
  });

  /* ============ Scene 6: headline, Table 1 ============ */
  function wrapAt(str, n) {
    if (str.length <= n) return [str, ""];
    var cut = str.lastIndexOf(" ", n);
    if (cut < 1) cut = n;
    return [str.slice(0, cut), str.slice(cut + 1)];
  }
  step("Headline: SFT-only catches official; +DPO leaps past GPT-4-Turbo", "Table 1: AlpacaEval 2 length-controlled win rate (%)", function (g) {
    var a = S("g", {}, g);
    var rows = [
      ["Self-Instruct (100K)", 7.21, C.grey], ["ShareGPT (112K)", 9.73, C.grey],
      ["WildChat (652K)", 14.62, C.grey], ["UltraChat + UltraFeedback DPO", 18.36, C.grey],
      ["Magpie-Air-300K-Filtered", 22.66, C.blue], ["Llama-3-8B-Instruct (official)", 22.92, C.orange],
      ["Magpie-Pro-300K-Filtered", 25.08, C.teal], ["+ Magpie-DPO 100K", 50.10, C.teal]
    ];
    rows.forEach(function (r, i) {
      var y = 116 + i * 36;
      var l1 = wrapAt(r[0], 26);
      TX(a, 40, y + 12, l1[0], { "font-size": 13, fill: C.sub });
      if (l1[1]) TX(a, 40, y + 26, l1[1], { "font-size": 13, fill: C.sub });
      hbar(a, 300, y, 440, r[1] / 55, r[2], r[1].toFixed(2));
    });
    strip(a, 416, "SFT-only Magpie beats every SFT baseline; DPO passes GPT-4-Turbo. Arena-Hard: 78.52 LC vs 50 official.", C.teal);
    return { update: function (t) {
      a.setAttribute("opacity", clamp(t / 0.6, 0, 1));
    } };
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Magpie: Alignment Data Synthesis from Scratch", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xu, Jiang, Niu, Deng, Poovendran, Choi, Lin — ICLR 2025 — mine queries from the pre-query template", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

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
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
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