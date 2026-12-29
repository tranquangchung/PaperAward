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
/* selfcorr-survey-tacl2024 scenes */
step("The loop everyone trusted", "the hypothesis: recognizing errors is easier than avoiding them", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 130, width: 120, height: 40, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 120, 155, "Input", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  arrow(g0, 184, 150, 224, 150, C.sub);
  S("rect", { x: 228, y: 130, width: 130, height: 40, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 293, 148, "LLM", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g0, 293, 162, "initial response", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
  arrow(g0, 362, 150, 402, 150, C.sub);
  S("rect", { x: 406, y: 130, width: 130, height: 40, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 471, 148, "Feedback", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g0, 471, 162, "model", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
  arrow(g0, 471, 174, 471, 224, C.sub);
  arrow(g0, 293, 224, 471, 224, C.sub);
  S("rect", { x: 228, y: 204, width: 130, height: 40, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 293, 222, "Refine", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 293, 236, "better response", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 60, 290, "where does the feedback come from?", { "font-size": 13, "font-weight": 700, fill: C.ink });
  S("rect", { x: 60, y: 305, width: 270, height: 44, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 195, 323, "the same model, prompted", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 195, 339, "Self-Refine · Reflexion · RCI", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 345, y: 305, width: 270, height: 44, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 480, 323, "external tools / knowledge", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 339, "code interpreters · web search", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 630, y: 305, width: 270, height: 44, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 765, 323, "fine-tuning", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 765, 339, "SFT critics · RL · cross-model", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 430, "three stages, three feedback sources - but are the wins real?", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Three questions, conflated", "prior papers claimed answers to different questions", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var cards = [
    ["RQ1", "inherent capability", "can a model fix its best draft using only its own mind?", C.blue],
    ["RQ2", "external information", "does reliable feedback - interpreter, search - improve the draft?", C.teal],
    ["RQ3", "vs strong baselines", "is the result better than self-consistency at equal compute?", C.orange]
  ];
  for (var i = 0; i < 3; i++) {
    var x = 60 + i * 290;
    S("rect", { x: x, y: 130, width: 270, height: 150, rx: 10, fill: C.bg, stroke: cards[i][3], "stroke-width": 2 }, g1);
    TX(g1, x + 20, 160, cards[i][0], { "font-size": 16, "font-weight": 800, fill: cards[i][3] });
    TX(g1, x + 20, 185, cards[i][1], { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g1, x + 20, 215, cards[i][2].slice(0, 34), { "font-size": 10, fill: C.sub });
    TX(g1, x + 20, 231, cards[i][2].slice(34), { "font-size": 10, fill: C.sub });
  }
  S("rect", { x: 210, y: 330, width: 540, height: 56, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 1.5 }, g2);
  TX(g2, 480, 353, "each RQ demands different experiments (Table 3)", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(g2, 480, 373, "RQ1 needs no oracle and no weak drafts; RQ3 needs strong baselines", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 430, "no shared definition = a field of contradictory results", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The audit: four claims, four flaws", "Table 4: unfair settings over-evaluate self-correction", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [
    ["RCI", "feedback used ground-truth answers", "oracle"],
    ["Reflexion", "feedback = exact match vs ground truth", "oracle"],
    ["CAI Revisions", "first draft never told to be harmless", "weak draft"],
    ["Self-Refine", "wrong labels / weak prompt for draft", "weak draft"]
  ];
  for (var i = 0; i < 4; i++) {
    var y = 120 + i * 52;
    S("rect", { x: 60, y: y, width: 840, height: 42, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1 }, g1);
    TX(g1, 80, y + 26, rows[i][0], { "font-size": 12, "font-weight": 800, fill: C.ink });
    TX(g1, 240, y + 26, rows[i][1], { "font-size": 11, fill: C.sub });
    var col = rows[i][2] == "oracle" ? C.red : C.orange;
    S("rect", { x: 760, y: y + 8, width: 120, height: 26, rx: 13, fill: "none", stroke: col, "stroke-width": 1.5 }, g1);
    TX(g1, 820, y + 25, rows[i][2], { "font-size": 10, "font-weight": 700, fill: col, "text-anchor": "middle" });
  }
  TX(g2, 480, 355, "fix either flaw and the celebrated gains vanish", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 378, "negative results (no gain on math, QA, planning) fit the same picture", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 430, "intrinsic self-correction: no verified wins on general tasks", { "font-size": 14, "font-style": "italic", fill: C.red, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Where self-correction does work", "the bottleneck is feedback generation, not refinement", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 125, width: 410, height: 190, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g0);
  TX(g0, 265, 152, "prompted self-feedback (§4)", { "font-size": 13, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
  TX(g0, 80, 180, "general tasks: unproven", { "font-size": 11, fill: C.sub });
  TX(g0, 80, 202, "exceptions where checks are easy:", { "font-size": 11, "font-weight": 700, fill: C.ink });
  TX(g0, 80, 224, "· decomposable answers (CoVe)", { "font-size": 11, fill: C.sub });
  TX(g0, 80, 244, "· Game of 24 · five-words sentences", { "font-size": 11, fill: C.sub });
  TX(g0, 80, 272, "verification easier than generation", { "font-size": 10, "font-style": "italic", fill: C.dim });
  S("rect", { x: 490, y: 125, width: 410, height: 190, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 695, 152, "real feedback sources (§5)", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 510, 180, "code interpreter: Self-Debug, CRITIC", { "font-size": 11, fill: C.sub });
  TX(g1, 510, 202, "web search: FLARE, RARR, ReFeed", { "font-size": 11, fill: C.sub });
  TX(g1, 510, 224, "fine-tuning: SelFee on 178K examples", { "font-size": 11, fill: C.sub });
  TX(g1, 510, 246, "small critic model corrects a large one", { "font-size": 11, fill: C.sub });
  TX(g1, 510, 272, "works from best-possible drafts - fair RQ2", { "font-size": 10, "font-style": "italic", fill: C.dim });
  S("rect", { x: 210, y: 345, width: 540, height: 52, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 1.5 }, g2);
  TX(g2, 480, 366, "LLMs refine well given good feedback -", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 386, "they just cannot generate good feedback from within", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 430, "wire in a verifier, or train one at scale", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The verdict", "Kamoi et al., TACL 2024: a survey that re-scored the field", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg);
  S("rect", { x: 60, y: 130, width: 270, height: 110, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g0);
  TX(g0, 195, 175, "0", { "font-size": 34, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
  TX(g0, 195, 205, "fair intrinsic wins, general tasks", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 345, y: 130, width: 270, height: 110, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 480, 175, "tools", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 480, 205, "interpreters + search: reliable", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 630, y: 130, width: 270, height: 110, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g0);
  TX(g0, 765, 175, "178K", { "font-size": 30, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
  TX(g0, 765, 205, "fine-tuning examples to enable it", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 300, "name your research question, then design the experiment", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 328, "RQ1 unproven · RQ2 works with verifiers · RQ3 needs strong baselines", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 356, "Tables 7-8: the checklist that makes claims auditable", { "font-size": 11, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 430, "self-correction is a property of your feedback, not your prompt", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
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
    TX(svg, 40, 54, "When Can LLMs Correct Their Own Mistakes?", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kamoi et al. - TACL 2024: a critical survey - prompted self-correction is unproven; external feedback or fine-tuning works", { "font-size": 16, fill: C.sub });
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
