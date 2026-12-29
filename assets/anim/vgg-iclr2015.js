/* vgg-iclr2015 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vgg-iclr2015.js.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — two 3x3 beat one 5x5 ============ */
  step("Two stacked 3x3 convs see the same 5x5 field as one 5x5 — for fewer weights.",
    "toy layer, 3 channels in and out: one 5x5 = 25·9 = 225; two 3x3 = 2·(9·9) = 162 → 28% fewer (+ an extra ReLU)",
    function (g) {
      var N = 9, cell = 21, i, j;
      function grid(x0, hl, hl2) {
        var cells = [];
        for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
          var inHl = hl && Math.abs(i - 4) <= hl && Math.abs(j - 4) <= hl;
          var inHl2 = hl2 && Math.abs(i - 4) <= hl2 && Math.abs(j - 4) <= hl2;
          cells.push(S("rect", {
            x: x0 + i * cell, y: 150 + j * cell, width: cell - 2, height: cell - 2, rx: 2,
            fill: inHl ? (inHl2 ? C.teal : C.orange) : "#1a222c",
            stroke: C.line, "stroke-width": 1
          }, g));
        }
        return cells;
      }
      var left = grid(150, 2, 0), right = grid(600, 2, 1);
      TX(g, 150 + 4.5 * cell - 8, 132, "one 5x5 filter", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
      TX(g, 600 + 4.5 * cell - 8, 132, "two stacked 3x3", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
      var l1 = TX(g, 150 + 4.5 * cell - 8, 372, "5x5 = 25 px · 25·9 = 225 weights", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var l2 = TX(g, 600 + 4.5 * cell - 8, 372, "5x5 field · 2·(9·9) = 162 weights", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 402, "same receptive field, 28% fewer weights, one more ReLU  (toy: 3 channels in and out)",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "weights · one 5x5" },
        { x: 480, c: C.teal, label: "weights · two 3x3" },
        { x: 780, c: C.red, label: "top-1 error penalty of the 5x5" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k = Math.round(225 * e), k2 = Math.round(162 * e);
          ctr.set([fmt(k), fmt(k2), e > 0.85 ? "≈ +7%" : "—"]);
        }
      };
    });

  /* ============ scene 2 — one block, repeated ============ */
  step("Every block is the same: 2+ conv3x3 layers, then a 2x2 max-pool halves the map.",
    "blocks (64,2) (128,2) (256,4) (512,4) (512,4): 16 conv layers; maps shrink 224→112→56→28→14→7 px",
    function (g) {
      var blocks = [[64, 2], [128, 2], [256, 4], [512, 4], [512, 4]];
      var sizes = [224, 112, 56, 28, 14, 7], i, k;
      var rects = [], labels = [];
      function mapH(sz) { return 30 + 110 * Math.pow(sz / 224, 0.55); }
      /* six feature-map columns, 224 → 7 px; each block sits in a gap between them */
      for (i = 0; i < sizes.length; i++) {
        var bx = 60 + i * 140;
        rects.push(S("rect", { x: bx, y: 300 - mapH(sizes[i]), width: 26, height: mapH(sizes[i]), rx: 3, fill: i === 5 ? C.purple : C.blue, opacity: 0 }, g));
        labels.push(TX(g, bx + 13, 322, sizes[i] + " px", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        if (i < blocks.length) {
          var b = blocks[i], gx = bx + 83;
          labels.push(TX(g, gx, 172, b[1] + "× conv " + b[0], { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
          for (k = 0; k < b[1]; k++)
            rects.push(S("rect", { x: gx - 22, y: 184 + k * 16, width: 44, height: 12, rx: 2, fill: C.teal, opacity: 0 }, g));
          rects.push(S("path", { d: "M" + (bx + 32) + " 292 L" + (bx + 128) + " 292 M" + (bx + 120) + " 286 L" + (bx + 130) + " 292 L" + (bx + 120) + " 298", stroke: C.sub, fill: "none", "stroke-width": 1.5, opacity: 0 }, g));
        }
      }
      TX(g, 70, 344, "each block: conv3x3 ×n (stride 1, pad 1, ReLU) → 2x2 max-pool; channels double 64→128→256→512",
        { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "conv layers (config D)" },
        { x: 480, c: C.blue, label: "blocks" },
        { x: 780, c: C.purple, label: "map before the FC head" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = rects.length;
          for (var i2 = 0; i2 < n; i2++) rects[i2].setAttribute("opacity", clamp(e * n - i2, 0, 1));
          for (i2 = 0; i2 < labels.length; i2++) labels[i2].setAttribute("opacity", clamp(e * n - i2, 0, 1));
          ctr.set([fmt(16), fmt(5), "7×7×512"]);
        }
      };
    });

  /* ============ scene 3 — depth sweep A→E ============ */
  step("Change only the depth: 11 → 19 layers, top-5 error falls from 10.4% to ≈9%.",
    "ILSVRC-2014 validation, single model, single scale (Table 3): A 10.4 · B 9.9 · C 9.4 · D 8.8 · E 9.0",
    function (g) {
      var conf = [["A", 11, 10.4], ["B", 13, 9.9], ["C", 16, 9.4], ["D", 16, 8.8], ["E", 19, 9.0]];
      var pitch = 120, x0 = 150, base = 350, hMax = 170, bars = [], i;
      S("line", { x1: x0 - 30, y1: base, x2: x0 + 5 * pitch, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      for (i = 0; i < conf.length; i++) {
        var h = conf[i][2] / 11 * hMax;
        bars.push({
          el: S("rect", { x: x0 + i * pitch, y: base, width: 70, height: 0, rx: 4, fill: i === 3 ? C.teal : C.blue, opacity: i === 3 ? 1 : 0.75 }, g),
          h: h
        });
        TX(g, x0 + i * pitch + 35, base + 26, conf[i][0] + " · " + conf[i][1] + " layers", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      var vals = [], lab = TX(g, 0, 0, "", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      for (i = 0; i < conf.length; i++) vals.push(TX(g, x0 + i * pitch + 35, base - conf[i][2] / 11 * hMax - 10, "", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      TX(g, 40, 130, "top-5 error (%) — lower is better; C uses 1x1 convs where D uses 3x3, and loses", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best config (D)" },
        { x: 480, c: C.orange, label: "params A → E" },
        { x: 780, c: C.blue, label: "layers swept" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var gr = clamp(e * 1.6 - i2 * 0.12, 0, 1);
            bars[i2].el.setAttribute("height", bars[i2].h * ease(gr));
            bars[i2].el.setAttribute("y", base - bars[i2].h * ease(gr));
            vals[i2].textContent = gr > 0.95 ? conf[i2][2].toFixed(1) : "";
          }
          ctr.set(["8.8%", "133M → 144M", "11 → 19"]);
        }
      };
    });

  /* ============ scene 4 — the classifier head ============ */
  step("Cap it with three FC layers — 4096, 4096, 1000 — dropout 0.5 on the first two.",
    "7×7×512 = 25,088 features → FC 4096 → FC 4096 → softmax over 1,000 ImageNet classes",
    function (g) {
      var i, j;
      /* left: the 7x7x512 map */
      for (j = 0; j < 7; j++) for (i = 0; i < 7; i++)
        S("rect", { x: 70 + i * 18, y: 180 + j * 18, width: 16, height: 16, rx: 2, fill: C.purple, opacity: 0.85 }, g);
      TX(g, 133, 330, "7×7 map", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 133, 352, "×512 channels", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M215 245 L265 245 M257 238 L267 245 L257 252", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      TX(g, 240, 225, "flatten", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* three FC columns of dots */
      var cols = [[330, 4096, C.blue], [490, 4096, C.blue], [650, 1000, C.teal]], dots = [];
      for (var c = 0; c < cols.length; c++) {
        var x0 = cols[c][0], n = c === 2 ? 8 : 12;
        TX(g, x0 + 27, 160, "FC " + cols[c][1], { "font-size": 17, "font-weight": 700, fill: cols[c][2], "text-anchor": "middle" });
        for (var k = 0; k < n; k++) {
          var r = 9 + (k % 3) * 1.5;
          dots.push({
            el: S("circle", { cx: x0 + 12 + (k % 4) * 26, cy: 190 + Math.floor(k / 4) * 44 + r, r: r, fill: cols[c][2], opacity: 0 }, g),
            drop: c < 2 && k % 2 === 0
          });
        }
        if (c < 2) S("path", { d: "M" + (x0 + 110) + " 260 L" + (x0 + 148) + " 260 M" + (x0 + 140) + " 253 L" + (x0 + 150) + " 260 L" + (x0 + 140) + " 267", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      }
      TX(g, 480, 330, "dropout 0.5: half the units zeroed at random each step", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 677, 350, "softmax → 1,000 classes", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 392, "the FC head holds ≈124M of the 144M parameters — the conv stack is only ≈20M", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "features after flatten" },
        { x: 480, c: C.blue, label: "FC width" },
        { x: 780, c: C.teal, label: "ImageNet classes" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < dots.length; i2++) {
            var on = clamp(e * dots.length * 1.3 - i2, 0, 1);
            dots[i2].el.setAttribute("opacity", on * (dots[i2].drop && e > 0.7 ? 0.15 : 1));
          }
          ctr.set([fmt(25088), fmt(4096), fmt(1000)]);
        }
      };
    });

  /* ============ scene 5 — scale jittering ============ */
  step("Train each image at a random scale: Q ∈ [256, 512], then a random 224×224 crop.",
    "per image: sample Q from [256, 512] → resize the short side to Q → random 224 crop (SGD, lr 1e-2 ÷10 on plateaus)",
    function (g) {
      var Qs = [256, 384, 512], crops = [[30, 60], [70, 20], [10, 90]], i, j;
      function img(x0, Q, ci) {
        var S2 = 150;                            /* frame always drawn 150 px */
        S("rect", { x: x0, y: 170, width: S2, height: S2, rx: 6, fill: "#131a22", stroke: C.line }, g);
        /* same photo in every frame: sun + hills; only the crop box changes */
        S("circle", { cx: x0 + 105, cy: 210, r: 14, fill: C.orange, opacity: 0.9 }, g);
        S("path", { d: "M" + x0 + " 280 Q" + (x0 + 50) + " 240 " + (x0 + 90) + " 275 T" + (x0 + S2) + " 265 L" + (x0 + S2) + " " + (170 + S2) + " L" + x0 + " " + (170 + S2) + " z", fill: C.teal, opacity: 0.35 }, g);
        /* the crop covers 224/Q of the frame side (frame always drawn 150 px) */
        var size = S2 * 224 / Q;
        var cx = x0 + crops[ci][0] / 150 * (S2 - size), cy = 170 + crops[ci][1] / 150 * (S2 - size);
        if (cx + size > x0 + S2) cx = x0 + S2 - size;
        if (cy + size > 170 + S2) cy = 170 + S2 - size;
        var r = S("rect", { x: cx, y: cy, width: size, height: size, rx: 2, fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 5", opacity: 0 }, g);
        TX(g, x0 + 75, 350, "Q = " + Q, { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        TX(g, x0 + 75, 372, "crop = 224 px = " + Math.round(100 * 224 / Q) + "% of side", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        return r;
      }
      var rects = [];
      for (i = 0; i < 3; i++) rects.push(img(120 + i * 260, Qs[i], i));
      TX(g, 40, 412, "the same photo at three scales — the crop is a different piece of the world every time", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "scale range Q" },
        { x: 480, c: C.red, label: "crop size" },
        { x: 780, c: C.blue, label: "batch size" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i2 = 0; i2 < rects.length; i2++) rects[i2].setAttribute("opacity", clamp(e * 3 - i2, 0, 1));
          ctr.set(["256 – 512", fmt(224), fmt(256)]);
        }
      };
    });

  /* ============ scene 6 — the ILSVRC-2014 result ============ */
  step("ILSVRC-2014 test, top-5 error: VGG single net 7.0% — best of every single model.",
    "top-5 test error: VGG 2-net 6.8 · VGG single 7.0 · VGG 7-net 7.3 · GoogLeNet fusion 6.7 · Clarifai (2013 winner) 11.7",
    function (g) {
      var rows = [
        ["GoogLeNet · 7-net fusion (challenge winner)", 6.7, C.blue],
        ["VGG · 2-net ensemble", 6.8, C.teal],
        ["VGG · single net (config E)", 7.0, C.teal],
        ["VGG · 7-net submission", 7.3, C.teal],
        ["GoogLeNet · single net", 7.9, C.blue],
        ["Clarifai · 2013 winner", 11.7, C.grey]
      ];
      var x0 = 380, wMax = 500, base = 120, rh = 44, bw = 22, bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = base + i * rh;
        TX(g, 40, y + 16, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.teal ? C.ink : C.sub });
        bars.push({
          el: S("rect", { x: x0, y: y, width: 0, height: bw, rx: 4, fill: rows[i][2] }, g),
          w: rows[i][1] / 12 * wMax, val: TX(g, 0, y + 16, "", { "font-size": 16, "font-weight": 700, fill: rows[i][2] })
        });
      }
      TX(g, x0, base - 14, "top-5 test error (%) — shorter is better (Table 7)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "VGG single net" },
        { x: 480, c: C.teal, label: "VGG 2-net ensemble" },
        { x: 780, c: C.orange, label: "2013 winner (Clarifai)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++) {
            var gr = clamp(e * 1.5 - i2 * 0.08, 0, 1);
            bars[i2].el.setAttribute("width", bars[i2].w * ease(gr));
            bars[i2].val.setAttribute("x", x0 + bars[i2].w * ease(gr) + 10);
            bars[i2].val.textContent = gr > 0.9 ? rows[i2][1].toFixed(1) : "";
          }
          ctr.set(["7.0%", "6.8%", "11.7%"]);
        }
      };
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
    TX(svg, 40, 54, "How VGG made depth the design knob", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One block, repeated: 3x3 convs from 11 to 19 layers — ImageNet top-5 error 7.0% (single net).", { "font-size": 17, fill: C.sub });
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