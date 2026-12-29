(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function rnd(i, phase) { return ((i * 37 + phase * 91 + 13) * 2654435761 % 997) / 997; }

  /* Scene 1 — dark image into DCE-Net */
  step(
    "A low-light image enters a tiny CNN: 7 convolution layers, no down-sampling, no batch norm. Just 79,416 parameters.",
    "DCE-Net stays at full resolution — every pixel keeps its own curve.",
    function (g) {
      var img = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 150, width: 200, height: 200, rx: 8, fill: "#060a10", stroke: C.line }, img);
      var k, r, n = 0;
      for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
        var v = Math.floor(8 + rnd(n, 3) * 26);
        S("rect", { x: 64 + x * 24, y: 154 + y * 24, width: 22, height: 22, rx: 3,
          fill: "rgb(" + v + "," + Math.floor(v * 1.1) + "," + Math.floor(v * 1.35) + ")" }, img);
        n++;
      }
      TX(img, 160, 385, "low-light input", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var arrow = S("g", { opacity: 0 }, g);
      S("line", { x1: 285, y1: 250, x2: 360, y2: 250, stroke: C.teal, "stroke-width": 4 }, arrow);
      S("path", { d: "M360,250 l-16,-8 v16 z", fill: C.teal }, arrow);
      TX(arrow, 322, 232, "I", { "text-anchor": "middle", fill: C.teal, "font-size": 22, "font-weight": 700 });
      var net = S("g", { opacity: 0 }, g);
      var boxes = [];
      for (var i = 0; i < 7; i++) {
        var b = S("g", {}, net);
        var h = 120 + i * 8;
        var yy = 250 - h / 2;
        S("rect", { x: 380 + i * 66, y: yy, width: 52, height: h, rx: 8, fill: C.blue, "fill-opacity": 0.16, stroke: C.blue, "stroke-width": 2 }, b);
        TX(b, 380 + i * 66 + 26, yy - 14, String(i + 1), { "text-anchor": "middle", fill: C.blue, "font-size": 16, "font-weight": 700 });
        boxes.push(b);
      }
      TX(net, 605, 124, "7 convolution layers", { fill: C.sub, "font-size": 16, "text-anchor": "middle" });
      TX(net, 605, 148, "32 kernels ×3×3, stride 1", { fill: C.dim, "font-size": 15, "text-anchor": "middle" });
      var note = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 350, width: 500, height: 66, rx: 10, fill: C.line, "fill-opacity": 0.5 }, note);
      TX(note, 630, 378, "no down-sampling, no batch norm, no skip", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(note, 630, 402, "ReLU activations · symmetrical concatenation", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return function (t) {
        img.setAttribute("opacity", ease(clamp(t * 2.4, 0, 1)));
        arrow.setAttribute("opacity", ease(clamp(t * 2.2 - 0.5, 0, 1)));
        var e = ease(clamp(t * 1.8 - 0.7, 0, 1));
        net.setAttribute("opacity", e);
        note.setAttribute("opacity", e);
      };
    }
  );

  /* Scene 2 — Tanh head emits 24 parameter maps */
  step(
    "A Tanh head turns the last feature map into 24 curves at once: 8 iterations × 3 color channels, each pixel gets its own curve in [-1, 1].",
    "A_n^c(x) lives in [-1, 1] — Tanh keeps every curve step bounded.",
    function (g) {
      var src = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 190, width: 150, height: 120, rx: 10, fill: C.blue, "fill-opacity": 0.14, stroke: C.blue, "stroke-width": 2 }, src);
      TX(src, 135, 238, "last feature", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(src, 135, 262, "map", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      var head = S("g", { opacity: 0 }, g);
      S("rect", { x: 240, y: 205, width: 130, height: 90, rx: 10, fill: C.orange, "fill-opacity": 0.14, stroke: C.orange, "stroke-width": 2 }, head);
      TX(head, 305, 243, "1×1 conv", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      TX(head, 305, 267, "+ Tanh", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      S("line", { x1: 215, y1: 250, x2: 235, y2: 250, stroke: C.teal, "stroke-width": 4 }, head);
      var maps = S("g", { opacity: 0 }, g);
      var cell = 14, x0 = 440, y0 = 128;
      var colPitch = 118, rowPitch = 88;
      for (var m = 0; m < 8; m++) {
        var col = m % 4, row = Math.floor(m / 4);
        var gx = x0 + col * colPitch, gy = y0 + row * rowPitch;
        var mg = S("g", {}, maps);
        for (var cy = 0; cy < 3; cy++) for (var cx = 0; cx < 6; cx++) {
          var a = rnd(m * 19 + cy * 6 + cx, 7);
          var hue = a > 0.5 ? 168 : 340;
          S("rect", { x: gx + cx * (cell + 2), y: gy + cy * (cell + 2), width: cell, height: cell, rx: 3,
            fill: "hsl(" + hue + ",70%," + (26 + Math.abs(a - 0.5) * 46) + "%)" }, mg);
        }
        TX(mg, gx + 46, gy + 66, "A" + (m + 1), { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      }
      TX(maps, 416, 143, "R", { fill: C.dim, "font-size": 12 });
      TX(maps, 416, 161, "G", { fill: C.dim, "font-size": 12 });
      TX(maps, 416, 179, "B", { fill: C.dim, "font-size": 12 });
      S("line", { x1: 375, y1: 250, x2: 418, y2: 250, stroke: C.teal, "stroke-width": 4 }, maps);
      S("path", { d: "M418,250 l-14,-7 v14 z", fill: C.teal }, maps);
      var stat = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 840, height: 62, rx: 10, fill: C.line, "fill-opacity": 0.5 }, stat);
      TX(stat, 480, 406, "24 parameter maps = 8 iterations × 3 channels (R, G, B)", { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      TX(stat, 480, 430, "each map stores one curve per pixel — 79,416 parameters total", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return function (t) {
        src.setAttribute("opacity", ease(clamp(t * 2.6, 0, 1)));
        head.setAttribute("opacity", ease(clamp(t * 2.6 - 0.5, 0, 1)));
        var e = ease(clamp(t * 1.6 - 0.85, 0, 1));
        maps.setAttribute("opacity", e);
        stat.setAttribute("opacity", ease(clamp(t * 2.2 - 1.3, 0, 1)));
      };
    }
  );

  /* Scene 3 — the LE-curve applied 8 times to a toy pixel */
  step(
    "One curve applied 8 times: LE_n = LE_{n-1} + A_n·LE_{n-1}(1 − LE_{n-1}). A dark pixel 0.05 reaches 0.56 after 4 passes — while 0.98 barely moves.",
    "The I(1−I) term fades near white: bright pixels are protected automatically.",
    function (g) {
      var vals = [0.05, 0.0975, 0.1855, 0.3366, 0.56];
      var labs = ["in", "pass 2", "pass 3", "pass 5", "pass 8"];
      var x0 = 120, wmax = 620, y0 = 130, rowH = 46, labW = 150;
      var chart = S("g", { opacity: 0 }, g);
      var bars = [], vals2 = [];
      for (var i = 0; i < vals.length; i++) {
        TX(chart, x0 + labW - 14, y0 + i * rowH + 24, labs[i], { "text-anchor": "end", fill: C.sub, "font-size": 16 });
        S("rect", { x: x0 + labW, y: y0 + i * rowH, width: wmax, height: 26, rx: 6, fill: C.line, "fill-opacity": 0.35 }, chart);
        bars.push(S("rect", { x: x0 + labW, y: y0 + i * rowH, width: 0, height: 26, rx: 6,
          fill: i === vals.length - 1 ? C.teal : C.blue, opacity: 0.9 }, chart));
        vals2.push(TX(chart, x0 + labW + 10, y0 + i * rowH + 20, "0.00", { fill: C.ink, "font-size": 16, "font-weight": 700 }));
      }
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 380, width: 800, height: 56, rx: 10, fill: C.line, "fill-opacity": 0.5 }, eq);
      TX(eq, 480, 415, "LE_n(x) = LE_{n−1}(x) + A_n(x)·LE_{n−1}(x)(1 − LE_{n−1}(x)),  α = 1 shown", { "text-anchor": "middle", fill: C.ink, "font-size": 17, "font-weight": 700 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 468, "monotone: every pass only brightens, never clips", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return function (t) {
        chart.setAttribute("opacity", ease(clamp(t * 2.6, 0, 1)));
        for (var j = 0; j < bars.length; j++) {
          var e = ease(clamp(t * 1.5 - j * 0.12, 0, 1));
          var w = vals[j] / 1.0 * wmax * e;
          bars[j].setAttribute("width", Math.max(w, 0.001));
          vals2[j].setAttribute("x", x0 + labW + w + 10);
          vals2[j].textContent = (vals[j] * e).toFixed(2);
        }
        eq.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2.2 - 1.4, 0, 1)));
      };
    }
  );

  /* Scene 4 — four reference-free losses */
  step(
    "No ground truth: four losses score the output — exposure toward 0.6, gray-world color, smooth curves.",
    "L_total = L_spa + 0.5·L_col + L_exp + 20·L_tvA — all computable from the output alone.",
    function (g) {
      var cards = [
        { t: "L_spa  spatial", d: "4×4 regions match\ntheir neighbors", col: C.teal, x: 70 },
        { t: "L_exp  exposure", d: "patches pulled\ntoward mean 0.6", col: C.blue, x: 290 },
        { t: "L_col  color", d: "gray-world: keep\nR,G,B means close", col: C.orange, x: 510 },
        { t: "L_tvA  smooth", d: "curves change\nslowly", col: C.purple, x: 730 }
      ];
      var gs = [];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var cg = S("g", { opacity: 0 }, g);
        S("rect", { x: c.x, y: 140, width: 160, height: 190, rx: 12, fill: c.col, "fill-opacity": 0.1, stroke: c.col, "stroke-width": 2 }, cg);
        TX(cg, c.x + 80, 178, c.t, { "text-anchor": "middle", fill: c.col, "font-size": 18, "font-weight": 800 });
        var lines = c.d.split("\n");
        for (var l = 0; l < lines.length; l++) TX(cg, c.x + 80, 216 + l * 24, lines[l], { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
        if (i === 1) {
          var bar = S("g", {}, cg);
          S("rect", { x: c.x + 30, y: 288, width: 100, height: 10, rx: 4, fill: C.line }, bar);
          S("rect", { x: c.x + 30, y: 288, width: 60, height: 10, rx: 4, fill: C.blue }, bar);
          S("line", { x1: c.x + 90, y1: 282, x2: c.x + 90, y2: 304, stroke: C.ink, "stroke-width": 2 }, bar);
          TX(bar, c.x + 90, 320, "0.6", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 700 });
        }
        gs.push(cg);
      }
      var total = S("g", { opacity: 0 }, g);
      S("rect", { x: 70, y: 370, width: 820, height: 60, rx: 10, fill: C.line, "fill-opacity": 0.5 }, total);
      TX(total, 480, 396, "L_total = L_spa + W_col·L_col + L_exp + W_tvA·L_tvA", { "text-anchor": "middle", fill: C.ink, "font-size": 18, "font-weight": 800 });
      TX(total, 480, 420, "W_col = 0.5,  W_tvA = 20   ·   zero reference images needed", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      return function (t) {
        for (var j = 0; j < gs.length; j++) gs[j].setAttribute("opacity", ease(clamp(t * 1.9 - j * 0.22, 0, 1)));
        total.setAttribute("opacity", ease(clamp(t * 2.2 - 1.3, 0, 1)));
      };
    }
  );

  /* Scene 5 — SICE Part 2: PSNR bar chart */
  step(
    "On SICE Part 2 (767 paired images) Zero-DCE beats every supervised rival: PSNR 16.57 dB, SSIM 0.59, MAE 98.78 — the best of all seven.",
    "Table 2 — no normal-light targets were used in training, yet quality is highest.",
    function (g) {
      var rows = [
        { lab: "Zero-DCE", v: 16.57, col: C.teal },
        { lab: "EnlightenGAN", v: 16.21, col: C.grey },
        { lab: "LIME", v: 16.17, col: C.grey },
        { lab: "RetinexNet", v: 15.99, col: C.grey },
        { lab: "Li et al.", v: 15.19, col: C.grey },
        { lab: "SRIE", v: 14.41, col: C.grey }
      ];
      var x0 = 130, labW = 200, wmax = 520, y0 = 130, rowH = 48;
      var chart = S("g", { opacity: 0 }, g);
      var bars = [], vals = [];
      var max = 17;
      for (var i = 0; i < rows.length; i++) {
        TX(chart, x0 + labW - 14, y0 + i * rowH + 25, rows[i].lab, { "text-anchor": "end", fill: i === 0 ? C.ink : C.sub, "font-size": 17, "font-weight": i === 0 ? 800 : 400 });
        S("rect", { x: x0 + labW, y: y0 + i * rowH, width: wmax, height: 28, rx: 6, fill: C.line, "fill-opacity": 0.35 }, chart);
        bars.push(S("rect", { x: x0 + labW, y: y0 + i * rowH, width: 0, height: 28, rx: 6, fill: rows[i].col, opacity: 0.9 }, chart));
        vals.push(TX(chart, x0 + labW + 10, y0 + i * rowH + 21, "0.00", { fill: C.ink, "font-size": 16, "font-weight": 700 }));
      }
      TX(chart, x0 + labW, y0 - 18, "PSNR (dB), higher is better", { fill: C.dim, "font-size": 15 });
      return function (t) {
        chart.setAttribute("opacity", ease(clamp(t * 2.6, 0, 1)));
        for (var j = 0; j < bars.length; j++) {
          var e = ease(clamp(t * 1.5 - j * 0.09, 0, 1));
          var w = rows[j].v / max * wmax * e;
          bars[j].setAttribute("width", w);
          vals[j].setAttribute("x", x0 + labW + w + 10);
          vals[j].textContent = (rows[j].v * e).toFixed(2);
        }
      };
    }
  );

  /* Scene 6 — runtime: seconds per image */
  step(
    "Speed: 0.0025 s per image on a GTX 2080Ti — 3× faster than EnlightenGAN, 4,800× faster than MATLAB SRIE.",
    "Table 3 — real-time enhancement fits a 79k-parameter network.",
    function (g) {
      var rows = [
        { lab: "Zero-DCE", v: 0.0025, txt: "0.0025 s", col: C.teal, w: 0.06 },
        { lab: "EnlightenGAN", v: 0.0078, txt: "0.0078 s", col: C.grey, w: 0.16 },
        { lab: "RetinexNet", v: 0.12, txt: "0.1200 s", col: C.grey, w: 0.45 },
        { lab: "Wang et al.", v: 0.021, txt: "0.0210 s", col: C.grey, w: 0.3 },
        { lab: "LIME", v: 0.4914, txt: "0.4914 s", col: C.grey, w: 0.7 },
        { lab: "SRIE (MATLAB)", v: 12.1865, txt: "12.1865 s", col: C.red, w: 1.0 }
      ];
      var x0 = 130, labW = 210, wmax = 430, y0 = 122, rowH = 48;
      var chart = S("g", { opacity: 0 }, g);
      var bars = [];
      TX(chart, x0 + labW, y0 - 16, "seconds per image (log-scale feel, lower is better)", { fill: C.dim, "font-size": 15 });
      for (var i = 0; i < rows.length; i++) {
        TX(chart, x0 + labW - 14, y0 + i * rowH + 25, rows[i].lab, { "text-anchor": "end", fill: i === 0 ? C.ink : C.sub, "font-size": 17, "font-weight": i === 0 ? 800 : 400 });
        S("rect", { x: x0 + labW, y: y0 + i * rowH, width: wmax, height: 28, rx: 6, fill: C.line, "fill-opacity": 0.35 }, chart);
        bars.push(S("rect", { x: x0 + labW, y: y0 + i * rowH, width: 0, height: 28, rx: 6, fill: rows[i].col, opacity: 0.9 }, chart));
        TX(chart, x0 + labW + rows[i].w * wmax + 12, y0 + i * rowH + 21, rows[i].txt, { fill: i === 0 ? C.teal : C.ink, "font-size": 16, "font-weight": 700, opacity: 0 });
      }
      var labs = chart.childNodes;
      var txts = [];
      for (var q = 0; q < labs.length; q++) if (labs[q].tagName === "text" && labs[q].getAttribute("opacity") === "0") txts.push(labs[q]);
      return function (t) {
        chart.setAttribute("opacity", ease(clamp(t * 2.6, 0, 1)));
        for (var j = 0; j < bars.length; j++) {
          var e = ease(clamp(t * 1.5 - j * 0.09, 0, 1));
          bars[j].setAttribute("width", rows[j].w * wmax * e);
          if (txts[j]) txts[j].setAttribute("opacity", e);
        }
      };
    }
  );

  /* Scene 7 — headline */
  step(
    "Zero-reference beats supervised: best human preference (US 3.70), best PSNR (16.57 dB), and fastest at 0.0025 s — with 79k parameters.",
    "CVPR 2020 — a low-light enhancer trained with no paired data at all.",
    function (g) {
      var cards = [
        { t: "16.57 dB", s: "best PSNR\nSICE Part 2", col: C.teal },
        { t: "3.70", s: "best user study\n202 test images", col: C.blue },
        { t: "0.0025 s", s: "fastest runtime\nGTX 2080Ti", col: C.orange }
      ];
      var gs = [];
      for (var i = 0; i < cards.length; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var cx = 90 + i * 270;
        S("rect", { x: cx, y: 150, width: 240, height: 170, rx: 14, fill: cards[i].col, "fill-opacity": 0.1, stroke: cards[i].col, "stroke-width": 2 }, cg);
        TX(cg, cx + 120, 218, cards[i].t, { "text-anchor": "middle", fill: cards[i].col, "font-size": 40, "font-weight": 800 });
        var lines = cards[i].s.split("\n");
        for (var l = 0; l < lines.length; l++) TX(cg, cx + 120, 258 + l * 24, lines[l], { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
        gs.push(cg);
      }
      var badge = S("g", { opacity: 0 }, g);
      S("rect", { x: 210, y: 370, width: 540, height: 64, rx: 32, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-width": 2 }, badge);
      TX(badge, 480, 410, "Zero reference. Zero paired data.", { "text-anchor": "middle", fill: C.teal, "font-size": 20, "font-weight": 800 });
      return function (t) {
        for (var j = 0; j < gs.length; j++) gs[j].setAttribute("opacity", ease(clamp(t * 2 - j * 0.25, 0, 1)));
        badge.setAttribute("opacity", ease(clamp(t * 2.2 - 1.2, 0, 1)));
      };
    }
  );

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var title = TX(svg, 40, 54, "Zero-DCE: trainable with no reference images", { fill: C.ink, "font-size": 33, "font-weight": 800 });
    var subtitle = TX(svg, 40, 84, "Guo et al., CVPR 2020 — low-light enhancement via learned curves", { fill: C.sub, "font-size": 17 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, st: st };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var css = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    var stEl = document.createElement("style");
    stEl.textContent = css;
    root.appendChild(stEl);
    var bPrev = document.createElement("button"); bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.className = "pwa-play"; bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.className = "pwa-nav"; bNext.textContent = "Next ▶";
    var capTx = document.createElement("div"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    var indTx = document.createElement("div"); indTx.style.cssText = "font-size:14px;color:#66737f";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var qs = new URLSearchParams(window.location.search);
      var qStep = parseInt(qs.get("step"), 10);
      if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) {}
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      if (typeof sc.api === "function") sc.api(clamp(t, 0, 1));
      else if (sc.api && sc.api.update) sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () {
      playing = !playing;
      if (playing && t >= 1) t = 0;
      last = null;
      render();
    });
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();