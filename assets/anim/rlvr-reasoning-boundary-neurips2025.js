/* Yue et al. (NeurIPS 2025 Oral, arXiv 2504.13837) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rlvr-reasoning-boundary-neurips2025.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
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
  step("Two hypotheses about RLVR", "Section 1: efficiency vs genuinely new reasoning", function (g) {
    box(g, 90, 140, 300, 100, C.blue, "Base LLM");
    TX(g, 105, 272, "wide coverage of solvable problems,", { fill: C.sub, "font-size": 14 });
    TX(g, 105, 292, "but low pass@1", { fill: C.sub, "font-size": 14 });
    arrow(g, 405, 190, 545, 190, C.orange);
    TX(g, 415, 175, "RLVR", { fill: C.orange, "font-size": 15 });
    box(g, 560, 140, 310, 100, C.teal, "RL-trained LLM");
    TX(g, 575, 272, "pass@1 jumps", { fill: C.sub, "font-size": 14 });
    box(g, 90, 320, 370, 70, C.teal, "H1: samples known paths better");
    box(g, 500, 320, 370, 70, C.violet, "H2: solves new problems");
    TX(g, 90, 425, "Only pass@k at large k can tell H1 from H2.", { fill: C.ink, "font-size": 16 });
    return { update: function (t) { var e = ease(t); g.setAttribute("opacity", clamp(e * 3, 0, 1)); } };
  });

  step("The pass@k crossover", "Figures 2-4: RL wins at k=1, base wins at large k", function (g) {
    S("line", { x1: 100, y1: 400, x2: 890, y2: 400, stroke: C.line, "stroke-width": 1.8 }, g);
    S("line", { x1: 100, y1: 400, x2: 100, y2: 110, stroke: C.line, "stroke-width": 1.8 }, g);
    S("polyline", { points: "100,215 250,185 400,175 550,170 700,168 850,167", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    S("polyline", { points: "100,345 250,315 400,280 550,235 700,190 850,140", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
    S("line", { x1: 640, y1: 400, x2: 640, y2: 120, stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "5 5" }, g);
    TX(g, 120, 130, "pass@k", { fill: C.dim, "font-size": 15 });
    TX(g, 770, 420, "k (samples)", { fill: C.dim, "font-size": 15 });
    TX(g, 130, 420, "k=1", { fill: C.sub, "font-size": 14 });
    TX(g, 655, 420, "k=128", { fill: C.sub, "font-size": 14 });
    TX(g, 545, 150, "RL model", { fill: C.teal, "font-size": 15 });
    TX(g, 760, 128, "base model", { fill: C.orange, "font-size": 15 });
    TX(g, 100, 460, "32B Minerva: base beats RL by ~9% at k=128; Oat-Zero/DAPO leads ~30% early, then is overtaken.", { fill: C.ink, "font-size": 15 });
    return { update: function (t) { var e = ease(t); g.setAttribute("opacity", clamp(e * 3, 0, 1)); } };
  });

  step("Coverage diagnostics", "Section 4.1: histograms, subsets, perplexity", function (g) {
    TX(g, 90, 130, "accuracy histogram per problem (Minerva)", { fill: C.dim, "font-size": 14 });
    var bins = [0, 1, 2, 3, 4, 5];
    var base = [60, 26, 20, 24, 30, 40];
    var rl = [72, 14, 10, 12, 26, 78];
    bins.forEach(function (b, i) {
      var x = 90 + i * 70;
      box(g, x, 330 - base[i] * 1.8, 30, base[i] * 1.8, C.blue);
      box(g, x + 34, 330 - rl[i] * 1.8, 30, rl[i] * 1.8, i === 0 ? C.red : C.teal);
    });
    TX(g, 90, 354, "accuracy 0", { fill: C.dim, "font-size": 13 });
    TX(g, 474, 354, "1.0", { fill: C.dim, "font-size": 13 });
    TX(g, 520, 160, "RL shifts mass to 1.0 -", { fill: C.sub, "font-size": 15 });
    TX(g, 520, 184, "but mass at 0 grows:", { fill: C.sub, "font-size": 15 });
    TX(g, 520, 208, "more problems become unsolvable.", { fill: C.red, "font-size": 15 });
    TX(g, 520, 250, "RL-solvable sets on AIME24 and", { fill: C.sub, "font-size": 15 });
    TX(g, 520, 274, "LiveCodeBench are nearly subsets", { fill: C.ink, "font-size": 15 });
    TX(g, 520, 298, "of the base model's (Tables 4-5).", { fill: C.ink, "font-size": 15 });
    TX(g, 90, 400, "Blue = base, teal = RL; red bar = unsolvable after RL.", { fill: C.dim, "font-size": 14 });
    return { update: function (t) { var e = ease(t); g.setAttribute("opacity", clamp(e * 3, 0, 1)); } };
  });
  step("The perplexity test", "Section 4.1, Figure 6: are RL answers base-plausible?", function (g) {
    S("line", { x1: 90, y1: 330, x2: 880, y2: 330, stroke: C.line, "stroke-width": 1.8 }, g);
    TX(g, 700, 355, "perplexity under the base model  →", { fill: C.dim, "font-size": 14 });
    TX(g, 90, 130, "PPL_base(Y_base | x)  - base's own answers", { fill: C.blue, "font-size": 15 });
    for (var i = 0; i < 34; i++) {
      S("circle", { cx: 110 + (i * 47) % 740, cy: 165 + (i * 31) % 40, r: 3, fill: C.blue }, g);
    }
    TX(g, 90, 240, "PPL_base(Y_RL | x)  - RL model's answers", { fill: C.teal, "font-size": 15 });
    for (var j = 0; j < 26; j++) {
      S("circle", { cx: 110 + (j * 23) % 260, cy: 272 + (j * 37) % 36, r: 3, fill: C.teal }, g);
    }
    TX(g, 430, 250, "RL answers cluster where the base", { fill: C.ink, "font-size": 15 });
    TX(g, 430, 274, "model is most fluent - recycled paths.", { fill: C.ink, "font-size": 15 });
    TX(g, 430, 306, "Even OpenAI-o1 answers stay base-plausible.", { fill: C.sub, "font-size": 14 });
    TX(g, 90, 400, "AIME24 prompts, 16 responses per model; Qwen2.5-7B-Base vs SimpleRL-Qwen2.5-7B-Base.", { fill: C.dim, "font-size": 14 });
    return { update: function (t) { var e = ease(t); g.setAttribute("opacity", clamp(e * 3, 0, 1)); } };
  });

  step("Six RL algorithms, one ceiling", "Section 4.3, Table 2: pass@1 far below base pass@256", function (g) {
    var algos = [["GRPO", 85], ["PPO", 91], ["ReMax", 81], ["RLOO", 96], ["Reinforce++", 95], ["DAPO", 90]];
    algos.forEach(function (a, i) {
      var x = 130 + i * 118;
      box(g, x, 400 - a[1], 64, a[1], i === 3 ? C.teal : C.blue);
      TX(g, x - 8, 424, a[0], { fill: C.sub, "font-size": 13 });
    });
    S("line", { x1: 110, y1: 165, x2: 880, y2: 165, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 6" }, g);
    TX(g, 560, 148, "base pass@256 = 69.1", { fill: C.orange, "font-size": 15 });
    arrow(g, 800, 300, 800, 175, C.red);
    TX(g, 560, 250, "Delta_SE > 40 for all six", { fill: C.red, "font-size": 15 });
    TX(g, 560, 274, "(RLOO best: 42.6)", { fill: C.sub, "font-size": 14 });
    TX(g, 130, 456, "pass@1 on Omni-MATH test; bars never approach the coverage line.", { fill: C.dim, "font-size": 14 });
    return { update: function (t) { var e = ease(t); g.setAttribute("opacity", clamp(e * 3, 0, 1)); } };
  });

  step("Headline numbers", "Tables 2-3 and Figure 2", function (g) {
    var counters = makeCounters(g, [
      { x: 150, c: C.orange, label: "base lead at k=128, 32B" },
      { x: 390, c: C.red, label: "pass@256 after 450 steps" },
      { x: 610, c: C.teal, label: "best Delta_SE (RLOO)" },
      { x: 830, c: C.blue, label: "valid base GSM8K CoTs" }
    ]);
    counters.set(["9%", "63.9", "42.6", "24/25"]);
    TX(g, 90, 200, "RL sharpens the sampler; the base model still knows more.", { fill: C.ink, "font-size": 19 });
    TX(g, 90, 236, "Distillation from R1 is what actually pushes past the boundary (Figure 7).", { fill: C.sub, "font-size": 16 });
    return {
      update: function (t) {
        var e = ease(t);
        g.setAttribute("opacity", clamp(e * 3, 0, 1));
      }
    };
  });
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
    TX(svg, 40, 54, "Does RL add LLM reasoning?", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "pass@k at large k: base models overtake their RLVR-trained versions.",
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