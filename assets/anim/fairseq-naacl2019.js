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
/* fairseq-naacl2019 scenes */
step("Five plug-ins", "fairseq = one loop, five swappable parts", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var hub = S("rect", { x: 400, y: 230, width: 160, height: 64, rx: 10, fill: C.slate, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 480, 268, "fairseq", { "font-size": 22, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  var plugs = [
    ["Models", 120, 110, C.blue], ["Criterions", 640, 110, C.violet],
    ["Tasks", 100, 330, C.blue], ["Optimizers", 660, 330, C.orange],
    ["LR schedulers", 380, 400, C.red]
  ];
  for (var i = 0; i < plugs.length; i++) {
    var p = plugs[i];
    var w = 24 + p[0].length * 9;
    S("rect", { x: p[1], y: p[2], width: w, height: 46, rx: 8, fill: C.bg, stroke: p[3], "stroke-width": 2 }, g2);
    TX(g2, p[1] + w / 2, p[2] + 29, p[0], { "font-size": 17, "font-weight": 700, fill: p[3], "text-anchor": "middle" });
    arrow(g0, p[1] + w / 2, p[2] + 46, 480, 262, C.dim, "4 4");
  }
  TX(g2, 480, 120, "loss = criterion(model, batch)", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Stragglers idle the cluster", "Fig 1(a): sync waits for the slowest worker", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [
    { y: 130, f: [120, 140], b: [260, 160] },
    { y: 185, f: [120, 160], b: [280, 200] },
    { y: 240, f: [120, 150], b: [270, 250] },
    { y: 295, f: [120, 180], b: [300, 460] }
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    TX(g1, 60, r.y + 24, "gpu" + (i + 1), { "font-size": 15, fill: C.sub });
    S("rect", { x: r.f[0], y: r.y, width: r.f[1], height: 30, fill: C.red, opacity: 0.85 }, g1);
    S("rect", { x: r.b[0], y: r.y, width: r.b[1], height: 30, fill: C.blue, opacity: 0.85 }, g1);
    S("rect", { x: r.b[0] + r.b[1], y: r.y, width: 760 - r.b[0] - r.b[1], height: 30, fill: C.slate, opacity: 0.5 }, g1);
  }
  S("line", { x1: 760, y1: 115, x2: 760, y2: 340, stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "6 5" }, g1);
  TX(g1, 760, 105, "sync", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
  var leg = [["Forward", C.red], ["Backward", C.blue], ["Idle", C.slate], ["Sync wait", C.orange]];
  for (var j = 0; j < leg.length; j++) {
    S("rect", { x: 120 + j * 180, y: 395, width: 22, height: 16, fill: leg[j][1] }, g2);
    TX(g2, 150 + j * 180, 408, leg[j][0], { "font-size": 15, fill: C.sub });
  }
  TX(g2, 480, 445, "gpu4 draws long sentences; three GPUs wait at the barrier", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Two fixes: overlap + accumulate", "Fig 1(b)-(c): hide sync, then hide the wait", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  TX(g1, 120, 120, "(b) overlap sync with backward", { "font-size": 16, "font-weight": 700, fill: C.teal });
  var rb = [{ y: 140, b: 150 }, { y: 180, b: 210 }, { y: 220, b: 170 }, { y: 260, b: 260 }];
  for (var i = 0; i < rb.length; i++) {
    var r = rb[i];
    TX(g1, 60, r.y + 22, "gpu" + (i + 1), { "font-size": 14, fill: C.sub });
    S("rect", { x: 120, y: r.y, width: 140, height: 26, fill: C.red, opacity: 0.85 }, g1);
    S("rect", { x: 260, y: r.y, width: r.b, height: 26, fill: C.blue, opacity: 0.85 }, g1);
    S("rect", { x: 260 + r.b * 0.4, y: r.y, width: r.b * 0.6, height: 26, fill: C.orange, opacity: 0.55 }, g1);
  }
  TX(g2, 120, 322, "(c) + sync after 2 backwards", { "font-size": 16, "font-weight": 700, fill: C.teal });
  var rc = [{ y: 336, b: 120 }, { y: 368, b: 170 }, { y: 400, b: 140 }, { y: 432, b: 210 }];
  for (var k = 0; k < rc.length; k++) {
    var q = rc[k];
    TX(g2, 60, q.y + 20, "gpu" + (k + 1), { "font-size": 14, fill: C.sub });
    S("rect", { x: 120, y: q.y, width: 110, height: 24, fill: C.red, opacity: 0.85 }, g2);
    S("rect", { x: 230, y: q.y, width: q.b, height: 24, fill: C.blue, opacity: 0.85 }, g2);
    S("rect", { x: 230 + q.b, y: q.y, width: 110, height: 24, fill: C.red, opacity: 0.85 }, g2);
    S("rect", { x: 340 + q.b, y: q.y, width: q.b * 0.8, height: 24, fill: C.blue, opacity: 0.85 }, g2);
    S("rect", { x: 340 + q.b * 1.6, y: q.y, width: 90, height: 24, fill: C.orange, opacity: 0.55 }, g2);
  }
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("FP16 with dynamic loss scaling", "Forward/backward in FP16, master weights stay FP32", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var chain = [["Forward", C.red], ["loss x s", C.orange], ["Backward", C.blue], ["all-reduce", C.violet], ["to FP32", C.blue], ["update", C.teal]];
  for (var i = 0; i < chain.length; i++) {
    var x = 60 + i * 145;
    S("rect", { x: x, y: 170, width: 120, height: 56, rx: 8, fill: C.bg, stroke: chain[i][1], "stroke-width": 2 }, g1);
    TX(g1, x + 60, 204, chain[i][0], { "font-size": 16, "font-weight": 700, fill: chain[i][1], "text-anchor": "middle" });
    if (i < chain.length - 1) arrow(g1, x + 120, 198, x + 145, 198, C.dim);
  }
  TX(g1, 480, 130, "scale keeps FP16 gradients in range; divide s back out before the FP32 step", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 250, y: 290, width: 460, height: 70, rx: 10, fill: C.slate, opacity: 0.6 }, g2);
  TX(g2, 480, 320, "V100 decode, WMT'14 En-De big Transformer", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 350, "88.1 FP32  ->  136.0 FP16 sent/sec (+54%)", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Reference results", "Tables 1-5: WMT, WikiText-103, One Billion Word", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var rows = [["Gehring et al. 2017", "25.2", "40.5"], ["Vaswani et al. 2017", "28.4", "41.0"], ["fairseq big", "29.3", "43.2"]];
  TX(g1, 100, 130, "WMT news2014 BLEU", { "font-size": 16, "font-weight": 700, fill: C.ink });
  TX(g1, 330, 130, "En-De", { "font-size": 15, fill: C.sub });
  TX(g1, 420, 130, "En-Fr", { "font-size": 15, fill: C.sub });
  for (var i = 0; i < rows.length; i++) {
    var y = 160 + i * 40;
    var hl = i === 2;
    if (hl) S("rect", { x: 90, y: y - 4, width: 380, height: 34, rx: 6, fill: C.teal, opacity: 0.15 }, g1);
    TX(g1, 100, y + 20, rows[i][0], { "font-size": 15, fill: hl ? C.teal : C.sub, "font-weight": hl ? 800 : 400 });
    TX(g1, 350, y + 20, rows[i][1], { "font-size": 15, fill: hl ? C.teal : C.sub, "text-anchor": "middle" });
    TX(g1, 440, y + 20, rows[i][2], { "font-size": 15, fill: hl ? C.teal : C.sub, "text-anchor": "middle" });
  }
  TX(g1, 100, 320, "8 GPU ~12 h  ->  128 GPU ~1.3 h (En-De)", { "font-size": 15, fill: C.dim });
  var bars = [["WikiText-103 prior best", 29.2, C.slate, "29.2"], ["WikiText-103 fairseq", 18.7, C.teal, "18.7"], ["1BW prior best", 28.0, C.slate, "28.0"], ["1BW fairseq", 23.0, C.teal, "23.0"]];
  TX(g2, 560, 130, "Test perplexity", { "font-size": 16, "font-weight": 700, fill: C.ink });
  for (var j = 0; j < bars.length; j++) {
    var by = 160 + j * 52;
    TX(g2, 560, by + 14, bars[j][0], { "font-size": 14, fill: C.sub });
    S("rect", { x: 560, y: by + 22, width: bars[j][1] * 8, height: 18, fill: bars[j][2], opacity: 0.85 }, g2);
    TX(g2, 570 + bars[j][1] * 8, by + 36, bars[j][3], { "font-size": 15, "font-weight": 700, fill: bars[j][2] === C.teal ? C.teal : C.sub });
  }
  return { update: function (t) { fade([g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Headline", "fairseq: fast, extensible, production-ready", function (svg) {
  var g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  var tiles = [["29.3", "BLEU WMT'14 En-De", C.teal], ["18.7", "ppl WikiText-103", C.blue], ["+54%", "FP16 decode speed", C.orange]];
  for (var i = 0; i < tiles.length; i++) {
    var x = 120 + i * 250;
    S("rect", { x: x, y: 150, width: 220, height: 130, rx: 12, fill: C.slate, opacity: 0.55, stroke: tiles[i][2], "stroke-width": 2 }, g1);
    TX(g1, x + 110, 215, tiles[i][0], { "font-size": 40, "font-weight": 800, fill: tiles[i][2], "text-anchor": "middle" });
    TX(g1, x + 110, 252, tiles[i][1], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g2, 480, 340, "Ott et al. - NAACL 2019 Demonstrations - BSD license", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 480, 372, "github.com/pytorch/fairseq", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 180, y: 410, width: 600, height: 8, rx: 4, fill: C.line }, g2);
  S("rect", { x: 180, y: 410, width: 600, height: 8, rx: 4, fill: C.teal }, g2);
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
    TX(svg, 40, 54, "fairseq: A Fast, Extensible Toolkit for Sequence Modeling", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ott et al. - NAACL 2019: five plug-ins, overlapped gradient sync, FP16 training; 29.3 BLEU En-De", { "font-size": 16, fill: C.sub });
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
