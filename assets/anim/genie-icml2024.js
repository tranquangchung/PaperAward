/* Genie — Generative Interactive Environments (ICML 2024) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/genie-icml2024.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("1. Three components, trained from video only — no action labels anywhere",
    "ST-transformer blocks (spatial + causal temporal attention) power all three parts",
    function (g) {
      S("rect", { x: 60, y: 180, width: 150, height: 110, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 135, 212, "video clip", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 135, 236, "x(1:T)", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 135, 262, "160 x 90, 10 FPS", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 210, y1: 235, x2: 268, y2: 235, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "268,229 282,235 268,241", fill: C.sub }, g);
      var b1 = S("rect", { x: 284, y: 130, width: 190, height: 96, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 379, 158, "Video tokenizer", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 379, 182, "ST-ViViT VQ-VAE", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 379, 204, "200M · 1024 codes", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var b2 = S("rect", { x: 284, y: 280, width: 190, height: 96, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 379, 308, "Latent action model", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 379, 332, "LAM, sees pixels", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 379, 354, "300M · |A| = 8 codes", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 474, y1: 178, x2: 532, y2: 235, stroke: C.sub, "stroke-width": 2 }, g);
      S("line", { x1: 474, y1: 328, x2: 532, y2: 250, stroke: C.sub, "stroke-width": 2 }, g);
      var b3 = S("rect", { x: 534, y: 180, width: 210, height: 110, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 639, 210, "Dynamics model", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 639, 234, "MaskGIT ST-transformer", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 639, 256, "10.1B (final)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 744, y1: 235, x2: 802, y2: 235, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "802,229 816,235 802,241", fill: C.sub }, g);
      TX(g, 872, 218, "next frame", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 872, 240, "tokens z_hat", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 480, 420, "phase 1: tokenizer alone   ->   phase 2: LAM + dynamics co-trained", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 448, "ST block: spatial attention per frame + causal temporal attention across frames", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 472, "cost grows linearly with frames, not quadratically", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) {
        var k = Math.floor(t * 3.999);
        b1.setAttribute("stroke", k >= 1 ? C.teal : C.line);
        b2.setAttribute("stroke", k >= 2 ? C.orange : C.line);
        b3.setAttribute("stroke", k >= 3 ? C.blue : C.line);
      } };
    });

  step("2. LAM: infer the action between frames with no labels at all",
    "encoder peeks at the future frame; the 8-code VQ bottleneck forces meaningful change into the code",
    function (g) {
      function frame(cx, airborne, label) {
        S("rect", { x: cx - 55, y: 150, width: 110, height: 84, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.4 }, g);
        S("line", { x1: cx - 55, y1: 216, x2: cx + 55, y2: 216, stroke: C.teal, "stroke-width": 3 }, g);
        var cy = airborne ? 176 : 204;
        S("circle", { cx: cx, cy: cy, r: 11, fill: C.red }, g);
        TX(g, cx, 258, label, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      frame(105, false, "x_t");
      frame(245, true, "x_(t+1)");
      S("line", { x1: 160, y1: 192, x2: 190, y2: 192, stroke: C.sub, "stroke-width": 2 }, g);
      var enc = S("rect", { x: 330, y: 150, width: 150, height: 84, rx: 8, fill: "#182029", stroke: C.orange, "stroke-width": 1.6 }, g);
      TX(g, 405, 182, "encoder", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 405, 206, "sees x_1:t + x_(t+1)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 300, y1: 192, x2: 328, y2: 192, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "328,186 342,192 328,198", fill: C.sub }, g);
      var aTxt = TX(g, 545, 186, "a~_t  continuous", { "font-size": 14, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      S("line", { x1: 480, y1: 192, x2: 608, y2: 192, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "608,186 622,192 608,198", fill: C.sub }, g);
      var codes = [], i;
      for (i = 0; i < 8; i++) {
        var cx0 = 648 + (i % 4) * 44, cy0 = 160 + Math.floor(i / 4) * 44;
        codes.push(S("rect", { x: cx0, y: cy0, width: 36, height: 36, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.4 }, g));
        TX(g, cx0 + 18, cy0 + 23, String(i + 1), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 716, 250, "VQ codebook, |A| = 8", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var dec = S("rect", { x: 640, y: 290, width: 150, height: 70, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 715, 318, "decoder", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 715, 340, "rebuilds x_(t+1)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 715, y1: 258, x2: 715, y2: 288, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "709,288 715,302 721,288", fill: C.sub }, g);
      var pick = S("rect", { x: 648, y: 204, width: 36, height: 36, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 0 }, g);
      TX(g, 400, 410, "decoder only sees history + ONE code  ->  the code must explain the change", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 400, 438, "at inference the whole LAM is discarded except its codebook — the user picks the code", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 400, 466, "tiny vocabulary = playable + forces 'jump', not pixel detail", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      return { update: function (t) {
        var k = t < 0.4 ? 0 : t < 0.75 ? 1 : 2;
        aTxt.setAttribute("fill", k >= 1 ? C.ink : C.sub);
        if (k >= 2) { pick.setAttribute("stroke-width", 2.4); pick.setAttribute("x", 648); pick.setAttribute("y", 204); }
        else pick.setAttribute("stroke-width", 0);
        dec.setAttribute("stroke", k >= 2 ? C.teal : C.line);
      } };
    });

  step("3. Dynamics: predict next-frame tokens, trained like a language model",
    "cross-entropy on masked tokens; masking rate r ~ U(0.5, 1) makes MaskGIT sampling possible",
    function (g) {
      TX(g, 480, 126, "loss = - sum_t sum_d  z_(t,d) · log z_hat_(t,d)      (cross-entropy over the token grid)", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": "monospace" });
      var rng = mulberry32(11), i, j, cells = [];
      var gx = 120, gy = 160, cw = 26, ch = 22, cols = 12, rows = 6;
      for (i = 0; i < rows; i++) {
        for (j = 0; j < cols; j++) {
          var masked = rng() < 0.6;
          var r0 = S("rect", { x: gx + j * (cw + 3), y: gy + i * (ch + 3), width: cw, height: ch, rx: 3, fill: masked ? "#101820" : C.blue, opacity: masked ? 1 : 0.75, stroke: masked ? C.dim : "none", "stroke-width": 1, "stroke-dasharray": masked ? "3 3" : "none" }, g);
          cells.push({ n: r0, masked: masked });
        }
      }
      TX(g, gx + cols * (cw + 3) / 2, 340, "frame z_t as a token grid (patch 4)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 500, y1: 240, x2: 556, y2: 240, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "556,234 570,240 556,246", fill: C.sub }, g);
      var dm = S("rect", { x: 572, y: 190, width: 200, height: 100, rx: 8, fill: "#182029", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 672, 222, "MaskGIT dynamics", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 672, 246, "z_(1:t-1) + a_(1:t-1)", { "font-size": 13, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      TX(g, 672, 268, "actions = ADDITIVE embeddings", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
      var fillT = TX(g, 672, 330, "25 sampling steps, temp 2", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 400, "train: hide tokens with Bernoulli(r), r ~ U(0.5, 1)  ->  model fills ANY hole", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 428, "inference: unmask confidently, iteratively — no slow frame-by-frame decoding", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 456, "concat-style actions hurt controllability; additive embeddings help (paper finding)", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      return { update: function (t) {
        var k = Math.floor(t * cells.length * 0.999);
        for (var m = 0; m < cells.length; m++) {
          if (cells[m].masked && m < k) {
            cells[m].n.setAttribute("fill", C.teal);
            cells[m].n.setAttribute("opacity", 0.8);
            cells[m].n.setAttribute("stroke-dasharray", "none");
          }
        }
        fillT.setAttribute("fill", t > 0.9 ? C.teal : C.dim);
      } };
    });
  step("4. Inference: a human plays the generated world, one code at a time",
    "prompt frame in, 8 action codes out — the model renders the next frame 25 MaskGIT steps at a time",
    function (g) {
      TX(g, 90, 130, "prompt", { "font-size": 14, fill: C.dim });
      function mini(cx, airborne, hl) {
        var r = S("rect", { x: cx - 46, y: 150, width: 92, height: 70, rx: 6, fill: "#101820", stroke: hl ? C.teal : C.line, "stroke-width": hl ? 2 : 1.4 }, g);
        S("line", { x1: cx - 46, y1: 204, x2: cx + 46, y2: 204, stroke: C.teal, "stroke-width": 3 }, g);
        S("circle", { cx: cx, cy: airborne ? 172 : 194, r: 9, fill: C.red }, g);
        return r;
      }
      var fr = [mini(105, false, true), mini(235, true, false), mini(365, true, false), mini(495, false, false), mini(625, false, false)];
      TX(g, 90, 246, "x_1 (image)", { "font-size": 12, fill: C.dim });
      TX(g, 480, 246, "... generated forward, frame by frame ...", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 120, 300, "user action:", { "font-size": 15, fill: C.ink });
      var chips = [], i;
      for (i = 0; i < 8; i++) {
        chips.push(S("rect", { x: 250 + i * 52, y: 282, width: 40, height: 30, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.4 }, g));
        TX(g, 270 + i * 52, 302, String(i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 700, 302, "<- pick one of 8", { "font-size": 13, fill: C.dim });
      S("line", { x1: 480, y1: 330, x2: 480, y2: 356, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "474,356 480,370 486,356", fill: C.sub }, g);
      var dm = S("rect", { x: 330, y: 372, width: 300, height: 52, rx: 8, fill: "#182029", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 480, 396, "dynamics model + tokenizer decoder", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 414, "25 MaskGIT steps, temperature 2", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 460, "loop forever: action -> next frame -> next action ...", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) {
        var k = Math.min(4, Math.floor(t * 5.999));
        var c = Math.floor(t * 8 * 2) % 8;
        for (var m = 0; m < 8; m++) chips[m].setAttribute("stroke", m === c ? C.orange : C.line);
        for (var n = 0; n < fr.length; n++) fr[n].setAttribute("stroke", n === k ? C.teal : C.line);
      } };
    });

  step("5. Scale it: 40M -> 2.7B -> 10.1B parameters, loss keeps falling",
    "bigger dynamics model + bigger batch = longer, more coherent worlds; 942B tokens on 256 TPUv5p",
    function (g) {
      TX(g, 120, 130, "dynamics params vs training tokens", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var base = 400, bars = [["40M", "1.9M tok (batch 128)"], ["2.7B", "3.8M tok (batch 256)"], ["10.1B", "942B tok (batch 512, 125k steps)"]];
      var hts = [60, 120, 200], i, tops = [];
      for (i = 0; i < 3; i++) {
        var bx = 140 + i * 250;
        var r = S("rect", { x: bx, y: base - hts[i], width: 120, height: hts[i], rx: 4, fill: i === 2 ? C.teal : C.blue, opacity: 0.85 }, g);
        tops.push(r);
        TX(g, bx + 60, base + 26, bars[i][0], { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, bx + 60, base + 46, bars[i][1], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 110, y1: base, x2: 850, y2: base, stroke: C.line, "stroke-width": 1.6 }, g);
      var pts = "140,320 260,290 390,258 520,230 650,208 780,192";
      var curve = S("polyline", { points: pts, fill: "none", stroke: C.orange, "stroke-width": 2.4 }, g);
      TX(g, 800, 186, "loss falls", { "font-size": 13, fill: C.orange });
      TX(g, 480, 474, "final: 10.1B dynamics + tokenizer = 10.7B total ('Genie'), bfloat16 + QK-norm", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) {
        var e = ease(clamp(t * 1.4));
        for (var m = 0; m < 3; m++) {
          tops[m].setAttribute("height", hts[m] * e);
          tops[m].setAttribute("y", base - hts[m] * e);
        }
        curve.setAttribute("opacity", clamp((t - 0.5) * 3));
      } };
    });

  step("6. Headline: an 11B world model with zero action labels",
    "curated video beats raw scale; latent actions transfer to robots and agents",
    function (g) {
      var stats = [["10.7B", "total params", C.teal], ["30k h", "curated video", C.blue], ["8", "latent action codes", C.orange]];
      var i;
      for (i = 0; i < 3; i++) {
        var sx = 170 + i * 310;
        S("rect", { x: sx - 130, y: 130, width: 260, height: 120, rx: 10, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
        TX(g, sx, 190, stats[i][0], { "font-size": 40, fill: stats[i][2], "text-anchor": "middle", "font-weight": 800 });
        TX(g, sx, 226, stats[i][1], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      var rows = [["curation: FVD", "61.4 raw 55M  ->  54.8 curated 6.8M", C.teal], ["robotics (RT-1, 2.5B)", "FVD 82.7, learns arm + object physics", C.blue], ["CoinRun agent", "matches oracle BC, 200 expert samples", C.orange]];
      var rowEls = [];
      for (i = 0; i < 3; i++) {
        var ry = 296 + i * 52;
        var a = TX(g, 120, ry, rows[i][0], { "font-size": 16, fill: C.ink, "font-weight": 700 });
        var b = TX(g, 400, ry, rows[i][1], { "font-size": 15, fill: rows[i][2] });
        rowEls.push(a, b);
      }
      TX(g, 480, 470, "internet video alone -> foundation world model you can play, and train agents on", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        for (var m = 0; m < rowEls.length; m++) {
          rowEls[m].setAttribute("opacity", ease(clamp(t * 3.4 - Math.floor(m / 2) * 0.7)));
        }
      } };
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
TX(svg, 40, 54, "Genie: Generative Interactive Environments", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Bruce et al. · ICML 2024 · an 11B foundation world model trained unsupervised from internet video", { "font-size": 16, fill: C.sub });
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
