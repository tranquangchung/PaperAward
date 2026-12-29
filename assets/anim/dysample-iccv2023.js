/* osworld-neurips2024 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/osworld-neurips2024.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: content-aware upsampling is expensive ============ */
  step("Every segmentation or detection backbone upsamples feature maps. Bilinear is free but content-blind; kernel-based dynamic upsamplers adapt — at a latency price.",
       "Sec 1 · the upsampler dilemma", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 130, width: 250, height: 110, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 165, 162, "Fixed upsamplers", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 165, 188, "bilinear · deconv · pixel shuffle", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 165, 212, "cheap — but blur edges, checkerboards", { "font-size": 11.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      S("rect", { x: 40, y: 260, width: 250, height: 110, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 165, 292, "Dynamic upsamplers", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 165, 318, "CARAFE · FADE · SAPA", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 165, 342, "content-aware kernels — heavy", { "font-size": 11.5, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      var bars = [["bilinear", 1.6, C.teal], ["CARAFE", 12.6, C.blue], ["FADE", 22.9, C.purple], ["SAPA-B", 27.8, C.red]];
      TX(g, 640, 128, "latency, ×2 on 256×120×120 map (ms)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var i = 0; i < 4; i++) {
        var by = 150 + i * 58;
        TX(g, 470, by + 16, bars[i][0], { "font-size": 12.5, fill: C.sub, "text-anchor": "end", opacity: 0 });
        var w = Math.max(6, bars[i][1] / 27.8 * 340);
        S("rect", { x: 480, y: by, width: w, height: 24, rx: 5, fill: bars[i][2], "fill-opacity": 0.75, opacity: 0 }, g);
        TX(g, 480 + w + 10, by + 16, bars[i][1] + " ms", { "font-size": 12, "font-weight": 700, fill: bars[i][2], opacity: 0 });
      }
      ar(292, 185, 400, 185, C.dim, g);
      ar(292, 315, 400, 245, C.dim, g);
      S("rect", { x: 340, y: 392, width: 580, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 630, 420, "Can upsampling stay content-aware — at near-bilinear cost?", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - the idea: upsampling = point re-sampling ============ */
  step("The re-framing: don't build kernels. Predict where each output point should sample from, add those offsets to the bilinear grid, and let grid_sample do the work.",
       "Sec 3.1 · Eq. (1)–(3)", function (g) {
      var ar = arrowFn([]);
      var steps = [["X", "input feature", "C × H × W", C.blue], ["linear", "one projection", "C → 2s² channels", C.teal], ["pixel shuffle", "reshape", "2s² ch → 2 × sH × sW", C.teal], ["S = G + O", "grid + offsets", "sampling set", C.orange], ["grid_sample", "PyTorch built-in", "bilinear re-sample", C.teal], ["X′", "upsampled", "C × sH × sW", C.blue]];
      for (var i = 0; i < 6; i++) {
        var bx = 30 + (i % 3) * 320, by = 120 + Math.floor(i / 3) * 150;
        S("rect", { x: bx, y: by, width: 280, height: 96, rx: 10, fill: "#151c24", stroke: steps[i][3], "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, bx + 140, by + 30, steps[i][0], { "font-size": 15.5, "font-weight": 800, "text-anchor": "middle", fill: steps[i][3], opacity: 0 });
        TX(g, bx + 140, by + 54, steps[i][1], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, bx + 140, by + 76, steps[i][2], { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      ar(310, 168, 348, 168, C.sub, g); ar(630, 168, 668, 168, C.sub, g);
      ar(810, 216, 810, 258, C.sub, g);
      ar(668, 306, 630, 306, C.sub, g); ar(348, 306, 310, 306, C.sub, g);
      TX(g, 480, 452, "X′ = grid_sample(X, S)   —   no dynamic convolution, no CUDA package, no guidance features", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - static scope factor: stop points from overlapping ============ */
  step("Naive offsets are unconstrained, so neighboring sampling points pile onto the same pixels and blur boundaries. Scaling offsets by 0.25 — the overlap/non-overlap marginal — fixes it.",
       "Sec 3.2 · Eq. (4)", function (g) {
      var ar = arrowFn([]);
      S("rect", { x: 40, y: 130, width: 400, height: 190, rx: 10, fill: "#151c24", stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 240, 160, "Naive: O = linear(X)", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.red, opacity: 0 });
      for (var i = 0; i < 6; i++) {
        ar(90 + i * 12, 300, 190 + i * 6, 210, C.red, g);
      }
      TX(g, 330, 250, "points overlap", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 330, 272, "→ boundary artifacts", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 330, 294, "→ errors grow per stage", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      S("rect", { x: 520, y: 130, width: 400, height: 190, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 720, 160, "Static scope: O = 0.25 · linear(X)", { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      for (var j = 0; j < 6; j++) {
        ar(570 + j * 60, 300, 570 + j * 60 + 4, 210, C.teal, g);
      }
      TX(g, 720, 250, "orderly local walk", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 356, width: 880, height: 80, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 250, 388, "SegFormer-B1 · ADE20K", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 250, 416, "41.9 → 42.4 mIoU", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 710, 388, "Faster R-CNN · COCO", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 710, 416, "37.9 → 38.3 AP", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 470, "Hard tanh clamp on [−0.25, 0.25] tried too: worse — the soft cap keeps representation power.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - dynamic scope + grouping: every tweak compounds ============ */
  step("Two more tweaks: a per-point scope 0.5·σ(linear₁(X))·linear₂(X) lets each position choose its freedom, and g = 4 channel groups give each group its own offsets.",
       "Sec 3.2 · Eq. (5) · Fig. 5", function (g) {
      var ar = arrowFn([]);
      var chain = [["naive", "41.9", C.dim], ["+ static ×0.25", "42.4", C.blue], ["+ groups g=4", "43.2", C.purple], ["+ dynamic scope", "43.3", C.teal]];
      TX(g, 480, 122, "mIoU, SegFormer-B1 on ADE20K — cumulative ablation", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var i = 0; i < 4; i++) {
        var bx = 40 + i * 235;
        var h = 40 + (parseFloat(chain[i][1]) - 41) * 60;
        S("rect", { x: bx + 40, y: 380 - h, width: 150, height: h, rx: 8, fill: chain[i][2], "fill-opacity": 0.65, opacity: 0 }, g);
        TX(g, bx + 115, 364 - h, chain[i][1], { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: chain[i][2], opacity: 0 });
        TX(g, bx + 115, 402, chain[i][0], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 3) ar(bx + 195, 350, bx + 235, 350, C.dim, g);
      }
      TX(g, 480, 448, "38.7 AP on COCO-style detection at the last bar — each bar adds exactly one tweak.", { "font-size": 13, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - efficiency: accuracy at a whisper ============ */
  step("On SegFormer-B1 the whole DySample family beats bilinear by ~2 mIoU while adding a fraction of CARAFE's parameters — DySample-S+ tops them at +12.3K params.",
       "Table 4 · Fig. 8", function (g) {
      var rows = [["bilinear", 41.68, "15.9 GFLOPs", "1.6 ms", C.dim], ["CARAFE", 42.82, "+0.4M params", "12.6 ms", C.blue], ["SAPA-B", 43.20, "+0.1M params", "27.8 ms", C.purple], ["DySample-S+", 43.58, "+12.3K params", "7.6 ms", C.teal]];
      TX(g, 480, 120, "SegFormer-B1 · ADE20K — mIoU vs cost over bilinear", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var i = 0; i < 4; i++) {
        var by = 150 + i * 72;
        var w = (rows[i][1] - 41) / 3 * 480;
        S("rect", { x: 320, y: by, width: Math.max(30, w), height: 30, rx: 6, fill: rows[i][4], "fill-opacity": i === 3 ? 0.85 : 0.55, opacity: 0 }, g);
        TX(g, 220, by + 20, rows[i][0], { "font-size": 13.5, "font-weight": 700, fill: rows[i][4], "text-anchor": "end", opacity: 0 });
        TX(g, 320 + Math.max(30, w) + 12, by + 20, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 800, fill: rows[i][4], opacity: 0 });
        TX(g, 320, by + 48, rows[i][2] + " · " + rows[i][3], { "font-size": 11.5, fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 40, y: 440, width: 880, height: 42, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 466, "Top mIoU of this group — for only +12.3K params at 7.6 ms", { "font-size": 13.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline ============ */
  step("On MaskFormer-SwinB the gain over CARAFE is 46% larger — with 3% of its parameters. Upsampling by learning to sample.",
       "Table 5 · Fig. 1", function (g) {
      var bars = [["Nearest", 52.70, C.dim], ["CARAFE", 53.53, C.blue], ["DySample-S+", 53.91, C.teal]];
      TX(g, 480, 130, "MaskFormer · ADE20K · mIoU", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var i = 0; i < 3; i++) {
        var by = 170 + i * 76;
        var w = (bars[i][1] - 51) / 4 * 620;
        S("rect", { x: 280, y: by, width: Math.max(40, w), height: 36, rx: 7, fill: bars[i][2], "fill-opacity": i === 2 ? 0.85 : 0.55, opacity: 0 }, g);
        TX(g, 170, by + 23, bars[i][0], { "font-size": 14, "font-weight": 700, fill: bars[i][2], "text-anchor": "end", opacity: 0 });
        TX(g, 280 + Math.max(40, w) + 14, by + 23, bars[i][1].toFixed(2), { "font-size": 16, "font-weight": 800, fill: bars[i][2], opacity: 0 });
      }
      TX(g, 480, 428, "Learning to upsample by learning to sample.", { "font-size": 24, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 460, "52.70 → 53.91 mIoU (+1.21 over Nearest, +0.38 over CARAFE) at 3% of CARAFE's parameters", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Learning to Upsample by Learning to Sample", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wenze Liu, Hao Lu, Hongtao Fu, Zhiguo Cao · HUST · ICCV 2023", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();