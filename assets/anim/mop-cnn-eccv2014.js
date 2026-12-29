/* Multi-scale Orderless Pooling of Deep Convolutional Activation Features
   Gong, Wang, Guo, Lazebnik - ECCV 2014 - 5 scenes.
   All numbers from the paper (arxiv 1403.1840): Tables 2-5, Sec 2 params. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
// ---------- Scene 1: why orderless pooling ----------
step("One fragile vector vs many stable patches", "Gong et al., ECCV 2014 — why pool patches at all?", function (g, t) {
  var y0 = 170, w = 290, h = 190, sp = 20;
  var x1 = 40, x2 = 335, x3 = 630;
  card(g, x1, y0, w, h, C.red, "Level 1 alone (global)", [
    "whole 256x256 image,",
    "one 4096-dim fc7 vector.",
    "Shift it, scale it, rotate it:",
    "the vector changes a lot.",
    "SUN397: only 39.57%"
  ]);
  card(g, x2, y0, w, h, C.blue, "Patch activations", [
    "same fc7 layer, but run on",
    "128x128 and 64x64 patches.",
    "A shifted patch is still",
    "the same patch: activation",
    "stays close to unchanged."
  ]);
  card(g, x3, y0, w, h, C.teal, "MOP-CNN", [
    "pool patch activations with",
    "orderless soft VLAD, at each",
    "scale, then concatenate with",
    "the global vector.",
    "SUN397: 51.98%"
  ]);
  arrow(g, x1 + w + 2, y0 + h / 2, x2 - 2, y0 + h / 2, C.dim);
  arrow(g, x2 + w + 2, y0 + h / 2, x3 - 2, y0 + h / 2, C.dim);
  TX(g, 480, y0 + h + 40, "Orderless: spatial positions are discarded, so pooling cannot be fooled by where things sit.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
});

// ---------- Scene 2: three-level pipeline ----------
step("The three-level pooling pipeline", "one frozen Caffe network, no fine-tuning", function (g, t) {
  var y0 = 175, w = 200, h = 175, sp = 27;
  var xs = [40, 267, 494, 721];
  card(g, xs[0], y0, w, h, C.blue, "1. Sample", [
    "level 1: whole image",
    "level 2: 128x128 patches",
    "level 3: 64x64 patches",
    "stride 32 px,",
    "all through fc7"
  ]);
  card(g, xs[1], y0, w, h, C.orange, "2. PCA + k-means", [
    "PCA-whiten 4096 to 500",
    "per level,",
    "then k-means",
    "codebook, k = 100",
    "centers per level"
  ]);
  card(g, xs[2], y0, w, h, C.teal, "3. Soft VLAD", [
    "each patch: r = 51",
    "nearest centers,",
    "Gaussian weights",
    "(std 10), sum to 1.",
    "residual sums, power + L2"
  ]);
  card(g, xs[3], y0, w, h, C.red, "4. Concatenate", [
    "PCA pooled 50,000-dim",
    "vectors back to 4096,",
    "unit-rescale the three",
    "levels and concatenate:",
    "12,288-dim descriptor"
  ]);
  for (var j = 0; j < 3; j++) {
    arrow(g, xs[j] + w + 2, y0 + h / 2, xs[j + 1] - 2, y0 + h / 2, C.dim);
  }
  TX(g, 480, y0 + h + 45, "Every parameter is fixed once and reused on all four benchmarks: classification and retrieval alike.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
});

// ---------- Scene 3: soft assignment detail ----------
step("Soft assignment: one patch, many centers", "the fix for hard-quantization boundary errors", function (g, t) {
  var py = 250, px = 150;
  node(g, px, py, 16, "patch x", C.blue);
  node(g, 470, 190, 16, "center A", C.orange);
  node(g, 470, 310, 16, "center B", C.orange);
  node(g, 730, 250, 16, "center C ...", C.dim);
  arrow(g, px + 18, py - 8, 470 - 18, 190 + 6, C.teal);
  arrow(g, px + 18, py + 8, 470 - 18, 310 - 6, C.blue);
  arrow(g, px + 18, py, 730 - 18, 250, C.dim);
  TX(g, 215, 200, "w ~ exp(-d^2 / 2s^2)", { fill: C.teal, "font-size": 15 });
  TX(g, 200, 330, "weights sum to 1 over r = 51", { fill: C.sub, "font-size": 15 });
  card(g, 560, 352, 360, 138, C.teal, "Why bother?", [
    "a patch between two centers votes",
    "for both, in proportion to distance.",
    "Accuracy barely changes vs hard",
    "assignment, but jitter disappears."
  ]);
  TX(g, 480, 165, "r = 51 nearest centers per patch, Gaussian kernel std = 10, weights normalized to sum 1",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
});

// ---------- Scene 4: SUN397 ablation bars ----------
step("SUN397: the levels add up", "linear SVM on frozen features, ten-split average accuracy", function (g, t) {
  var bars = [
    { label: "level1 (global)", val: 39.57, color: C.red },
    { label: "level3 (64x64)", val: 40.21, color: C.dim },
    { label: "level2 (128x128)", val: 45.34, color: C.blue },
    { label: "VLAD multi-scale", val: 47.32, color: C.dim },
    { label: "level1+level2", val: 49.91, color: C.orange },
    { label: "MOP-CNN (all 3)", val: 51.98, color: C.teal }
  ];
  var x0 = 300, W = 500, y0 = 170, sp = 46, h = 18, SCALE = 55;
  var ups = [];
  for (var jj = 0; jj < bars.length; jj++) {
    (function (j) {
      var y = y0 + j * sp;
      TX(g, x0 - 14, y + 13, bars[j].label, { fill: C.sub, "font-size": 14, "text-anchor": "end" });
      var b = hbar(g, x0, y, W, h, bars[j].color, "", "");
      var vt = TX(g, 0, y + 13, "", { fill: bars[j].color, "font-size": 14, "font-weight": "bold" });
      vt.setAttribute("opacity", 0);
      ups.push(function (tt) {
        var f = clamp(tt * 1.6 - j * 0.06, 0, 1);
        b.set(f * bars[j].val / SCALE, f > 0.9);
        vt.textContent = bars[j].val.toFixed(2);
        vt.setAttribute("x", x0 + W * bars[j].val / SCALE * f + 8);
        vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
      });
    })(jj);
  }
  TX(g, 480, y0 + bars.length * sp + 20, "Fisher Vectors with 256,000 dims reached 47.20%; MOP-CNN passes them with 12,288 dims.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
});

// ---------- Scene 5: headline results ----------
step("MOP-CNN beats the global feature on four benchmarks", "MOP-CNN (teal) vs the strongest comparable baseline (dim)", function (g, t) {
  var groups = [
    { name: "SUN397 acc", a: 40.94, an: "DeCAF", b: 51.98, bn: "MOP-CNN", SCALE: 60 },
    { name: "Indoor acc", a: 64.03, an: "mid-lev", b: 68.88, bn: "MOP-CNN", SCALE: 80 },
    { name: "ImageNet acc", a: 56.30, an: "Caffe x10", b: 57.93, bn: "MOP-CNN", SCALE: 70 },
    { name: "Holidays mAP", a: 62.50, an: "FV", b: 78.82, bn: "MOP-CNN", SCALE: 90 }
  ];
  var ups = [];
  for (var gi = 0; gi < groups.length; gi++) {
    (function (i) {
      var G = groups[i];
      var yBase = 172 + i * 76;
      TX(g, 40, yBase + 13, G.name, { fill: C.ink, "font-size": 14, "font-weight": "bold" });
      var rows = [
        { val: G.a, lab: G.an, col: C.dim, dy: 0 },
        { val: G.b, lab: G.bn, col: C.teal, dy: 26 }
      ];
      for (var rr = 0; rr < 2; rr++) {
        (function (r) {
          var y = yBase + rows[r].dy;
          var b = hbar(g, 240, y, 540, 16, rows[r].col, "", "");
          var vt = TX(g, 0, y + 12, "", { fill: rows[r].col, "font-size": 13, "font-weight": "bold" });
          vt.setAttribute("opacity", 0);
          var lt = TX(g, 240 - 10, y + 12, rows[r].lab, { fill: C.sub, "font-size": 12, "text-anchor": "end" });
          lt.setAttribute("opacity", 0);
          ups.push(function (tt) {
            var f = clamp(tt * 1.6 - i * 0.08 - r * 0.05, 0, 1);
            b.set(f * rows[r].val / G.SCALE, f > 0.9);
            vt.textContent = rows[r].val.toFixed(2);
            vt.setAttribute("x", 240 + 540 * rows[r].val / G.SCALE * f + 8);
            vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
            lt.setAttribute("opacity", f > 0.5 ? 1 : 0);
          });
        })(rr);
      }
    })(gi);
  }
  TX(g, 480, 468, "One descriptor, four datasets, one parameter set. (Bars share no scale across groups.)",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Multi-scale Orderless Pooling of Deep Convolutional Activation Features", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Gong et al., ECCV 2014 — pool patch activations with soft VLAD at three scales; one descriptor, four benchmarks, no fine-tuning.",
      { "font-size": 17, fill: C.sub });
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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