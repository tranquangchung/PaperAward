/* assets/anim/cot-neurips2022.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/cot-neurips2022.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }/* ---------- local helpers ---------- */
function arrow(g, x1, y1, x2, y2, col, dash) {
  var a = Math.atan2(y2 - y1, x2 - x1);
  var attrs = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2, fill: "none" };
  if (dash) attrs["stroke-dasharray"] = dash;
  S("line", attrs, g);
  S("path", { d: "M" + x2 + " " + y2 + " L" + (x2 - 9 * Math.cos(a - 0.45)) + " " + (y2 - 9 * Math.sin(a - 0.45)) + " L" + (x2 - 9 * Math.cos(a + 0.45)) + " " + (y2 - 9 * Math.sin(a + 0.45)) + " Z", fill: col }, g);
}

/* ============ scene 1 — bare answer = luck ============ */
step("Step 1: the problem. Ask a large model for the answer directly and it returns one bare number — right or wrong by luck, with no way to check its work. PaLM 540B solves only 17.9% of GSM8K this way.",
  "GSM8K = grade-school math · the tree example is from the paper's appendix",
  function (g) {
    S("rect", { x: 60, y: 140, width: 400, height: 150, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 80, 168, "the question", { "font-size": 14, fill: C.dim, "font-weight": 700 });
    TX(g, 80, 198, "There are 15 trees in the grove.", { "font-size": 15, fill: C.ink });
    TX(g, 80, 222, "After planting, there will be 21.", { "font-size": 15, fill: C.ink });
    TX(g, 80, 246, "How many trees were planted?", { "font-size": 15, fill: C.ink });
    TX(g, 80, 274, "(toy example — verbatim from the paper)", { "font-size": 14, fill: C.dim });
    arrow(g, 468, 215, 508, 215, C.dim);
    S("rect", { x: 520, y: 140, width: 380, height: 150, rx: 8, fill: "#1b2530", stroke: C.line }, g);
    TX(g, 540, 168, "the standard-prompt answer", { "font-size": 14, fill: C.dim, "font-weight": 700 });
    TX(g, 710, 232, "6", { "font-size": 46, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
    TX(g, 710, 260, "one bare token", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 710, 284, "right or wrong — pure luck", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
    TX(g, 60, 372, "asked for the answer only, PaLM 540B solves just 17.9% of GSM8K", { "font-size": 15, fill: C.teal });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "PaLM 540B, standard" },
      { x: 480, c: C.blue, label: "reasoning steps shown" },
      { x: 780, c: C.teal, label: "tokens out" }
    ]).set(["17.9", "0", "1"]);
    return { update: function () {} };
  });

/* ============ scene 2 — worked examples ============ */
step("Step 2: write worked examples. Each demo has three parts — the problem, the reasoning steps, then the answer. The reasoning traces teach the model the METHOD, not just the answer.",
  "8 hand-written GSM8K demos go into the prompt — nothing else changes",
  function (g) {
    var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g);
    S("rect", { x: 60, y: 128, width: 840, height: 58, rx: 8, fill: "#1b2530", stroke: C.line }, g1);
    TX(g1, 80, 152, "1 · the problem", { "font-size": 14, fill: C.blue, "font-weight": 700 });
    TX(g1, 80, 176, "Q: 15 trees originally; after workers plant more, 21 trees. How many planted?", { "font-size": 15, fill: C.ink });
    S("rect", { x: 60, y: 198, width: 840, height: 86, rx: 8, fill: "#1b2530", stroke: C.line }, g2);
    TX(g2, 80, 222, "2 · the reasoning — the chain", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    TX(g2, 80, 246, "A: There are 15 trees originally. Then there were 21 trees after some more were planted.", { "font-size": 15, fill: C.ink });
    TX(g2, 80, 270, "So there must have been 21 − 15 = 6 trees planted.", { "font-size": 15, fill: C.ink });
    S("rect", { x: 60, y: 296, width: 840, height: 56, rx: 8, fill: "#173a30", stroke: C.teal }, g3);
    TX(g3, 80, 320, "3 · the answer", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    TX(g3, 80, 344, "So the answer is 6.   (21 − 15 = 6 ✓)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 60, 388, "the traces teach the method, not just answers — × 8 such demos", { "font-size": 15, fill: C.sub });
    makeCounters(g, [
      { x: 180, c: C.blue, label: "demos in the prompt" },
      { x: 480, c: C.orange, label: "parts per demo" },
      { x: 780, c: C.teal, label: "the right answer" }
    ]).set(["8", "3", "6"]);
    return { update: function (t) {
      g1.setAttribute("opacity", clamp(t / 0.2));
      g2.setAttribute("opacity", clamp((t - 0.25) / 0.2));
      g3.setAttribute("opacity", clamp((t - 0.5) / 0.2));
    } };
  });

/* ============ scene 3 — prompt at test time ============ */
step("Step 3: same prompt, new question. The model copies the pattern and generates its own chain before answering. Only the final number is extracted and scored — the chain itself is never scored, and no weights change.",
  "zero gradient steps — the prompt is the entire method",
  function (g) {
    S("rect", { x: 60, y: 130, width: 380, height: 200, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 80, 158, "the prompt (unchanged)", { "font-size": 14, fill: C.dim, "font-weight": 700 });
    TX(g, 80, 186, "[demo] problem · chain · answer", { "font-size": 14, fill: C.sub, "font-family": "monospace" });
    TX(g, 80, 208, "[demo] problem · chain · answer", { "font-size": 14, fill: C.sub, "font-family": "monospace" });
    TX(g, 80, 230, "… × 8 demos, same format", { "font-size": 14, fill: C.dim });
    TX(g, 80, 262, "NEW Q (appended):", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    TX(g, 80, 286, "the 15-tree question —", { "font-size": 15, fill: C.ink });
    TX(g, 80, 308, "how many were planted?", { "font-size": 15, fill: C.ink });
    arrow(g, 452, 230, 496, 230, C.teal);
    S("rect", { x: 508, y: 130, width: 392, height: 200, rx: 8, fill: "#1b2530", stroke: C.line }, g);
    TX(g, 528, 158, "model generates its own chain", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    var lines = [
      ["There are 15 trees originally.", C.ink, 188],
      ["Then 21 after more were planted.", C.ink, 212],
      ["So 21 − 15 = 6 were planted.", C.ink, 236],
      ["The answer is 6.", C.teal, 268]
    ];
    var fades = lines.map(function (L, i) {
      var el = S("g", {}, g);
      TX(el, 528, L[2], L[0], { "font-size": 15, fill: L[1], "font-weight": i === 3 ? 700 : 400 });
      return el;
    });
    var strip = S("g", {}, g);
    S("rect", { x: 60, y: 352, width: 840, height: 44, rx: 8, fill: "#173a30", stroke: C.teal }, strip);
    TX(strip, 480, 380, "score only the final number: extracted 6 = gold 6  ✓", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "gradient steps" },
      { x: 480, c: C.blue, label: "demos in context" },
      { x: 780, c: C.orange, label: "answer vs gold" }
    ]).set(["0", "8", "✓"]);
    return { update: function (t) {
      fades.forEach(function (el, i) { el.setAttribute("opacity", clamp((t - 0.1 - 0.18 * i) / 0.12)); });
      strip.setAttribute("opacity", clamp((t - 0.8) / 0.15));
    } };
  });

/* ============ scene 4 — scale ============ */
step("Step 4: scale. Small models gain little or nothing from chain-of-thought — extra steps just add noise. The big gains come at very large scale: an emergent ability of scale.",
  "PaLM 540B: 17.9% standard → 56.9% chain-of-thought (Table 1)",
  function (g) {
    S("rect", { x: 60, y: 108, width: 14, height: 14, rx: 2, fill: "#3d4956" }, g);
    TX(g, 82, 120, "standard", { "font-size": 14, fill: C.sub });
    S("rect", { x: 190, y: 108, width: 14, height: 14, rx: 2, fill: C.blue }, g);
    TX(g, 212, 120, "chain-of-thought", { "font-size": 14, fill: C.sub });
    var rows = [
      { nm: "UL2 · 20B", s: 4.1, c: 4.4 },
      { nm: "LaMDA · 137B", s: 6.5, c: 14.3 },
      { nm: "GPT-3 · 175B", s: 15.6, c: 46.9 },
      { nm: "PaLM · 540B", s: 17.9, c: 56.9 }
    ];
    rows.forEach(function (r, i) {
      var y0 = 142 + i * 58;
      TX(g, 290, y0 + 24, r.nm, { "font-size": 15, fill: C.sub, "text-anchor": "end" });
      r.sb = S("rect", { x: 310, y: y0 + 4, width: 0, height: 16, rx: 4, fill: "#3d4956" }, g);
      r.sv = TX(g, 318, y0 + 17, "", { "font-size": 14, fill: C.sub, "font-family": "monospace", "font-weight": 700 });
      r.cb = S("rect", { x: 310, y: y0 + 24, width: 0, height: 16, rx: 4, fill: i === 3 ? C.teal : C.blue }, g);
      r.cv = TX(g, 318, y0 + 37, "", { "font-size": 15, fill: i === 3 ? C.teal : C.ink, "font-family": "monospace", "font-weight": 700 });
    });
    TX(g, 60, 390, "small models: CoT ≈ noise — the jump is an emergent ability of scale", { "font-size": 15, fill: C.teal });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "no gain at small scale" },
      { x: 480, c: C.blue, label: "where the jump happens" },
      { x: 780, c: C.teal, label: "PaLM CoT ÷ standard" }
    ]).set(["20B", "540B", "×3.2"]);
    return { update: function (t) {
      rows.forEach(function (r, i) {
        var e = ease(clamp((t - 0.1 - 0.14 * i) / 0.35));
        var ws = r.s * 8.5 * e, wc = r.c * 8.5 * e;
        r.sb.setAttribute("width", ws);
        r.sv.textContent = r.s.toFixed(1);
        r.sv.setAttribute("x", 318 + ws);
        r.cb.setAttribute("width", wc);
        r.cv.textContent = r.c.toFixed(1);
        r.cv.setAttribute("x", 318 + wc);
      });
    } };
  });

/* ============ scene 5 — headline results ============ */
step("Step 5: the headline (Table 1). Prompted models pass the finetuned prior best of 55% — Codex reaches 63.1, and PaLM 540B jumps from 17.9% standard to 56.9% with chain-of-thought.",
  "every number above comes from plain prompts — zero task fine-tuning",
  function (g) {
    TX(g, 60, 122, "GSM8K solve rate % — CoT bars, standard in grey (Table 1)", { "font-size": 15, fill: C.sub });
    var rows = [
      { nm: "Prior best (finetuning)", std: null, v: 55, col: "#3d4956" },
      { nm: "UL2 20B", std: "4.1", v: 4.4, col: "#3d4956" },
      { nm: "LaMDA 137B", std: "6.5", v: 14.3, col: "#3d4956" },
      { nm: "GPT-3 175B", std: "15.6", v: 46.9, col: C.blue },
      { nm: "PaLM 540B", std: "17.9", v: 56.9, col: C.blue },
      { nm: "Codex (davinci-002)", std: "19.7", v: 63.1, col: C.teal, best: true }
    ];
    rows.forEach(function (r, i) {
      var y = 134 + i * 42;
      TX(g, 300, y + 12, r.nm, { "font-size": 15, fill: r.best ? C.teal : C.sub, "text-anchor": "end", "font-weight": r.best ? 700 : 400 });
      TX(g, 300, y + 30, r.std ? "std " + r.std : "std —", { "font-size": 14, fill: C.dim, "text-anchor": "end", "font-family": "monospace" });
      r.bar = S("rect", { x: 320, y: y + 4, width: 0, height: 16, rx: 4, fill: r.col }, g);
      r.vt = TX(g, 328, y + 17, "", { "font-size": 15, fill: r.best ? C.teal : C.ink, "font-family": "monospace", "font-weight": 700 });
    });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "finetuned prior best" },
      { x: 480, c: C.teal, label: "Codex · prompted" },
      { x: 780, c: C.blue, label: "fine-tunes used" }
    ]).set(["55", "63.1", "0"]);
    return { update: function (t) {
      rows.forEach(function (r, i) {
        var e = ease(clamp((t - 0.06 * i) / 0.35));
        var w = r.v * 8 * e;
        r.bar.setAttribute("width", w);
        r.vt.textContent = (r.v * e).toFixed(1);
        r.vt.setAttribute("x", 328 + w);
      });
    } };
  });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Chain-of-Thought: Show Your Work", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "8 worked demos teach the pattern · 540B models copy it · no fine-tuning", { "font-size": 17, fill: C.sub });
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