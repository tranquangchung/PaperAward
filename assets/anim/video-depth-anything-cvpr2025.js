/* video-depth-anything-cvpr2025 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/video-depth-anything-cvpr2025.js"></script>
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

  /* ============ scene 1 - frozen backbone + temporal head ============ */
  step("Depth Anything V2 stays frozen; four temporal attention layers inside the DPT head do the video work.",
        "Section 3.2 · Figure 2", function (g) {
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 44 + i * 34, y: 140, width: 28, height: 40, rx: 3, fill: C.blue, "fill-opacity": 0.5, stroke: C.blue, "stroke-opacity": 0.6, opacity: 0 }, g);
      }
      TX(g, 96, 200, "32-frame clip → batch dim", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      ar(148, 160, 190, 160, C.dim, g);
      S("rect", { x: 192, y: 128, width: 190, height: 64, rx: 9, fill: "#151c24", stroke: C.grey, "stroke-opacity": 0.9, opacity: 0 }, g);
      TX(g, 287, 152, "DAv2 encoder", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 287, 174, "FROZEN · ViT-L · 381.8M total", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      ar(384, 160, 426, 160, C.dim, g);
      S("rect", { x: 428, y: 116, width: 250, height: 88, rx: 9, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.7, opacity: 0 }, g);
      TX(g, 553, 140, "spatio-temporal head", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      for (var t = 0; t < 4; t++) {
        S("rect", { x: 448 + t * 54, y: 152, width: 46, height: 20, rx: 4, fill: C.teal, "fill-opacity": 0.35, stroke: C.teal, "stroke-opacity": 0.7, opacity: 0 }, g);
        TX(g, 471 + t * 54, 166, "T" + (t + 1), { "font-size": 10.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      }
      TX(g, 553, 192, "temporal SA + FFN · trained", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(680, 160, 722, 160, C.dim, g);
      S("rect", { x: 724, y: 128, width: 156, height: 64, rx: 9, fill: "#151c24", stroke: C.orange, "stroke-opacity": 0.7, opacity: 0 }, g);
      TX(g, 802, 152, "depth", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      TX(g, 802, 174, "per frame, stable", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var cards = [["730K", "video frames · GT depth", C.teal], ["0.62M", "unlabeled images · teacher labels", C.blue], ["head only", "everything else stays frozen", C.orange]];
      for (var c = 0; c < 3; c++) {
        var x = 44 + c * 296;
        S("rect", { x: x, y: 250, width: 276, height: 74, rx: 10, fill: "#151c24", stroke: cards[c][2], "stroke-opacity": 0.55, opacity: 0 }, g);
        TX(g, x + 138, 280, cards[c][0], { "font-size": 22, "font-weight": 800, "text-anchor": "middle", fill: cards[c][2], opacity: 0 });
        TX(g, x + 138, 306, cards[c][1], { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 44, y: 356, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 384, "Frozen backbone keeps single-image strength; the head adds time.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 472, 430, "Attention runs along frames only - pixel geometry is never mixed.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - temporal gradient matching ============ */
  step("TGM matches how each pixel's depth changes over time against ground truth - no optical flow.",
        "Equations 2-4 · Table 4", function (g) {
      TX(g, 60, 136, "PER-PIXEL DEPTH CHANGE, FRAME i → i+1", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      S("rect", { x: 60, y: 150, width: 90, height: 64, rx: 6, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.7, opacity: 0 }, g);
      TX(g, 105, 186, "d_i", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      S("rect", { x: 210, y: 150, width: 90, height: 64, rx: 6, fill: "#151c24", stroke: C.blue, "stroke-opacity": 0.7, opacity: 0 }, g);
      TX(g, 255, 186, "d_i+1", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      var ar = arrowFn([]);
      ar(152, 182, 208, 182, C.dim, g);
      TX(g, 180, 172, "Δd", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 60, y: 234, width: 90, height: 64, rx: 6, fill: "#151c24", stroke: C.grey, "stroke-opacity": 0.8, opacity: 0 }, g);
      TX(g, 105, 270, "g_i", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 210, y: 234, width: 90, height: 64, rx: 6, fill: "#151c24", stroke: C.grey, "stroke-opacity": 0.8, opacity: 0 }, g);
      TX(g, 255, 270, "g_i+1", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      ar(152, 266, 208, 266, C.dim, g);
      TX(g, 180, 256, "Δg", { "font-size": 12, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      S("rect", { x: 330, y: 176, width: 250, height: 96, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 455, 206, "L1( |Δd| − |Δg| )", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 455, 232, "mask where |Δg| ≥ 0.05", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 455, 252, "moving edges excluded", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 600, y: 150, width: 280, height: 148, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 740, 176, "TAE (lower = smoother)", { "font-size": 11.5, "font-weight": 700, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var taus = [["VideoAlign", 1.326, C.red], ["OPW+SSI", 0.918, C.orange], ["TGM+SSI", 0.767, C.teal], ["SE+SSI", 0.753, C.blue]];
      for (var b = 0; b < taus.length; b++) {
        var y = 190 + b * 26, w = taus[b][1] * 100;
        S("rect", { x: 700, y: y, width: w, height: 15, rx: 3, fill: taus[b][2], "fill-opacity": 0.75, opacity: 0 }, g);
        TX(g, 692, y + 12, taus[b][0], { "font-size": 10, "text-anchor": "end", fill: C.sub, opacity: 0 });
        TX(g, 700 + w + 6, y + 12, taus[b][1].toFixed(3), { "font-size": 10, "font-weight": 700, fill: taus[b][2], opacity: 0 });
      }
      S("rect", { x: 44, y: 330, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 358, "Static world: depth change should equal ground-truth change. Flow-free.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 472, 404, "TGM + SSI beats the flow-warping OPW loss and needs no flow model.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - clip building for super-long videos ============ */
  step("Super-long inference: 32-frame clips overlap by 8 and carry 2 key frames backward to anchor scale.",
        "Section 3.3 · Figure 3", function (g) {
      TX(g, 60, 136, "PREVIOUS CLIP · N = 32 FRAMES", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      for (var i = 0; i < 32; i++) {
        S("rect", { x: 60 + i * 12, y: 150, width: 10, height: 34, rx: 2, fill: C.blue, "fill-opacity": 0.45, stroke: C.blue, "stroke-opacity": 0.5, opacity: 0 }, g);
      }
      for (var k = 0; k < 2; k++) {
        S("rect", { x: 60 + (32 - 1 - k * 12) * 12, y: 144, width: 10, height: 46, rx: 2, fill: "none", stroke: C.purple, "stroke-width": 2, opacity: 0 }, g);
      }
      TX(g, 250, 208, "Tk = 2 key frames, every Δk = 12 backward", { "font-size": 11, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      S("rect", { x: 60, y: 240, width: 96, height: 34, rx: 2, fill: C.orange, "fill-opacity": 0.4, stroke: C.orange, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 108, 262, "overlap To = 8", { "font-size": 10.5, "text-anchor": "middle", fill: C.orange, opacity: 0 });
      for (var f = 0; f < 22; f++) {
        S("rect", { x: 156 + f * 12, y: 240, width: 10, height: 34, rx: 2, fill: C.teal, "fill-opacity": 0.45, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      }
      TX(g, 300, 296, "22 future frames", { "font-size": 11, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 108, 296, "blend w: 1 → 0", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var ar = arrowFn([]);
      ar(108, 238, 108, 186, C.purple, g);
      S("rect", { x: 480, y: 150, width: 400, height: 150, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 500, 178, "WHY KEY FRAMES?", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      S("rect", { x: 500, y: 192, width: 360, height: 40, rx: 6, fill: C.red, "fill-opacity": 0.12, stroke: C.red, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 680, 217, "Overlap alignment: scale drifts at 4m04s (7320 frames)", { "font-size": 11.5, "text-anchor": "middle", fill: C.red, opacity: 0 });
      S("rect", { x: 500, y: 242, width: 360, height: 40, rx: 6, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 680, 267, "OI + key frames: scale holds end to end", { "font-size": 11.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      S("rect", { x: 44, y: 330, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 358, "Fixed 32-frame context bounds memory; overlap hides seams; keys stop drift.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 472, 404, "Window 32 wins the ablation: window 48 adds cost, not accuracy.", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 4 - zero-shot leaderboard ============ */
  step("Zero-shot video depth: VDA-L leads four of five benchmarks with the lowest temporal error.",
        "Table 1", function (g) {
      TX(g, 60, 136, "TAE ON 170-FRAME SCANNET CLIPS (LOWER IS BETTER)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var rows = [["DAv2-L", 1.140, C.grey], ["ChronoDepth", 1.022, C.blue], ["DepthAnyVideo", 0.967, C.blue], ["VDA-S", 0.703, C.teal], ["DepthCrafter", 0.639, C.orange], ["VDA-L", 0.570, C.teal]];
      for (var i = 0; i < rows.length; i++) {
        var y = 156 + i * 40, w = rows[i][1] * 330;
        S("rect", { x: 210, y: y, width: w, height: 22, rx: 4, fill: rows[i][2], "fill-opacity": 0.7, opacity: 0 }, g);
        TX(g, 200, y + 16, rows[i][0], { "font-size": 12, "text-anchor": "end", fill: C.sub, opacity: 0 });
        TX(g, 210 + w + 8, y + 16, rows[i][1].toFixed(3), { "font-size": 11.5, "font-weight": 700, fill: rows[i][2], opacity: 0 });
      }
      S("rect", { x: 640, y: 150, width: 240, height: 150, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 760, 190, "1.7", { "font-size": 40, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 760, 216, "mean δ1 rank (vs 5.5 DAv2-L)", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 760, 244, "KITTI δ1 0.944 vs 0.815", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 760, 268, "NYUv2 δ1 0.971", { "font-size": 12, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      S("rect", { x: 44, y: 408, width: 856, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.13, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 472, 436, "Image depth barely moves: KITTI 0.075 AbsRel vs 0.074 for DAv2-L.", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - headline: fast + long ============ */
  step("One model, both extremes: 9.1 ms per frame small, and a 196-second video kept consistent.",
        "Table 3 · Figure 1", function (g) {
      TX(g, 200, 136, "A100 LATENCY PER FRAME AT 518×518 (MS, LOWER BETTER)", { "font-size": 11.5, "font-weight": 700, fill: C.dim, opacity: 0 });
      var lat = [["DepthCrafter", 910, C.red], ["ChronoDepth", 506, C.orange], ["NVDS", 204, C.grey], ["DepthAnyVideo", 159, C.blue], ["VDA-L", 67, C.blue], ["DAv2-L", 60, C.grey], ["VDA-S", 9.1, C.teal]];
      for (var i = 0; i < lat.length; i++) {
        var y = 154 + i * 36, w = lat[i][1] * 0.62;
        S("rect", { x: 210, y: y, width: w, height: 20, rx: 4, fill: lat[i][2], "fill-opacity": 0.7, opacity: 0 }, g);
        TX(g, 200, y + 15, lat[i][0], { "font-size": 11.5, "text-anchor": "end", fill: C.sub, opacity: 0 });
        TX(g, 210 + w + 8, y + 15, (lat[i][1] % 1 === 0 ? lat[i][1] : lat[i][1].toFixed(1)) + " ms", { "font-size": 11, "font-weight": 700, fill: lat[i][2], opacity: 0 });
      }
      S("rect", { x: 44, y: 416, width: 856, height: 48, rx: 8, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, "stroke-opacity": 0.6, opacity: 0 }, g);
      TX(g, 472, 446, "196-second, 4690-frame depth · TAE 0.570 · VDA-S real-time at 30+ FPS", { "font-size": 15, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      return { update: fadeAll(g) };
    });
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Video Depth Anything: Consistent Depth for Super-Long Videos", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Sili Chen, Hengkai Guo, Shengnan Zhu, et al. · ByteDance · CVPR 2025", { "font-size": 17, fill: C.sub });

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