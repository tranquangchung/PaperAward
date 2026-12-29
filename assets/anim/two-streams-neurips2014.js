// Two-Stream Convolutional Networks for Action Recognition in Videos (Simonyan & Zisserman — NeurIPS 2014).
// Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
// Usage: PaperAnim.mount(document.getElementById("stage"))
// Optional: append ?step=N to the page URL to jump to scene N (1-indexed).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) { var n = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function TX(parent, x, y, str, attrs) { var a = { x: x, y: y, fill: C.sub, "font-size": 16 }; if (attrs) for (var k in attrs) a[k] = attrs[k]; var n = S("text", a, parent); n.textContent = str; return n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };
  var TITLE = "Two-stream CNNs for action recognition";
  var SUBTITLE = "Simonyan & Zisserman (NeurIPS 2014): frames see appearance, stacked flow sees motion.";
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // small arrow helper: line + head
  function arrow(g, x1, y1, x2, y2, col, w) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 3 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), hl = 9;
    var p1 = [x2 - hl * Math.cos(ang - 0.45), y2 - hl * Math.sin(ang - 0.45)];
    var p2 = [x2 - hl * Math.cos(ang + 0.45), y2 - hl * Math.sin(ang + 0.45)];
    var hd = S("polygon", { points: x2 + "," + y2 + " " + p1[0] + "," + p1[1] + " " + p2[0] + "," + p2[1], fill: col }, g);
    return [ln, hd];
  }

  // film-strip frame with simple "person + racket" content
  function frameBox(g, x, y, w, h, label) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, g);
    // ground
    S("line", { x1: x + 4, y1: y + h - 10, x2: x + w - 4, y2: y + h - 10, stroke: C.dim, "stroke-width": 1.5 }, g);
    return { rect: S("rect", { x: 0, y: 0, width: 0, height: 0, fill: "none" }, g), tx: TX(g, x + w / 2, y + h + 20, label, { "font-size": 13, "text-anchor": "middle", fill: C.dim }) };
  }

  // ── Scene 1 — Two eyes on the same video ─────────────────────────────────
  step("Two streams watch the same clip: the spatial stream classifies a single frame; the temporal stream classifies stacked optical flow.",
    "Video = appearance (what) + motion (how it moves). Each stream is a ConvNet; late fusion averages their scores.",
    function (g) {
      var clip = S("g", {}, g);
      TX(clip, 60, 130, "VIDEO CLIP", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var frames = [];
      for (var i = 0; i < 3; i++) frames.push(frameBox(clip, 60 + i * 46, 142, 40, 52, ""));
      // split lines
      var splitA = arrow(g, 220, 168, 330, 128, C.blue, 3);
      var splitB = arrow(g, 220, 186, 330, 300, C.orange, 3);
      // spatial stream
      var sG = S("g", {}, g);
      frameBox(sG, 340, 96, 74, 66, "");
      TX(sG, 377, 184, "single frame", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 440, y: 104, width: 120, height: 50, rx: 8, fill: "#12233b", stroke: C.blue, "stroke-width": 2 }, sG);
      TX(sG, 500, 126, "Spatial ConvNet", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 });
      TX(sG, 500, 144, "AlexNet-style", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      arrow(sG, 414, 128, 436, 128, C.blue, 3);
      var sScore = TX(sG, 600, 136, "golf 0.20", { "font-size": 14, fill: C.sub });
      arrow(sG, 562, 128, 592, 128, C.blue, 3);
      // temporal stream
      var tG = S("g", {}, g);
      S("rect", { x: 340, y: 268, width: 74, height: 66, rx: 4, fill: "#241d2e", stroke: C.line, "stroke-width": 1.5 }, tG);
      TX(tG, 377, 352, "stacked flow", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      for (var k = 0; k < 4; k++) arrow(tG, 352 + k * 14, 316 - k * 4, 362 + k * 14, 306 - k * 4, C.orange, 2);
      S("rect", { x: 440, y: 276, width: 120, height: 50, rx: 8, fill: "#2a1f10", stroke: C.orange, "stroke-width": 2 }, tG);
      TX(tG, 500, 298, "Temporal ConvNet", { "font-size": 14, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      TX(tG, 500, 316, "on optical flow", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      arrow(tG, 414, 300, 436, 300, C.orange, 3);
      var tScore = TX(tG, 600, 308, "golf 0.35", { "font-size": 14, fill: C.sub });
      arrow(tG, 562, 300, 592, 300, C.orange, 3);
      // fusion
      var fA = arrow(g, 640, 140, 730, 208, C.sub, 2.5);
      var fB = arrow(g, 640, 300, 730, 234, C.sub, 2.5);
      S("circle", { cx: 760, cy: 221, r: 26, fill: "#101a24", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 760, 227, "avg", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      var verdict = TX(g, 800, 227, "→ golf", { "font-size": 18, fill: C.teal, "font-weight": 700 });
      var hl = TX(g, 60, 430, "Neither stream alone is enough — each sees half the story.", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      return { update: function (t) {
        var p = ease(t);
        clip.setAttribute("opacity", clamp(t * 4, 0, 1));
        splitA.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.15) * 5, 0, 1)); });
        splitB.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.2) * 5, 0, 1)); });
        sG.setAttribute("opacity", clamp((t - 0.3) * 4, 0, 1));
        sScore.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
        tG.setAttribute("opacity", clamp((t - 0.4) * 4, 0, 1));
        tScore.setAttribute("opacity", clamp((t - 0.62) * 4, 0, 1));
        fA.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.72) * 4, 0, 1)); });
        fB.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.76) * 4, 0, 1)); });
        verdict.setAttribute("opacity", clamp((t - 0.86) * 6, 0, 1));
        hl.setAttribute("opacity", clamp((t - 0.9) * 6, 0, 1));
      } };
    });

  // ── Scene 2 — Pixels become flow, flow becomes tiny files ────────────────
  step("Optical flow gives the displacement of every pixel between frames; JPEG-encoding the flow shrinks training data ~55×.",
    "GPU OpenCV computes flow at ~0.06 s/frame-pair; 1.5 TB of raw flows becomes 27 GB of JPEGs.",
    function (g) {
      // left: two frames with displacement arrows
      TX(g, 70, 130, "two frames", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var fa = frameBox(g, 70, 146, 84, 64, "frame t");
      var fb = frameBox(g, 200, 146, 84, 64, "frame t+1");
      var arrows = [];
      for (var k = 0; k < 3; k++) arrows.push(arrow(g, 112 + k * 22, 178 - k * 8, 112 + k * 22 + 52, 178 - k * 8, C.orange, 2.5));
      // middle: flow field cells
      var mid = S("g", {}, g);
      TX(mid, 350, 130, "displacement field d", { "font-size": 14, "font-weight": 700, fill: C.ink });
      S("rect", { x: 350, y: 146, width: 150, height: 96, rx: 6, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, mid);
      var cells = [];
      for (var i = 0; i < 5; i++) for (var j = 0; j < 7; j++) {
        cells.push(arrow(mid, 362 + j * 20, 162 + i * 16, 362 + j * 20 + 10, 158 + i * 16, C.teal, 1.5));
      }
      arrow(g, 300, 186, 344, 186, C.sub, 2.5);
      // right: compression
      var right = S("g", {}, g);
      TX(right, 590, 130, "storage", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var raw = S("rect", { x: 590, y: 146, width: 130, height: 22, rx: 4, fill: C.red }, right);
      var rawTx = TX(right, 730, 162, "1.5 TB raw", { "font-size": 14, fill: C.sub });
      var jpg = S("rect", { x: 590, y: 178, width: 130, height: 22, rx: 4, fill: C.teal }, right);
      var jpgTx = TX(right, 730, 194, "27 GB JPEG", { "font-size": 14, fill: C.sub });
      arrow(right, 655, 170, 655, 176, C.sub, 2);
      var speed = TX(right, 590, 240, "≈0.06 s / frame-pair on GPU (OpenCV)", { "font-size": 14, fill: C.dim });
      var bi = TX(g, 70, 300, "Bi-directional flow: forward d_t and backward flow stacked into one input volume.", { "font-size": 15, fill: C.sub });
      var note = TX(g, 70, 330, "Stacking L=10 flow frames gives 20 channels (x,y per frame); the ConvNet input looks like a 2-channel image.", { "font-size": 15, fill: C.sub });
      return { update: function (t) {
        fa.tx.setAttribute("opacity", clamp(t * 5, 0, 1));
        arrows.forEach(function (pair, i2) { pair.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.15 - i2 * 0.05) * 6, 0, 1)); }); });
        cells.forEach(function (pair, i2) { pair.forEach(function (n) { n.setAttribute("opacity", clamp((t - 0.35 - (i2 % 10) * 0.01) * 6, 0, 1)); }); });
        right.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
        var w = ease(clamp((t - 0.6) / 0.25, 0, 1));
        jpg.setAttribute("width", lerp(130, 26, w));
        raw.setAttribute("opacity", lerp(1, 0.35, w));
        rawTx.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
        jpgTx.setAttribute("opacity", clamp((t - 0.85) * 5, 0, 1));
        speed.setAttribute("opacity", clamp((t - 0.88) * 6, 0, 1));
        bi.setAttribute("opacity", clamp((t - 0.4) * 4, 0, 1));
        note.setAttribute("opacity", clamp((t - 0.5) * 4, 0, 1));
      } };
    });

  // ── Scene 3 — How many flow frames to stack? ─────────────────────────────
  step("More stacked flow frames help a lot at first, then plateau: L=1 → 73.9%, L=5 → 80.4%, L=10 → 81.0% on UCF-101 split 1 (Table 1b).",
    "Table 1b (UCF-101 split 3): stacking flow frames is the temporal stream's single biggest win.",
    function (g) {
      TX(g, 70, 130, "flow frames stacked (L)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var configs = [
        { L: 1, acc: "73.9%", bars: 2, note: "single flow pair" },
        { L: 5, acc: "80.4%", bars: 7, note: "multi-frame stack" },
        { L: 10, acc: "81.0%", bars: 12, note: "20 channels, bi-dir" }
      ];
      var groups = [];
      configs.forEach(function (cfg, gi) {
        var x0 = 90 + gi * 280, gg = S("g", {}, g);
        for (var i = 0; i < cfg.bars; i++) {
          S("rect", { x: x0 + (i % 4) * 26, y: 150 + Math.floor(i / 4) * 26, width: 22, height: 22, rx: 3, fill: "#2a1f10", stroke: C.orange, "stroke-width": 1.5 }, gg);
          S("line", { x1: x0 + 4 + (i % 4) * 26, y1: 168 + Math.floor(i / 4) * 26, x2: x0 + 18 + (i % 4) * 26, y2: 156 + Math.floor(i / 4) * 26, stroke: C.orange, "stroke-width": 2 }, gg);
        }
        TX(gg, x0 + 52, 146, "L=" + cfg.L, { "font-size": 16, "font-weight": 700, fill: C.orange });
        TX(gg, x0, 270, cfg.note, { "font-size": 13, fill: C.dim });
        var acc = TX(gg, x0, 246, cfg.acc, { "font-size": 22, "font-weight": 800, fill: C.teal });
        groups.push({ gg: gg, acc: acc });
      });
      // trend line
      var trend = S("polyline", { points: "120,320 400,300 680,296", fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      TX(g, 700, 302, "diminishing returns", { "font-size": 13, fill: C.dim });
      var hl = TX(g, 70, 400, "One flow frame misses most of the motion; ten frames capture the whole swing.", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      return { update: function (t) {
        groups.forEach(function (o, gi) {
          var p = ease(clamp((t - gi * 0.22) / 0.2, 0, 1));
          o.gg.setAttribute("opacity", p);
          o.acc.setAttribute("opacity", ease(clamp((t - gi * 0.22 - 0.12) / 0.15, 0, 1)));
        });
        trend.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        hl.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
      } };
    });

  // ── Scene 4 — Fusion fixes each stream's mistake ─────────────────────────
  step("Each stream is confidently wrong in different ways; averaging their scores lets the confident-but-right stream win.",
    "Late fusion of L2-normalised scores (or an SVM on them) beat a jointly-trained FC layer, which over-fitted.",
    function (g) {
      var classes = [
        { name: "golf", sp: 0.20, te: 0.55, col: C.teal },
        { name: "tennis", sp: 0.45, te: 0.25, col: C.blue },
        { name: "hammering", sp: 0.35, te: 0.20, col: C.purple }
      ];
      TX(g, 90, 136, "spatial stream", { "font-size": 15, "font-weight": 700, fill: C.blue });
      TX(g, 390, 136, "temporal stream", { "font-size": 15, "font-weight": 700, fill: C.orange });
      TX(g, 690, 136, "average (late fusion)", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var rows = [];
      classes.forEach(function (cl, ci) {
        var y = 170 + ci * 78, row = {};
        TX(g, 82, y + 22, cl.name, { "font-size": 15, fill: C.ink, "text-anchor": "end" });
        row.sp = S("rect", { x: 90, y: y, width: 0, height: 34, rx: 4, fill: C.blue, opacity: 0.9 }, g);
        row.spTx = TX(g, 96 + cl.sp * 380, y + 22, cl.sp.toFixed(2), { "font-size": 14, fill: C.ink });
        row.te = S("rect", { x: 390, y: y, width: 0, height: 34, rx: 4, fill: C.orange, opacity: 0.9 }, g);
        row.teTx = TX(g, 396 + cl.te * 380, y + 22, cl.te.toFixed(2), { "font-size": 14, fill: C.ink });
        var avg = (cl.sp + cl.te) / 2;
        row.avg = S("rect", { x: 690, y: y, width: 0, height: 34, rx: 4, fill: cl.col, opacity: 0.95 }, g);
        row.avgTx = TX(g, 696 + avg * 380, y + 22, avg.toFixed(3), { "font-size": 14, fill: C.ink });
        rows.push(row);
      });
      var winner = TX(g, 920, 415, "→ golf wins: 0.375 vs tennis 0.350", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      var why = TX(g, 40, 455, "Spatial says tennis (court, rackets). Flow says golf (slow full swing). Motion breaks the tie.", { "font-size": 15, fill: C.sub });
      return { update: function (t) {
        rows.forEach(function (r, ri) {
          var p = ease(clamp((t - ri * 0.1) / 0.18, 0, 1));
          r.sp.setAttribute("width", lerp(0, classes[ri].sp * 380, ease(clamp((t - ri * 0.1) / 0.15, 0, 1))));
          r.te.setAttribute("width", lerp(0, classes[ri].te * 380, ease(clamp((t - ri * 0.1 - 0.03) / 0.15, 0, 1))));
          r.avg.setAttribute("width", lerp(0, ((classes[ri].sp + classes[ri].te) / 2) * 380, ease(clamp((t - 0.5 - ri * 0.06) / 0.18, 0, 1))));
          r.spTx.setAttribute("opacity", clamp((t - ri * 0.1 - 0.1) * 6, 0, 1));
          r.teTx.setAttribute("opacity", clamp((t - ri * 0.1 - 0.13) * 6, 0, 1));
          r.avgTx.setAttribute("opacity", clamp((t - 0.55 - ri * 0.06) * 6, 0, 1));
        });
        winner.setAttribute("opacity", clamp((t - 0.8) * 6, 0, 1));
        why.setAttribute("opacity", clamp((t - 0.85) * 6, 0, 1));
      } };
    });

  // ── Scene 5 — Headline: Table 4 on UCF-101 ───────────────────────────────
  step("Mean accuracy over 3 splits of UCF-101: the two-stream model with SVM fusion reaches 88.0%.",
    "Table 4: two-stream (SVM fusion) 88.0% vs IDT with higher-dimensional encodings 87.9% on UCF-101.",
    function (g) {
      TX(g, 70, 132, "UCF-101, mean over 3 splits (%)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var bars = [
        { name: "Slow fusion", v: 65.4, col: C.dim },
        { name: "Spatial only", v: 73.0, col: C.blue },
        { name: "Temporal only", v: 83.7, col: C.orange },
        { name: "Two-stream (avg)", v: 86.9, col: C.purple },
        { name: "Two-stream (SVM)", v: 88.0, col: C.teal }
      ];
      var x0 = 240, bw = 560, bh = 40, yTop = 158;
      var els = [];
      bars.forEach(function (b, i) {
        var y = yTop + i * 58;
        TX(g, 60, y + 26, b.name, { "font-size": 15, fill: C.ink });
        var r = S("rect", { x: x0, y: y, width: 0, height: bh, rx: 5, fill: b.col }, g);
        var v = TX(g, x0 + 12, y + 26, "", { "font-size": 16, "font-weight": 800, fill: C.bg });
        var vOut = TX(g, x0 + 10, y + 26, b.v.toFixed(1), { "font-size": 16, "font-weight": 800, fill: b.col });
        els.push({ r: r, v: v, vOut: vOut, b: b, i: i });
      });
      S("line", { x1: x0, y1: yTop - 8, x2: x0, y2: yTop + 5 * 58 - 18 + 8, stroke: C.line, "stroke-width": 1.5 }, g);
      var hl = TX(g, 70, 462, "Appearance + motion + a late fusion: 2014's recipe that defined video recognition for years.", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      return { update: function (t) {
        els.forEach(function (o) {
          var p = ease(clamp((t - o.i * 0.13) / 0.2, 0, 1));
          var w = bw * (o.b.v / 100) * p;
          o.r.setAttribute("width", w);
          o.v.textContent = p > 0.5 ? o.b.v.toFixed(1) + "%" : "";
          o.v.setAttribute("x", x0 + 12);
          o.vOut.setAttribute("opacity", 0);
          o.v.setAttribute("opacity", p > 0.5 ? 1 : 0);
          if (w < 70) { o.v.setAttribute("fill", C.ink); o.v.setAttribute("x", x0 + w + 8); }
          else { o.v.setAttribute("fill", C.bg); }
        });
        hl.setAttribute("opacity", clamp((t - 0.82) * 6, 0, 1));
      } };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) { var b = document.createElement("button"); b.textContent = label; b.title = title; b.className = cls; bar.appendChild(b); return b; }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);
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
      var dt = ts - last;
      last = ts;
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
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  var DUR = 2600, HOLD = 500;
  window.PaperAnim = { mount: mount };
})();