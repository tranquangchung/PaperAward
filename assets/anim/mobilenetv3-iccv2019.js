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

  step("The frontier", "ImageNet top-1 vs Pixel 1 latency", function (g) {
    head(g, "Same accuracy as MnasNet, 20% less latency than V2");
    var X = function (l) { return 130 + (l - 30) * 11.6; };
    var Y = function (a) { return 380 - (a - 68) * 24.4; };
    S("line", { x1: 130, y1: 380, x2: 710, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 130, y1: 380, x2: 130, y2: 150, stroke: C.line, "stroke-width": 2 }, g);
    TX(g, 380, 405, "Pixel 1 latency (ms)", { "font-size": 13, fill: C.sub });
    TX(g, 60, 260, "top-1 %", { "font-size": 13, fill: C.sub });
    var pts = [[64, 72.0, C.teal, "V2 1.0"], [71, 75.2, C.red, "MnasNet-A1"], [72, 74.6, C.orange, "ProxylessNAS"], [51, 75.2, C.blue, "V3-Large"], [39, 73.3, C.purple, "V3-L 0.75"]];
    var dots = [], labs = [];
    for (var i = 0; i < pts.length; i++) {
      dots.push(S("circle", { cx: X(pts[i][0]), cy: Y(pts[i][1]), r: 6, fill: pts[i][2] }, g));
      labs.push(TX(g, X(pts[i][0]) + 10, Y(pts[i][1]) - 8, pts[i][3], { "font-size": 12, fill: pts[i][2] }));
    }
    var note = TX(g, 430, 170, "V3 sits up and left of V2", { "font-size": 15, fill: C.blue, "font-weight": 700 });
    chip(g, 40, 424, 880, 40, "MADDs LIE: SEARCH MUST REWARD MEASURED PHONE LATENCY, NOT FLOPs.", C.teal);
    return { update: function (tt) {
      var p = clamp((tt - 0.3) / 0.5, 0, 1);
      for (var d = 0; d < dots.length; d++) {
        var on = d >= 3 ? ease(p) : 1;
        dots[d].setAttribute("r", 6 * on);
        labs[d].setAttribute("opacity", on);
      }
      note.setAttribute("opacity", p);
    } };
  });

  step("Two searches", "NAS picks block types, NetAdapt picks widths", function (g) {
    head(g, "Complementary search: structure globally, width locally");
    var b1 = S("rect", { x: 50, y: 160, width: 200, height: 64, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 62, 186, "Platform-aware NAS", { "font-size": 15, fill: C.blue, "font-weight": 700 });
    TX(g, 62, 208, "RL controller, block types", { "font-size": 12, fill: C.sub });
    var b2 = S("rect", { x: 300, y: 160, width: 200, height: 64, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 312, 186, "NetAdapt", { "font-size": 15, fill: C.purple, "font-weight": 700 });
    TX(g, 312, 208, "layer-wise width pruning", { "font-size": 12, fill: C.sub });
    var b3 = S("rect", { x: 550, y: 160, width: 200, height: 64, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 562, 186, "Manual redesign", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    TX(g, 562, 208, "head, stem, h-swish", { "font-size": 12, fill: C.sub });
    arrow(g, 250, 192, 296, 192, C.line);
    arrow(g, 500, 192, 546, 192, C.line);
    TX(g, 60, 260, "NAS swaps blocks:", { "font-size": 13, fill: C.sub });
    var bl = [], i;
    for (i = 0; i < 4; i++) bl.push(S("rect", { x: 60 + i * 46, y: 275, width: 34, height: 40 + i * 8, rx: 4, fill: C.blue, opacity: 0.5 }, g));
    TX(g, 310, 260, "NetAdapt prunes widths:", { "font-size": 13, fill: C.sub });
    var bars = [];
    for (i = 0; i < 4; i++) bars.push(S("rect", { x: 310 + i * 46, y: 275, width: 34, height: 40, rx: 4, fill: C.purple, opacity: 0.6 }, g));
    var note = TX(g, 60, 360, "reward = ACC(m) x [LAT(m)/TAR]^w, latency from the phone", { "font-size": 14, fill: C.ink });
    chip(g, 40, 424, 880, 40, "SEARCH EXPLORES WHAT HUMANS CANNOT: HUNDREDS OF BLOCK x WIDTH COMBINATIONS.", C.purple);
    return { update: function (tt) {
      var ph = Math.floor(tt * 6) % 3;
      b1.setAttribute("stroke-width", ph === 0 ? 4 : 2);
      b2.setAttribute("stroke-width", ph === 1 ? 4 : 2);
      b3.setAttribute("stroke-width", ph === 2 ? 4 : 2);
      for (var b = 0; b < 4; b++) {
        bl[b].setAttribute("opacity", (b === Math.floor(tt * 8) % 4) ? 0.95 : 0.4);
        var frac = 1 - 0.15 * ((Math.floor(tt * 8) % 4) + 1);
        bars[b].setAttribute("height", 40 * (b <= Math.floor(tt * 8) % 4 ? frac : 1));
      }
    } };
  });

  step("The reward", "accuracy times a latency penalty", function (g) {
    head(g, "reward = ACC(m) x [LAT(m)/TAR]^w");
    var PX = function (x) { return 80 + (x - 0.5) * 266.7; };
    var PY = function (p) { return 250 - (p - 1.0) * 900; };
    S("line", { x1: 80, y1: 250, x2: 480, y2: 250, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    TX(g, 486, 254, "1.0", { "font-size": 12, fill: C.dim });
    var pts7 = [], pts15 = [], i, x;
    for (i = 0; i <= 24; i++) {
      x = 0.5 + i * (1.5 / 24);
      pts7.push(PX(x) + "," + PY(Math.pow(x, -0.07)).toFixed(1));
      pts15.push(PX(x) + "," + PY(Math.pow(x, -0.15)).toFixed(1));
    }
    S("polyline", { points: pts7.join(" "), fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
    S("polyline", { points: pts15.join(" "), fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "6 4" }, g);
    TX(g, 80, 368, "LAT / TAR", { "font-size": 13, fill: C.sub });
    TX(g, 76, 388, "0.5", { "font-size": 12, fill: C.dim });
    TX(g, 462, 388, "2.0", { "font-size": 12, fill: C.dim });
    var dot = S("circle", { cx: 80, cy: 151, r: 7, fill: C.orange }, g);
    S("line", { x1: 540, y1: 180, x2: 580, y2: 180, stroke: C.blue, "stroke-width": 3 }, g);
    TX(g, 590, 185, "w = -0.07 (Large, ~80 ms)", { "font-size": 15, fill: C.blue });
    S("line", { x1: 540, y1: 212, x2: 580, y2: 212, stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "6 4" }, g);
    TX(g, 590, 217, "w = -0.15 (Small)", { "font-size": 15, fill: C.orange });
    TX(g, 540, 262, "small nets lose accuracy faster", { "font-size": 14, fill: C.sub });
    TX(g, 540, 286, "with latency, so the penalty", { "font-size": 14, fill: C.sub });
    TX(g, 540, 310, "needs a stronger exponent", { "font-size": 14, fill: C.sub });
    chip(g, 40, 424, 880, 40, "REWARD USES MEASURED LATENCY ON THE PHONE: THE SEARCH NEVER SEES FLOPs ALONE.", C.blue);
    return { update: function (tt) {
      var x = 0.5 + ((tt * 2) % 1) * 1.5;
      dot.setAttribute("cx", PX(x));
      dot.setAttribute("cy", PY(Math.pow(x, -0.15)));
    } };
  });

  step("NetAdapt", "pick the best slope, not the biggest cut (illustrative numbers)", function (g) {
    head(g, "each step: max dAcc / |d latency| under a latency budget");
    var rows = [["96 -> 88 ch", "-0.06% acc", "-1.0 ms", 0.060, C.teal], ["96 -> 80 ch", "-0.10% acc", "-2.0 ms", 0.050, C.dim]];
    var i;
    for (i = 0; i < 2; i++) {
      var y = 190 + i * 80;
      TX(g, 80, y + 20, rows[i][0], { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 80, y + 44, rows[i][1] + "  |  " + rows[i][2], { "font-size": 14, fill: C.sub });
      S("rect", { x: 380, y: y, width: 380 * rows[i][3] / 0.07, height: 34, rx: 4, fill: rows[i][4], opacity: i === 0 ? 0.9 : 0.6 }, g);
      TX(g, 390 + 380 * rows[i][3] / 0.07, y + 24, rows[i][3].toFixed(3) + " acc pts / ms", { "font-size": 14, fill: rows[i][4] === C.teal ? C.teal : C.sub });
    }
    var win = S("rect", { x: 66, y: 170, width: 830, height: 74, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    TX(g, 80, 356, "the milder prune wins: steeper slope, so width stays on the frontier", { "font-size": 15, fill: C.teal });
    chip(g, 40, 424, 880, 40, "PROPOSALS ARE DISCRETE: RANK BY ACCURACY PER MILLISECOND, NOT BY SPEED GAINED.", C.teal);
    return { update: function (tt) {
      win.setAttribute("opacity", 0.5 + 0.5 * Math.abs(Math.sin(tt * 4)));
    } };
  });

  step("h-swish", "swish with a hard sigmoid, late in the net", function (g) {
    head(g, "h-swish(x) = x * ReLU6(x+3) / 6");
    var pts = [], i, x, s;
    for (i = 0; i <= 40; i++) {
      x = -5 + i * 0.25;
      s = 1 / (1 + Math.exp(-x));
      pts.push((120 + (x + 5) * 30) + "," + (330 - (x * s + 1) * 22));
    }
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    var hp = [], hx;
    for (i = 0; i <= 40; i++) {
      hx = -5 + i * 0.25;
      hp.push((120 + (hx + 5) * 30) + "," + (330 - (hx * Math.min(Math.max(hx + 3, 0), 6) / 6 + 1) * 22));
    }
    S("polyline", { points: hp.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    TX(g, 130, 355, "swish (solid) vs h-swish (dashed): nearly the same curve", { "font-size": 13, fill: C.sub });
    TX(g, 620, 180, "where it is used:", { "font-size": 14, fill: C.sub });
    var bl = [];
    for (i = 0; i < 16; i++) bl.push(S("rect", { x: 620 + (i % 8) * 34, y: 200 + Math.floor(i / 8) * 44, width: 26, height: 34, rx: 3, fill: i < 8 ? C.line : C.orange, opacity: i < 8 ? 0.8 : 0.85 }, g));
    TX(g, 620, 300, "ReLU (first half)", { "font-size": 12, fill: C.sub });
    TX(g, 620, 322, "h-swish (second half)", { "font-size": 12, fill: C.orange });
    var pay = TX(g, 620, 360, "+0.7 top-1 for ~+1 ms", { "font-size": 15, fill: C.teal, "font-weight": 700 });
    chip(g, 40, 424, 880, 40, "H-SWISH: A CHEAPER SWISH, MORE QUANTIZATION-FRIENDLY, AN ATOMIC TFLITE OP.", C.orange);
    return { update: function (tt) {
      var k = Math.floor(tt * 16);
      for (var b = 0; b < 16; b++) bl[b].setAttribute("opacity", b <= k ? (b < 8 ? 0.8 : 0.95) : 0.25);
      pay.setAttribute("opacity", k >= 8 ? 1 : 0.3);
    } };
  });

  step("Redesign + payoff", "move the expensive head conv after pooling", function (g) {
    head(g, "7 ms (11% of runtime) and 30M MAdds saved at the head");
    TX(g, 70, 175, "before:", { "font-size": 14, fill: C.sub });
    var pre = ["960", "3x3 DW", "1x1", "1x1 expand", "7x7", "avg", "1000"];
    for (var i = 0; i < 7; i++) {
      var w = i === 3 ? 70 : 62;
      S("rect", { x: 70 + i * 78, y: 190, width: w, height: 40, rx: 4, fill: i === 3 ? C.red : C.line, opacity: i === 3 ? 0.85 : 0.7 }, g);
      TX(g, 74 + i * 78, 215, pre[i], { "font-size": 11, fill: i === 3 ? "#fff" : C.sub });
    }
    TX(g, 70, 262, "1x1 expansion runs at 7x7 resolution: 7 ms", { "font-size": 13, fill: C.red });
    TX(g, 70, 305, "after:", { "font-size": 14, fill: C.sub });
    var post = ["960", "1x1 + H-swish", "avg-pool", "1x1 @1x1", "1000"];
    for (i = 0; i < 5; i++) {
      S("rect", { x: 70 + i * 96, y: 320, width: 82, height: 40, rx: 4, fill: i === 3 ? C.teal : C.line, opacity: i === 3 ? 0.85 : 0.7 }, g);
      TX(g, 76 + i * 96, 345, post[i], { "font-size": 11, fill: i === 3 ? "#0e1217" : C.sub });
    }
    TX(g, 70, 388, "same features at 1x1: nearly free; prior bottleneck projection dropped", { "font-size": 13, fill: C.teal });
    var bV2 = S("rect", { x: 640, y: 300, width: 70, height: 60, fill: C.dim }, g);
    var bV3 = S("rect", { x: 760, y: 260, width: 70, height: 100, fill: C.teal }, g);
    TX(g, 640, 380, "V2: 72.0 @64ms", { "font-size": 12, fill: C.sub });
    TX(g, 760, 380, "V3: 75.2 @51ms", { "font-size": 12, fill: C.teal });
    chip(g, 40, 424, 880, 40, "SEARCH + REDESIGN TOGETHER: 75.2% TOP-1 AT 51 MS ON PIXEL 1.", C.teal);
    return { update: function (tt) {
      var h2 = 100 * ease(clamp(tt * 1.6, 0, 1)), h1 = 60 * ease(clamp(tt * 1.6, 0, 1));
      bV3.setAttribute("height", h2); bV3.setAttribute("y", 360 - h2);
      bV2.setAttribute("height", h1); bV2.setAttribute("y", 360 - h1);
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
    TX(svg, 40, 54, "Searching for MobileNetV3", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A latency-rewarded NAS, NetAdapt width pruning, and h-swish push the mobile frontier.", { "font-size": 16, fill: C.sub });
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

