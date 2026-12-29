/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  // ---- Scene 1: problem — dSFT gives skills, not alignment ----
  step("A base LLM has skills but no manners", "dSFT alone: task accuracy yes, chat behavior no — 6.64 vs 7.34 MT-Bench", function (g) {
    var o = [];
    var c1 = card(g, 60, 120, 380, 150, "Mistral-7B base", C.blue);
    line(g, 80, 178, "Trained on web text: knows facts,", { fill: C.sub, "font-size": 14 });
    line(g, 80, 200, "math, code — but never sees", { fill: C.sub, "font-size": 14 });
    line(g, 80, 222, "a user asking for help.", { fill: C.sub, "font-size": 14 });
    var c2 = card(g, 60, 300, 380, 150, "+ dSFT on UltraChat", C.teal);
    line(g, 80, 358, "Imitates teacher dialogues:", { fill: C.sub, "font-size": 14 });
    line(g, 80, 380, "gets format + accuracy,", { fill: C.sub, "font-size": 14 });
    line(g, 80, 402, "still misses user intent.", { fill: C.sub, "font-size": 14 });
    arrow(g, 250, 270, 250, 300, C.teal);
    var c3 = card(g, 520, 120, 380, 330, "What the paper wants", C.orange);
    line(g, 540, 178, "Chat models like GPT-4 need", { fill: C.sub, "font-size": 14 });
    line(g, 540, 200, "RLHF: human feedback + PPO.", { fill: C.sub, "font-size": 14 });
    line(g, 540, 225, "Costly, private, unstable.", { fill: C.red, "font-size": 14, "font-weight": "bold" });
    line(g, 540, 265, "Zephyr question:", { fill: C.ink, "font-size": 15, "font-weight": "bold" });
    line(g, 540, 287, "Can alignment itself be", { fill: C.sub, "font-size": 14 });
    line(g, 540, 309, "distilled from AI feedback —", { fill: C.sub, "font-size": 14 });
    line(g, 540, 331, "offline, in hours?", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 2: UltraChat → dSFT ----
  step("Stage 1: dSFT on distilled UltraChat", "1.47M synthetic dialogues filtered to ~200k; 1 epoch, peak LR 2e-5, batch 512", function (g) {
    var o = [];
    var c1 = card(g, 60, 120, 400, 170, "UltraChat (gpt-3.5-turbo)", C.blue);
    line(g, 80, 178, "1.47M multi-turn dialogues,", { fill: C.sub, "font-size": 14 });
    line(g, 80, 200, "30 topics x 20 text material types.", { fill: C.sub, "font-size": 14 });
    line(g, 80, 238, "Fixed bad casing + 'I don't have", { fill: C.red, "font-size": 14 });
    line(g, 80, 260, "personal experiences' prefaces.", { fill: C.red, "font-size": 14 });
    var c2 = card(g, 60, 320, 400, 130, "Helpfulness filter", C.orange);
    line(g, 80, 378, "Drop irrelevant / repetitive /", { fill: C.sub, "font-size": 14 });
    line(g, 80, 400, "undesirable pairs -> ~200k kept.", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    arrow(g, 260, 290, 260, 320, C.teal);
    arrow(g, 460, 385, 530, 385, C.teal);
    var c3 = card(g, 530, 120, 370, 330, "dSFT training", C.teal);
    line(g, 550, 178, "Mistral-7B + full fine-tune", { fill: C.ink, "font-size": 14 });
    line(g, 550, 200, "AdamW, no weight decay", { fill: C.sub, "font-size": 14 });
    line(g, 550, 222, "Cosine, peak LR 2e-5", { fill: C.sub, "font-size": 14 });
    line(g, 550, 244, "10% warmup, batch 512", { fill: C.sub, "font-size": 14 });
    line(g, 550, 266, "Sequence length 2048, packed", { fill: C.sub, "font-size": 14 });
    line(g, 550, 300, "1 epoch (2-4 hrs, 16 A100s)", { fill: C.teal, "font-size": 14, "font-weight": "bold" });
    line(g, 550, 345, "Result: 6.64 MT-Bench,", { fill: C.sub, "font-size": 14 });
    line(g, 550, 367, "85.65 AlpacaEval win rate", { fill: C.sub, "font-size": 14 });
    line(g, 550, 400, ">1 epoch + long DPO regresses", { fill: C.orange, "font-size": 13 });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 3: UltraFeedback AI pairs ----
  step("Stage 2: mine preferences from AI feedback", "64k prompts, 4 model answers each, GPT-4 scores 3 axes; top = chosen", function (g) {
    var o = [];
    var c0 = card(g, 60, 110, 300, 135, "64k prompts", C.blue);
    line(g, 80, 175, "UltraFeedback prompts,", { fill: C.sub, "font-size": 13 });
    line(g, 80, 197, "4 completions per prompt", { fill: C.sub, "font-size": 13 });
    line(g, 80, 219, "from an ensemble of LLMs", { fill: C.sub, "font-size": 13 });
    arrow(g, 360, 178, 420, 178, C.teal);
    var c1 = card(g, 420, 110, 240, 135, "GPT-4 scoring", C.purple);
    line(g, 440, 175, "instruction-following,", { fill: C.sub, "font-size": 13 });
    line(g, 440, 197, "honesty, helpfulness", { fill: C.sub, "font-size": 13 });
    line(g, 440, 219, "-> mean quality score", { fill: C.sub, "font-size": 13 });
    arrow(g, 660, 178, 720, 178, C.teal);
    var c2 = card(g, 720, 110, 180, 135, "Binarize", C.teal);
    line(g, 740, 175, "chosen = highest", { fill: C.teal, "font-size": 13, "font-weight": "bold" });
    line(g, 740, 197, "mean score", { fill: C.teal, "font-size": 13 });
    line(g, 740, 219, "rejected = RANDOM", { fill: C.red, "font-size": 13, "font-weight": "bold" });
    line(g, 740, 237, "of remaining three", { fill: C.red, "font-size": 12 });
    line(g, 420, 260, "Random (not worst) as rejected:", { fill: C.ink, "font-size": 14, "font-weight": "bold" });
    line(g, 420, 284, "encourages diversity and makes the DPO objective harder.", { fill: C.sub, "font-size": 13 });
    var px = 90;
    var rows = [
      { lab: "completion A", v: 8.9, col: C.teal, tag: "chosen" },
      { lab: "completion B", v: 7.4, col: C.grey, tag: "rejected (random)" },
      { lab: "completion C", v: 6.1, col: C.grey, tag: "-" },
      { lab: "completion D", v: 5.2, col: C.grey, tag: "-" }
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      line(g, 90, 330 + i * 40, rows[i].lab, { fill: C.sub, "font-size": 13 });
      var b = barF(g, 230, 316 + i * 40, 480, "", rows[i].v, 10, rows[i].col, "");
      bars.push(b);
      line(g, 730, 330 + i * 40, rows[i].tag, { fill: i === 0 ? C.teal : C.dim, "font-size": 13 });
    }
    line(g, 90, 480, "toy scores, for illustration only (axis = GPT-4 mean, 0-10)", { fill: C.dim, "font-size": 12 });
    var up = function (t) {
      for (var k = 0; k < bars.length; k++) bars[k].__set(t);
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 4: dDPO training ----
  step("Stage 3: dDPO — preference loss, no sampling", "Eq 1 offline: beta 0.1, batch 32, 3 epochs; overfits after 1 but keeps improving", function (g) {
    var o = [];
    var c1 = card(g, 60, 110, 840, 120, "The dDPO objective (paper Eq. 1)", C.teal);
    line(g, 480, 168, "max  E  log  sigma( beta log pi(y_w|x)/pi_dSFT(y_w|x)  -  beta log pi(y_l|x)/pi_dSFT(y_l|x) )", { fill: C.ink, "font-size": 15, "text-anchor": "middle" });
    line(g, 480, 205, "chosen y_w up, rejected y_l down, relative to the frozen dSFT reference — all from static triples", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    var c2 = card(g, 60, 260, 400, 200, "3-step training loop", C.blue);
    line(g, 80, 318, "1. Forward dSFT model (frozen):", { fill: C.sub, "font-size": 13 });
    line(g, 80, 338, "   probs of (x, y_w) and (x, y_l)", { fill: C.sub, "font-size": 13 });
    line(g, 80, 368, "2. Forward dDPO model:", { fill: C.sub, "font-size": 13 });
    line(g, 80, 388, "   same pairs, updated policy", { fill: C.sub, "font-size": 13 });
    line(g, 80, 418, "3. Loss (Eq 1), backprop.", { fill: C.teal, "font-size": 13, "font-weight": "bold" });
    var c3 = card(g, 500, 260, 400, 200, "Settings + overfitting", C.orange);
    line(g, 520, 318, "beta = 0.1, batch 32, linear LR", { fill: C.sub, "font-size": 13 });
    line(g, 520, 340, "peak 5e-7, 3 epochs", { fill: C.sub, "font-size": 13 });
    line(g, 520, 373, "After 1 epoch: perfect train accuracy", { fill: C.red, "font-size": 13 });
    line(g, 520, 395, "(overfit) — yet MT-Bench keeps rising.", { fill: C.sub, "font-size": 13 });
    line(g, 520, 427, "No PPO, no sampling from the model.", { fill: C.teal, "font-size": 13, "font-weight": "bold" });
    var up = function (t) {
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
  });

  // ---- Scene 5: headline results ----
  step("Headline: a 7B model overtops a 70B RLHF model", "MT-Bench (GPT-4, 1-10): Zephyr 7.34 > Llama2-Chat-70B 6.86; AlpacaEval 90.60 vs 92.66", function (g) {
    var o = [];
    var c1 = card(g, 60, 110, 840, 250, "MT-Bench score (higher better)", C.teal);
    var rows = [
      { lab: "GPT-4", v: 8.99, col: C.purple },
      { lab: "Zephyr-7B (dDPO)", v: 7.34, col: C.teal },
      { lab: "Vicuna v1.3 33B", v: 7.12, col: C.blue },
      { lab: "Llama2-Chat 70B (RLHF)", v: 6.86, col: C.grey },
      { lab: "Mistral-Instruct 7B", v: 6.84, col: C.grey }
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      line(g, 90, 175 + i * 36, rows[i].lab, { fill: i === 1 ? C.ink : C.sub, "font-size": 14, "font-weight": i === 1 ? "bold" : "normal" });
      var b = barF(g, 320, 160 + i * 36, 500, "", rows[i].v, 10, rows[i].col, "");
      bars.push(b);
    }
    var c2 = card(g, 60, 372, 840, 118, "Also (Table 1 + Table 3)", C.blue);
    line(g, 90, 427, "AlpacaEval: 90.60 win rate, within 2 std dev of Llama2-Chat-70B (92.66); best 7B on Open LLM Leaderboard.", { fill: C.sub, "font-size": 13 });
    line(g, 90, 451, "Skip dSFT and dDPO fails: 4.76 MT-Bench / 30.76 AlpacaEval. Skip dDPO: 6.64 / 85.65. Full pipeline: 7.00 / 86.07.", { fill: C.sub, "font-size": 13 });
    line(g, 90, 475, "Caveat (paper): GPT-4 judges can favor distilled and verbose answers; math/coding still trail GPT-4.", { fill: C.orange, "font-size": 13 });
    var up = function (t) {
      for (var k = 0; k < bars.length; k++) bars[k].__set(t);
      for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
    };
    return { update: up };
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
    TX(svg, 40, 54, "Zephyr: 7B Chat via Pure Alignment Distillation", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "COLM 2024: dSFT on UltraChat, then dDPO on AI feedback — hours on 16 A100s.", { "font-size": 17, fill: C.sub });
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