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
/* OpenNMT scenes 1-2 */
step("The model in one picture",
     "source words enter the encoder; the decoder attends over source states and feeds predictions back",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var src = ["Çizgiyi", "geçti", "!", "<eos>"], tgt = ["Over", "the", "line", "!", "<eos>"];
  var x = 70;
  for (var i = 0; i < src.length; i++) {
    TX(gL, x, 452, src[i], { "font-size": 12, fill: C.red, "font-weight": 700 });
    S("rect", { x: x - 6, y: 434, width: src[i].length * 7 + 14, height: 24, rx: 4, fill: "none", stroke: C.red }, gL);
    S("path", { d: "M " + x + " 430 L " + x + " 404", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "3 3" }, gL);
    S("rect", { x: x - 6, y: 378, width: src[i].length * 7 + 14, height: 22, rx: 4, fill: C.red, "fill-opacity": 0.25, stroke: C.red }, gL);
    x += src[i].length * 7 + 34;
  }
  var dx = 300;
  for (var j = 0; j < 5; j++) {
    S("rect", { x: dx, y: 300, width: 42, height: 22, rx: 4, fill: C.blue, "fill-opacity": 0.25, stroke: C.blue }, gL);
    if (j < 4) S("path", { d: "M " + (dx + 42) + " 311 L " + (dx + 54) + " 311", stroke: C.blue, "stroke-width": 1.5 }, gL);
    dx += 54;
  }
  S("circle", { cx: 255, cy: 245, r: 10, fill: "none", stroke: C.ink, "stroke-width": 1.5 }, gL);
  TX(gL, 251, 250, "+", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  var fanx = [95, 185, 254, 303];
  for (var k = 0; k < 4; k++) {
    S("path", { d: "M " + fanx[k] + " 378 L 255 252", stroke: C.dim, "stroke-width": 1 }, gL);
  }
  S("path", { d: "M 265 245 L 300 268 L 300 294", fill: "none", stroke: C.ink, "stroke-width": 1.5 }, gL);
  TX(gL, 300, 344, "decoder: attention + hidden state -> softmax", { "font-size": 11, fill: C.dim });
  var tx = 300;
  for (var m = 0; m < tgt.length; m++) {
    var cx = tx + (tgt[m].length * 7 + 14) / 2 - 6;
    TX(gL, tx, 196, tgt[m], { "font-size": 12, fill: C.blue, "font-weight": 700 });
    S("rect", { x: tx - 6, y: 178, width: tgt[m].length * 7 + 14, height: 24, rx: 4, fill: "none", stroke: C.blue }, gL);
    S("path", { d: "M " + cx + " 206 L " + cx + " 296", stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "3 3" }, gL);
    tx += tgt[m].length * 7 + 26;
  }
  S("path", { d: "M 321 296 C 307 276, 335 276, 321 296", fill: "none", stroke: C.teal, "stroke-width": 1.5 }, gL);
  TX(gL, 340, 270, "prediction fed back", { "font-size": 11, fill: C.teal });
  S("rect", { x: 560, y: 160, width: 344, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gR);
  TX(gR, 576, 188, "what Figure 1 shows", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gR, 576, 214, "red source words map to vectors,", { "font-size": 12, fill: C.ink });
  TX(gR, 576, 232, "enter a recurrent network;", { "font-size": 12, fill: C.ink });
  TX(gR, 576, 250, "at each target step attention is", { "font-size": 12, fill: C.ink });
  TX(gR, 576, 268, "applied over the source RNN and", { "font-size": 12, fill: C.ink });
  TX(gR, 576, 286, "combined with the hidden state.", { "font-size": 12, fill: C.ink });
  S("rect", { x: 560, y: 330, width: 344, height: 96, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal }, gR);
  TX(gR, 576, 356, "the objective OpenNMT trains:", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gR, 576, 380, "p(w1:T | x) = prod p(wt | w1:t-1, x)", { "font-size": 13, fill: C.teal });
  TX(gR, 576, 404, "maximized end-to-end by likelihood", { "font-size": 11, fill: C.dim });
  TX(gL, 60, 500, "Figure 1 of the paper: the schematic every NMT toolkit implements", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Efficiency: share memory, scale GPUs",
     "training can take days to weeks; memory limits batch size, batch size limits speed",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 140, width: 410, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gL);
  TX(gL, 78, 170, "memory sharing", { "font-size": 14, fill: C.teal, "font-weight": 800 });
  TX(gL, 78, 200, "exploits the known time-series control", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 218, "flow: clones never need each other's", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 236, "buffers, so they are shared aggressively", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 262, "shared set computed by exploring the", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 280, "network graph before training starts", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 316, "70% of GPU memory saved", { "font-size": 15, fill: C.teal, "font-weight": 800 });
  TX(gL, 78, 340, "with the default model size", { "font-size": 12, fill: C.dim });
  S("rect", { x: 500, y: 140, width: 404, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gR);
  TX(gR, 518, 170, "multi-GPU data parallelism", { "font-size": 14, fill: C.blue, "font-weight": 800 });
  TX(gR, 518, 200, "synchronous: gradients aggregated,", { "font-size": 12, fill: C.ink });
  TX(gR, 518, 218, "master updated, then resynchronize", { "font-size": 12, fill: C.ink });
  TX(gR, 518, 244, "asynchronous: independent gradients", { "font-size": 12, fill: C.ink });
  TX(gR, 518, 262, "accumulated; known to converge faster", { "font-size": 12, fill: C.ink });
  TX(gR, 518, 296, "8 GPUs: 6x per epoch, 3.5x total", { "font-size": 14, fill: C.blue, "font-weight": 800 });
  TX(gR, 518, 320, "training to similar loss (slight", { "font-size": 12, fill: C.dim });
  TX(gR, 518, 338, "loss in training efficiency)", { "font-size": 12, fill: C.dim });
  TX(gL, 60, 430, "GPU memory is the most common limiter of batch size, and batch size directly impacts training time", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* OpenNMT scenes 3-4 */
step("Every trick is a swappable module",
     "factored translation and structured attention plug in without touching the core code",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  TX(gL, 60, 140, "swappable pieces of the model", { "font-size": 13, fill: C.sub, "font-weight": 700 });
  var chips = ["attention: global (default)", "attention: local attention", "attention: sparse-max attention", "attention: hierarchical attention", "attention: structured attention", "input feeding", "factored output", "beam search"];
  var y = 150;
  for (var i = 0; i < chips.length; i++) {
    var hot = i < 5;
    S("rect", { x: 60, y: y, width: 260, height: 26, rx: 13, fill: hot ? C.teal : C.violet, "fill-opacity": hot ? 0.16 : 0.14, stroke: hot ? C.teal : C.violet }, gL);
    TX(gL, 78, y + 18, chips[i], { "font-size": 12, fill: hot ? C.teal : C.violet, "font-weight": 600 });
    y += 36;
  }
  TX(gL, 60, 452, "case studies: factored translation and structured attention", { "font-size": 11, fill: C.dim });
  S("rect", { x: 400, y: 140, width: 504, height: 210, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gR);
  TX(gR, 418, 170, "why it stays small", { "font-size": 14, fill: C.orange, "font-weight": 800 });
  TX(gR, 418, 200, "Lua core: ~4K lines", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gR, 418, 220, "versus Moses: more than 100K lines", { "font-size": 12, fill: C.dim });
  TX(gR, 418, 248, "Python training layer: under 1K lines", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gR, 418, 268, "MIT licensed; used in production demos", { "font-size": 12, fill: C.dim });
  TX(gR, 418, 296, "over 1000 GitHub stars, 500+ forum posts", { "font-size": 12, fill: C.dim });
  TX(gR, 418, 314, "in its first two months of release", { "font-size": 12, fill: C.dim });
  S("rect", { x: 400, y: 372, width: 504, height: 96, rx: 10, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue }, gR);
  TX(gR, 418, 400, "new papers become new chips:", { "font-size": 12, fill: C.blue, "font-weight": 700 });
  TX(gR, 418, 422, "a variant = swapping an attention or", { "font-size": 12, fill: C.ink });
  TX(gR, 418, 440, "output module, not rewriting the engine", { "font-size": 12, fill: C.ink });
  TX(gR, 418, 458, "+ stacking 2-16 RNN layers is a chip too", { "font-size": 12, fill: C.ink });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("One engine, every device",
     "batched GPU/CPU training, a single-instance mobile build, and a C/Eigen deployment runtime",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 140, width: 400, height: 210, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gL);
  TX(gL, 78, 170, "beyond text: new modalities", { "font-size": 14, fill: C.teal, "font-weight": 800 });
  TX(gL, 78, 200, "im2text: CNN image encoder + RNN decoder,", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 218, "caption generation in under 500 lines", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 248, "speech: pyramidal encoder for", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 266, "long acoustic sequences, same decoder", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 296, "any encoder-decoder modality reuses", { "font-size": 12, fill: C.dim });
  TX(gL, 78, 314, "the same attention and search machinery", { "font-size": 12, fill: C.dim });
  S("rect", { x: 500, y: 140, width: 404, height: 210, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gR);
  TX(gR, 518, 170, "three decode runtimes (Table 1, tok/s)", { "font-size": 13, fill: C.blue, "font-weight": 800 });
  var rows = [["batch 30, beam 5", "GPU 646.8 | CPU 104.0 | C 116.2"], ["batch 30, beam 1", "CPU 84.9 | C 392.7"], ["batch 1, beam 5", "GPU 209.0 | CPU 24.1"]];
  var y2 = 200;
  for (var i = 0; i < rows.length; i++) {
    TX(gR, 518, y2, rows[i][0], { "font-size": 12, fill: C.sub, "font-weight": 700 });
    TX(gR, 518, y2 + 18, rows[i][1], { "font-size": 12, fill: C.ink });
    y2 += 46;
  }
  S("rect", { x: 60, y: 372, width: 844, height: 96, rx: 10, fill: C.violet, "fill-opacity": 0.12, stroke: C.violet }, gR);
  TX(gR, 78, 400, "decoding = many small forward passes:", { "font-size": 12, fill: C.violet, "font-weight": 700 });
  TX(gR, 78, 422, "beam search dominates latency, so the C/Eigen runtime optimizes matrix ops,", { "font-size": 12, fill: C.ink });
  TX(gR, 78, 440, "while batched GPU training optimizes throughput - one codebase, two regimes", { "font-size": 12, fill: C.ink });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* OpenNMT scene 5: headline Table 3 */
step("Headline: faster and better than Nematus (WMT15 EN-DE)",
     "newstest2014 BLEU; one GTX 1080, i7-5930K; 2x500 RNN, emb 300, 13 epochs, batch 64, beam 5",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 130, width: 400, height: 230, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.dim }, gL);
  TX(gL, 78, 158, "training speed, tok/s (32k BPE)", { "font-size": 13, fill: C.ink, "font-weight": 800 });
  var sp = [["Nematus", 3221, C.dim, 180], ["OpenNMT", 5254, C.blue, 216]];
  var y = 186;
  for (var i = 0; i < sp.length; i++) {
    var w = sp[i][1] / 6000 * 280;
    TX(gL, 78, y + 14, sp[i][0], { "font-size": 12, fill: C.sub });
    S("rect", { x: 78, y: y + 22, width: w, height: 26, rx: 4, fill: sp[i][2], "fill-opacity": 0.55 }, gL);
    TX(gL, 84 + w, y + 40, String(sp[i][1]), { "font-size": 13, fill: sp[i][2], "font-weight": 800 });
    y += 84;
  }
  S("rect", { x: 500, y: 130, width: 404, height: 230, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.dim }, gR);
  TX(gR, 518, 158, "BLEU newstest2014 (32k BPE)", { "font-size": 13, fill: C.ink, "font-weight": 800 });
  var bl = [["Nematus", 18.25, C.dim, 180], ["OpenNMT", 19.34, C.teal, 216]];
  var y2 = 186;
  for (var j = 0; j < bl.length; j++) {
    var wb = (bl[j][1] - 15) / 5 * 280;
    TX(gR, 518, y2 + 14, bl[j][0], { "font-size": 12, fill: C.sub });
    S("rect", { x: 518, y: y2 + 22, width: wb, height: 26, rx: 4, fill: bl[j][2], "fill-opacity": 0.55 }, gR);
    TX(gR, 524 + wb, y2 + 40, bl[j][1].toFixed(2), { "font-size": 13, fill: bl[j][2], "font-weight": 800 });
    y2 += 84;
  }
  TX(gR, 518, 348, "BLEU axis starts at 15", { "font-size": 10, fill: C.dim });
  S("rect", { x: 60, y: 384, width: 844, height: 84, rx: 10, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal }, gR);
  TX(gR, 78, 410, "same story at 50k vocabulary:", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gR, 78, 432, "OpenNMT 4185 tok/s, BLEU 17.60  vs  Nematus 3393 tok/s, BLEU 17.28", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gR, 78, 452, "Table 3: both systems 2x500 RNN, embedding size 300, 13 epochs, batch size 64, beam size 5.", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "OpenNMT: Open-Source Toolkit for Neural Machine Translation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Klein, Kim, Deng, Senellart, Rush - ACL 2017: a 4K-line modular NMT toolkit", { "font-size": 16, fill: C.sub });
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
