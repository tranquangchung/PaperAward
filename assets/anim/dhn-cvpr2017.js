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
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  // ---- Scene 1: domain shift ----
  step("Art photos are labeled; clipart of the same objects is not.", "The rendering style, not the object, changes.", function (g) {
    head(g, "The domain shift problem");
    S("rect", { x: 40, y: 150, width: 280, height: 110, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 60, 180, "Source: Art photos", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 60, 205, "65 categories, fully labeled", { fill: C.sub });
    chip(g, 60, 220, 80, 28, "Glasses", C.teal);
    chip(g, 150, 220, 90, 28, "Backpack", C.teal);
    chip(g, 250, 220, 60, 28, "Laptop", C.teal);
    S("rect", { x: 600, y: 150, width: 320, height: 110, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 620, 180, "Target: Clipart", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 620, 205, "same categories, unlabeled", { fill: C.sub });
    chip(g, 620, 220, 80, 28, "Glasses", C.purple);
    chip(g, 710, 220, 90, 28, "Backpack", C.purple);
    chip(g, 810, 220, 60, 28, "Laptop", C.purple);
    arrow(g, 330, 205, 590, 205, C.dim);
    TX(g, 40, 292, "Learned feature space", { fill: C.dim, "font-size": 14 });
    S("line", { x1: 510, y1: 302, x2: 510, y2: 405, stroke: C.line, "stroke-width": 2, "stroke-dasharray": "6 6" }, g);
    chip(g, 448, 268, 124, 28, "classifier fails", C.red);
    function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    var i;
    for (i = 0; i < 12; i++) {
      var a1 = pr(i) * 6.283, r1 = 12 + pr(i + 50) * 48;
      S("circle", { cx: 330 + r1 * Math.cos(a1), cy: 352 + r1 * Math.sin(a1), r: 5, fill: C.teal }, g);
    }
    for (i = 0; i < 12; i++) {
      var a2 = pr(i + 9) * 6.283, r2 = 12 + pr(i + 70) * 48;
      TX(g, 690 + r2 * Math.cos(a2), 358 + r2 * Math.sin(a2), "+", { fill: C.purple, "font-size": 15, "font-weight": 700 });
    }
    var bad = [];
    bad.push(TX(g, 478, 344, "+", { fill: C.red, "font-size": 15, "font-weight": 700 }));
    bad.push(TX(g, 493, 372, "+", { fill: C.red, "font-size": 15, "font-weight": 700 }));
    TX(g, 296, 424, "Art", { fill: C.teal, "font-size": 13 });
    TX(g, 676, 424, "Clipart", { fill: C.purple, "font-size": 13 });
    chip(g, 40, 434, 880, 42, "Same objects, different rendering: a source-trained classifier misreads clipart", C.orange);
    return {
      update: function (t) {
        var o = 0.45 + 0.55 * Math.abs(Math.sin(t * 9));
        bad.forEach(function (n) { n.setAttribute("opacity", o); });
      }
    };
  });

  // ---- Scene 2: architecture ----
  step("One VGG-F backbone, both domains, a hash head instead of softmax.", "Everything is trained on the combined batch.", function (g) {
    head(g, "Architecture: conv stack + hash-fc8");
    var boxes = [];
    function box(x, w, lines, col) {
      var b = S("g", {}, g);
      S("rect", { x: x, y: 225, width: w, height: 64, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, b);
      lines.forEach(function (s, i) {
        TX(b, x + w / 2, 250 + i * 20, s, { "font-size": 13, fill: i === 0 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": i === 0 ? 700 : 400 });
      });
      boxes.push(b);
      return b;
    }
    box(40, 118, ["Source batch", "Target batch"], C.blue);
    var cx;
    for (cx = 0; cx < 5; cx++) box(188 + cx * 64, 56, ["conv" + (cx + 1)], C.line);
    box(530, 76, ["fc6", "4096"], C.line);
    box(636, 76, ["fc7", "4096"], C.line);
    box(742, 150, ["hash-fc8", "fc8 > BN > tanh"], C.teal);
    arrow(g, 160, 257, 186, 257, C.dim);
    arrow(g, 508, 257, 528, 257, C.dim);
    arrow(g, 608, 257, 634, 257, C.dim);
    arrow(g, 714, 257, 740, 257, C.dim);
    arrow(g, 817, 291, 817, 322, C.teal);
    var code = [];
    var bits = ["+1", "-1", "+1", "-1", "-1", "+1", "-1", "+1"];
    for (var i = 0; i < 8; i++) {
      var c = chip(g, 560 + i * 46, 326, 40, 30, bits[i], C.teal);
      code.push(c);
    }
    TX(g, 560, 386, "u in [-1,+1]^64   ->   h = sgn(u): 64-bit binary code", { fill: C.sub, "font-size": 14 });
    chip(g, 40, 320, 300, 34, "no softmax head at the end", C.orange);
    chip(g, 40, 434, 880, 42, "hash-fc8 = fc8 -> batch-norm -> tanh: continuous codes, sgn() makes them binary", C.teal);
    return {
      update: function (t) {
        boxes.forEach(function (b, i) {
          b.setAttribute("opacity", clamp((t - i * 0.06) * 8, 0, 1));
        });
        code.forEach(function (c, i) {
          c.setAttribute("opacity", clamp((t - 0.55 - i * 0.04) * 8, 0, 1));
        });
      }
    };
  });

  // ---- Scene 3: MK-MMD alignment ----
  step("Multi-layer MK-MMD pulls source and target features together.", "Matched at fc6, fc7 and fc8 - not just the top.", function (g) {
    head(g, "Erasing the gap: multi-layer MK-MMD");
    function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    var i, j;
    var src = [], tgt = [];
    for (i = 0; i < 12; i++) {
      var a1 = pr(i) * 6.283, r1 = 12 + pr(i + 50) * 48;
      src.push(S("circle", { cx: 320 + r1 * Math.cos(a1), cy: 290 + r1 * Math.sin(a1), r: 5, fill: C.teal }, g));
    }
    var offs = [];
    for (j = 0; j < 12; j++) {
      var a2 = pr(j + 9) * 6.283, r2 = 12 + pr(j + 70) * 48;
      offs.push([r2 * Math.cos(a2), r2 * Math.sin(a2)]);
    }
    for (i = 0; i < 12; i++) {
      tgt.push(TX(g, 0, 0, "+", { fill: C.purple, "font-size": 15, "font-weight": 700 }));
    }
    var panel = S("g", {}, g);
    S("rect", { x: 620, y: 165, width: 300, height: 190, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, panel);
    TX(panel, 640, 192, "domain distance d^2 per layer", { fill: C.sub, "font-size": 14 });
    var mbars = [], vals = [0.83, 0.55, 0.31], names = ["fc6", "fc7", "fc8"];
    for (i = 0; i < 3; i++) {
      TX(panel, 640, 226 + i * 42, names[i], { fill: C.ink, "font-size": 14, "font-weight": 700 });
      mbars.push(S("rect", { x: 690, y: 214 + i * 42, width: vals[i] * 250, height: 16, rx: 4, fill: C.orange }, panel));
    }
    TX(g, 40, 250, "Art", { fill: C.teal, "font-size": 14 });
    TX(g, 40, 274, "features", { fill: C.teal, "font-size": 14 });
    var tlab = TX(g, 0, 0, "Clipart features", { fill: C.purple, "font-size": 14 });
    TX(g, 40, 396, "M(U_s, U_t) = sum over layers l in {fc6, fc7, fc8} of MMD^2 between features", { fill: C.sub, "font-size": 14 });
    chip(g, 40, 434, 880, 42, "Match the feature distributions at three depths, so codes transfer across domains", C.teal);
    return {
      update: function (t) {
        var e = ease(t);
        var cx = lerp(660, 410, e);
        for (var i = 0; i < tgt.length; i++) {
          tgt[i].setAttribute("x", cx + offs[i][0]);
          tgt[i].setAttribute("y", 296 + offs[i][1]);
        }
        tlab.setAttribute("x", cx + 55);
        tlab.setAttribute("y", 250);
        mbars.forEach(function (b, k) { b.setAttribute("width", vals[k] * 250 * (1 - 0.82 * e)); });
      }
    };
  });

  // ---- Scene 4: hash + entropy losses ----
  step("Source labels sharpen the codes; entropy commits target codes.", "Two losses, no target labels needed.", function (g) {
    head(g, "Sharpen codes: supervised hash + entropy");
    S("rect", { x: 40, y: 155, width: 420, height: 235, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 60, 183, "Source (labeled pairs)", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 60, 212, "same class:", { fill: C.sub });
    chip(g, 170, 196, 110, 30, "+1 -1 +1", C.teal);
    chip(g, 292, 196, 110, 30, "+1 -1 +1", C.teal);
    TX(g, 416, 216, "pull", { fill: C.teal, "font-size": 13, "font-weight": 700 });
    TX(g, 60, 258, "diff class:", { fill: C.sub });
    chip(g, 170, 242, 110, 30, "+1 +1 -1", C.red);
    chip(g, 292, 242, 110, 30, "-1 +1 +1", C.red);
    TX(g, 416, 262, "push", { fill: C.red, "font-size": 13, "font-weight": 700 });
    TX(g, 60, 305, "quantization: sgn() is not", { fill: C.sub });
    TX(g, 60, 327, "differentiable -> tanh relaxation", { fill: C.sub });
    TX(g, 60, 360, "L = supervised loss on U_s", { fill: C.ink, "font-size": 14, "font-weight": 700 });
    S("rect", { x: 500, y: 155, width: 420, height: 235, rx: 10, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 520, 183, "Target (unlabeled) -> K=5 prototypes", { "font-size": 15, "font-weight": 700, fill: C.ink });
    var p0 = [140, 120, 86, 26, 18], bars = [];
    for (var i = 0; i < 5; i++) {
      var b = S("rect", { x: 540 + i * 70, y: 0, width: 44, height: p0[i], rx: 4, fill: i === 0 ? C.purple : C.dim }, g);
      bars.push(b);
      TX(g, 540 + i * 70 + 22, 362, "K" + (i + 1), { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    }
    TX(g, 520, 384, "p_ij -> one-hot: entropy of each code -> 0", { fill: C.purple, "font-size": 13, "font-weight": 700 });
    chip(g, 40, 434, 880, 42, "Labels cluster same-class codes; entropy pushes every target code onto one category", C.purple);
    return {
      update: function (t) {
        var e = ease(t);
        bars.forEach(function (b, i) {
          var h = lerp(p0[i], i === 0 ? 150 : 6, e);
          b.setAttribute("height", h);
          b.setAttribute("y", 350 - h);
        });
      }
    };
  });

  // ---- Scene 5: total loss ----
  step("The three terms are summed and trained in one gradient step.", "eta = 1; gamma is picked per task on the domain classifier.", function (g) {
    head(g, "One loss, one backprop");
    var chips5 = [];
    chips5.push(chip(g, 70, 190, 200, 46, "L(U_s)  supervised hash", C.red));
    chips5.push(chip(g, 70, 254, 200, 46, "gamma . M(U_s,U_t)  MK-MMD", C.teal));
    chips5.push(chip(g, 70, 318, 200, 46, "eta . H(U_s,U_t)  entropy", C.purple));
    TX(g, 300, 224, "+", { fill: C.sub, "font-size": 22, "font-weight": 700 });
    TX(g, 300, 350, "+", { fill: C.sub, "font-size": 22, "font-weight": 700 });
    arrow(g, 275, 213, 500, 260, C.dim);
    arrow(g, 275, 277, 500, 277, C.dim);
    arrow(g, 275, 341, 500, 295, C.dim);
    var J = S("g", {}, g);
    S("rect", { x: 505, y: 235, width: 300, height: 84, rx: 10, fill: "none", stroke: C.ink, "stroke-width": 2 }, J);
    TX(J, 655, 272, "J = L + gamma*M + eta*H", { fill: C.ink, "font-size": 17, "font-weight": 800, "text-anchor": "middle" });
    TX(J, 655, 300, "min over feature extractor + hash-fc8", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
    arrow(g, 807, 277, 850, 277, C.teal);
    chip(g, 60, 388, 185, 30, "batch 650 (325+325)", C.blue);
    chip(g, 255, 388, 120, 30, "K = 5 / class", C.blue);
    chip(g, 385, 388, 175, 30, "lr 1e-4 -> 1e-5", C.blue);
    chip(g, 570, 388, 130, 30, "300 epochs", C.blue);
    chip(g, 710, 388, 90, 30, "eta = 1", C.blue);
    chip(g, 40, 434, 880, 42, "One combined batch trains both domains in a single gradient step", C.teal);
    return {
      update: function (t) {
        var e = ease(t);
        chips5.forEach(function (c, i) { c.setAttribute("opacity", clamp(e * 1.6 - i * 0.15, 0, 1)); });
        J.setAttribute("opacity", clamp((e - 0.5) * 2.4, 0, 1));
      }
    };
  });

  // ---- Scene 6: results ----
  step("DAH tops Office-Home and hashing; DANN still wins plain Office.", "Accuracy from Table 3, mAP from Table 4 of the paper.", function (g) {
    head(g, "Results: best unsupervised DA + hashing");
    TX(g, 40, 172, "Office-Home avg accuracy (%)", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    var rows = [["DAN", 43.46, C.blue], ["DANN", 44.94, C.blue], ["DAH-e", 42.69, C.dim], ["DAH", 45.54, C.teal]];
    var r6 = [];
    rows.forEach(function (r, i) {
      TX(g, 40, 212 + i * 44, r[0], { fill: r[2], "font-size": 14, "font-weight": 700 });
      r6.push(S("rect", { x: 130, y: 198 + i * 44, width: 0, height: 22, rx: 4, fill: r[2] }, g));
      r6.push(S("text", { x: 0, y: 214 + i * 44, fill: C.sub, "font-size": 13 }, g));
    });
    TX(g, 520, 172, "mAP@64-bit codes", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    var rows2 = [["NoDA", 0.278, C.blue], ["BDNN", 0.382, C.blue], ["DAH", 0.480, C.teal], ["SuH*", 0.707, C.dim]];
    rows2.forEach(function (r, i) {
      TX(g, 520, 212 + i * 44, r[0], { fill: r[2], "font-size": 14, "font-weight": 700 });
      r6.push(S("rect", { x: 610, y: 198 + i * 44, width: 0, height: 22, rx: 4, fill: r[2] }, g));
      r6.push(S("text", { x: 0, y: 214 + i * 44, fill: C.sub, "font-size": 13 }, g));
    });
    TX(g, 520, 380, "*SuH uses target labels - not unsupervised", { fill: C.orange, "font-size": 13 });
    TX(g, 40, 392, "Office (31 classes): DANN still ahead, 75.15 vs 73.04", { fill: C.orange, "font-size": 13 });
    chip(g, 40, 434, 880, 42, "Office-Home avg 45.54% and mAP@64 0.480: state of the art, unsupervised", C.teal);
    var bars6 = r6.filter(function (n) { return n.tagName === "rect"; });
    var txt6 = r6.filter(function (n) { return n.tagName === "text"; });
    return {
      update: function (t) {
        var e = ease(t);
        var wmax = [43.46, 44.94, 42.69, 45.54, 0.278, 0.382, 0.48, 0.707];
        var scale = [5.4, 5.4, 5.4, 5.4, 400, 400, 400, 400];
        var fmt = ["43.46", "44.94", "42.69", "45.54", "0.278", "0.382", "0.480", "0.707"];
        bars6.forEach(function (b, i) {
          var w = wmax[i] * scale[i] * e;
          b.setAttribute("width", w);
          var tx = txt6[i];
          tx.setAttribute("x", (i < 4 ? 130 + wmax[i] * 5.4 : 610 + wmax[i] * 400) + 8);
          tx.textContent = fmt[i];
          tx.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
        });
      }
    };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Deep Hashing Network for Unsupervised Domain Adaptation", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "MK-MMD erases the domain gap while a tanh hash head emits shared 64-bit codes.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

