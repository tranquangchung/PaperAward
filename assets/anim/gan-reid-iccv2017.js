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
  step("The data problem", "images per identity in three re-ID datasets", function (g) {
    head(g, "Every identity gets ~10 photos. The CNN overfits.");
    var sets = [["Market-1501", "17.2 imgs / ID"], ["CUHK03", "9.6 imgs / ID"], ["DukeMTMC-reID", "~12 imgs / ID"]];
    var sq = [], i, j, k;
    for (k = 0; k < 3; k++) {
      var x0 = 70 + k * 200;
      TX(g, x0, 180, sets[k][0], { "font-size": 15, fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 5; i++) for (j = 0; j < 3; j++) {
        sq.push(S("rect", { x: x0 + i * 22, y: 195 + j * 22, width: 17, height: 17, rx: 2, fill: C.blue, opacity: 0.3 + 0.5 * ((i + j + k) % 4) / 4 }, g));
      }
      TX(g, x0, 285, sets[k][1], { "font-size": 13, fill: C.sub });
    }
    var cnn = S("rect", { x: 690, y: 190, width: 170, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 705, 222, "fine-tuned ResNet", { "font-size": 15, fill: C.teal });
    arrow(g, 660, 216, 686, 216, C.line);
    var bad = TX(g, 690, 285, "learns: red coat = Anna?", { "font-size": 14, fill: C.red });
    arrow(g, 775, 242, 775, 262, C.red);
    var pulse = [], t0 = 0;
    function pulseSet(a, b, col) { for (var q = 0; q < sq.length; q++) { var on = q >= a && q < b; sq[q].setAttribute("stroke", on ? col : "none"); sq[q].setAttribute("stroke-width", on ? 2 : 0); } }
    chip(g, 40, 420, 880, 44, "FEW IMAGES PER ID: THE CNN MEMORIZES COLOR, CAMERA AND POSE SHORTCUTS.", C.red);
    return { update: function (tt) {
      var ph = (tt * 3) % 1;
      pulseSet(Math.floor(ph * sq.length), Math.floor(ph * sq.length) + 15, C.orange);
      bad.setAttribute("opacity", 0.55 + 0.45 * Math.abs(Math.sin(tt * 6)));
    } };
  });

  step("The pipeline", "GAN mines the training set; the CNN eats real + fake", function (g) {
    head(g, "Generate fakes from your own training set, then train as usual");
    var real = S("rect", { x: 50, y: 170, width: 150, height: 50, rx: 8, fill: "#16324a", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 62, 200, "Real labeled crops", { "font-size": 14, fill: C.ink });
    var gan = S("rect", { x: 280, y: 170, width: 150, height: 50, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 300, 192, "DCGAN", { "font-size": 15, fill: C.purple, "font-weight": 700 });
    TX(g, 300, 210, "G vs D", { "font-size": 12, fill: C.sub });
    var fake = S("rect", { x: 510, y: 170, width: 150, height: 50, rx: 8, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 522, 192, "Fake pedestrians", { "font-size": 14, fill: C.red });
    TX(g, 522, 210, "unlabeled, 128x128", { "font-size": 11, fill: C.sub });
    var mix = S("rect", { x: 395, y: 290, width: 170, height: 50, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 410, 312, "Mixed training set", { "font-size": 14, fill: C.orange });
    TX(g, 410, 330, "shuffled real + fake", { "font-size": 11, fill: C.sub });
    var cnn = S("rect", { x: 680, y: 290, width: 200, height: 50, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 695, 312, "ResNet-50 + LSRO", { "font-size": 14, fill: C.teal });
    TX(g, 695, 330, "2,048-d embedding", { "font-size": 11, fill: C.sub });
    arrow(g, 200, 195, 276, 195, C.line);
    arrow(g, 430, 195, 506, 195, C.line);
    arrow(g, 125, 220, 125, 315, C.line);
    arrow(g, 125, 315, 391, 315, C.line);
    arrow(g, 585, 220, 585, 265, C.line);
    arrow(g, 585, 265, 500, 290, C.line);
    arrow(g, 565, 315, 676, 315, C.line);
    var boxes = [real, gan, fake, mix, cnn], bi = 0;
    chip(g, 40, 420, 880, 44, "NO NEW LABELS, NO NEW DATA COLLECTION: THE GAN EXPANDS THE TRAINING SET ITSELF.", C.teal);
    return { update: function (tt) {
      var k = Math.floor(tt * 5) % 5;
      for (var b = 0; b < boxes.length; b++) {
        boxes[b].setAttribute("stroke-width", b === k ? 3.5 : 2);
      }
    } };
  });

  step("The key idea", "one-hot labels for real, uniform labels for fake", function (g) {
    head(g, "LSRO: a generated photo belongs to no identity");
    TX(g, 90, 175, "Real image (Anna)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var names = ["Anna", "Ben", "Cleo", "Dan", "Eli", "Fay", "Gus", "Hana"];
    var rDots = [], fDots = [], i;
    for (i = 0; i < 8; i++) {
      rDots.push(S("rect", { x: 90 + i * 40, y: 190, width: 30, height: 30, rx: 15, fill: i === 0 ? C.teal : C.line, stroke: C.line, "stroke-width": 1 }, g));
      fDots.push(S("rect", { x: 540 + i * 40, y: 190, width: 30, height: 30, rx: 15, fill: C.line, stroke: C.line, "stroke-width": 1 }, g));
      TX(g, 92 + i * 40, 245, names[i], { "font-size": 11, fill: C.sub });
      TX(g, 540 + i * 40, 245, "1/K", { "font-size": 11, fill: C.sub });
    }
    var rImg = S("rect", { x: 380, y: 300, width: 90, height: 90, rx: 6, fill: "#16324a", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 392, 350, "real photo", { "font-size": 12, fill: C.sub });
    var fImg = S("rect", { x: 700, y: 300, width: 90, height: 90, rx: 6, fill: "#3a1622", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 706, 350, "GAN fake", { "font-size": 12, fill: C.sub });
    arrow(g, 470, 345, 536, 345, C.line);
    arrow(g, 790, 345, 845, 345, C.line);
    var oneHot = TX(g, 90, 330, "target: 1 for Anna, 0 else", { "font-size": 14, fill: C.teal });
    var uniform = TX(g, 540, 330, "target: 1/K for everyone", { "font-size": 14, fill: C.orange });
    chip(g, 40, 420, 880, 44, "REAL -> ONE-HOT. FAKE -> UNIFORM 1/K. THE HEAD STAYS K-CLASSES: NO 'FAKE' CLASS.", C.orange);
    return { update: function (tt) {
      var ph = (tt * 4) % 1, idx = Math.floor(ph * 8);
      for (var d = 0; d < 8; d++) {
        fDots[d].setAttribute("fill", d === idx ? C.orange : "#2c3a2c");
        fDots[d].setAttribute("opacity", d === idx ? 1 : 0.55);
      }
      oneHot.setAttribute("opacity", 0.6 + 0.4 * Math.abs(Math.sin(tt * 4)));
      uniform.setAttribute("opacity", 0.6 + 0.4 * Math.abs(Math.sin(tt * 4 + 3.14)));
    } };
  });

  step("The loss", "one cross-entropy, switched by an indicator", function (g) {
    head(g, "l_LSRO = -(1-Z) log p(y) - (Z/K) sum_k log p(k)");
    TX(g, 60, 185, "plain cross-entropy (Eq. 1-3):", { "font-size": 15, fill: C.sub });
    var boxR = S("rect", { x: 60, y: 200, width: 380, height: 90, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 80, 235, "Z = 0  (real image)", { "font-size": 16, fill: C.blue, "font-weight": 700 });
    TX(g, 80, 265, "l = -log p(y)   one-hot target", { "font-size": 15, fill: C.ink });
    var boxF = S("rect", { x: 520, y: 200, width: 380, height: 90, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 540, 235, "Z = 1  (GAN fake)", { "font-size": 16, fill: C.orange, "font-weight": 700 });
    TX(g, 540, 265, "l = -(1/K) sum_k log p(k)   uniform", { "font-size": 15, fill: C.ink });
    var zTx = TX(g, 420, 340, "Z", { "font-size": 26, fill: C.ink, "font-weight": 800 });
    var note = TX(g, 250, 380, "both kinds shuffle through one batch; no extra head", { "font-size": 14, fill: C.sub });
    chip(g, 40, 420, 880, 44, "ONE INDICATOR Z: REAL CROPS TRAIN THE ID, FAKES FLATTEN THE SOFTMAX.", C.teal);
    return { update: function (tt) {
      var onR = Math.floor(tt * 4) % 2 === 0;
      boxR.setAttribute("stroke-width", onR ? 4 : 2);
      boxF.setAttribute("stroke-width", onR ? 2 : 4);
      zTx.setAttribute("fill", onR ? C.blue : C.orange);
    } };
  });

  step("Why it works", "the green-coat shortcut loses its payoff", function (g) {
    head(g, "If green = Anna is fake news, the loss says so");
    TX(g, 70, 180, "Training set: one green-coated identity", { "font-size": 14, fill: C.sub });
    var person = S("rect", { x: 70, y: 195, width: 46, height: 90, rx: 6, fill: "#1d4a35", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 60, 310, "green coat", { "font-size": 12, fill: C.teal });
    TX(g, 70, 355, "CNN shortcut:", { "font-size": 14, fill: C.sub });
    TX(g, 70, 380, "green -> 'Anna' (confident)", { "font-size": 14, fill: C.red });
    arrow(g, 130, 240, 250, 240, C.line);
    var fake = S("rect", { x: 255, y: 195, width: 46, height: 90, rx: 6, fill: "#1d4a35", stroke: C.red, "stroke-width": 2, opacity: 0.8 }, g);
    TX(g, 240, 310, "GAN fake, also green", { "font-size": 12, fill: C.red });
    TX(g, 340, 245, "LSRO: uniform 1/K", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    arrow(g, 305, 240, 335, 240, C.orange);
    var bars = [], names = ["Anna", "Ben", "Cleo"], i;
    for (i = 0; i < 3; i++) {
      bars.push(S("rect", { x: 520 + i * 90, y: 300, width: 56, height: 90, fill: C.teal, opacity: 0.85 }, g));
      TX(g, 530 + i * 90, 412, names[i], { "font-size": 13, fill: C.sub });
    }
    TX(g, 520, 175, "softmax on the fake", { "font-size": 14, fill: C.sub });
    var penal = TX(g, 640, 240, "penalized for confidence", { "font-size": 14, fill: C.red });
    chip(g, 40, 420, 880, 44, "NAMING A FAKE WITH CONFIDENCE IS PENALIZED: ATTRIBUTE SHORTCUTS STOP PAYING OFF.", C.red);
    return { update: function (tt) {
      var ph = (tt * 2) % 1;
      var spike = 90 * (0.25 + 0.75 * Math.abs(Math.sin(ph * 3.14)));
      var flat = 90 * 0.33;
      for (var b = 0; b < 3; b++) {
        var h = b === 0 ? lerp(spike, flat, ease(ph)) : flat;
        bars[b].setAttribute("height", h);
        bars[b].setAttribute("y", 300 + 90 - h);
      }
      penal.setAttribute("opacity", 0.5 + 0.5 * Math.abs(Math.sin(tt * 5)));
    } };
  });

  step("Results", "Market-1501 rank-1 vs number of GAN images", function (g) {
    head(g, "More fakes help - until they swamp the real data");
    var xs = ["0", "12k", "18k", "24k", "30k", "36k"];
    var vals = [73.69, 76.81, 77.26, 78.06, 77.38, 76.07];
    var bars = [], valTx = [], i;
    for (i = 0; i < 6; i++) {
      bars.push(S("rect", { x: 130 + i * 120, y: 360, width: 64, height: 4, fill: i === 3 ? C.teal : C.sub }, g));
      valTx.push(TX(g, 130 + i * 120, 350, "", { "font-size": 13, fill: C.ink, "text-anchor": "middle" }));
      TX(g, 130 + i * 120 + 32, 385, xs[i], { "font-size": 13, fill: C.sub });
    }
    TX(g, 130, 410, "GAN images added (real set = 12,936)", { "font-size": 13, fill: C.dim });
    var peak = TX(g, 430, 175, "peak: 78.06 rank-1 (+4.37)", { "font-size": 16, fill: C.teal, "font-weight": 700 });
    var warn = TX(g, 560, 200, "too many -> flat predictions", { "font-size": 14, fill: C.red });
    TX(g, 70, 165, "LSRO beats 'All in one' & pseudo-label", { "font-size": 14, fill: C.sub });
    chip(g, 40, 424, 880, 40, "SWEET SPOT: ABOUT 2x GAN IMAGES AS REAL. +4.37 RANK-1, +4.75 mAP.", C.orange);
    return { update: function (tt) {
      var p = tt * 6, k = clamp(Math.floor(p), 0, 5), fr = clamp(p - k, 0, 1);
      for (var b = 0; b < 6; b++) {
        var full = 150 * (vals[b] - 70) / 10;
        var h = b < k ? full : (b === k ? full * ease(fr) : 4);
        bars[b].setAttribute("height", h);
        bars[b].setAttribute("y", 360 - h);
        valTx[b].textContent = b <= k ? vals[b].toFixed(1) : "";
        valTx[b].setAttribute("y", 352 - h);
      }
      peak.setAttribute("opacity", k >= 3 ? 1 : 0.25);
      warn.setAttribute("opacity", k >= 4 ? 1 : 0.25);
    } };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Unlabeled Samples Generated by GAN Improve the Person Re-identification Baseline in vitro", { "font-size": 16, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A DCGAN mines the training set for fake pedestrians; uniform LSRO labels tame them.", { "font-size": 16, fill: C.sub });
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

