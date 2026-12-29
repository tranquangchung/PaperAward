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
/* MulT scenes 1-2 */
step("Three streams, three clocks",
     "words, faces and audio run at different rates; no word-frame grid exists",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var words = [["but", 120], ["unfortunately", 175], ["movie", 330], ["disappointing", 420]];
  TX(gL, 60, 176, "Text", { "font-size": 13, fill: C.red, "font-weight": 700 });
  for (var i = 0; i < words.length; i++) {
    var w = words[i][1], s = words[i][0];
    S("rect", { x: w - 6, y: 158, width: s.length * 7 + 14, height: 24, rx: 4, fill: "none", stroke: C.red }, gL);
    TX(gL, w, 175, s, { "font-size": 12, fill: C.red, "font-weight": 700 });
  }
  TX(gL, 60, 276, "Vision", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  var frames = [140, 210, 350, 385, 470];
  for (var j = 0; j < frames.length; j++) {
    S("rect", { x: frames[j], y: 258, width: 26, height: 24, rx: 3, fill: C.blue, "fill-opacity": 0.3, stroke: C.blue }, gL);
  }
  TX(gL, 510, 276, "15 Hz", { "font-size": 11, fill: C.dim });
  TX(gL, 60, 376, "Audio", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  var ticks = [150, 260, 300, 420, 500];
  for (var k = 0; k < ticks.length; k++) {
    S("rect", { x: ticks[k], y: 358, width: 7, height: 24, rx: 2, fill: C.teal, "fill-opacity": 0.5 }, gL);
  }
  TX(gL, 510, 376, "12.5-20 Hz", { "font-size": 11, fill: C.dim });
  var mism = [[200, 202, 262], [345, 202, 262], [398, 300, 362]];
  for (var m = 0; m < mism.length; m++) {
    S("path", { d: "M " + mism[m][0] + " " + mism[m][1] + " L " + mism[m][0] + " " + mism[m][2], stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3 3" }, gL);
    TX(gL, mism[m][0] - 5, (mism[m][1] + mism[m][2]) / 2 + 4, "x", { "font-size": 12, fill: C.red, "font-weight": 700 });
  }
  S("rect", { x: 580, y: 150, width: 330, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gR);
  TX(gR, 598, 178, "why alignment fails", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gR, 598, 204, "P2FA word segmentation breaks on", { "font-size": 12, fill: C.ink });
  TX(gR, 598, 222, "casual speech; unaligned streams run", { "font-size": 12, fill: C.ink });
  TX(gR, 598, 240, "past 1,000 timesteps (MOSEI: 23,454", { "font-size": 12, fill: C.ink });
  TX(gR, 598, 258, "clips, about 10x MOSI's 2,199).", { "font-size": 12, fill: C.ink });
  S("rect", { x: 580, y: 320, width: 330, height: 90, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal }, gR);
  TX(gR, 598, 348, "MulT's answer:", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 598, 372, "let attention find the correspondences", { "font-size": 12, fill: C.ink });
  TX(gR, 598, 390, "instead of forcing a shared grid", { "font-size": 12, fill: C.ink });
  TX(gL, 60, 500, "Figure 1 of the paper: words vs facial motion - no word-frame grid exists", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Crossmodal attention = full score matrix",
     "queries from target, keys/values from source; any correspondence expressible",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var hot = [[1, 6], [3, 2], [4, 7], [5, 0]];
  for (var r = 0; r < 6; r++) {
    for (var c = 0; c < 8; c++) {
      var fill = C.slate, op = 0.35;
      if (r === c || r === c - 1) { fill = C.orange; op = 0.45; }
      for (var h = 0; h < hot.length; h++) if (hot[h][0] === r && hot[h][1] === c) { fill = C.teal; op = 0.8; }
      S("rect", { x: 140 + c * 28, y: 150 + r * 28, width: 26, height: 26, rx: 3, fill: fill, "fill-opacity": op }, gL);
    }
  }
  TX(gL, 140, 140, "source frames (beta)", { "font-size": 12, fill: C.blue });
  TX(gL, 62, 250, "target", { "font-size": 12, fill: C.red });
  TX(gL, 62, 266, "words", { "font-size": 12, fill: C.red });
  TX(gL, 140, 340, "orange band: word alignment is the monotonic diagonal", { "font-size": 11, fill: C.orange });
  TX(gL, 140, 358, "special case; teal cells: off-diagonal matches attention", { "font-size": 11, fill: C.teal });
  TX(gL, 140, 376, "learns on its own, e.g. 'disappointing' with a face change", { "font-size": 11, fill: C.dim });
  S("rect", { x: 560, y: 150, width: 350, height: 110, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gR);
  TX(gR, 578, 178, "Eq. 1", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 578, 206, "Y_a = softmax(Q_a K_b^T / sqrt(d_k)) V_b", { "font-size": 14, fill: C.teal });
  TX(gR, 578, 232, "score matrix is T_a x T_b: full coverage,", { "font-size": 12, fill: C.ink });
  TX(gR, 578, 250, "residual + feed-forward after, no self-attention", { "font-size": 12, fill: C.ink });
  S("rect", { x: 560, y: 280, width: 350, height: 90, rx: 10, fill: C.orange, "fill-opacity": 0.12, stroke: C.orange }, gR);
  TX(gR, 578, 308, "alignment vs crossmodal attention", { "font-size": 12, fill: C.orange, "font-weight": 700 });
  TX(gR, 578, 332, "alignment fixes one monotonic path;", { "font-size": 12, fill: C.ink });
  TX(gR, 578, 350, "Eq. 1 keeps every path open", { "font-size": 12, fill: C.ink });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* MulT scenes 3-4 */
step("Adapt from low level, D layers deep",
     "every block re-reads untouched source features Z[0]; raw timing is never summarized",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 150, y: 430, width: 150, height: 28, rx: 5, fill: C.blue, "fill-opacity": 0.3, stroke: C.blue }, gL);
  TX(gL, 168, 449, "Z[0] (low level)", { "font-size": 12, fill: C.blue, "font-weight": 700 });
  S("path", { d: "M 120 430 L 120 130", stroke: C.blue, "stroke-width": 2 }, gL);
  var blocks = [320, 230, 140];
  for (var i = 0; i < blocks.length; i++) {
    var y = blocks[i];
    S("rect", { x: 150, y: y, width: 190, height: 70, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: C.line }, gL);
    S("rect", { x: 162, y: y + 10, width: 78, height: 24, rx: 4, fill: C.teal, "fill-opacity": 0.25, stroke: C.teal }, gL);
    TX(gL, 170, y + 26, "CM[i]", { "font-size": 11, fill: C.teal, "font-weight": 700 });
    S("circle", { cx: 262, cy: y + 22, r: 9, fill: "none", stroke: C.ink, "stroke-width": 1.5 }, gL);
    TX(gL, 258, y + 27, "+", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    S("rect", { x: 282, y: y + 10, width: 26, height: 24, rx: 4, fill: C.orange, "fill-opacity": 0.3, stroke: C.orange }, gL);
    TX(gL, 288, y + 26, "LN", { "font-size": 9, fill: C.orange });
    S("rect", { x: 162, y: y + 42, width: 146, height: 18, rx: 4, fill: C.violet, "fill-opacity": 0.25, stroke: C.violet }, gL);
    TX(gL, 170, y + 55, "feed-forward", { "font-size": 10, fill: C.violet });
    S("path", { d: "M 120 " + (y + 22) + " L 160 " + (y + 22), stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "3 3" }, gL);
  }
  S("path", { d: "M 245 140 L 245 108", stroke: C.ink, "stroke-width": 2 }, gL);
  TX(gL, 262, 112, "Z[D] adapted", { "font-size": 12, fill: C.ink, "font-weight": 700 });
  TX(gL, 60, 500, "one block shown three times: xD layers, residual around each sublayer", { "font-size": 11, fill: C.dim });
  S("rect", { x: 480, y: 140, width: 430, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gR);
  TX(gR, 498, 168, "the paper's claim", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gR, 498, 194, "crossmodal attention reads the SOURCE at", { "font-size": 12, fill: C.ink });
  TX(gR, 498, 212, "layer 0, so raw timing survives every hop;", { "font-size": 12, fill: C.ink });
  TX(gR, 498, 230, "no encoder summary, no self-attention,", { "font-size": 12, fill: C.ink });
  TX(gR, 498, 248, "only LayerNorm + feed-forward residuals", { "font-size": 12, fill: C.ink });
  S("rect", { x: 480, y: 290, width: 430, height: 110, rx: 10, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue }, gR);
  TX(gR, 498, 318, "Table 4 ablation, unaligned MOSEI", { "font-size": 12, fill: C.blue, "font-weight": 700 });
  TX(gR, 498, 342, "adapt from low level: Acc7 50.7", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gR, 498, 364, "from intermediate level: 50.3", { "font-size": 12, fill: C.dim });
  TX(gR, 498, 386, "late-fusion transformers: 47.9 / 47.8", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Six ordered pairs, one readout",
     "every modality can be target; the sentiment head needs V and A adapted into L",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var cols = [["L", 120, C.red], ["V", 300, C.blue], ["A", 480, C.teal]];
  for (var i = 0; i < cols.length; i++) {
    var m = cols[i][0], x = cols[i][1], col = cols[i][2];
    TX(gL, x + 40, 452, m, { "font-size": 14, fill: col, "font-weight": 800 });
    S("rect", { x: x, y: 380, width: 110, height: 30, rx: 6, fill: C.slate, "fill-opacity": 0.4, stroke: col }, gL);
    TX(gL, x + 12, 400, "Conv1D + PE", { "font-size": 11, fill: C.ink });
    S("path", { d: "M " + (x + 55) + " 380 L " + (x + 55) + " 350", stroke: col, "stroke-width": 1.5 }, gL);
  }
  var pairs = [["V->L", 120, C.teal], ["A->L", 120, C.teal], ["L->V", 300, C.dim], ["A->V", 300, C.dim], ["L->A", 480, C.dim], ["V->A", 480, C.dim]];
  var yoff = [300, 262];
  for (var p = 0; p < pairs.length; p++) {
    var y = yoff[p % 2];
    S("rect", { x: pairs[p][1], y: y, width: 70, height: 26, rx: 6, fill: pairs[p][2] === C.dim ? "none" : C.teal, "fill-opacity": pairs[p][2] === C.dim ? 0 : 0.18, stroke: pairs[p][2] }, gL);
    TX(gL, pairs[p][1] + 8, y + 17, pairs[p][0], { "font-size": 11, fill: pairs[p][2] === C.dim ? C.dim : C.teal, "font-weight": 700 });
  }
  S("path", { d: "M 155 262 L 155 230 L 250 218", stroke: C.teal, "stroke-width": 1.5 }, gL);
  S("path", { d: "M 190 262 L 190 230 L 250 222", stroke: C.teal, "stroke-width": 1.5 }, gL);
  S("rect", { x: 250, y: 200, width: 160, height: 30, rx: 6, fill: C.orange, "fill-opacity": 0.15, stroke: C.orange }, gL);
  TX(gL, 262, 220, "concat [V,A -> L]", { "font-size": 12, fill: C.orange, "font-weight": 700 });
  S("path", { d: "M 330 200 L 330 170", stroke: C.ink, "stroke-width": 1.5 }, gL);
  S("rect", { x: 250, y: 140, width: 160, height: 30, rx: 6, fill: C.blue, "fill-opacity": 0.18, stroke: C.blue }, gL);
  TX(gL, 262, 160, "self-attention xformer", { "font-size": 11, fill: C.blue, "font-weight": 700 });
  S("path", { d: "M 410 155 L 450 155", stroke: C.ink, "stroke-width": 1.5 }, gL);
  S("rect", { x: 450, y: 140, width: 60, height: 30, rx: 6, fill: C.violet, "fill-opacity": 0.18, stroke: C.violet }, gL);
  TX(gL, 466, 160, "FC", { "font-size": 12, fill: C.violet, "font-weight": 700 });
  TX(gL, 530, 160, "sentiment -3..3", { "font-size": 12, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 620, y: 240, width: 290, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gR);
  TX(gR, 638, 268, "cost", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gR, 638, 294, "~200K parameters, one GTX-1080Ti;", { "font-size": 12, fill: C.ink });
  TX(gR, 638, 312, "features: GloVe + Facet + COVAREP;", { "font-size": 12, fill: C.ink });
  TX(gR, 638, 330, "MAE loss on -3..3 (sentiment) or", { "font-size": 12, fill: C.ink });
  TX(gR, 638, 348, "cross-entropy on 4 emotions (IEMOCAP)", { "font-size": 12, fill: C.ink });
  TX(gR, 638, 366, "10K segments, happy/sad/angry/neutral", { "font-size": 11, fill: C.dim });
  TX(gL, 60, 500, "bright chips: the two pairs feeding the language head; dim chips: mirrored pairs", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* MulT scene 5: headline */
step("Headline: unaligned wins",
     "on both sentiment benchmarks MulT without alignment beats aligned baselines and CTC+MCTN",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g), gB = S("g", {}, g);
  TX(gL, 80, 140, "unaligned CMU-MOSEI Acc7, axis from 44 (Table 4)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  var a = [["Language only", 46.5, 120, C.slate], ["LF-Transformer", 47.9, 220, C.slate], ["MulT", 50.7, 320, C.teal]];
  for (var i = 0; i < a.length; i++) {
    var h = (a[i][1] - 44) * 16;
    S("rect", { x: a[i][2], y: 420 - h, width: 60, height: h, rx: 4, fill: a[i][3], "fill-opacity": a[i][3] === C.teal ? 0.85 : 0.45 }, gL);
    TX(gL, a[i][2] + 30, 412 - h, String(a[i][1]), { "font-size": 13, fill: a[i][3] === C.teal ? C.teal : C.sub, "font-weight": 700, "text-anchor": "middle" });
    TX(gL, a[i][2] + 30, 440, a[i][0], { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  }
  TX(gR, 520, 140, "unaligned CMU-MOSI Acc7, axis from 25 (Table 1)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  var b = [["CTC+MCTN", 32.7, 560, C.slate], ["MCTN aligned", 35.6, 660, C.orange], ["MulT", 39.1, 760, C.teal]];
  for (var j = 0; j < b.length; j++) {
    var hb = (b[j][1] - 25) * 8;
    S("rect", { x: b[j][2], y: 420 - hb, width: 60, height: hb, rx: 4, fill: b[j][3], "fill-opacity": b[j][3] === C.teal ? 0.85 : 0.4 }, gR);
    TX(gR, b[j][2] + 30, 412 - hb, String(b[j][1]), { "font-size": 13, fill: b[j][3] === C.teal ? C.teal : C.sub, "font-weight": 700, "text-anchor": "middle" });
    TX(gR, b[j][2] + 30, 440, b[j][0], { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  }
  S("rect", { x: 240, y: 455, width: 560, height: 40, rx: 8, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal }, gB);
  TX(gB, 258, 480, "MOSEI unaligned MAE: MulT 0.591 vs LF-Transformer 0.636; Corr 0.694 vs 0.658", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gL, gR, gB], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Multimodal Transformer for Unaligned Multimodal Language Sequences", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tsai et al. - ACL 2019: crossmodal fusion of unaligned language, vision, audio", { "font-size": 16, fill: C.sub });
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
