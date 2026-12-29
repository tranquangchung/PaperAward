/* WavTokenizer: An Efficient Acoustic Discrete Codec Tokenizer for Audio Language Modeling (ICLR 2025)
 * — Ji, Jiang, Wang, Chen, Fang, Zuo, Yang, Cheng, Wang, Li, Zhang, Yang, Huang, Jiang, Chen, Zheng, Zhao. ZJU / SJTU.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/wavtokenizer-iclr2025.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }

  /* ---------- Scene 1 - downsampling: samples to frames ---------- */
  step(
    "One second of 24 kHz audio is a long sample wave. The encoder's strided convolutions cut it to 75 frames with strides of 320, or 40 frames with strides of 600: that token rate is what a language model must pay per second.",
    "Token rate is the cost every downstream model pays.",
    function (gr) {
      var wp = panel(gr, 40, 112, 880, 140, { title: "1 second of 24 kHz audio", tcolor: C.blue });
      var d = "M 70 190";
      for (var i = 0; i <= 160; i++) {
        var x = 70 + i * 5.1;
        var y = 185 + Math.sin(i * 0.9) * 26 * Math.sin(i * 0.13);
        d += " L " + x.toFixed(1) + " " + y.toFixed(1);
      }
      var wave = S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, wp);
      var a1 = arrow(gr, 300, 262, 60, C.teal), a2 = arrow(gr, 620, 262, 60, C.orange);
      var p75 = panel(gr, 40, 292, 430, 160, { title: "strides of 320 -> 75 frames", tcolor: C.teal });
      var p40 = panel(gr, 490, 292, 430, 160, { title: "strides of 600 -> 40 frames", tcolor: C.orange });
      var b75 = [], b40 = [];
      for (var j = 0; j < 75; j++) b75.push(S("rect", { x: 62 + j * 5.2, y: 350, width: 4, height: 60, rx: 1.5, fill: C.teal, opacity: 0 }, p75));
      for (var k = 0; k < 40; k++) b40.push(S("rect", { x: 516 + k * 9.6, y: 350, width: 8, height: 60, rx: 2, fill: C.orange, opacity: 0 }, p40));
      TX(p75, 255, 432, "0.5 kbps", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(p40, 705, 432, "0.9 kbps", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (e) {
          wave.setAttribute("opacity", clamp(e * 3, 0, 1));
          a1.grow(clamp((e - 0.25) * 3, 0, 1));
          a2.grow(clamp((e - 0.25) * 3, 0, 1));
          for (var j = 0; j < 75; j++) b75[j].setAttribute("opacity", clamp((e - 0.35 - j * 0.006) * 5, 0, 1));
          for (var k = 0; k < 40; k++) b40[k].setAttribute("opacity", clamp((e - 0.35 - k * 0.01) * 5, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2 - one quantizer, one token per frame ---------- */
  step(
    "Every frame makes one nearest-neighbor lookup in a single 4096-entry codebook, so a second of audio is a flat list of 40 or 75 integers: no residual channels, no hierarchy for a language model to model.",
    "Flat tokens drop straight into any autoregressive model.",
    function (gr) {
      var ep = panel(gr, 40, 112, 250, 250, { title: "encoder frames", tcolor: C.blue });
      var fr = [];
      for (var i = 0; i < 5; i++) fr.push(S("circle", { cx: 105, cy: 175 + i * 38, r: 13, fill: "#1a232e", stroke: C.blue, "stroke-width": 2 }, ep));
      var qb = panel(gr, 350, 112, 260, 250, { title: "single codebook", tcolor: C.teal });
      var cells = [];
      for (var r = 0; r < 8; r++) for (var c = 0; c < 16; c++)
        cells.push(S("rect", { x: 372 + c * 14, y: 160 + r * 14, width: 11, height: 11, rx: 2,
          fill: (r === 3 && c === 9) ? C.teal : "#1a232e", stroke: C.line, "stroke-width": 0.8, opacity: 0 }, qb));
      TX(qb, 480, 300, "4096 entries", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(qb, 480, 326, "one nearest entry per frame", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      var tp = panel(gr, 670, 112, 250, 250, { title: "flat token stream", tcolor: C.orange });
      var toks = [];
      for (var t = 0; t < 8; t++) toks.push(S("rect", { x: 692, y: 165 + t * 22, width: 90, height: 16, rx: 4, fill: "#1a232e", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, tp));
      TX(tp, 795, 350, "40 or 75 integers / s", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a1 = sarr(gr, 292, 237, 348, 237, C.teal), a2 = sarr(gr, 612, 237, 668, 237, C.orange);
      var chips = ["k-means init, 200 centers", "EMA update, decay 0.99", "forced activation for dead codes"];
      var cg = [];
      for (var m = 0; m < 3; m++) {
        var g2 = S("g", { opacity: 0 }, gr);
        S("rect", { x: 60 + m * 292, y: 396, width: 272, height: 40, rx: 20, fill: "#141b23", stroke: C.line }, g2);
        TX(g2, 196 + m * 292, 421, chips[m], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        cg.push(g2);
      }
      return {
        update: function (e) {
          for (var i = 0; i < 5; i++) fr[i].setAttribute("opacity", clamp(e * 4 - i * 0.1, 0, 1));
          a1.grow(clamp((e - 0.2) * 3, 0, 1));
          for (var j = 0; j < cells.length; j++) cells[j].setAttribute("opacity", clamp((e - 0.25 - (j % 16) * 0.02) * 4, 0, 1));
          a2.grow(clamp((e - 0.5) * 3, 0, 1));
          for (var t = 0; t < 8; t++) toks[t].setAttribute("opacity", clamp((e - 0.55 - t * 0.04) * 5, 0, 1));
          for (var m = 0; m < 3; m++) cg[m].setAttribute("opacity", clamp((e - 0.7 - m * 0.08) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3 - wide codebooks fail without help ---------- */
  step(
    "Usage of a 16384-entry codebook piles up left of 2^12 and dies off; with k-means init and forced activation, 4096 entries reach full utilization and the best UTMOS, while 8192 and 16384 waste most of their entries.",
    "The sweet spot is 4096 codes at 100 percent utilization.",
    function (gr) {
      var hp = panel(gr, 40, 112, 430, 300, { title: "code usage over 16384 indices", tcolor: C.blue });
      var bars = [];
      for (var i = 0; i < 40; i++) {
        var h = i < 2 ? 40 + i * 45 : (i <= 10 ? 120 + 30 * Math.sin(i * 1.7) : (i <= 12 ? 26 : 0));
        bars.push(S("rect", { x: 70 + i * 9.4, y: 380 - Math.max(0, h), width: 7, height: Math.max(0, h), fill: C.blue, opacity: 0 }, hp));
      }
      S("line", { x1: 70, y1: 380, x2: 448, y2: 380, stroke: C.line, "stroke-width": 2 }, hp);
      var dash = S("line", { x1: 70 + 10 * 9.4, y1: 150, x2: 70 + 10 * 9.4, y2: 380, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, hp);
      var dt = TX(hp, 70 + 10 * 9.4 + 8, 165, "2^12", { "font-size": 13, fill: C.orange, opacity: 0 });
      TX(hp, 70, 402, "0", { "font-size": 12, fill: C.dim });
      TX(hp, 430, 402, "16384", { "font-size": 12, fill: C.dim });
      var up = panel(gr, 500, 112, 420, 300, { title: "utilization vs quality per codebook", tcolor: C.teal });
      var sizes = ["1024", "4096", "8192", "16384"];
      var util = [100, 100, 68, 27];
      var utmos = ["3.4967", "4.0486", "4.0220", "3.9989"];
      var ub = [], ul = [];
      for (var s = 0; s < 4; s++) {
        var bh = util[s] * 1.9;
        ub.push(S("rect", { x: 540 + s * 95, y: 380 - bh, width: 56, height: bh, rx: 4,
          fill: s === 1 ? C.teal : "#2b6ea8", opacity: 0 }, up));
        var lt = TX(up, 568 + s * 95, 380 - bh - 10, util[s] + "%", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 });
        ul.push(lt);
        TX(up, 568 + s * 95, 402, sizes[s], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 530, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 2 }, up);
      var qt = TX(up, 715, 160, "UTMOS peaks at 4096 codes", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < bars.length; i++) bars[i].setAttribute("opacity", clamp((e - i * 0.012) * 4, 0, 1));
          dash.setAttribute("opacity", clamp((e - 0.45) * 4, 0, 1));
          dt.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
          for (var s = 0; s < 4; s++) {
            ub[s].setAttribute("opacity", clamp((e - 0.3 - s * 0.1) * 4, 0, 1));
            ul[s].setAttribute("opacity", clamp((e - 0.4 - s * 0.1) * 4, 0, 1));
          }
          qt.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 4 - decoder renders from the frequency domain ---------- */
  step(
    "The decoder keeps one constant resolution: conv1D, then attention before the ConvNeXt blocks, then magnitude and phase of a single-side-band spectrum with n_fft+2 channels. An inverse Fourier transform renders the samples; multi-scale STFT and period critics supervise every stage.",
    "Inverse Fourier transform replaces transposed convolutions.",
    function (gr) {
      var stages = ["tokens", "conv1D", "attention", "ConvNeXt", "mag+phase", "iFFT", "wave"];
      var cols = [C.orange, C.blue, C.teal, C.blue, C.teal, C.red, C.ink];
      var xs = [58, 178, 298, 418, 538, 658, 798];
      var ws = [90, 90, 90, 90, 90, 90, 120];
      var boxes = [], arrows = [];
      for (var i = 0; i < 7; i++) {
        var g = S("g", { opacity: 0 }, gr);
        S("rect", { x: xs[i], y: 130, width: ws[i], height: 52, rx: 9, fill: "#141b23", stroke: cols[i], "stroke-width": 2 }, g);
        TX(g, xs[i] + ws[i] / 2, 161, stages[i], { "font-size": 14.5, fill: cols[i], "text-anchor": "middle", "font-weight": 700 });
        boxes.push(g);
        if (i < 6) arrows.push(arrow(gr, xs[i] + ws[i] + 2, 156, xs[i + 1] - xs[i] - ws[i] - 6, C.dim, 2.5));
      }
      var chips = ["fixed resolution at every depth", "attention only, before ConvNeXt", "3-second training window"];
      var cg = [];
      for (var m = 0; m < 3; m++) {
        var g2 = S("g", { opacity: 0 }, gr);
        S("rect", { x: 58 + m * 292, y: 210, width: 272, height: 38, rx: 19, fill: "#141b23", stroke: C.line }, g2);
        TX(g2, 194 + m * 292, 234, chips[m], { "font-size": 13.5, fill: C.sub, "text-anchor": "middle" });
        cg.push(g2);
      }
      var dp = panel(gr, 58, 276, 860, 150, { title: "adversarial critics (hinge loss)", tcolor: C.red });
      var crit = ["MPD: multi-period", "MRD: multi-band multi-resolution", "complex STFT, multiple time scales"];
      var cr = [];
      for (var k = 0; k < 3; k++) {
        var g3 = S("g", { opacity: 0 }, dp);
        S("rect", { x: 82 + k * 280, y: 316, width: 260, height: 44, rx: 8, fill: "#1a232e", stroke: C.red, "stroke-width": 1.4 }, g3);
        TX(g3, 212 + k * 280, 343, crit[k], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
        cr.push(g3);
      }
      var lt = TX(dp, 488, 396, "generator loss = quantizer + mel L1 + adversarial + feature matching", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var ab = panel(gr, 58, 440, 860, 44, {});
      TX(ab, 488, 468, "ablation: mirrored decoder drops UTMOS to 2.7782 - fixed-resolution + attention keeps 4.0486", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (e) {
          for (var i = 0; i < 7; i++) boxes[i].setAttribute("opacity", clamp((e - i * 0.08) * 4, 0, 1));
          for (var j = 0; j < arrows.length; j++) arrows[j].grow(clamp((e - 0.15 - j * 0.08) * 4, 0, 1));
          for (var m = 0; m < 3; m++) cg[m].setAttribute("opacity", clamp((e - 0.4 - m * 0.08) * 4, 0, 1));
          for (var k = 0; k < 3; k++) cr[k].setAttribute("opacity", clamp((e - 0.55 - k * 0.08) * 4, 0, 1));
          lt.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 5 - headline: MUSHRA tied with ground truth ---------- */
  step(
    "On the LibriTTS MUSHRA listening test, WavTokenizer at 0.9 kbps scores 96.1 against 96.4 for ground truth, while DAC needs 9 kbps for 92.8 and collapses to 58.4 at 1 kbps. One quantizer, and quality survives extreme compression.",
    "0.9 kbps, one quantizer: MUSHRA 96.1 vs 96.4 ground truth.",
    function (gr) {
      var rows = [
        ["Ground truth", 96.4, C.sub],
        ["WavTokenizer 0.9 kbps", 96.1, C.teal],
        ["DAC 9 kbps", 92.8, C.blue],
        ["Encodec 6 kbps", 78.6, C.blue],
        ["DAC 1 kbps", 58.4, C.red]
      ];
      var bars = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 140 + i * 62;
        TX(gr, 60, y + 20, rows[i][0], { "font-size": 15, fill: rows[i][2], "font-weight": rows[i][1] > 95 ? 700 : 400 });
        bars.push(S("rect", { x: 300, y: y, width: 0, height: 30, rx: 6, fill: rows[i][2], opacity: 0.9 }, gr));
        labs.push(TX(gr, 300 + rows[i][1] * 5.6 + 10, y + 21, String(rows[i][1]), { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 }));
      }
      S("line", { x1: 300, y1: 120, x2: 300, y2: 452, stroke: C.line, "stroke-width": 2 }, gr);
      var gt = S("line", { x1: 300 + 96.4 * 5.6, y1: 120, x2: 300 + 96.4 * 5.6, y2: 452, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 5", opacity: 0 }, gr);
      TX(gr, 60, 480, "LibriTTS MUSHRA (higher is better; 100 = perfect)", { "font-size": 13, fill: C.dim });
      return {
        update: function (e) {
          for (var i = 0; i < 5; i++) {
            var t = clamp((e - i * 0.12) * 3, 0, 1);
            bars[i].setAttribute("width", rows[i][1] * 5.6 * ease(t));
            labs[i].setAttribute("opacity", t > 0.95 ? 1 : 0);
          }
          gt.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "WavTokenizer", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Ji et al. - ICLR 2025 - one quantizer, 4096 codes, inverse-Fourier decoder for audio language models", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      b.textContent = label;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();