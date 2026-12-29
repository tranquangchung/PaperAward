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
/* motus-cvpr2026 scenes */
step("Embodied intelligence is fragmented", "Acting, imagining, and understanding live in separate models - each misses the others' priors", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg), i;
  var modes = [
    ["VLA", "state + instruction -> actions", C.blue],
    ["WM", "state + actions -> future video", C.violet],
    ["IDM", "video -> actions", C.orange],
    ["VGM", "instruction -> future video", C.teal]
  ];
  for (i = 0; i < 4; i++) {
    var x = 48 + i * 220;
    S("rect", { x: x, y: 130, width: 196, height: 110, rx: 8, fill: C.bg, stroke: modes[i][2], "stroke-width": 2 }, i % 2 ? g2 : g0);
    TX(i % 2 ? g2 : g0, x + 98, 158, modes[i][0], { "font-size": 16, "font-weight": 700, fill: modes[i][2], "text-anchor": "middle" });
    TX(i % 2 ? g2 : g0, x + 98, 184, modes[i][1], { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    TX(i % 2 ? g2 : g0, x + 98, 210, "its own checkpoint", { "font-size": 10, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  }
  S("rect", { x: 48, y: 272, width: 864, height: 64, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 480, 296, "prior unifications train from scratch on small bases", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 318, "so they miss VLM visual priors OR video physics priors - and action labels stay scarce", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 376, "the ask: one model that understands, imagines, AND acts", { "font-size": 12, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 430, "five distributions, four model families, zero shared knowledge", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Three experts, one shared attention", "Mixture-of-Transformers: separate weights per expert, concatenated heads at every layer", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg), i;
  S("rect", { x: 48, y: 116, width: 864, height: 40, rx: 8, fill: C.teal, opacity: 0.25 }, g0);
  TX(g0, 480, 142, "Tri-model Joint Attention - concatenated multi-head self-attention", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  var exp = [
    ["Qwen3-VL-2B", "understanding | FROZEN", "3D grounding, spatial reads", C.blue, g0],
    ["Wan 2.2 5B", "video generation", "physics of the physical world", C.violet, g1],
    ["Action Transformer", "AdaLN + FFN blocks", "output: action chunks", C.orange, g2]
  ];
  for (i = 0; i < 3; i++) {
    var x = 48 + i * 300;
    S("rect", { x: x, y: 176, width: 264, height: 130, rx: 8, fill: C.bg, stroke: exp[i][3], "stroke-width": 2 }, exp[i][4]);
    for (var j = 0; j < 3; j++) S("rect", { x: x + 16 + j * 80, y: 196, width: 68, height: 34, rx: 5, fill: exp[i][3], opacity: 0.35 }, exp[i][4]);
    TX(exp[i][4], x + 132, 258, exp[i][0], { "font-size": 13, "font-weight": 700, fill: exp[i][3], "text-anchor": "middle" });
    TX(exp[i][4], x + 132, 278, exp[i][1], { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    TX(exp[i][4], x + 132, 296, exp[i][2], { "font-size": 10, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
    arrow(exp[i][4], x + 132, 172, x + 132, 160, C.teal);
  }
  TX(g1, 480, 352, "roles stay separate - gradients never corrupt another expert - but every layer fuses modalities", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "separate weights, one conversation", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Action-dense, video-sparse, two clocks", "One rectified-flow objective; video and actions get independent timesteps", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), i;
  S("line", { x1: 60, y1: 210, x2: 900, y2: 210, stroke: C.ink, "stroke-width": 2 }, g0);
  arrow(g0, 880, 210, 900, 210, C.ink);
  TX(g0, 912, 214, "t", { "font-size": 12, "font-style": "italic", fill: C.sub });
  for (i = 0; i < 13; i++) {
    S("rect", { x: 70 + i * 62, y: 240, width: 30, height: 20, rx: 4, fill: C.orange, opacity: 0.75 }, g0);
    if (i % 6 === 0) {
      S("line", { x1: 85 + i * 62, y1: 200, x2: 85 + i * 62, y2: 238, stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g0);
      S("rect", { x: 70 + i * 62, y: 152, width: 30, height: 34, rx: 4, fill: C.blue, opacity: 0.8 }, g0);
    }
  }
  TX(g0, 480, 288, "actions: every step", { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g0, 480, 310, "video frames: 1 in 6 - token counts balanced, attention not swamped", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 120, y: 330, width: 340, height: 66, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 290, 356, "tau_a and tau_o ~ U(0, T), drawn apart", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 290, 380, "velocity field per modality: noise -> data", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 500, y: 330, width: 340, height: 66, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 670, 356, "UniDiffuser-like scheduler", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 670, 380, "VLA | WM | IDM | VGM | Joint - one checkpoint", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "balanced tokens, switchable modes", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1], clamp(t * 1.6, 0, 1)); } };
});

step("Free supervision from unlabeled video", "Latent actions turn cheap video into pseudo action data; a 3-stage curriculum spends it well", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), i;
  var pipe = ["video frames", "DPFlow", "DC-AE", "encoder", "z: 14-dim"];
  for (i = 0; i < 5; i++) {
    var x = 48 + i * 118;
    S("rect", { x: x, y: 140, width: 100, height: 44, rx: 6, fill: C.bg, stroke: i === 4 ? C.teal : C.line, "stroke-width": i === 4 ? 2 : 1.5 }, g0);
    TX(g0, x + 50, 166, pipe[i], { "font-size": 10, "font-weight": 700, fill: i === 4 ? C.teal : C.ink, "text-anchor": "middle" });
    if (i < 4) arrow(g0, x + 102, 162, x + 114, 162, C.dim);
  }
  TX(g0, 320, 212, "90% unlabeled video: reconstruction only", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 320, 232, "10% labeled: real-action alignment + KL anchor", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 320, 260, "L = L_recon + lam_a |a_real - a_pred|^2 + beta L_KL", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  var stages = [
    ["Stage 1", "visual dynamics - VGM only", "web + egocentric + synthetic video", C.blue],
    ["Stage 2", "unified flow + latent actions", "all three experts wake up", C.violet],
    ["Stage 3", "SFT on the target robot", "six-level data pyramid, top tier", C.teal]
  ];
  for (i = 0; i < 3; i++) {
    var y = 130 + i * 76;
    S("rect", { x: 648, y: y, width: 264, height: 62, rx: 8, fill: C.bg, stroke: stages[i][3], "stroke-width": 2 }, g1);
    TX(g1, 780, y + 24, stages[i][0] + ": " + stages[i][1], { "font-size": 11, "font-weight": 700, fill: stages[i][3], "text-anchor": "middle" });
    TX(g1, 780, y + 46, stages[i][2], { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    if (i < 2) arrow(g1, 780, y + 64, 780, y + 72, C.dim);
  }
  TX(g1, 320, 330, "the pyramid: web video at the base,", { "font-size": 11, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  TX(g1, 320, 348, "target-robot trajectories at the tip", { "font-size": 11, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 430, "motion becomes pseudo-action", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1], clamp(t * 1.6, 0, 1)); } };
});

step("The headline: one model wins everywhere", "RoboTwin 2.0, real robots, and LIBERO-Long - same weights", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 48, y: 130, width: 272, height: 150, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 184, 158, "RoboTwin 2.0 (clean / rand)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 184, 200, "88.66 / 87.02", { "font-size": 24, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 184, 230, "vs pi0.5: 42.98 / 43.84", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 184, 252, "vs X-VLA: 72.80 / 72.84", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 344, y: 130, width: 272, height: 150, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 480, 158, "Real robot (AC-One avg)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 200, "63.22", { "font-size": 24, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 480, 230, "vs pi0.5: 14.79 partial success", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 252, "Brew Coffee 62 vs 0 | Grind 92 vs 8", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 640, y: 130, width: 272, height: 150, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g2);
  TX(g2, 776, 158, "LIBERO-Long", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 776, 200, "97.6", { "font-size": 24, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g2, 776, 230, "ties X-VLA; OpenVLA-OFT 94.5", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 776, 252, "GR00T-N1 90.6 | pi0 85.2", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 330, "ablation: Stage 2 pretraining with latent actions adds +11.10% clean,", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 350, "+10.02% randomized over no pretraining (77.00 -> 87.02)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "understand, imagine, act - one checkpoint", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Motus: A Unified Latent Action World Model", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bi et al. - CVPR 2026: three experts, one shared attention; latent actions from unlabeled video", { "font-size": 16, fill: C.sub });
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
