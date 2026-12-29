(function () {
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#c084fc", grey: "#3d4956" };
  var DUR = 2600, HOLD = 500;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var e = S("text", a, parent);
    e.textContent = str;
    return e;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ---- Scene 1: the problem - 3 photos, huge gaps, vanilla 3D-GS blurs ----
  step("With only 3 training views, SfM finds sparse points with huge gaps - vanilla 3D-GS blurs and floats",
    "LLFF 3-view benchmark: vanilla 3D-GS gets just 17.43 dB PSNR - worse than the NeRF baselines it was supposed to beat", function (g) {
      TX(g, 60, 128, "3 photos (LLFF)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var cams = S("g", { opacity: 0 }, g);
      var cx = [110, 210, 310];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: cx[i] - 22, y: 150, width: 44, height: 30, rx: 5, fill: C.blue, opacity: 0.8 }, cams);
        S("path", { d: "M " + (cx[i] + 22) + " 158 l 10 -5 l 0 20 l -10 -5 z", fill: C.blue }, cams);
        TX(cams, cx[i], 202, "photo " + (i + 1), { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      }
      S("line", { x1: 60, y1: 220, x2: 380, y2: 220, stroke: C.line, "stroke-width": 1 }, cams);

      var pts = S("g", { opacity: 0 }, g);
      TX(pts, 60, 248, "SfM points: clustered, big holes", { fill: C.sub, "font-size": 14 });
      var px = [90, 100, 115, 95, 125, 110, 130, 250, 265, 255, 275, 260, 245, 280, 270, 185, 195];
      var py = [280, 310, 340, 365, 300, 330, 370, 285, 315, 350, 375, 295, 335, 360, 305, 325, 355];
      for (var j = 0; j < px.length; j++) S("circle", { cx: px[j], cy: py[j], r: 3.5, fill: C.purple }, pts);
      TX(pts, 205, 320, "?", { "text-anchor": "middle", fill: C.red, "font-size": 34, "font-weight": 800 });
      TX(pts, 195, 400, "nothing observed here", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });

      var rend = S("g", { opacity: 0 }, g);
      S("rect", { x: 430, y: 150, width: 220, height: 240, rx: 8, fill: C.grey, opacity: 0.5 }, rend);
      S("circle", { cx: 500, cy: 240, r: 34, fill: C.blue, opacity: 0.5 }, rend);
      S("circle", { cx: 570, cy: 300, r: 46, fill: C.purple, opacity: 0.45 }, rend);
      S("circle", { cx: 520, cy: 330, r: 22, fill: C.orange, opacity: 0.5 }, rend);
      S("circle", { cx: 610, cy: 210, r: 15, fill: C.teal, opacity: 0.5 }, rend);
      TX(rend, 540, 412, "render: blurry + floaters", { "text-anchor": "middle", fill: C.red, "font-size": 13 });
      S("line", { x1: 395, y1: 270, x2: 425, y2: 270, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, rend);

      var stat = S("g", { opacity: 0 }, g);
      S("rect", { x: 690, y: 150, width: 230, height: 190, rx: 10, fill: C.bg, stroke: C.line }, stat);
      TX(stat, 710, 182, "Vanilla 3D-GS, LLFF 3 views:", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(stat, 710, 214, "PSNR 17.43", { fill: C.red, "font-size": 24, "font-weight": 800 });
      TX(stat, 710, 244, "below DietNeRF (14.94)", { fill: C.dim, "font-size": 12 });
      TX(stat, 710, 268, "and every NeRF baseline", { fill: C.dim, "font-size": 12 });
      TX(stat, 710, 292, "on quality at 1/8 res", { fill: C.dim, "font-size": 12 });
      TX(stat, 710, 322, "19.86 dB needed for SparseNeRF", { fill: C.sub, "font-size": 12 });
      return {
        update: function (t) {
          cams.setAttribute("opacity", ease(t * 4));
          pts.setAttribute("opacity", ease(t * 3 - 0.5));
          rend.setAttribute("opacity", ease(t * 3 - 1.2));
          stat.setAttribute("opacity", ease(t * 2.5 - 1.6));
        }
      };
    });

  // ---- Scene 2: proximity-guided unpooling ----
  step("Proximity-guided unpooling: score each Gaussian by its 3 nearest centers; grow new Gaussians at midpoint of every too-long edge",
    "t_prox = 10 (LLFF): unpooling alone lifts PSNR 17.43 -> 18.64 - the single biggest gain in the paper", function (g) {
      TX(g, 60, 130, "D_i^K = mean of K=3 smallest center distances    flag gap if score > t_prox", { fill: C.sub, "font-size": 15, "font-weight": 700 });
      var base = 300, xs = [110, 170, 230, 290, 480, 540, 710];
      var edges = S("g", { opacity: 0 }, g);
      for (var i = 0; i < xs.length - 1; i++) {
        var long = xs[i + 1] - xs[i] > 100;
        S("line", {
          x1: xs[i], y1: base, x2: xs[i + 1], y2: base,
          stroke: long ? C.red : C.grey, "stroke-width": long ? 2.5 : 1.5,
          "stroke-dasharray": long ? "6 5" : "0", "class": long ? "longedge" : "shortedge"
        }, edges);
      }
      var dots = S("g", { opacity: 0 }, g);
      for (var k = 0; k < xs.length; k++) {
        S("circle", { cx: xs[k], cy: base, r: 9, fill: C.purple, opacity: 0.9 }, dots);
        S("circle", { cx: xs[k], cy: base, r: 15, fill: "none", stroke: C.purple, "stroke-width": 1, opacity: 0.4 }, dots);
      }
      TX(dots, 400, base - 24, "gap 190 > 10", { "text-anchor": "middle", fill: C.red, "font-size": 13, "font-weight": 700 });
      TX(dots, 625, base - 24, "gap 170 > 10", { "text-anchor": "middle", fill: C.red, "font-size": 13, "font-weight": 700 });

      var news = S("g", { opacity: 0 }, g);
      var mids = [385, 625];
      for (var m = 0; m < mids.length; m++) {
        news.__els = news.__els || [];
        var gg = S("g", {}, news);
        S("circle", { cx: mids[m], cy: base, r: 9, fill: C.teal }, gg);
        S("circle", { cx: mids[m], cy: base, r: 15, fill: "none", stroke: C.teal, "stroke-width": 1, opacity: 0.4 }, gg);
        news.__els.push(gg);
      }
      TX(news, 385, base + 36, "new Gaussian", { "text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": 700 });
      TX(news, 625, base + 36, "new Gaussian", { "text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": 700 });
      TX(news, 625, base + 58, "scale + opacity copied,", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      TX(news, 625, base + 74, "rotation + SH zero-init", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });

      var why = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 840, height: 80, rx: 10, fill: C.bg, stroke: C.teal }, why);
      TX(why, 80, 408, "Unpooling = upsampling for point clouds: capacity appears exactly where neighbors are farthest apart.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      TX(why, 80, 436, "Every 100 iterations from step 500, gaps shrink; the fit stops overfitting the 3 views and floaters die.", { "font-size": 14 });
      return {
        update: function (t) {
          edges.setAttribute("opacity", ease(t * 4));
          dots.setAttribute("opacity", ease(t * 3 - 0.5));
          var po = ease(t * 3 - 1.3);
          news.setAttribute("opacity", po);
          if (news.__els) for (var m = 0; m < news.__els.length; m++)
            news.__els[m].setAttribute("transform", "translate(0 " + (1 - ease(t * 3 - 1.3 - m * 0.3)) * -30 + ")");
          why.setAttribute("opacity", ease(t * 2.5 - 1.7));
        }
      };
    });
  // ---- Scene 3: geometry guidance via pseudo views + depth ----
  step("After 2,000 iterations, FSGS renders pseudo views between the two closest cameras and aligns depth with a frozen DPT net",
    "Geometry guidance: Pearson correlation (Eq. 6) handles unknown scale; differentiable depth rasterization (Eq. 7) backpropagates it", function (g) {
      TX(g, 60, 130, "Pseudo-view synthesis (Eq. 5)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var cams = S("g", { opacity: 0 }, g);
      S("rect", { x: 80, y: 160, width: 60, height: 40, rx: 6, fill: C.blue, opacity: 0.85 }, cams);
      TX(cams, 110, 186, "cam A", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 700 });
      S("rect", { x: 300, y: 160, width: 60, height: 40, rx: 6, fill: C.blue, opacity: 0.85 }, cams);
      TX(cams, 330, 186, "cam B", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 700 });
      S("line", { x1: 150, y1: 180, x2: 290, y2: 180, stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, cams);
      var pv = S("g", { opacity: 0 }, g);
      S("rect", { x: 200, y: 240, width: 70, height: 46, rx: 6, fill: C.teal, opacity: 0.85 }, pv);
      TX(pv, 235, 268, "pseudo", { "text-anchor": "middle", fill: C.ink, "font-size": 13, "font-weight": 700 });
      S("line", { x1: 130, y1: 205, x2: 210, y2: 236, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "3 3", "marker-end": "url(#arrT)" }, pv);
      S("line", { x1: 320, y1: 205, x2: 260, y2: 236, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "3 3", "marker-end": "url(#arrT)" }, pv);
      TX(pv, 235, 310, "t = (t_A + t_B)/2 + noise", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      TX(pv, 235, 328, "quaternion: averaged", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });

      var depth = S("g", { opacity: 0 }, g);
      TX(depth, 440, 130, "Depth alignment", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var dm = S("g", {}, depth);
      for (var r = 0; r < 4; r++) for (var c2 = 0; c2 < 6; c2++) {
        var v = (r + c2) % 4;
        S("rect", { x: 440 + c2 * 26, y: 160 + r * 22, width: 24, height: 20, rx: 3, fill: C.purple, opacity: 0.25 + v * 0.18 }, dm);
      }
      TX(depth, 520, 268, "DPT depth (frozen)", { "text-anchor": "middle", fill: C.purple, "font-size": 13, "font-weight": 700 });
      TX(depth, 520, 292, "1.4M image-depth pairs", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      S("rect", { x: 620, y: 160, width: 150, height: 82, rx: 8, fill: C.bg, stroke: C.line }, depth);
      TX(depth, 640, 188, "loss = 1 - corr(", { fill: C.sub, "font-size": 14 }, depth);
      TX(depth, 640, 210, "  z_render, z_DPT)", { fill: C.sub, "font-size": 14 }, depth);
      TX(depth, 640, 234, "scale-free!", { fill: C.teal, "font-size": 13, "font-weight": 700 }, depth);
      return {
        update: function (t) {
          cams.setAttribute("opacity", ease(t * 4));
          pv.setAttribute("opacity", ease(t * 3 - 0.7));
          depth.setAttribute("opacity", ease(t * 3 - 1.4));
        }
      };
    });

  // ---- Scene 4: results - LLFF quality bars ----
  step("LLFF 3-view at 1/8 resolution: FSGS hits 20.31 dB PSNR, 0.652 SSIM - beating every NeRF baseline while rendering 458 FPS",
    "2,180x faster than SparseNeRF with +0.45 dB; +2.88 dB over vanilla 3D-GS at nearly double the speed", function (g) {
      TX(g, 60, 130, "PSNR on LLFF, 3 training views (higher is better)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var base = 340, maxH = 170, mx = 21;
      var data = [
        { name: "Mip-NeRF", val: 16.11, col: C.grey },
        { name: "3D-GS", val: 17.43, col: C.grey },
        { name: "DietNeRF", val: 14.94, col: C.grey },
        { name: "RegNeRF", val: 19.08, col: C.blue },
        { name: "FreeNeRF", val: 19.63, col: C.blue },
        { name: "SparseNeRF", val: 19.86, col: C.blue },
        { name: "FSGS", val: 20.31, col: C.teal }
      ];
      var bars = [];
      for (var i = 0; i < data.length; i++) {
        var h = data[i].val / mx * maxH;
        bars.push({
          rect: S("rect", { x: 90 + i * 105, y: base, width: 70, height: 0, rx: 5, fill: data[i].col }, g),
          h: h,
          lab: TX(g, 125 + i * 105, base - 8, data[i].val.toFixed(2), { "text-anchor": "middle", fill: data[i].col, "font-size": 15, "font-weight": 800, opacity: 0 }),
          who: TX(g, 125 + i * 105, base + 24, data[i].name, { "text-anchor": "middle", fill: C.sub, "font-size": 13 })
        });
      }
      S("line", { x1: 70, y1: base, x2: 850, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var fps = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 392, width: 300, height: 76, rx: 10, fill: C.bg, stroke: C.teal }, fps);
      TX(fps, 580, 420, "Speed (FPS): 3D-GS 385 - SparseNeRF 0.21", { fill: C.ink, "font-size": 14, "font-weight": 700 });
      TX(fps, 580, 450, "FSGS 458  (2,180x faster than SNeRF)", { fill: C.teal, "font-size": 15, "font-weight": 800 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], bo = ease(t * 3 - 0.5 - i * 0.25);
            b.rect.setAttribute("height", b.h * bo);
            b.rect.setAttribute("y", base - b.h * bo);
            b.lab.setAttribute("opacity", bo);
            b.lab.setAttribute("y", base - b.h * bo - 8);
          }
          fps.setAttribute("opacity", ease(t * 2.5 - 1.6));
        }
      };
    });

  // ---- Scene 5: results - Mip-NeRF360 + ablation ----
  step("On Mip-NeRF360 (24 views): SSIM jumps 0.693 -> 0.745 at 290 FPS - 4,142x faster than SparseNeRF",
    "Ablation: unpooling +1.21 dB, depth +1.19 dB, pseudo views +0.48 dB - all three components stack", function (g) {
      TX(g, 60, 130, "Mip-NeRF360, 24 views, 1/8 res", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var base = 300, lo = 0.55, mx = 0.80;
      var svals = [0.613, 0.633, 0.689, 0.693, 0.745];
      var snames = ["MipN360", "3D-GS", "FreeNeRF", "SparseNeRF", "FSGS"];
      var sbars = [];
      for (var i = 0; i < snames.length; i++) {
        var h = (svals[i] - lo) / (mx - lo) * 130;
        var col = i === 4 ? C.teal : i < 2 ? C.grey : C.blue;
        sbars.push({
          rect: S("rect", { x: 90 + i * 95, y: base, width: 64, height: 0, rx: 5, fill: col }, g),
          h: h,
          lab: TX(g, 122 + i * 95, base - 8, svals[i].toFixed(3), { "text-anchor": "middle", fill: col, "font-size": 13, "font-weight": 800, opacity: 0 }),
          who: TX(g, 122 + i * 95, base + 22, snames[i], { "text-anchor": "middle", fill: C.sub, "font-size": 12 })
        });
      }
      S("line", { x1: 70, y1: base, x2: 590, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 330, 348, "SSIM", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });

      var abl = S("g", { opacity: 0 }, g);
      TX(abl, 640, 130, "Ablation (LLFF PSNR)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      var rows = [
        ["3D-GS only", "17.43"],
        ["+ unpooling", "18.64"],
        ["+ depth guide", "19.83"],
        ["+ pseudo views", "20.31"]
      ];
      for (var r = 0; r < rows.length; r++) {
        var yy = 165 + r * 42;
        S("rect", { x: 640, y: yy, width: 250, height: 32, rx: 6, fill: r === 3 ? C.teal : C.grey, opacity: r === 3 ? 0.25 : 0.15 }, abl);
        TX(abl, 656, yy + 21, rows[r][0], { fill: C.sub, "font-size": 14 });
        TX(abl, 870, yy + 21, rows[r][1], { "text-anchor": "end", fill: r === 3 ? C.teal : C.ink, "font-size": 15, "font-weight": 800 });
      }
      var foot = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 380, width: 840, height: 70, rx: 10, fill: C.bg, stroke: C.teal }, foot);
      TX(foot, 80, 408, "Three photos, real-time: 20.31 dB @ 458 FPS (LLFF), 23.70 dB @ 290 FPS (Mip-NeRF360).", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      TX(foot, 80, 434, "Blender 24.64 / Shiny 19.63 PSNR - gains hold across scenes, materials, and resolutions.", { "font-size": 14 });
      return {
        update: function (t) {
          for (var i = 0; i < sbars.length; i++) {
            var b = sbars[i], bo = ease(t * 3 - 0.4 - i * 0.22);
            b.rect.setAttribute("height", b.h * bo);
            b.rect.setAttribute("y", base - b.h * bo);
            b.lab.setAttribute("opacity", bo);
            b.lab.setAttribute("y", base - b.h * bo - 8);
          }
          abl.setAttribute("opacity", ease(t * 2.5 - 1.3));
          foot.setAttribute("opacity", ease(t * 2.5 - 1.8));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var defs = S("defs", {}, svg);
    [["arrB", C.blue], ["arrT", C.teal], ["arrP", C.purple], ["arrO", C.orange], ["arrG", C.sub]].forEach(function (m) {
      var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
    });
    TX(svg, 40, 54, "FSGS: Few-shot View Synthesis with Gaussian Splatting", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Unpooling at geometric gaps + depth guidance: 3 photos, 458 FPS. ECCV 2024 - arXiv 2312.00451", { "font-size": 17, fill: C.sub });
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
    var bPrev = btn("\u25c0 Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next \u25b6", "pwa-nav", "Next step");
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