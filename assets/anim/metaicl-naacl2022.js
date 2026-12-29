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
/* metaicl-naacl2022 scenes */
step("One computation, twice", "MetaICL meta-trains exactly what inference does", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 380, height: 250, rx: 12, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  S("rect", { x: 520, y: 120, width: 380, height: 250, rx: 12, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g1);
  TX(g1, 250, 155, "Meta-training", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 700, 155, "Inference", { "font-size": 19, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
  var L = ["sample task i from C", "sample k+1 examples", "NLL on held-out label"];
  var R = ["k = 16 demos + test x", "candidate set C", "argmax P(c | prompt)"];
  for (var i = 0; i < 3; i++) {
    S("rect", { x: 90, y: 180 + i * 58, width: 320, height: 42, rx: 8, fill: C.slate, stroke: C.teal }, g2);
    TX(g2, 250, 207 + i * 58, L[i], { "font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    S("rect", { x: 550, y: 180 + i * 58, width: 320, height: 42, rx: 8, fill: C.slate, stroke: C.blue }, g2);
    TX(g2, 710, 207 + i * 58, R[i], { "font-size": 15, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
  }
  arrow(g0, 444, 245, 516, 245, C.orange, "6 5");
  TX(g0, 480, 232, "same", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 400, "the prompt format is the training signal", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The prompt is the training signal", "Only the last label is supervised", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  TX(g1, 480, 108, "k demonstrated pairs, then the test input", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 70, 196, "meta-train", { "font-size": 16, "font-weight": 700, fill: C.sub });
  var demos = ["x1", "y1", "x2", "y2"];
  for (var i = 0; i < 4; i++) {
    S("rect", { x: 170 + i * 70, y: 170, width: 64, height: 40, rx: 6, fill: C.slate }, g1);
    TX(g1, 202 + i * 70, 196, demos[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  }
  TX(g1, 452, 196, "|", { "font-size": 20, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 466, y: 170, width: 64, height: 40, rx: 6, fill: C.blue }, g1);
  TX(g1, 498, 196, "x", { "font-size": 16, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
  S("rect", { x: 546, y: 170, width: 64, height: 40, rx: 6, fill: C.bg, stroke: C.orange, "stroke-dasharray": "5 4" }, g1);
  TX(g1, 578, 196, "y", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  arrow(g2, 578, 258, 578, 216, C.orange);
  TX(g2, 578, 278, "loss on this only", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
  TX(g1, 70, 326, "inference", { "font-size": 16, "font-weight": 700, fill: C.sub });
  for (var j = 0; j < 4; j++) {
    S("rect", { x: 170 + j * 70, y: 300, width: 64, height: 40, rx: 6, fill: C.slate }, g1);
    TX(g1, 202 + j * 70, 326, demos[j], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  }
  S("rect", { x: 466, y: 300, width: 64, height: 40, rx: 6, fill: C.blue }, g1);
  TX(g1, 498, 326, "x", { "font-size": 16, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
  arrow(g2, 534, 320, 566, 320, C.orange);
  S("rect", { x: 570, y: 300, width: 96, height: 40, rx: 6, fill: C.orange, opacity: 0.85 }, g2);
  TX(g2, 618, 326, "argmax c", { "font-size": 15, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
  TX(g1, 480, 402, "no templates, no updates: raw inputs + dataset label words", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Channel flip", "Predict the input from the label", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  TX(g1, 70, 176, "plain", { "font-size": 16, "font-weight": 700, fill: C.sub });
  var a = ["x1", "y1", "x2", "y2"];
  for (var i = 0; i < 4; i++) {
    S("rect", { x: 170 + i * 70, y: 150, width: 64, height: 40, rx: 6, fill: C.slate }, g1);
    TX(g1, 202 + i * 70, 176, a[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  }
  S("rect", { x: 466, y: 150, width: 64, height: 40, rx: 6, fill: C.blue }, g1);
  TX(g1, 498, 176, "x", { "font-size": 16, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
  arrow(g1, 534, 170, 566, 170, C.orange);
  S("rect", { x: 570, y: 150, width: 56, height: 40, rx: 6, fill: C.orange, opacity: 0.85 }, g1);
  TX(g1, 598, 176, "y", { "font-size": 16, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
  TX(g1, 70, 286, "channel", { "font-size": 16, "font-weight": 700, fill: C.violet });
  var b = ["y1", "x1", "y2", "x2"];
  for (var j = 0; j < 4; j++) {
    S("rect", { x: 170 + j * 70, y: 260, width: 64, height: 40, rx: 6, fill: C.slate, stroke: C.violet }, g1);
    TX(g1, 202 + j * 70, 286, b[j], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  }
  S("rect", { x: 466, y: 260, width: 64, height: 40, rx: 6, fill: C.violet }, g1);
  TX(g1, 498, 286, "y", { "font-size": 16, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
  arrow(g1, 534, 280, 566, 280, C.orange);
  S("rect", { x: 570, y: 260, width: 56, height: 40, rx: 6, fill: C.orange, opacity: 0.85 }, g1);
  TX(g1, 598, 286, "x", { "font-size": 16, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
  S("rect", { x: 150, y: 340, width: 660, height: 76, rx: 10, fill: C.slate, stroke: C.violet, "stroke-width": 2 }, g2);
  TX(g2, 480, 372, "P(y | x) proportional to P(x | y) P(y), P(y) = 1 / |C|", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 398, "flip the pairs: reconstruct the input from the label", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("142 datasets, seven splits", "Meta-training task counts per split", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["HR", 61], ["Class", 43], ["non-Class", 37], ["QA", 37], ["non-QA", 33], ["non-NLI", 55], ["non-Para", 59]];
  TX(g1, 480, 108, "meta-training tasks per split (HR pool: 819,200 examples)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  for (var i = 0; i < rows.length; i++) {
    var y = 136 + i * 42;
    TX(g1, 90, y + 20, rows[i][0], { "font-size": 15, "font-weight": 600, fill: C.ink });
    S("rect", { x: 250, y: y, width: rows[i][1] * 6, height: 26, rx: 5, fill: C.blue, opacity: 0.8 }, g1);
    TX(g1, 250 + rows[i][1] * 6 + 14, y + 19, String(rows[i][1]), { "font-size": 14, fill: C.sub });
  }
  TX(g2, 480, 448, "target tasks as few as 4 (paraphrase) or 8 (NLI): huge distribution shift", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Where the gains land", "Table 5 averages, all target tasks", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  TX(g1, 90, 140, "Setting", { "font-size": 15, "font-weight": 700, fill: C.sub });
  TX(g1, 430, 140, "MetaICL", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 640, 140, "Ch-MetaICL", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 830, 140, "gain", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
  var rows = [["HR", "43.3", "49.1", "+5.8"], ["Class", "43.4", "50.7", "+7.3"], ["non-Class", "38.1", "50.6", "+12.5"], ["non-NLI", "49.0", "54.6", "+5.6"], ["non-Para", "33.1", "52.2", "+19.1"]];
  S("rect", { x: 70, y: 330, width: 800, height: 34, rx: 6, fill: C.teal, opacity: 0.14 }, g1);
  for (var i = 0; i < rows.length; i++) {
    var y = 172 + i * 38;
    TX(g1, 90, y + 16, rows[i][0], { "font-size": 15, fill: C.ink });
    TX(g1, 430, y + 16, rows[i][1], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g2, 640, y + 16, rows[i][2], { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g2, 830, y + 16, rows[i][3], { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  }
  TX(g1, 480, 402, "Channel MetaICL best in 6 of 7 settings; biggest jumps under domain shift", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Headline", "Min et al. - NAACL 2022", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var tiles = [["142", "meta-training datasets", C.teal], ["49.1", "HR, Ch-MetaICL", C.blue], ["47.7", "unseen HR vs 39.6 raw", C.orange], ["46.9", "with instructions", C.violet]];
  for (var i = 0; i < 4; i++) {
    var x = 60 + i * 220;
    S("rect", { x: x, y: 150, width: 200, height: 130, rx: 12, fill: C.bg, stroke: tiles[i][2], "stroke-width": 2 }, g1);
    TX(g1, x + 100, 218, tiles[i][0], { "font-size": 40, "font-weight": 800, fill: tiles[i][2], "text-anchor": "middle" });
    TX(g1, x + 100, 252, tiles[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g2, 480, 330, "learning to learn in context, with zero test-time updates", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 362, "github.com/facebookresearch/MetaICL", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 280, y: 400, width: 400, height: 6, rx: 3, fill: C.teal, opacity: 0.7 }, g2);
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "MetaICL: Learning to Learn In Context", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Min et al. - NAACL 2022: meta-train on 142 tasks to learn in-context learning; channel variant", { "font-size": 16, fill: C.sub });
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
