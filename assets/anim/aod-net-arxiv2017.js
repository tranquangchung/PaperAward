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

  /* Scene 1 — the physics: haze is a mixture of scene light and air light */
  step("Haze mixes the scene with bright air light: I(x) = J(x)·t(x) + A·(1 − t(x)).", "Atmospheric scattering model — every dehazing method starts from here", function (g) {
    var hz = S("g", { opacity: 0 }, g);
    S("rect", { x: 80, y: 140, width: 320, height: 220, rx: 10, fill: "#3a4350" }, hz);
    S("rect", { x: 80, y: 260, width: 320, height: 100, rx: 10, fill: "#4a5563" }, hz);
    S("circle", { cx: 170, cy: 195, r: 26, fill: "#8b96a5" }, hz);
    S("rect", { x: 240, y: 220, width: 90, height: 100, rx: 6, fill: "#5a6673" }, hz);
    TX(hz, 240, 388, "hazy image I(x)", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
    var cl = S("g", { opacity: 0 }, g);
    S("rect", { x: 560, y: 140, width: 320, height: 220, rx: 10, fill: "#1c3d5a" }, cl);
    S("rect", { x: 560, y: 260, width: 320, height: 100, rx: 10, fill: "#274d3b" }, cl);
    S("circle", { cx: 650, cy: 195, r: 26, fill: C.orange }, cl);
    S("rect", { x: 720, y: 220, width: 90, height: 100, rx: 6, fill: C.red }, cl);
    TX(cl, 720, 388, "clear image J(x)", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
    var mix = S("g", { opacity: 0 }, g);
    S("line", { x1: 400, y1: 250, x2: 560, y2: 250, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#arrT)" }, mix);
    TX(mix, 480, 232, "recover", { "text-anchor": "middle", "font-size": 16, fill: C.teal, "font-weight": 700 });
    var eq = S("g", { opacity: 0 }, g);
    TX(eq, 480, 442, "I(x)  =  J(x) · t(x)  +  A · ( 1 − t(x) )", { "text-anchor": "middle", "font-size": 24, fill: C.ink, "font-weight": 700 });
    TX(eq, 480, 472, "t = how much scene light survives - A = air light, unknown per image", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    return { update: function (t) {
      hz.setAttribute("opacity", ease(t * 3));
      cl.setAttribute("opacity", ease(t * 3 - 0.7));
      mix.setAttribute("opacity", ease(t * 3 - 1.3));
      eq.setAttribute("opacity", ease(t * 2 - 1.0));
    } };
  });

  /* Scene 2 — classical pipelines: three stages, errors compound */
  step("Classical methods estimate transmission and air light in 3 stages; estimation errors corrupt the final image.", "Dark-channel prior (He et al.) and successors: DCP, CAP, NLD...", function (g) {
    var boxes = [["Estimate t(x)", "transmission map"], ["Estimate A", "global air light"], ["Recover J(x)", "invert the model"]];
    var gs = [];
    for (var i = 0; i < 3; i++) {
      var b = S("g", { opacity: 0 }, g);
      var x = 90 + i * 290;
      S("rect", { x: x, y: 150, width: 240, height: 110, rx: 12, fill: "#182230", stroke: C.line, "stroke-width": 2 }, b);
      TX(b, x + 120, 196, boxes[i][0], { "text-anchor": "middle", "font-size": 19, fill: C.ink, "font-weight": 700 });
      TX(b, x + 120, 226, boxes[i][1], { "text-anchor": "middle", "font-size": 15, fill: C.sub });
      if (i < 2) S("line", { x1: x + 240, y1: 205, x2: x + 290, y2: 205, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, b);
      var bad = S("g", { opacity: 0 }, g);
      TX(bad, x + 120, 300, "wrong estimate here", { "text-anchor": "middle", "font-size": 15, fill: C.red });
      TX(bad, x + 120, 324, "compounds downstream", { "text-anchor": "middle", "font-size": 15, fill: C.red });
      gs.push({ b: b, bad: bad });
    }
    var res = S("g", { opacity: 0 }, g);
    S("rect", { x: 330, y: 370, width: 300, height: 76, rx: 12, fill: "#2a1622", stroke: C.red, "stroke-width": 2 }, res);
    TX(res, 480, 402, "degraded output", { "text-anchor": "middle", "font-size": 18, fill: C.red, "font-weight": 700 });
    TX(res, 480, 428, "halos, color shifts, washed-out sky", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    var note = S("g", { opacity: 0 }, g);
    TX(note, 480, 486, "no priors generalize: DCP fails on sky, snow, sea - every stage is a hand-crafted guess", { "text-anchor": "middle", "font-size": 16, fill: C.orange });
    return { update: function (t) {
      for (var i = 0; i < 3; i++) {
        gs[i].b.setAttribute("opacity", ease(t * 3 - i * 0.35));
        gs[i].bad.setAttribute("opacity", ease(t * 2 - 1.2 - i * 0.2));
      }
      res.setAttribute("opacity", ease(t * 2 - 1.5));
      note.setAttribute("opacity", ease(t * 2 - 1.8));
    } };
  });

  /* Scene 3 — the folding trick: t and A collapse into one parameter K(x) */
  step("AOD-Net folds transmission and air light into one parameter K(x) - no per-image estimation at all.", "The core algebraic move of the paper", function (g) {
    var eq1 = S("g", { opacity: 0 }, g);
    TX(eq1, 480, 130, "classical inversion:  J(x) = ( I(x) − A ) / t(x)  +  A", { "text-anchor": "middle", "font-size": 22, fill: C.sub });
    var fold = S("g", { opacity: 0 }, g);
    S("rect", { x: 150, y: 170, width: 660, height: 80, rx: 12, fill: "#101d2b", stroke: C.teal, "stroke-width": 2 }, fold);
    TX(fold, 480, 220, "J(x)  =  K(x) · I(x)  −  K(x)  +  1", { "text-anchor": "middle", "font-size": 28, fill: C.teal, "font-weight": 800 });
    var kdef = S("g", { opacity: 0 }, g);
    TX(kdef, 480, 292, "K(x)  =  ( b̃(x) − A(x) ) / ( I(x) − 1 )        with  b̃ = A·(1 − t)", { "text-anchor": "middle", "font-size": 21, fill: C.ink, "font-weight": 700 });
    TX(kdef, 480, 322, "t and A never appear separately - only through K", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    var cons = S("g", { opacity: 0 }, g);
    var items = [["one map, not three", "K(x) has the same size as I - the whole atmosphere model collapses to a single channel"], ["fully differentiable", "K(x) is produced by a CNN, so gradients flow through the dehazing itself"], ["works for any scene", "no dark-channel prior to break on sky, snow or sea"]];
    for (var i = 0; i < 3; i++) {
      var x = 110 + i * 300;
      S("rect", { x: x, y: 360, width: 260, height: 104, rx: 10, fill: "#182230", stroke: C.line }, cons);
      TX(cons, x + 130, 392, items[i][0], { "text-anchor": "middle", "font-size": 16, fill: C.teal, "font-weight": 700 });
      var words = items[i][1].split(" ");
      var line = "", ly = 416;
      for (var w = 0; w < words.length; w++) {
        if ((line + " " + words[w]).length > 34) { TX(cons, x + 130, ly, line, { "text-anchor": "middle", "font-size": 13, fill: C.sub }); line = words[w]; ly += 18; }
        else line = line ? line + " " + words[w] : words[w];
      }
      TX(cons, x + 130, ly, line, { "text-anchor": "middle", "font-size": 13, fill: C.sub });
    }
    return { update: function (t) {
      eq1.setAttribute("opacity", ease(t * 3));
      fold.setAttribute("opacity", ease(t * 3 - 0.6));
      kdef.setAttribute("opacity", ease(t * 2 - 0.9));
      cons.setAttribute("opacity", ease(t * 2 - 1.3));
    } };
  });

  /* Scene 4 — the tiny network: 5 conv layers estimate K, a generation module de-hazes */
  step("A 5-layer CNN estimates K(x) from the hazy image; a one-line generation module turns it into the clear image.", "Training: MSE on synthetic pairs - 27,256 NYU-depth images with random beta, A per channel", function (g) {
    var inp = S("g", { opacity: 0 }, g);
    S("rect", { x: 60, y: 200, width: 130, height: 130, rx: 8, fill: "#3a4350", stroke: C.line }, inp);
    S("circle", { cx: 100, cy: 240, r: 14, fill: "#8b96a5" }, inp);
    S("rect", { x: 128, y: 250, width: 44, height: 60, rx: 4, fill: "#5a6673" }, inp);
    TX(inp, 125, 360, "I(x)", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
    var conv = S("g", { opacity: 0 }, g);
    var labels = ["conv 32×3", "conv 16", "conv 8", "conv 4", "conv 1"];
    for (var i = 0; i < 5; i++) {
      var x = 240 + i * 96, h = 130 - i * 18, y = 265 - (130 - h) / 2;
      S("rect", { x: x, y: y, width: 70, height: h, rx: 6, fill: "#173049", stroke: C.blue, "stroke-width": 1.5 }, conv);
      TX(conv, x + 35, 425, labels[i], { "text-anchor": "middle", "font-size": 13, fill: C.blue });
      if (i < 4) S("line", { x1: x + 70, y1: 265, x2: x + 96, y2: 265, stroke: C.sub, "stroke-width": 1.5, "marker-end": "url(#arrG)" }, conv);
    }
    S("line", { x1: 190, y1: 265, x2: 240, y2: 265, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#arrG)" }, conv);
    TX(conv, 432, 178, "K-estimation: 5 conv layers, 3 filters each", { "text-anchor": "middle", "font-size": 15, fill: C.sub });
    var out = S("g", { opacity: 0 }, g);
    S("line", { x1: 720, y1: 265, x2: 770, y2: 265, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#arrT)" }, out);
    S("rect", { x: 770, y: 200, width: 130, height: 130, rx: 8, fill: "#1c3d5a", stroke: C.teal, "stroke-width": 2 }, out);
    S("circle", { cx: 810, cy: 240, r: 14, fill: C.orange }, out);
    S("rect", { x: 838, y: 250, width: 44, height: 60, rx: 4, fill: C.red }, out);
    TX(out, 835, 360, "J(x)", { "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700 });
    var gm = S("g", { opacity: 0 }, g);
    S("rect", { x: 240, y: 450, width: 480, height: 52, rx: 8, fill: "#101d2b", stroke: C.line }, gm);
    TX(gm, 480, 482, "generation:  J = K·I − K + 1", { "text-anchor": "middle", "font-size": 18, fill: C.teal, "font-weight": 700 });
    var train = S("g", { opacity: 0 }, g);
    S("path", { d: "M 835 380 Q 835 476 730 476", fill: "none", stroke: C.purple, "stroke-width": 2, "stroke-dasharray": "6 5", "marker-end": "url(#arrP)" }, train);
    TX(train, 860, 440, "MSE loss", { "font-size": 14, fill: C.purple });
    TX(train, 860, 460, "backprop", { "font-size": 14, fill: C.purple });
    return { update: function (t) {
      inp.setAttribute("opacity", ease(t * 3));
      conv.setAttribute("opacity", ease(t * 3 - 0.5));
      out.setAttribute("opacity", ease(t * 3 - 1.2));
      gm.setAttribute("opacity", ease(t * 2 - 1.0));
      train.setAttribute("opacity", ease(t * 2 - 1.6));
    } };
  });

  /* Scene 5 — synthetic dehazing results: best PSNR and SSIM, 1/10 the CPU time of NLD */
  step("On 800 synthetic Middlebury images AOD-Net beats every classical method - in 0.65 s on CPU.", "TestSet A (3,170 NYU images): AOD-Net 19.70 dB / 0.848 SSIM - best in both columns", function (g) {
    var data = [["DCP", 18.54, 0.834], ["DehazeNet", 18.96, 0.775], ["MSCNN", 19.11, 0.830], ["CAP", 19.64, 0.837], ["AOD-Net", 19.70, 0.848]];
    var maxP = 21.0, bars = [];
    for (var i = 0; i < data.length; i++) {
      var x = 90 + i * 150, h = (data[i][1] / maxP) * 240, y = 400 - h;
      var isUs = i === data.length - 1;
      var b = S("g", { opacity: 0 }, g);
      S("rect", { x: x, y: y, width: 100, height: h, rx: 4, fill: isUs ? C.teal : C.grey }, b);
      TX(b, x + 50, y - 10, data[i][1].toFixed(2), { "text-anchor": "middle", "font-size": 15, fill: isUs ? C.teal : C.sub, "font-weight": isUs ? 800 : 400 });
      TX(b, x + 50, 426, data[i][0], { "text-anchor": "middle", "font-size": 14, fill: isUs ? C.ink : C.sub });
      bars.push({ b: b, h: h, y: y });
    }
    S("line", { x1: 70, y1: 400, x2: 860, y2: 400, stroke: C.line, "stroke-width": 2 }, g);
    var t = S("g", { opacity: 0 }, g);
    TX(t, 480, 120, "PSNR on TestSet A (dB)", { "text-anchor": "middle", "font-size": 19, fill: C.ink, "font-weight": 700 });
    var rt = S("g", { opacity: 0 }, g);
    S("rect", { x: 120, y: 452, width: 720, height: 52, rx: 10, fill: "#101d2b", stroke: C.line }, rt);
    TX(rt, 480, 484, "0.65 s per image on CPU - about 1/10 of NLD, faster than every classical pipeline", { "text-anchor": "middle", "font-size": 16, fill: C.orange, "font-weight": 700 });
    return { update: function (tt) {
      for (var i = 0; i < bars.length; i++) {
        var p = ease(tt * 3 - i * 0.25);
        bars[i].b.setAttribute("opacity", p);
        bars[i].b.querySelector("rect").setAttribute("height", Math.max(1, bars[i].h * p));
        bars[i].b.querySelector("rect").setAttribute("y", 400 - bars[i].h * p);
      }
      t.setAttribute("opacity", ease(tt * 3));
      rt.setAttribute("opacity", ease(tt * 2 - 1.4));
    } };
  });

  /* Scene 6 — headline: joint tuning lifts detection mAP under heavy haze */
  step("Plugged into Faster R-CNN with joint tuning, heavy-haze mAP jumps from 0.5155 to 0.6819.", "JAOD-F: dehazing and detection share backbone weights - no cascade at test time", function (g) {
    var data = [["Naive F-CNN", 0.5155], ["DehazeNet+F", 0.6138], ["DCP+F", 0.6267], ["Retrained F", 0.6756], ["JAOD-F", 0.6819]];
    var bars = [];
    for (var i = 0; i < data.length; i++) {
      var x = 100 + i * 160, h = (data[i][1] / 0.75) * 250, y = 400 - h;
      var isUs = i === data.length - 1;
      var b = S("g", { opacity: 0 }, g);
      S("rect", { x: x, y: y, width: 110, height: h, rx: 4, fill: isUs ? C.teal : C.grey }, b);
      TX(b, x + 55, y - 10, data[i][1].toFixed(4), { "text-anchor": "middle", "font-size": 15, fill: isUs ? C.teal : C.sub, "font-weight": isUs ? 800 : 400 });
      TX(b, x + 55, 426, data[i][0], { "text-anchor": "middle", "font-size": 14, fill: isUs ? C.ink : C.sub });
      bars.push({ b: b, h: h });
    }
    S("line", { x1: 80, y1: 400, x2: 880, y2: 400, stroke: C.line, "stroke-width": 2 }, g);
    var t = S("g", { opacity: 0 }, g);
    TX(t, 480, 118, "Detection mAP on VOC 2007, heavy-haze test set", { "text-anchor": "middle", "font-size": 19, fill: C.ink, "font-weight": 700 });
    var hi = S("g", { opacity: 0 }, g);
    TX(hi, 480, 476, "clean-data mAP is 0.6954 - JAOD-F recovers it under heavy haze (+0.166 over naive)", { "text-anchor": "middle", "font-size": 16, fill: C.orange, "font-weight": 700 });
    return { update: function (tt) {
      for (var i = 0; i < bars.length; i++) {
        var p = ease(tt * 3 - i * 0.25);
        bars[i].b.setAttribute("opacity", p);
        bars[i].b.querySelector("rect").setAttribute("height", Math.max(1, bars[i].h * p));
        bars[i].b.querySelector("rect").setAttribute("y", 400 - bars[i].h * p);
      }
      t.setAttribute("opacity", ease(tt * 3));
      hi.setAttribute("opacity", ease(tt * 2 - 1.5));
    } };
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
    TX(svg, 40, 54, "AOD-Net: An All-in-One Network for Dehazing and Beyond", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Li, Peng, Wang, Xu, Feng - arXiv 2017 - one K(x) map replaces the whole haze pipeline", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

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
    var bPrev = document.createElement("button"); bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.className = "pwa-play"; bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.className = "pwa-nav"; bNext.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 320px;font-size:15px;color:#c6d2dd;min-height:42px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:#66737f;white-space:nowrap;";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, raf = null, last = null;
    var q = (window.location.search || "").replace(/^\?/, "");
    var qStep = NaN, qT = 0;
    q.split("&").forEach(function (kv) {
      var p = kv.split("=");
      if (p[0] === "step") qStep = parseInt(p[1], 10);
      if (p[0] === "t") qT = parseFloat(p[1]) || 0;
    });
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = clamp(qT, 0, 1); playing = qT < 1; }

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