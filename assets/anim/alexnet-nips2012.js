/* AlexNet (NIPS 2012) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/alexnet-nips2012.js"></script>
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the dataset and augmentation ============ */
  step("1.2M labeled images, 1000 classes. Random 224x224 crops + flips multiply the training set 2048x.",
    "Data: ILSVRC-2010 train split, images downsampled to 256x256, mean-subtracted, raw RGB pixels.",
    function (g) {
      var r = mulberry32(7);
      /* left: tile grid of the dataset */
      TX(g, 40, 130, "The dataset", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var tiles = [], i, x, y;
      for (i = 0; i < 24; i++) {
        x = 40 + (i % 6) * 46; y = 150 + Math.floor(i / 6) * 46;
        var hue = Math.floor(r() * 360);
        tiles.push(S("rect", { x: x, y: y, width: 40, height: 40, rx: 4,
          fill: "hsl(" + hue + ",35%,26%)", stroke: C.line }, g));
      }
      TX(g, 40, 360, "1,200,000 training images", { "font-size": 17, fill: C.sub });
      TX(g, 40, 386, "1000 classes (ILSVRC)", { "font-size": 15, fill: C.dim });
      /* right: one image with a sliding crop + flip */
      TX(g, 420, 130, "Augmentation: random crops + flips", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 420, y: 150, width: 180, height: 180, rx: 6, fill: "hsl(210,35%,26%)", stroke: C.line }, g);
      var crop = S("rect", { x: 420, y: 150, width: 110, height: 110, rx: 4,
        fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var flipG = S("g", {}, g);
      S("rect", { x: 640, y: 150, width: 180, height: 180, rx: 6, fill: "hsl(210,35%,26%)", stroke: C.line }, flipG);
      var crop2 = S("rect", { x: 0, y: 0, width: 110, height: 110, rx: 4, fill: "none",
        stroke: C.teal, "stroke-width": 3 }, flipG);
      TX(g, 420, 360, "256x256 image -> random 224x224 crop", { "font-size": 15, fill: C.sub });
      TX(g, 420, 386, "horizontal flip = second view", { "font-size": 15, fill: C.dim });
      var big = TX(g, 480, 452, "", { "font-size": 38, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      var bigL = TX(g, 480, 478, "effective training examples", { "font-size": 15, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          var u = ease(t);
          var cx = 420 + u * 60, cy = 150 + (1 - u) * 60;
          crop.setAttribute("x", cx); crop.setAttribute("y", cy);
          crop2.setAttribute("x", 820 - (cx - 420) - 110); crop2.setAttribute("y", cy);
          flipG.setAttribute("transform", "translate(0,0)");
          var n = Math.round(1200000 * (1 + 1023 * u));
          big.textContent = fmt(n);
          bigL.setAttribute("opacity", u > 0.15 ? 1 : 0);
          for (i = 0; i < tiles.length; i++)
            tiles[i].setAttribute("opacity", i / tiles.length < u ? 1 : 0.25);
        }
      };
    });

  /* ============ scene 2 — the layer stack ============ */
  step("Five conv layers (ReLU, LRN, overlapping pooling) then two FC 4096 layers and a 1000-way softmax: 60M parameters.",
    "Neuron counts per layer: 253,440 / 186,624 / 64,896 / 64,896 / 43,264 / 4096 / 4096 / 1000.",
    function (g) {
      var layers = [
        ["input", "224x224x3", 150528, C.dim],
        ["conv1", "96 x 11x11, stride 4", 253440, C.blue],
        ["conv2", "256 x 5x5x48", 186624, C.blue],
        ["conv3", "384 x 3x3x256", 64896, C.blue],
        ["conv4", "384 x 3x3x192", 64896, C.blue],
        ["conv5", "256 x 3x3x192", 43264, C.blue],
        ["fc6", "4096 + dropout", 4096, C.orange],
        ["fc7", "4096 + dropout", 4096, C.orange],
        ["softmax", "1000 classes", 1000, C.teal]
      ];
      TX(g, 40, 128, "The architecture", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var bars = [], labs = [], i;
      for (i = 0; i < layers.length; i++) {
        var y = 150 + i * 34;
        labs.push(TX(g, 40, y + 17, layers[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink }));
        TX(g, 122, y + 17, layers[i][1], { "font-size": 13, fill: C.dim });
        bars.push(S("rect", { x: 300, y: y, width: 0, height: 24, rx: 4, fill: layers[i][3] }, g));
        var nt = TX(g, 308, y + 17, "", { "font-size": 14, fill: C.bg, "font-weight": 700 });
        bars.push(nt); /* second entry: the count text riding on the bar */
      }
      var note = TX(g, 300, 470, "", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var u = t * layers.length;
          for (i = 0; i < layers.length; i++) {
            var w = clamp(u - i, 0, 1) * 560 * Math.sqrt(layers[i][2] / 253440);
            var bar = bars[i * 2], nt = bars[i * 2 + 1];
            bar.setAttribute("width", Math.max(0, w));
            if (w > 90) {
              nt.textContent = fmt(layers[i][2]);
              nt.setAttribute("x", 306);
              nt.setAttribute("fill", C.bg);
            } else if (w > 0) {
              nt.textContent = fmt(layers[i][2]);
              nt.setAttribute("x", 300 + w + 8);
              nt.setAttribute("fill", C.sub);
            } else {
              nt.textContent = "";
            }
          }
          note.textContent = u > 2 ? "60,000,000 parameters - 650,000 neurons" : "";
        }
      };
    });

  /* ============ scene 3 — ReLU vs tanh ============ */
  step("ReLU reaches 25% training error six times faster than tanh - the trick that made the big net trainable.",
    "Four-layer CNN on CIFAR-10; solid = ReLU, dashed = tanh (paper Figure 1).",
    function (g) {
      var X0 = 90, Y0 = 430, W = 780, H = 280;
      S("line", { x1: X0, y1: Y0, x2: X0 + W, y2: Y0, stroke: C.line }, g);
      S("line", { x1: X0, y1: Y0, x2: X0, y2: Y0 - H, stroke: C.line }, g);
      TX(g, X0 + W / 2 - 40, Y0 + 34, "epochs", { "font-size": 14, fill: C.dim });
      TX(g, 34, Y0 - H / 2, "training error", { "font-size": 14, fill: C.dim, transform: "rotate(-90 40 " + (Y0 - H / 2) + ")" });
      /* both curves start at 0.75; ReLU crosses 0.25 at ep=6, tanh at ep~36 */
      function reluErr(ep) { return 0.75 * Math.exp(-ep / 5.47); }
      function tanhErr(ep) { return 0.5 * Math.exp(-ep / 24) + 0.25 * Math.exp(-ep / 60); }
      var pRelu = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var pTanh = S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 3, "stroke-dasharray": "7 6" }, g);
      var mark = S("line", { x1: 0, y1: 0, x2: 0, y2: 0, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      var mTx = TX(g, 0, 0, "", { "font-size": 15, fill: C.orange });
      legend(g, [{ c: C.teal, label: "ReLU" }, { c: C.red, label: "tanh" }], 130);
      TX(g, 200, 130, "25% error at ~6 epochs (ReLU) vs ~36 (tanh)", { "font-size": 15, fill: C.sub });
      function pathFor(fn, upto) {
        var d = "", ep;
        for (ep = 0; ep <= upto; ep += 0.25) {
          var x = X0 + (ep / 40) * W, y = Y0 - clamp(fn(ep), 0, 0.8) / 0.8 * H;
          d += (d ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
        }
        return d;
      }
      return {
        update: function (t) {
          var u = ease(t) * 40;
          pRelu.setAttribute("d", pathFor(reluErr, u));
          pTanh.setAttribute("d", pathFor(tanhErr, u));
          var mx = X0 + (6 / 40) * W, my = Y0 - 0.25 / 0.8 * H;
          mark.setAttribute("x1", mx); mark.setAttribute("y1", my);
          mark.setAttribute("x2", X0 + W); mark.setAttribute("y2", my);
          mTx.setAttribute("x", mx + 8); mTx.setAttribute("y", my - 8);
          mTx.textContent = u > 6 ? "6x faster" : "";
        }
      };
    });

  /* ============ scene 4 — dropout ============ */
  step("Dropout: during training half of the 4096 FC units are switched off (p = 0.5); at test time outputs are scaled by 0.5.",
    "Dropout on the two FC 4096 layers prevents co-adaptation; it doubles iterations to converge.",
    function (g) {
      var r = mulberry32(5), COLS = 64, ROWS = 64, i;
      TX(g, 40, 128, "4096 hidden units (first FC layer)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var dots = [], x, y;
      for (i = 0; i < COLS * ROWS; i++) {
        x = 40 + (i % COLS) * 9; y = 150 + Math.floor(i / COLS) * 4.6;
        dots.push({ n: S("circle", { cx: x, cy: y, r: 1.6, fill: C.teal }, g), keep: r() >= 0.5 });
      }
      var phase = TX(g, 700, 170, "", { "font-size": 22, "font-weight": 800, fill: C.orange });
      var note = TX(g, 700, 210, "", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 700, 236, "", { "font-size": 15, fill: C.dim });
      var half = TX(g, 700, 280, "", { "font-size": 34, "font-weight": 800, fill: C.ink });
      return {
        update: function (t) {
          var train = t < 0.55;
          for (i = 0; i < dots.length; i++) {
            var d = dots[i];
            var on = train ? d.keep : true;
            d.n.setAttribute("fill", on ? C.teal : C.red);
            d.n.setAttribute("opacity", train ? (on ? 1 : 0.35) : 0.9);
          }
          phase.textContent = train ? "TRAINING" : "TEST";
          note.textContent = train ? "half the units dropped (p = 0.5)" : "no dropping; outputs x 0.5";
          note2.textContent = train ? "red = switched off this step" : "compensates for missing units";
          half.textContent = train ? "~2048 active" : "x 0.5 scale";
        }
      };
    });

  /* ============ scene 5 — two GPUs ============ */
  step("One GPU has 3 GB, so the net is split: conv1 runs on both GPUs over different kernel halves; later layers alternate.",
    "GPUs communicate only at layer boundaries; the split improved top-1 / top-5 error by 1.7% / 1.2%.",
    function (g) {
      var rows = [
        ["conv1 (96 kernels)", "GPU1: 48 kernels", "GPU2: 48 kernels", "both"],
        ["conv2 (256 kernels)", "GPU1: 128", "GPU2: 128", "both"],
        ["conv3 (384 kernels)", "GPU1: 192", "GPU2: 192", "both"],
        ["conv4 (384 kernels)", "GPU1: 192", "GPU2: 192", "both"],
        ["conv5 (256 kernels)", "GPU1: 128", "GPU2: 128", "both"],
        ["fc6 / fc7 (4096)", "GPU1", "GPU2", "both"]
      ];
      TX(g, 40, 128, "Splitting the net over two 3 GB GPUs", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 330, y: 145, width: 260, height: 300, rx: 8, fill: "none", stroke: C.blue, "stroke-dasharray": "6 5" }, g);
      S("rect", { x: 610, y: 145, width: 260, height: 300, rx: 8, fill: "none", stroke: C.orange, "stroke-dasharray": "6 5" }, g);
      TX(g, 400, 172, "GPU 1", { "font-size": 16, "font-weight": 700, fill: C.blue });
      TX(g, 680, 172, "GPU 2", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var cells = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 185 + i * 45;
        TX(g, 40, y + 20, rows[i][0], { "font-size": 14, fill: C.ink, "font-weight": 700 });
        cells.push(TX(g, 350, y + 20, rows[i][1], { "font-size": 14, fill: C.blue }));
        cells.push(TX(g, 630, y + 20, rows[i][2], { "font-size": 14, fill: C.orange }));
        cells.push(S("line", { x1: 590, y1: y + 24, x2: 610, y2: y + 24, stroke: C.line, "stroke-width": 2 }, g));
      }
      var note = TX(g, 40, 470, "", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var u = t * rows.length;
          for (i = 0; i < cells.length; i++)
            cells[i].setAttribute("opacity", Math.floor(i / 3) < u ? 1 : 0.15);
          note.textContent = u > 2 ? "communication only where the halves meet" : "";
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("ILSVRC-2012: 15.3% top-5 error vs 26.2% for the best hand-crafted system — a 10.9-point win.",
    "Bars show error % (lower is better). Left group: ILSVRC-2010 test top-1. Right group: ILSVRC-2012 test top-5.",
    function (g) {
      var bars = [
        [47.1, "sparse coding", C.dim, 40],
        [45.7, "SIFT + FVs", C.dim, 40],
        [37.5, "AlexNet", C.teal, 40],
        [26.2, "runner-up", C.dim, 40],
        [15.3, "AlexNet", C.teal, 40]
      ];
      TX(g, 40, 128, "Error % on the ImageNet benchmarks", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var Y0 = 420, SCALE = 5.2;
      S("line", { x1: 40, y1: Y0, x2: 920, y2: Y0, stroke: C.line }, g);
      var rects = [], vals = [], i;
      for (i = 0; i < bars.length; i++) {
        var x = 70 + i * 170;
        rects.push(S("rect", { x: x, y: Y0, width: 90, height: 0, rx: 4, fill: bars[i][2] }, g));
        vals.push(TX(g, x + 45, Y0 - 8, "", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
        TX(g, x + 45, Y0 + 26, bars[i][1], { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, 70, 470, "ILSVRC-2010 test, top-1", { "font-size": 15, fill: C.dim });
      TX(g, 580, 470, "ILSVRC-2012 test, top-5", { "font-size": 15, fill: C.dim });
      var win = TX(g, 640, 180, "", { "font-size": 26, "font-weight": 800, fill: C.orange });
      return {
        update: function (t) {
          var u = ease(t);
          for (i = 0; i < bars.length; i++) {
            var h = bars[i][0] * SCALE * clamp(u * 1.6 - i * 0.12, 0, 1);
            rects[i].setAttribute("height", h);
            rects[i].setAttribute("y", Y0 - h);
            vals[i].textContent = u > 0.5 + i * 0.08 ? bars[i][0] + "%" : "";
            vals[i].setAttribute("y", Y0 - h - 8);
          }
          win.textContent = u > 0.9 ? "-10.9 points" : "";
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
    TX(svg, 40, 54, "How AlexNet learned to see", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Augmentation, ReLU, dropout, two GPUs: one CNN on raw pixels won by 10.9 points.",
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