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

  /* ============ scene 1 - the problem: dense context is too expensive ============ */
  step("A road pixel should know about the sky above and buildings beside it — but non-local attention scores every pixel pair: 1411M memory, 108 GFLOPs.",
       "Sec 1 · the cost of full-image context", function (g) {
      var n = 8, cs = 17, gx = 90, gy = 132, gx2 = 590;
      TX(g, gx + n * cs / 2, 116, "NON-LOCAL: every pair", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.red, opacity: 0 });
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++)
        S("rect", { x: gx + c * cs, y: gy + r * cs, width: cs - 2, height: cs - 2, rx: 2, fill: C.red, "fill-opacity": 0.26, opacity: 0 }, g);
      S("rect", { x: gx + 4 * cs, y: gy + 4 * cs, width: cs - 2, height: cs - 2, rx: 2, fill: C.ink, opacity: 0 }, g);
      TX(g, gx + n * cs / 2, gy + n * cs + 30, "H×W weights · 108 GFLOPs · 1411M mem", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, gx2 + n * cs / 2, 116, "CRISS-CROSS: row + column", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 < n; c2++)
        S("rect", { x: gx2 + c2 * cs, y: gy + r2 * cs, width: cs - 2, height: cs - 2, rx: 2, fill: (r2 === 4 || c2 === 4) ? C.teal : C.grey, "fill-opacity": (r2 === 4 || c2 === 4) ? 0.4 : 0.15, opacity: 0 }, g);
      S("rect", { x: gx2 + 4 * cs, y: gy + 4 * cs, width: cs - 2, height: cs - 2, rx: 2, fill: C.ink, opacity: 0 }, g);
      TX(g, gx2 + n * cs / 2, gy + n * cs + 30, "H+W−1 weights · 16.5 GFLOPs · 127M mem", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 336, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 364, "Question: can every pixel see the whole image without paying for the whole attention matrix?", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 412, "Segmentation needs high resolution (769×769 crops), so O((HW)²) context is brutal —", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 432, "while cheap aggregators (pooling, ASPP) only see pooled or limited regions.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - the criss-cross attention module ============ */
  step("The module: project features to Q/K/V, score affinities on the cross only, softmax, aggregate — then add the residual.",
       "Sec 3.1 · Eqs. 1–2", function (g) {
      var ar = arrowFn([]);
      var boxes = [["Backbone", "features Φ", "2048 channels"], ["Project", "Q, K, V", "three 1×1 convs"], ["Affinity", "on the cross", "row ∪ column · Eq. 1"], ["Softmax", "then aggregate", "A·Φ summed · Eq. 2"], ["Residual", "H′ = agg + H", "context added back"]];
      for (var i = 0; i < 5; i++) {
        var bx = 40 + i * 180;
        S("rect", { x: bx, y: 150, width: 160, height: 92, rx: 10, fill: "#151c24", stroke: i === 2 ? C.teal : C.line, "stroke-opacity": i === 2 ? 0.7 : 1, opacity: 0 }, g);
        TX(g, bx + 80, 178, boxes[i][0], { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: i === 2 ? C.teal : C.ink, opacity: 0 });
        TX(g, bx + 80, 202, boxes[i][1], { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, bx + 80, 224, boxes[i][2], { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
        if (i < 4) ar(bx + 162, 196, bx + 178, 196, C.sub, g);
      }
      S("rect", { x: 40, y: 286, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.4, opacity: 0 }, g);
      TX(g, 480, 314, "d(i,u) = Q(i,u) · K(i,u)ᵀ — computed only for the H+W−1 pixels on the cross", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 366, "Softmax over the cross gives attention weights A; the aggregated context is", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 388, "the sum of A-weighted K/V over the cross, added to the pixel's own features.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 428, "Cost per pixel: H+W−1 instead of H×W — the sparsity is the whole point.", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - RCCA: two loops reach everywhere ============ */
  step("One cross only spreads context along that cross. Run the module twice (RCCA) and every pixel reaches every other pixel through an L-shaped path.",
       "Sec 3.2 · recurrent criss-cross attention", function (g) {
      var n = 8, cs = 20, gy = 140, gxA = 110, gxB = 560;
      TX(g, gxA + n * cs / 2, 124, "LOOP 1 — context on A's cross", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, gxB + n * cs / 2, 124, "LOOP 2 — A's cross sees B's cross", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
        var onA = (r === 2 || c === 2), onB = (r === 5 || c === 5);
        var fill = (onA && onB) ? C.purple : onA ? C.orange : onB ? C.teal : C.grey;
        var op = (onA || onB) ? 0.4 : 0.12;
        S("rect", { x: gxA + c * cs, y: gy + r * cs, width: cs - 2, height: cs - 2, rx: 2, fill: fill, "fill-opacity": op, opacity: 0 }, g);
        S("rect", { x: gxB + c * cs, y: gy + r * cs, width: cs - 2, height: cs - 2, rx: 2, fill: fill, "fill-opacity": op, opacity: 0 }, g);
      }
      S("rect", { x: gxA + 2 * cs, y: gy + 2 * cs, width: cs - 2, height: cs - 2, rx: 2, fill: C.ink, opacity: 0 }, g);
      S("rect", { x: gxB + 5 * cs, y: gy + 5 * cs, width: cs - 2, height: cs - 2, rx: 2, fill: C.ink, opacity: 0 }, g);
      TX(g, gxA + 2 * cs - 5, gy + 2 * cs + 15, "A", { "font-size": 13, "font-weight": 800, "text-anchor": "end", fill: C.ink, opacity: 0 });
      TX(g, gxB + 5 * cs + cs + 2, gy + 5 * cs + 15, "B", { "font-size": 13, "font-weight": 800, fill: C.ink, opacity: 0 });
      TX(g, gxA + n * cs + 40, gy + 60, "A gathers its", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, gxA + n * cs + 40, gy + 78, "street + avenue.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, gxB + n * cs + 30, gy + 60, "Loop 2 aggregates", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, gxB + n * cs + 30, gy + 78, "over A's updated", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, gxB + n * cs + 30, gy + 96, "cross → B's news", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, gxB + n * cs + 30, gy + 114, "reaches A.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      S("rect", { x: 40, y: 344, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 372, "Cityscapes val (ResNet-101): baseline 75.1 → R=1 78.0 → R=2 79.8 → R=3 80.2 mIoU", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 420, "Each loop adds only one module's cost (+8.3 GFLOPs / +53M memory per loop, Table 2).", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - efficiency: cheaper AND better than non-local ============ */
  step("Against a non-local block at R=2: RCCA is 6.5× cheaper in FLOPs and 11× cheaper in memory — and still 0.7 mIoU more accurate.",
       "Table 5 · ResNet-101, Cityscapes val", function (g) {
      var rows = [["GFLOPs", 108, 16.5, 4.6], ["GPU memory (M)", 1411, 127, 0.33]];
      for (var i = 0; i < 2; i++) {
        var y0 = 130 + i * 130;
        TX(g, 60, y0 - 8, rows[i][0] + "  (R=2 RCCA vs non-local)", { "font-size": 13, "font-weight": 700, fill: C.sub, opacity: 0 });
        var vals = [rows[i][1], rows[i][2]], cols = [C.red, C.teal], labs = ["non-local", "RCCA (R=2)"];
        for (var j = 0; j < 2; j++) {
          var by = y0 + j * 44;
          S("rect", { x: 200, y: by, width: vals[j] * rows[i][3], height: 30, rx: 4, fill: cols[j], "fill-opacity": 0.75, opacity: 0 }, g);
          TX(g, 190, by + 21, labs[j], { "font-size": 12.5, "text-anchor": "end", fill: C.sub, opacity: 0 });
          TX(g, 210 + vals[j] * rows[i][3], by + 21, String(vals[j]), { "font-size": 14, "font-weight": 800, fill: cols[j], opacity: 0 });
        }
      }
      S("rect", { x: 40, y: 400, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 428, "79.8 mIoU (RCCA) ≥ 79.1 (non-local) at ~85% fewer FLOPs — sparsity wins.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - results across five datasets ============ */
  step("State of the art on five benchmarks: Cityscapes 81.9, ADE20K 45.76, LIP 55.47, plus video (CamVid) and detection (COCO).",
       "Tables 1, 6, 7, 9", function (g) {
      var cards = [["81.9%", "Cityscapes test mIoU · beats DenseASPP 80.6", C.teal], ["45.76", "ADE20K val mIoU · beats EncNet 44.65", C.blue], ["55.47", "LIP val mIoU · beats CE2P 53.10", C.orange], ["79.1", "CamVid (video, T=5) · beats VideoGCRF", C.purple]];
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 50 + i * 222, y: 140, width: 204, height: 118, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 152 + i * 222, 194, cards[i][0], { "font-size": 27, "font-weight": 800, "text-anchor": "middle", fill: cards[i][2], opacity: 0 });
        TX(g, 152 + i * 222, 224, cards[i][1].split(" · ")[0], { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        TX(g, 152 + i * 222, 242, "· " + cards[i][1].split(" · ")[1], { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 40, y: 296, width: 880, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 324, "Also plugs into instance segmentation: +0.9/+1.1 AP box/mask on COCO Mask R-CNN.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 372, "One ResNet-101 backbone, output stride 8, 769×769 crops — a fair fight against every baseline.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 480, 394, "CCL (category consistent loss) adds +0.7 mIoU on top of plain RCCA by fighting over-smoothing.", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline ============ */
  step("Headline: one cross, run twice, sees the whole image — 81.9% mIoU on Cityscapes test at 1/11 the context cost.",
       "CCNet · ICCV 2019", function (g) {
      S("rect", { x: 40, y: 130, width: 880, height: 56, rx: 10, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 480, 166, "One cross, twice = full-image context.", { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      var lines = [["81.9% mIoU Cityscapes test", "ahead of DenseASPP 80.6, PSANet 80.1, DFN 79.3"], ["11× less memory, ~85% fewer FLOPs", "than a non-local block, yet more accurate"], ["Criss-cross pattern reused everywhere", "segmentation, parsing, pose, detection pipelines"]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 60, y: 216 + i * 66, width: 840, height: 54, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, 84, 240 + i * 66, lines[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
        TX(g, 84, 260 + i * 66, lines[i][1], { "font-size": 12.5, fill: C.sub, opacity: 0 });
      }
      TX(g, 480, 448, "Code: github.com/speedinghzl/CCNet · arXiv 1811.11721 (ICCV 2019; TPAMI 2020 journal version)", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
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
    TX(svg, 40, 54, "CCNet: Criss-Cross Attention for Semantic Segmentation", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zilong Huang, Xinggang Wang, Yunchao Wei, et al. · HUST · ICCV 2019", { "font-size": 17, fill: C.sub });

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