/* Learning Efficient Convolutional Networks through Network Slimming
   Liu, Li, Shen, Huang, Yan & Zhang - ICCV 2017 - 5 scenes.
   All numbers from the paper (arxiv 1708.06519): Sec 3-4, Figs 1-5, Tables 2 & 4. */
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
  // ---- Scene 1: channels already carry their own importance scores ----
  step(
    "Every conv channel has a batch-norm scale factor gamma - the network's own volume knob for that channel.",
    "Sec. 3 - Fig. 1",
    function (g) {
      TX(g, 480, 112, "i-th conv layer", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var vals = [1.170, 0.001, 0.290, 0.003, 0.820];
      var xs = [180, 330, 480, 630, 780];
      var circles = [], labels = [];
      for (var i = 0; i < 5; i++) {
        var c = S("circle", { cx: xs[i], cy: 200, r: 26, fill: C.teal, opacity: 0.15, stroke: C.teal, "stroke-width": 2 }, g);
        var t = TX(g, xs[i], 206, vals[i].toFixed(3), { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": "bold" });
        circles.push(c); labels.push(t);
        S("rect", { x: xs[i] - 18, y: 250, width: 36, height: 90, rx: 5, fill: C.blue, opacity: 0.55 }, g);
      }
      TX(g, 130, 300, "channels", { "text-anchor": "end", fill: C.dim, "font-size": 13 });
      var cap1 = TX(g, 480, 380, "", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": "bold" });
      var cap2 = TX(g, 480, 410, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var cap3 = TX(g, 480, 438, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.0, 0, 1);
          if (k > 0.45) {
            circles[1].setAttribute("stroke", C.orange); circles[1].setAttribute("fill", C.red); circles[1].setAttribute("opacity", 0.3);
            circles[3].setAttribute("stroke", C.orange); circles[3].setAttribute("fill", C.red); circles[3].setAttribute("opacity", 0.3);
          }
          cap1.textContent = k > 0.35 ? "gamma near 0 = the network already ignores this channel" : "";
          cap2.textContent = k > 0.6 ? "Add L1 penalty on all gammas: every factor feels a constant tug toward 0." : "";
          cap3.textContent = k > 0.85 ? "Only channels that reduce the classification loss hold their factors up." : "";
        }
      };
    }
  );

  // ---- Scene 2: the three design choices ----
  step(
    "Three choices make it work: reuse BN gammas, penalize with L1, prune by one global threshold.",
    "Sec. 3 - Eq. 1",
    function (g) {
      card(g, 60, 110, 260, 210, C.line, "1. Where: reuse BN", [
        "gamma multiplies each",
        "normalized channel output,",
        "so it IS the channel's",
        "contribution score.",
        "A separate scaling layer",
        "fails to sparsify [23]."
      ]);
      card(g, 350, 110, 260, 210, C.line, "2. Penalty: L1 on gamma", [
        "L = loss + lambda * Sum|gamma|",
        "L1 subgradient is always",
        "+/-1, no matter how close",
        "gamma is to 0 - a steady",
        "pull. lambda = 1e-4 (VGG),",
        "1e-5 (ResNet, DenseNet)."
      ]);
      card(g, 640, 110, 260, 210, C.line, "3. Cut: global threshold", [
        "Sort |gamma| over ALL layers,",
        "take one percentile tau.",
        "Each layer then loses only",
        "its redundant share:",
        "cheap deep layers slim hard,",
        "costly early ones survive."
      ]);
      var note = TX(g, 480, 370, "", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": "bold" });
      var note2 = TX(g, 480, 400, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var note3 = TX(g, 480, 428, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.8, 0, 1);
          note.textContent = k > 0.4 ? "then: delete small channels, fine-tune briefly" : "";
          note2.textContent = k > 0.7 ? "Pre-activation ResNets need a masking layer to select channels while fine-tuning." : "";
          note3.textContent = k > 0.9 ? "The compact model is a plain CNN - any library runs it, no special engine." : "";
        }
      };
    }
  );

  // ---- Scene 3: prune below threshold, fine-tune, compact ----
  step(
    "Sorted |gamma| with one threshold: everything right of tau is deleted, then fine-tuning repairs the cut.",
    "Sec. 3 - Fig. 2",
    function (g) {
      TX(g, 60, 130, "sorted |gamma| across all conv layers:", { fill: C.sub, "font-size": 14 });
      var x0 = 60, y = 160, w = 14, gap = 3, tauX = x0 + 24 * (w + gap);
      var bars = [];
      for (var i = 0; i < 60; i++) {
        var hgt = Math.max(4, 90 * Math.exp(-i / 14));
        var keep = x0 + i * (w + gap) < tauX;
        var b = S("rect", { x: x0 + i * (w + gap), y: y + 110 - hgt, width: w, height: hgt, rx: 2, fill: keep ? C.teal : C.orange, opacity: 0.8 }, g);
        bars.push(b);
      }
      var tau = S("line", { x1: tauX, y1: y, x2: tauX, y2: y + 130, stroke: C.red, "stroke-width": 2 }, g);
      var tauT = TX(g, tauX + 8, y + 12, "tau (percentile)", { fill: C.red, "font-size": 13 });
      var lab1 = TX(g, 480, 330, "", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": "bold" });
      var lab2 = TX(g, 480, 360, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var lab3 = TX(g, 480, 388, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 2.0, 0, 1);
          var cut = Math.floor(k * 60);
          for (var i = 24; i < 24 + cut; i++) bars[i].setAttribute("opacity", 0.12);
          lab1.textContent = k > 0.35 ? "orange channels removed (with their kernel rows/columns)" : "";
          lab2.textContent = k > 0.65 ? "fine-tune: CIFAR 160 epochs, SGD, lr 0.1 with two /10 drops" : "";
          lab3.textContent = k > 0.9 ? "multi-pass: repeat train-prune-fine-tune for deeper cuts" : "";
        }
      };
    }
  );

  // ---- Scene 4: the regularization surprise (Fig. 5) ----
  step(
    "The surprise: pruned DenseNet-40 is MORE accurate than the dense model - L1 acts as a regularizer.",
    "Sec. 4.5 - Fig. 5",
    function (g) {
      TX(g, 480, 112, "DenseNet-40 on CIFAR-10: test error vs channels pruned (%)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      S("line", { x1: 120, y1: 150, x2: 120, y2: 400, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 120, y1: 400, x2: 880, y2: 400, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 500, 440, "percent of channels pruned", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      TX(g, 100, 275, "error %", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      for (var p = 0; p <= 90; p += 10) {
        var px = 120 + p / 90 * 740;
        TX(g, px, 420, String(p), { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      }
      var baseY = 400 - (6.10 - 4.5) / 3.5 * 250;
      S("line", { x1: 120, y1: baseY, x2: 860, y2: baseY, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "7 5" }, g);
      TX(g, 866, baseY - 8, "baseline 6.10%", { fill: C.blue, "font-size": 13, "text-anchor": "end" });
      var pts = [[0, 5.42], [10, 5.16], [20, 5.3], [30, 5.33], [40, 5.19], [50, 5.4], [60, 5.5], [70, 5.55], [80, 6.33], [85, 8.0]];
      var d = "";
      for (var i = 0; i < pts.length; i++) {
        var X = 120 + pts[i][0] / 90 * 740;
        var Y = 400 - (pts[i][1] - 4.5) / 3.5 * 250;
        d += (i ? " L " : "M ") + X.toFixed(1) + " " + Y.toFixed(1);
      }
      var curve = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var lab = TX(g, 480, 470, "", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": "bold" });
      var lab2 = TX(g, 480, 498, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.6, 0, 1);
          curve.setAttribute("stroke-dasharray", "900");
          curve.setAttribute("stroke-dashoffset", String(900 * (1 - k)));
          lab.textContent = k > 0.6 ? "fine-tuned error stays BELOW baseline up to 80% pruned" : "";
          lab2.textContent = k > 0.85 ? "cutting noise channels removes the overfitting the dense model suffered" : "";
        }
      };
    }
  );

  // ---- Scene 5: headline - multi-pass CIFAR-10 bars ----
  step(
    "Headline result: five prune-and-fine-tune passes cut VGGNet's parameters 20x, still beating the baseline error.",
    "Sec. 4.5 - Table 4(a)",
    function (g) {
      TX(g, 480, 112, "CIFAR-10 test error (%) after each multi-pass iteration (VGGNet)", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var x0 = 300, W = 480, y0 = 150, sp = 52, hi = 8;
      var errs = [6.38, 6.23, 5.87, 6.19, 5.96];
      S("line", { x1: x0, y1: y0 - 10, x2: x0, y2: y0 + 5 * sp + 10, stroke: C.dim, "stroke-width": 1 }, g);
      var bx = x0 + (6.34 / hi) * W;
      S("line", { x1: bx, y1: y0 - 10, x2: bx, y2: y0 + 5 * sp + 10, stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      TX(g, bx + 6, y0 - 16, "baseline 6.34%", { fill: C.blue, "font-size": 13 });
      var rects = [];
      for (var i = 0; i < 5; i++) {
        var y = y0 + i * sp;
        TX(g, x0 - 12, y + 16, "pass " + (i + 1), { "text-anchor": "end", fill: C.ink, "font-size": 14 });
        var w = Math.max(errs[i] / hi * W, 6);
        var r = S("rect", { x: x0, y: y, width: w, height: 26, rx: 4, fill: errs[i] < 6.34 ? C.teal : C.red, opacity: 0.85 }, g);
        rects.push(r);
        TX(g, x0 + w + 10, y + 17, errs[i].toFixed(2) + "%", { fill: C.ink, "font-size": 13, "font-weight": "bold" });
      }
      var big = TX(g, 480, 462, "", { "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": "bold" });
      var sub = TX(g, 480, 492, "", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return {
        update: function (tt) {
          var k = clamp(tt / 1.6, 0, 1);
          for (var i = 0; i < 5; i++) rects[i].setAttribute("opacity", k > (i + 0.5) / 6 ? 0.85 : 0.1);
          big.textContent = k > 0.75 ? "pass 5: 98.3% params, 88.7% FLOPs pruned - 20x smaller, 5x faster" : "";
          sub.textContent = k > 0.9 ? "ImageNet: 132.9M -> 23.2M params, error 36.66% vs 36.69% - no accuracy loss" : "";
        }
      };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Network Slimming: Prune by BN Factors", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al., ICCV 2017 — L1 on batch-norm gammas ranks channels; 20x smaller at baseline accuracy.",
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