(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
  /* ============ CutMix (ICCV 2019) — scenes ============ */
  function cutLay() {
    var L = [];
    function lay(th, mk) { L.push([th, mk()]); }
    function upd(p) { for (var i = 0; i < L.length; i++) show(L[i][1], p >= L[i][0] ? 1 : 0); }
    return { lay: lay, upd: upd };
  }

  /* Scene 1 — two images, two labels */
  step("Two images enter one batch step: a dog labeled [1, 0] and a car labeled [0, 1].", "CutMix · ICCV 2019 · Yun et al., NAVER Clova AI Research · Sec. 3.1", function (g) {
    var S1 = cutLay(), lay = S1.lay;
    lay(0, function () {
      return [
        S("rect", { x: 150, y: 150, width: 260, height: 195, rx: 6, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5 }, g),
        S("rect", { x: 152, y: 305, width: 256, height: 38, fill: "#0d2620" }, g),
        S("rect", { x: 195, y: 235, width: 115, height: 68, rx: 22, fill: C.teal, opacity: 0.8 }, g),
        S("circle", { cx: 318, cy: 222, r: 27, fill: C.teal, opacity: 0.8 }, g),
        S("circle", { cx: 334, cy: 202, r: 9, fill: C.teal }, g)
      ];
    });
    lay(0.15, function () {
      return [
        TX(g, 280, 374, "Image A — Saint Bernard (dog)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }),
        TX(g, 280, 400, "label  yA = [1, 0]   dog", { "font-size": 14, fill: C.teal, "text-anchor": "middle" })
      ];
    });
    lay(0.3, function () {
      return [
        S("rect", { x: 550, y: 150, width: 260, height: 195, rx: 6, fill: "#241a10", stroke: C.orange, "stroke-width": 1.5 }, g),
        S("rect", { x: 552, y: 300, width: 256, height: 43, fill: "#1c2c17" }, g),
        S("rect", { x: 598, y: 252, width: 152, height: 48, rx: 10, fill: C.orange, opacity: 0.9 }, g),
        S("rect", { x: 634, y: 228, width: 82, height: 32, rx: 8, fill: C.orange, opacity: 0.9 }, g),
        S("circle", { cx: 630, cy: 302, r: 14, fill: "#0e1217", stroke: C.line, "stroke-width": 2 }, g),
        S("circle", { cx: 718, cy: 302, r: 14, fill: "#0e1217", stroke: C.line, "stroke-width": 2 }, g)
      ];
    });
    lay(0.45, function () {
      return [
        TX(g, 680, 374, "Image B — car on grass", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }),
        TX(g, 680, 400, "label  yB = [0, 1]   car", { "font-size": 14, fill: C.orange, "text-anchor": "middle" })
      ];
    });
    lay(0.6, function () {
      return [arrow(g, 545, 245, 422, 245, C.sub), TX(g, 483, 228, "one batch step", { "font-size": 13, fill: C.dim, "text-anchor": "middle" })];
    });
    lay(0.75, function () {
      return [TX(g, 480, 448, "CutMix pairs any two images: a patch of B replaces part of A, and the label must change too.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" })];
    });
    return { update: S1.upd };
  });

  /* Scene 2 — draw lambda from Beta(1,1) */
  step("Draw the mixing ratio λ from Beta(1, 1); at λ = 0.7 the patch will cover 1 − λ = 30% of the image.", "λ ~ Beta(1, 1) · Fig. 3: α = 1 works best in the ablations", function (g) {
    var S2 = cutLay(), lay = S2.lay;
    lay(0, function () {
      return [
        TX(g, 480, 150, "λ ~ Beta(1, 1)  —  every mixing ratio is equally likely", { "font-size": 20, fill: C.ink, "text-anchor": "middle" }),
        S("line", { x1: 200, y1: 260, x2: 760, y2: 260, stroke: C.sub, "stroke-width": 1.5 }, g)
      ];
    });
    lay(0.15, function () {
      var ns = [
        S("line", { x1: 200, y1: 260, x2: 200, y2: 268, stroke: C.sub }, g),
        TX(g, 200, 288, "0", { "text-anchor": "middle", "font-size": 13 })
      ];
      var xs = [0.25, 0.5, 0.75, 1], labs = ["0.25", "0.5", "0.75", "1"];
      for (var i = 0; i < 4; i++) {
        var xx = 200 + xs[i] * 560;
        ns.push(S("line", { x1: xx, y1: 260, x2: xx, y2: 268, stroke: C.sub }, g));
        ns.push(TX(g, xx, 288, labs[i], { "text-anchor": "middle", "font-size": 13 }));
      }
      return ns;
    });
    lay(0.3, function () {
      return [
        S("line", { x1: 200, y1: 210, x2: 760, y2: 210, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g),
        TX(g, 480, 198, "uniform density — no ratio is favored", { "font-size": 13, fill: C.dim, "text-anchor": "middle" })
      ];
    });
    var mk = S("g", { opacity: 0 }, g);
    S("line", { x1: 0, y1: 200, x2: 0, y2: 272, stroke: C.teal, "stroke-width": 2 }, mk);
    S("circle", { cx: 0, cy: 260, r: 5, fill: C.teal }, mk);
    TX(mk, 0, 188, "λ = 0.7", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    lay(0.45, function () { return [mk]; });
    lay(0.6, function () {
      return [
        TX(g, 480, 350, "α = 1 won the paper's ablations (Fig. 3), so λ is drawn uniformly on [0, 1].", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }),
        TX(g, 480, 380, "Here λ = 0.7:  70% of A stays, and a patch covering 1 − λ = 30% comes from B.", { "font-size": 15, fill: C.ink, "text-anchor": "middle" })
      ];
    });
    return { update: function (p) {
      S2.upd(p);
      var prog = ease(clamp((p - 0.45) / 0.4, 0, 1));
      mk.setAttribute("transform", "translate(" + (368 + prog * (592 - 368)) + ",0)");
    } };
  });

  /* Scene 3 — size the patch */
  step("Size the patch so its area equals 1 − λ of the image: both sides scale by √(1 − λ) ≈ 0.55.", "Eq. 2 · the patch center is sampled uniformly", function (g) {
    var S3 = cutLay(), lay = S3.lay;
    lay(0, function () {
      return [
        S("rect", { x: 120, y: 150, width: 260, height: 195, rx: 6, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5 }, g),
        S("rect", { x: 122, y: 305, width: 256, height: 38, fill: "#0d2620" }, g),
        S("rect", { x: 165, y: 235, width: 115, height: 68, rx: 22, fill: C.teal, opacity: 0.8 }, g),
        S("circle", { cx: 288, cy: 222, r: 27, fill: C.teal, opacity: 0.8 }, g),
        TX(g, 250, 374, "Image A", { "font-size": 15, fill: C.ink, "text-anchor": "middle" })
      ];
    });
    lay(0.2, function () {
      return [
        S("rect", { x: 175, y: 200, width: 143, height: 107, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 5" }, g),
        TX(g, 246, 190, "center ~ Uniform", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }),
        TX(g, 246, 328, "r_w ≈ 0.55·W", { "font-size": 12, fill: C.orange, "text-anchor": "middle" }),
        TX(g, 326, 258, "r_h ≈ 0.55·H", { "font-size": 12, fill: C.orange })
      ];
    });
    lay(0.35, function () {
      return [box(g, 520, 150, 360, 150, "Patch geometry (λ = 0.7)\nr_w = W·√(1−λ) ≈ 0.55·W\nr_h = H·√(1−λ) ≈ 0.55·H\narea = (1−λ)·W·H = 0.30·W·H", C.orange, 13.5)];
    });
    lay(0.55, function () {
      return [
        S("rect", { x: 640, y: 340, width: 140, height: 105, rx: 6, fill: "#241a10", stroke: C.orange, "stroke-width": 1.5 }, g),
        S("rect", { x: 642, y: 415, width: 136, height: 28, fill: "#1c2c17" }, g),
        S("rect", { x: 665, y: 385, width: 90, height: 30, rx: 8, fill: C.orange, opacity: 0.9 }, g),
        S("rect", { x: 688, y: 370, width: 44, height: 18, rx: 5, fill: C.orange, opacity: 0.9 }, g),
        S("circle", { cx: 682, cy: 417, r: 9, fill: "#0e1217", stroke: C.line, "stroke-width": 2 }, g),
        S("circle", { cx: 738, cy: 417, r: 9, fill: "#0e1217", stroke: C.line, "stroke-width": 2 }, g),
        TX(g, 710, 464, "Image B — patch source", { "font-size": 13, fill: C.sub, "text-anchor": "middle" })
      ];
    });
    lay(0.7, function () {
      return [arrow(g, 632, 388, 390, 284, C.orange)];
    });
    return { update: S3.upd };
  });

  /* Scene 4 — cut, paste, mask */
  step("Paste the patch over A, and keep a mask M: 1 where A remains, 0 inside the patch.", "Eq. 1 · the mask marks which pixels came from where", function (g) {
    var S4 = cutLay(), lay = S4.lay;
    lay(0, function () {
      return [
        S("rect", { x: 120, y: 150, width: 260, height: 195, rx: 6, fill: "#12312a", stroke: C.teal, "stroke-width": 1.5 }, g),
        S("rect", { x: 122, y: 305, width: 256, height: 38, fill: "#0d2620" }, g),
        S("rect", { x: 165, y: 235, width: 115, height: 68, rx: 22, fill: C.teal, opacity: 0.8 }, g),
        S("circle", { cx: 288, cy: 222, r: 27, fill: C.teal, opacity: 0.8 }, g)
      ];
    });
    lay(0.25, function () {
      return [
        S("rect", { x: 175, y: 200, width: 143, height: 107, fill: "#241a10" }, g),
        S("rect", { x: 175, y: 280, width: 143, height: 27, fill: "#1c2c17" }, g),
        S("rect", { x: 185, y: 240, width: 120, height: 40, rx: 9, fill: C.orange, opacity: 0.9 }, g),
        S("rect", { x: 215, y: 222, width: 60, height: 22, rx: 6, fill: C.orange, opacity: 0.9 }, g),
        S("circle", { cx: 215, cy: 285, r: 11, fill: "#0e1217", stroke: C.line, "stroke-width": 2 }, g),
        S("circle", { cx: 285, cy: 285, r: 11, fill: "#0e1217", stroke: C.line, "stroke-width": 2 }, g),
        S("rect", { x: 175, y: 200, width: 143, height: 107, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 5" }, g),
        TX(g, 246, 190, "patch: pixels from B", { "font-size": 12, fill: C.orange, "text-anchor": "middle" })
      ];
    });
    lay(0.45, function () {
      return [box(g, 500, 150, 380, 130, "Mask M:\nM = 1 where pixels stay from A\nM = 0 inside the patch (takes B)", C.blue, 13.5)];
    });
    lay(0.6, function () {
      return [
        TX(g, 690, 312, "mix = M·A + (1 − M)·B", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }),
        TX(g, 690, 340, "the label will be mixed with the same weights", { "font-size": 13, fill: C.sub, "text-anchor": "middle" })
      ];
    });
    lay(0.75, function () {
      return [
        S("rect", { x: 620, y: 370, width: 130, height: 95, rx: 6, fill: "#241a10", stroke: C.orange, "stroke-width": 1.5 }, g),
        S("rect", { x: 622, y: 438, width: 126, height: 25, fill: "#1c2c17" }, g),
        S("rect", { x: 643, y: 412, width: 86, height: 27, rx: 7, fill: C.orange, opacity: 0.9 }, g),
        S("circle", { cx: 662, cy: 440, r: 8, fill: "#0e1217", stroke: C.line, "stroke-width": 2 }, g),
        S("circle", { cx: 712, cy: 440, r: 8, fill: "#0e1217", stroke: C.line, "stroke-width": 2 }, g),
        arrow(g, 615, 412, 330, 312, C.orange),
        TX(g, 685, 482, "Image B", { "font-size": 12, fill: C.dim, "text-anchor": "middle" })
      ];
    });
    return { update: S4.upd };
  });

  /* Scene 5 — mix the labels */
  step("Mix the labels by the same ratio: ymix = [0.7, 0.3] — the label follows the visible area.", "Eq. 1 · soft targets replace the one-hot labels", function (g) {
    var S5 = cutLay(), lay = S5.lay;
    lay(0, function () {
      return [
        TX(g, 160, 170, "yA = [1, 0]", { "font-size": 17, fill: C.teal, "font-weight": 700 }),
        TX(g, 160, 205, "yB = [0, 1]", { "font-size": 17, fill: C.orange, "font-weight": 700 }),
        TX(g, 160, 245, "λ = 0.7,  1 − λ = 0.3", { "font-size": 15, fill: C.sub })
      ];
    });
    lay(0.2, function () {
      return [
        TX(g, 160, 300, "ymix = λ·yA + (1 − λ)·yB", { "font-size": 16, fill: C.ink }),
        TX(g, 160, 330, "= 0.7·[1, 0] + 0.3·[0, 1]", { "font-size": 15, fill: C.sub }),
        TX(g, 160, 362, "= [0.7, 0.3]", { "font-size": 17, fill: C.ink, "font-weight": 700 })
      ];
    });
    lay(0.35, function () {
      return [
        TX(g, 655, 150, "soft label of the mixed image", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }),
        S("line", { x1: 520, y1: 360, x2: 800, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g)
      ];
    });
    var b1 = bar(g, 560, 360, 70, C.teal, 0.7, 1, 170, "0.7");
    var b2 = bar(g, 680, 360, 70, C.orange, 0.3, 1, 170, "0.3");
    var bl = [TX(g, 595, 386, "dog", { "font-size": 14, fill: C.teal, "text-anchor": "middle" }),
              TX(g, 715, 386, "car", { "font-size": 14, fill: C.orange, "text-anchor": "middle" })];
    lay(0.5, function () { return bl; });
    lay(0.7, function () {
      return [TX(g, 480, 442, "Every training image becomes a blend, so the model never memorizes one clean picture.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" })];
    });
    return { update: function (p) {
      S5.upd(p);
      var e1 = clamp((p - 0.35) / 0.3, 0, 1), e2 = clamp((p - 0.47) / 0.3, 0, 1);
      if (e1 > 0) { show(b1.rect, 1); show(b1.val, 1); b1.set(e1); }
      if (e2 > 0) { show(b2.rect, 1); show(b2.val, 1); b2.set(e2); }
    } };
  });

  /* Scene 6 — headline results */
  step("Headline: ImageNet top-1 error 23.68 → 21.40, CIFAR-100 16.45 → 14.47, CUB-200 WSOL accuracy 37.12 → 52.53.", "Tables 3, 5, 9 · ResNet-50, PyramidNet-200, VGG-GAP + CAM", function (g) {
    var S6 = cutLay(), lay = S6.lay;
    lay(0, function () {
      return [
        S("rect", { x: 396, y: 106, width: 12, height: 12, rx: 2, fill: C.red }, g),
        TX(g, 414, 116, "Baseline", { "font-size": 13, fill: C.sub }),
        S("rect", { x: 496, y: 106, width: 12, height: 12, rx: 2, fill: C.teal }, g),
        TX(g, 514, 116, "CutMix", { "font-size": 13, fill: C.sub }),
        S("line", { x1: 100, y1: 400, x2: 860, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g),
        TX(g, 190, 152, "ImageNet · ResNet-50", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }),
        TX(g, 190, 174, "top-1 error % — lower is better", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }),
        TX(g, 470, 152, "CIFAR-100 · PyramidNet-200", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }),
        TX(g, 470, 174, "top-1 error % — lower is better", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }),
        TX(g, 750, 152, "CUB-200-2011 · WSOL", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 }),
        TX(g, 750, 174, "Loc Acc % — higher is better", { "font-size": 12, fill: C.sub, "text-anchor": "middle" })
      ];
    });
    var groups = [
      { b1: bar(g, 140, 400, 44, C.red, 23.68, 25, 170, "23.68"), b2: bar(g, 196, 400, 44, C.teal, 21.40, 25, 170, "21.40"), th: 0.15 },
      { b1: bar(g, 420, 400, 44, C.red, 16.45, 25, 170, "16.45"), b2: bar(g, 476, 400, 44, C.teal, 14.47, 25, 170, "14.47"), th: 0.3 },
      { b1: bar(g, 700, 400, 44, C.red, 37.12, 60, 170, "37.12"), b2: bar(g, 756, 400, 44, C.teal, 52.53, 60, 170, "52.53"), th: 0.45 }
    ];
    lay(0.62, function () {
      return [TX(g, 480, 452, "Error drops 2.28 pts on ImageNet and 1.98 on CIFAR-100; WSOL accuracy rises 15.41 pts on CUB-200 (Tables 3, 5, 9).", { "font-size": 14, fill: C.sub, "text-anchor": "middle" })];
    });
    return { update: function (p) {
      S6.upd(p);
      for (var j = 0; j < groups.length; j++) {
        var gr = groups[j];
        var e1 = clamp((p - gr.th) / 0.3, 0, 1), e2 = clamp((p - gr.th - 0.12) / 0.3, 0, 1);
        if (e1 > 0) { show(gr.b1.rect, 1); show(gr.b1.val, 1); gr.b1.set(e1); }
        if (e2 > 0) { show(gr.b2.rect, 1); show(gr.b2.val, 1); gr.b2.set(e2); }
      }
    } };
  });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "CutMix: Regularization for Localizable Features", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cut a patch, mix labels by area · ICCV 2019 · Yun et al., NAVER Clova AI Research", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

    window.PaperAnim = { mount: mount };
})();
