/* MAE: hide 75%, rebuild the rest — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/mae-cvpr2022.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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

step("mask 75% of the patches - scattered everywhere", "one image -> 196 patches of 16x16; the model will see only 49", function (g) {
  var x0 = 128, y0 = 122, pitch = 20, cell = 19, N = 14;
  var rnd = mulberry32(196);
  var order = [], i;
  for (i = 0; i < 196; i++) order.push([i, rnd()]);
  order.sort(function (a, b) { return a[1] - b[1]; });
  var fadeAt = new Array(196);
  for (i = 0; i < 196; i++) fadeAt[order[i][0]] = i < 49 ? 9 : 0.08 + (i - 49) / 147 * 0.5;
  var rects = [];
  for (i = 0; i < 196; i++) {
    rects.push(S("rect", { x: x0 + (i % N) * pitch, y: y0 + Math.floor(i / N) * pitch, width: cell, height: cell, rx: 3, fill: C.blue }, g));
  }
  TX(g, 470, 152, "224x224 image -> 196 patches", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  TX(g, 470, 186, "shuffle, keep 49, hide 147", { "font-size": 15 });
  TX(g, 470, 222, "scattered - no center bias", { "font-size": 15 });
  TX(g, 470, 248, "a hidden neighbor cannot be peeked at", { "font-size": 15 });
  TX(g, 470, 274, "images are redundant, so hiding 75%", { "font-size": 15 });
  TX(g, 470, 298, "still leaves a real reconstruction task", { "font-size": 15 });
  S("rect", { x: 470, y: 322, width: 14, height: 14, rx: 3, fill: C.blue }, g);
  TX(g, 492, 334, "visible", { "font-size": 14, fill: C.dim });
  S("rect", { x: 570, y: 322, width: 14, height: 14, rx: 3, fill: C.line, stroke: C.dim, "stroke-width": 1 }, g);
  TX(g, 592, 334, "hidden (become mask tokens)", { "font-size": 14, fill: C.dim });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "patches per image" }, { x: 480, c: C.teal, label: "visible tokens" }, { x: 780, c: C.orange, label: "hidden, scattered" }]);
  return {
    update: function (t) {
      var e = ease((t - 0.1) / 0.55);
      for (var i = 0; i < 196; i++) {
        var op = fadeAt[i] > 5 ? 1 : 1 - ease((t - fadeAt[i]) / 0.12);
        rects[i].setAttribute("opacity", op.toFixed(3));
      }
      ct.set(["196", String(Math.round(lerp(196, 49, e))), "75%"]);
    }
  };
});
step("the big encoder runs on only 25% of the tokens", "that asymmetry is the whole speedup: ViT-H 34.5 h vs 119.6 h with mask tokens (Table 2; the latter estimated, ~3.5×)", function (g) {
  var gx = 104, gy = 140, p = 15, cs = 13, i;
  for (i = 0; i < 49; i++) S("rect", { x: gx + (i % 7) * p, y: gy + Math.floor(i / 7) * p, width: cs, height: cs, rx: 2, fill: C.blue }, g);
  TX(g, gx + 52, gy + 132, "49 visible", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  var a1 = arrow(g, 224, 192, 42, C.dim);
  S("rect", { x: 274, y: 148, width: 250, height: 88, rx: 10, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, g);
  TX(g, 399, 186, "ViT encoder", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g, 399, 212, "24 blocks, width 1024", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var a2 = arrow(g, 538, 192, 42, C.dim);
  for (i = 0; i < 49; i++) S("rect", { x: 596 + (i % 7) * p, y: gy + Math.floor(i / 7) * p, width: cs, height: cs, rx: 2, fill: C.teal, opacity: 0.9 }, g);
  TX(g, 648, gy + 132, "z (49 tokens)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  TX(g, 104, 306, "training wall-clock, ViT-L / 1,600 epochs, same hardware:", { "font-size": 15, fill: C.sub });
  var bw1 = S("rect", { x: 180, y: 320, width: 0, height: 18, rx: 4, fill: C.dim }, g);
  var bw2 = S("rect", { x: 180, y: 352, width: 0, height: 18, rx: 4, fill: C.teal }, g);
  TX(g, 168, 334, "BEiT est.", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
  TX(g, 168, 366, "MAE", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
  var v1 = TX(g, 190, 334, "108 h", { "font-size": 14, fill: C.dim, opacity: 0 });
  var v2 = TX(g, 190, 366, "31 h", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "tokens the encoder sees" }, { x: 480, c: C.teal, label: "MAE wall-clock (h)" }, { x: 780, c: C.orange, label: "faster per epoch" }]);
  return {
    update: function (t) {
      a1.grow(ease((t - 0.05) / 0.2));
      a2.grow(ease((t - 0.2) / 0.2));
      var e = ease((t - 0.35) / 0.45);
      bw1.setAttribute("width", (400 * e).toFixed(1));
      bw2.setAttribute("width", (115 * e).toFixed(1));
      v1.setAttribute("x", 190 + 400 * e + 10);
      v2.setAttribute("x", 190 + 115 * e + 10);
      v1.setAttribute("opacity", ease((t - 0.7) / 0.15).toFixed(2));
      v2.setAttribute("opacity", ease((t - 0.55) / 0.15).toFixed(2));
      ct.set(["49", String(Math.round(31 * e)), e > 0.9 ? "3.5x" : "…"]);
    }
  };
});
step("a tiny decoder glues the picture back together", "147 mask tokens are added, unshuffled back, pixels rebuilt", function (g) {
  var i;
  S("rect", { x: 110, y: 150, width: 88, height: 20, rx: 4, fill: C.teal }, g);
  S("rect", { x: 198, y: 150, width: 262, height: 20, rx: 4, fill: C.line, stroke: C.dim, "stroke-width": 1 }, g);
  TX(g, 154, 165, "49 z", { "font-size": 14, fill: "#0e1217", "text-anchor": "middle", "font-weight": 700 });
  TX(g, 329, 194, "+ 147 mask tokens = 196", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 110, y: 216, width: 350, height: 34, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, 285, 238, "unshuffle -> original order", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
  var dec = S("rect", { x: 110, y: 264, width: 350, height: 46, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 285, 284, "tiny decoder", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g, 285, 303, "depth 8, width 512", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  var note = TX(g, 110, 352, "mask tokens live only in the decoder - the encoder skips them", { "font-size": 15, fill: C.dim, opacity: 0 });
  var note2 = TX(g, 110, 376, "the decoder stays small at every backbone size", { "font-size": 15, fill: C.dim, opacity: 0 });
  var gx = 620, gy = 128, p = 17, cs = 16, M = 12;
  var cells = [];
  for (i = 0; i < M * M; i++) {
    var row = Math.floor(i / M);
    var f = row / (M - 1);
    var col = "rgb(" + Math.round(lerp(90, 45, f)) + "," + Math.round(lerp(167, 212, f)) + "," + Math.round(lerp(240, 167, f)) + ")";
    cells.push(S("rect", { x: gx + (i % M) * p, y: gy + row * p, width: cs, height: cs, rx: 2, fill: col, opacity: 0.12 }, g));
  }
  TX(g, gx + M * p / 2, gy + M * p + 26, "pixels rebuilt (toy)", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  var ct = makeCounters(g, [{ x: 180, c: C.line, label: "mask tokens added" }, { x: 480, c: C.teal, label: "decoder blocks" }, { x: 780, c: C.blue, label: "decoder width" }]);
  return {
    update: function (t) {
      for (i = 0; i < M * M; i++) {
        var at = 0.15 + (i % M) / M * 0.35 + Math.floor(i / M) / M * 0.25;
        cells[i].setAttribute("opacity", (0.12 + 0.88 * ease((t - at) / 0.12)).toFixed(2));
      }
      note.setAttribute("opacity", ease((t - 0.55) / 0.2).toFixed(2));
      note2.setAttribute("opacity", ease((t - 0.7) / 0.2).toFixed(2));
      ct.set(["147", "8", "512"]);
    }
  };
});
step("the target: each patch normalized by its own mean and std", "toy numbers: predicting a sky patch, error measured per masked patch", function (g) {
  var i, r, c;
  TX(g, 150, 132, "true patch (sky)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) {
    var v = 0.55 + 0.1 * Math.sin(r * 0.9 + c * 0.4);
    S("rect", { x: 105 + c * 15, y: 144 + r * 15, width: 14, height: 14, rx: 2, fill: "rgb(" + Math.round(v * 90) + "," + Math.round(v * 160) + "," + 235 + ")" }, g);
  }
  TX(g, 255, 200, "mean", { "font-size": 14, fill: C.dim });
  TX(g, 255, 220, "0.60", { "font-size": 20, "font-weight": 800, fill: C.blue });
  var ar = arrow(g, 330, 192, 44, C.dim);
  TX(g, 430, 132, "decoder guess", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
  for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) {
    S("rect", { x: 385 + c * 15, y: 144 + r * 15, width: 14, height: 14, rx: 2, fill: C.line }, g);
  }
  TX(g, 495, 200, "mean", { "font-size": 14, fill: C.dim });
  TX(g, 495, 220, "0.55", { "font-size": 20, "font-weight": 800, fill: C.teal });
  var d = TX(g, 330, 250, "diff = 0.05", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var eq = TX(g, 105, 288, "toy squared error = (0.60 - 0.55)^2 = 0.0025", { "font-size": 15, fill: C.sub, opacity: 0 });
  S("rect", { x: 560, y: 144, width: 290, height: 160, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, 575, 172, "per-patch normalization", { "font-size": 16, "font-weight": 700, fill: C.ink });
  TX(g, 575, 200, "x' = (x - mean) / std", { "font-size": 15, fill: C.teal });
  TX(g, 575, 226, "each patch divided by its own", { "font-size": 14, fill: C.sub });
  TX(g, 575, 246, "mean and std before the MSE", { "font-size": 14, fill: C.sub });
  TX(g, 575, 272, "loss counts masked patches only", { "font-size": 14, fill: C.dim });
  var note = TX(g, 105, 352, "bright sky and dark grass then get an equal say in the loss", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.blue, label: "true sky mean (toy)" }, { x: 480, c: C.teal, label: "decoder guess (toy)" }, { x: 780, c: C.orange, label: "squared error" }]);
  return {
    update: function (t) {
      ar.grow(ease((t - 0.1) / 0.2));
      d.setAttribute("opacity", ease((t - 0.35) / 0.15).toFixed(2));
      eq.setAttribute("opacity", ease((t - 0.5) / 0.15).toFixed(2));
      note.setAttribute("opacity", ease((t - 0.7) / 0.2).toFixed(2));
      ct.set(["0.60", "0.55", t > 0.55 ? "0.0025" : "…"]);
    }
  };
});
step("throw the decoder away, transfer the encoder", "ImageNet-1k only: fine-tuned ViT-Huge hits 87.8%, best without extra data", function (g) {
  var rows = [["COCO AP, ViT-B", 50.3, 47.9], ["COCO AP, ViT-L", 53.3, 49.3], ["ADE20K, ViT-B", 48.1, 47.4], ["ADE20K, ViT-L", 53.6, 49.9]];
  S("rect", { x: 300, y: 108, width: 13, height: 13, rx: 3, fill: C.teal }, g);
  TX(g, 320, 119, "MAE (no labels)", { "font-size": 14, fill: C.sub });
  S("rect", { x: 470, y: 108, width: 13, height: 13, rx: 3, fill: C.dim }, g);
  TX(g, 490, 119, "supervised (labels)", { "font-size": 14, fill: C.sub });
  var bars = [], labs = [], i;
  for (i = 0; i < rows.length; i++) {
    var y = 136 + i * 52;
    TX(g, 288, y + 21, rows[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var w1 = (rows[i][1] - 40) / 14 * 300;
    var w2 = (rows[i][2] - 40) / 14 * 300;
    bars.push([S("rect", { x: 300, y: y, width: 0, height: 13, rx: 3, fill: C.teal }, g), w1]);
    bars.push([S("rect", { x: 300, y: y + 16, width: 0, height: 13, rx: 3, fill: C.dim }, g), w2]);
    labs.push([TX(g, 310, y + 11, rows[i][1].toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 }), w1, 0]);
    labs.push([TX(g, 310, y + 27, rows[i][2].toFixed(1), { "font-size": 14, fill: C.dim, opacity: 0 }), w2, 1]);
  }
  var note = TX(g, 300, 382, "MAE wins all four rows - and its pretraining never saw a label", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [{ x: 180, c: C.teal, label: "ImageNet, ViT-H fine-tuned" }, { x: 480, c: C.blue, label: "COCO AP best (ViT-L)" }, { x: 780, c: C.orange, label: "biggest transfer gap" }]);
  return {
    update: function (t) {
      for (i = 0; i < bars.length; i++) {
        var at = 0.08 + Math.floor(i / 2) * 0.16;
        var w = bars[i][1] * ease((t - at) / 0.2);
        bars[i][0].setAttribute("width", w.toFixed(1));
        labs[i][0].setAttribute("x", 300 + w + 8);
        labs[i][0].setAttribute("opacity", ease((t - at - 0.15) / 0.12).toFixed(2));
      }
      note.setAttribute("opacity", ease((t - 0.75) / 0.2).toFixed(2));
      ct.set(["87.8", "53.3", "+4.0"]);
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
    TX(svg, 40, 54, "MAE: hide 75%, rebuild the rest", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Masked autoencoders for images: one asymmetric trick makes pretraining 3x faster.", { "font-size": 17, fill: C.sub });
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