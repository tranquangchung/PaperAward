(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = {x: x, y: y, fill: C.sub, "font-size": 16};
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var el = S("text", a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  function heading(g, str) {
    TX(g, 480, 118, str, {"font-size": 17, "font-weight": 600, "text-anchor": "middle", fill: C.ink});
  }
  function chip(g, cx, cy, w, h, label, col, fs) {
    var el = S("rect", {x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: "none", stroke: col, "stroke-width": 1.6}, g);
    var tx = TX(g, cx, cy + 1, label, {"font-size": fs || 14, fill: C.ink, "text-anchor": "middle", "dominant-baseline": "middle"});
    return {el: el, tx: tx};
  }
  function panel(g, x, y, w, h, title, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: col, "stroke-width": 1.6}, g);
    TX(g, x + w / 2, y + 26, title, {"font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle"});
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.2, fill: "none", "marker-end": "url(#pwaArr)"};
    if (dash) a["stroke-dasharray"] = dash;
    return S("line", a, g);
  }
  function hbar(g, x, y, wFull, h, col) {
    S("rect", {x: x, y: y, width: wFull, height: h, rx: h / 2, fill: C.line}, g);
    var el = S("rect", {x: x, y: y, width: 0, height: h, rx: h / 2, fill: col}, g);
    return {el: el, set: function (frac) { el.setAttribute("width", Math.max(0, wFull * frac)); }};
  }
  function frame(g, x, y, w, h, stroke, col) {
    return S("rect", {x: x, y: y, width: w, height: h, rx: 6, fill: col || "#18212c", stroke: stroke || C.line, "stroke-width": 2}, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  // ---- Scene 1: video -> 3-frame clips ----
  step(
    "Scene 1 - Unlabeled driving video is cut into 3-frame clips: a target frame It flanked by sources. Static clips (flow < 1 px) are dropped - no motion, no parallax, no depth signal.",
    "44,540 KITTI 3-frame sequences; clips with mean optical flow below one pixel are excluded.",
    function (g) {
      heading(g, "The teacher is just video");
      var N = 7, fw = 96, fh = 62, gap = 14, x0 = 132, y = 200;
      var frames = [];
      for (var i = 0; i < N; i++) {
        var fr = frame(g, x0 + i * (fw + gap), y, fw, fh, i >= 2 && i <= 4 ? C.teal : C.line);
        S("rect", {x: x0 + i * (fw + gap) + 10, y: y + 34, width: fw - 20, height: 6, rx: 3, fill: C.line}, g);
        frames.push(fr);
      }
      var labels = ["It-2", "It-1", "It", "It+1", "It+2", "", ""];
      for (var j = 0; j < 5; j++) TX(g, x0 + j * (fw + gap) + fw / 2, y + fh + 22, labels[j], {"font-size": 13, "text-anchor": "middle", fill: j === 2 ? C.teal : C.dim});
      var txa = TX(g, x0 + 2 * (fw + gap) + fw / 2, y - 14, "target", {"font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle"});
      var txb = TX(g, x0 + 3 * (fw + gap) + fw / 2, y - 14, "sources", {"font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle"});
      // static-clip counter-example
      var gs = S("g", {}, g);
      var ys = 330;
      var f1 = frame(gs, 300, ys, 90, 58, C.line), f2 = frame(gs, 420, ys, 90, 58, C.line);
      S("rect", {x: 310, y: ys + 32, width: 70, height: 5, rx: 2.5, fill: C.line}, gs);
      S("rect", {x: 430, y: ys + 32, width: 70, height: 5, rx: 2.5, fill: C.line}, gs);
      TX(gs, 465, ys - 12, "camera parked: frames identical", {"font-size": 14, fill: C.dim, "text-anchor": "middle"});
      var cross = S("g", {"stroke": C.red, "stroke-width": 3, opacity: 0}, gs);
      S("line", {x1: 292, y1: ys - 6, x2: 518, y2: ys + 64}, cross);
      S("line", {x1: 518, y1: ys - 6, x2: 292, y2: ys + 64}, cross);
      TX(gs, 465, ys + 82, "flow < 1 px  ->  dropped", {"font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0}).setAttribute("class", "drop");
      var dropTx = gs.querySelector(".drop");
      return {update: function (t) {
        var s1 = seg(t, 0.15, 0.5), s2 = seg(t, 0.55, 0.9);
        for (var k = 0; k < N; k++) frames[k].setAttribute("opacity", String(0.35 + 0.65 * s1));
        txa.setAttribute("opacity", String(s1)); txb.setAttribute("opacity", String(s1));
        cross.setAttribute("opacity", String(s2));
        dropTx.setAttribute("opacity", String(s2));
        gs.setAttribute("opacity", String(0.3 + 0.7 * seg(t, 0.5, 0.6)));
      }};
    }
  );

  // ---- Scene 2: the two networks ----
  step(
    "Scene 2 - Two networks read the clip. The depth net sees only the target frame and predicts inverse depth D-hat; the pose net sees target plus source and predicts the 6-DoF camera motion between them.",
    "Depth: DispNet encoder-decoder. Pose: 7 stride-2 convs + global pool. Both trained from pixels alone.",
    function (g) {
      heading(g, "Two heads, one geometric problem");
      // depth side
      panel(g, 70, 150, 380, 300, "Depth network", C.teal);
      var i1 = chip(g, 165, 215, 130, 34, "It  (target only)", C.teal, 13);
      arrow(g, 165, 232, 165, 258, C.dim);
      S("rect", {x: 95, y: 258, width: 140, height: 52, rx: 8, fill: "#18212c", stroke: C.line}, g);
      TX(g, 165, 280, "DispNet", {"font-size": 14, fill: C.ink, "text-anchor": "middle"});
      TX(g, 165, 298, "encoder-decoder", {"font-size": 12, fill: C.dim, "text-anchor": "middle"});
      arrow(g, 235, 284, 268, 284, C.dim);
      // depth map cells
      var dmap = S("g", {}, g), cells = [];
      for (var r = 0; r < 4; r++) for (var c2 = 0; c2 < 4; c2++) {
        var v = (r + c2) / 6;
        cells.push(S("rect", {x: 272 + c2 * 30, y: 220 + r * 32, width: 28, height: 30, rx: 3, fill: C.teal, opacity: 0}, dmap));
        cells[cells.length - 1].setAttribute("fill", "rgb(" + Math.round(lerp(45, 10, v)) + "," + Math.round(lerp(212, 18, v)) + "," + Math.round(lerp(167, 24, v)) + ")");
      }
      TX(g, 332, 372, "D-hat_t  inverse depth", {"font-size": 14, fill: C.teal, "text-anchor": "middle"});
      TX(g, 260, 415, "1/(a*sigma(x)+b)", {"font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0}).setAttribute("class", "pred");
      // pose side
      panel(g, 510, 150, 380, 300, "Pose network", C.blue);
      var i2 = chip(g, 700, 215, 190, 34, "It + Is  (3 frames)", C.blue, 13);
      arrow(g, 700, 232, 700, 258, C.dim);
      S("rect", {x: 630, y: 258, width: 140, height: 52, rx: 8, fill: "#18212c", stroke: C.line}, g);
      TX(g, 700, 280, "7 conv + pool", {"font-size": 14, fill: C.ink, "text-anchor": "middle"});
      TX(g, 700, 298, "shared w/ expl. net", {"font-size": 12, fill: C.dim, "text-anchor": "middle"});
      var poseTx = TX(g, 700, 372, "T-hat(t->s): 3 rot + 3 trans", {"font-size": 14, fill: C.blue, "text-anchor": "middle"});
      TX(g, 700, 415, "camera moves along a road", {"font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0}).setAttribute("class", "note2");
      var predTx = g.querySelector(".pred"), note2 = g.querySelector(".note2");
      return {update: function (t) {
        i1.el.setAttribute("opacity", String(seg(t, 0.05, 0.2)));
        for (var k = 0; k < cells.length; k++) cells[k].setAttribute("opacity", String(0.85 * seg(t, 0.2 + k * 0.015, 0.35 + k * 0.015)));
        predTx.setAttribute("opacity", String(seg(t, 0.4, 0.55)));
        i2.el.setAttribute("opacity", String(seg(t, 0.45, 0.6)));
        poseTx.setAttribute("opacity", String(seg(t, 0.6, 0.75)));
        note2.setAttribute("opacity", String(seg(t, 0.78, 0.9)));
      }};
    }
  );
  // ---- Scene 3: projection + bilinear warp (Eq. 2) ----
  step(
    "Scene 3 - Every target pixel is back-projected along its ray, pushed out by its predicted depth, moved into the source camera by the predicted pose, and projected back (Eq. 2). Bilinear sampling makes the whole warp differentiable.",
    "Wrong depth or wrong pose -> the sampled color lands on the wrong surface -> big photometric error.",
    function (g) {
      heading(g, "p_s ~ K T-hat D-hat K^-1 p_t   (Eq. 2)");
      // left: target camera with pixel ray
      var camT = chip(g, 150, 300, 150, 40, "camera (target)", C.teal, 13);
      var rayGood = S("line", {x1: 225, y1: 300, x2: 610, y2: 250, stroke: C.teal, "stroke-width": 2.2}, g);
      var rayBad = S("line", {x1: 225, y1: 300, x2: 430, y2: 330, stroke: C.red, "stroke-width": 2.2, "stroke-dasharray": "5 5", opacity: 0}, g);
      var ptGood = S("circle", {cx: 225, cy: 300, r: 7, fill: C.teal}, g);
      var ptBad = S("circle", {cx: 225, cy: 300, r: 7, fill: C.red, opacity: 0}, g);
      // source camera + source frame
      var camS = chip(g, 700, 300, 160, 40, "camera (source)", C.blue, 13);
      var src = frame(g, 620, 150, 190, 70, C.blue);
      TX(g, 715, 180, "Is", {"font-size": 15, fill: C.blue, "text-anchor": "middle"});
      TX(g, 715, 198, "bilinear weights", {"font-size": 12, fill: C.dim, "text-anchor": "middle"});
      var land = S("circle", {cx: 715, cy: 185, r: 5, fill: C.ink, opacity: 0}, g);
      var eq = TX(g, 480, 430, "sample Is at the projected pixel; gradient flows back into depth, pose, and encoders", {"font-size": 14, fill: C.sub, "text-anchor": "middle"});
      var warn = TX(g, 480, 460, "reproducing parallax with wrong geometry is impossible -> pixels force the truth", {"font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0});
      return {update: function (t) {
        var s1 = seg(t, 0.1, 0.45), s2 = seg(t, 0.5, 0.8);
        var xg = lerp(225, 610, s1), yg = lerp(300, 250, s1);
        ptGood.setAttribute("cx", String(xg)); ptGood.setAttribute("cy", String(yg));
        var xb = lerp(225, 430, s2), yb = lerp(300, 330, s2);
        ptBad.setAttribute("cx", String(xb)); ptBad.setAttribute("cy", String(yb));
        ptBad.setAttribute("opacity", String(s2));
        rayBad.setAttribute("opacity", String(0.9 * s2));
        land.setAttribute("opacity", String(s1 * (1 - s2 * 0.6)));
        warn.setAttribute("opacity", String(seg(t, 0.82, 0.95)));
      }};
    }
  );

  // ---- Scene 4: masked photometric loss (Eq. 3) ----
  step(
    "Scene 4 - Reconstruct the target from both sources and compare pixels (Eq. 1). A third network predicts a per-pixel trust mask E-hat: loss is suppressed exactly where the static-scene assumption breaks - moving cars, occlusions, sky.",
    "Learned masks land on the vehicles and sky with no supervision about what violates the assumptions.",
    function (g) {
      heading(g, "Loss where the world cooperates, silence where it does not");
      // reconstructed vs actual
      panel(g, 60, 140, 360, 190, "Reconstructed vs actual It", C.blue);
      var fr1 = frame(g, 85, 185, 140, 100, C.line);
      var fr2 = frame(g, 265, 185, 140, 100, C.line);
      TX(g, 155, 305, "I-hat_s (warped)", {"font-size": 12, fill: C.dim, "text-anchor": "middle"});
      TX(g, 335, 305, "It (truth)", {"font-size": 12, fill: C.dim, "text-anchor": "middle"});
      var diff = S("g", {opacity: 0}, g);
      S("rect", {x: 232, y: 220, width: 26, height: 46, rx: 4, fill: C.red, opacity: 0.75}, diff);
      TX(g, 245, 205, "|diff|", {"font-size": 12, fill: C.red, "text-anchor": "middle"});
      var eq1 = TX(g, 240, 355, "Eq. 1:  sum over pixels | It(p) - I-hat_s(p) |", {"font-size": 14, fill: C.sub, "text-anchor": "middle"});
      // explainability mask
      panel(g, 540, 140, 360, 190, "Explainability net -> E-hat_s", C.orange);
      var fr3 = frame(g, 565, 185, 140, 100, C.line);
      var mask = S("g", {opacity: 0}, g);
      S("rect", {x: 575, y: 195, width: 120, height: 26, rx: 4, fill: C.red, opacity: 0.7}, mask);
      TX(g, 635, 212, "sky", {"font-size": 12, fill: C.bg, "text-anchor": "middle", "font-weight": 700}, mask);
      S("rect", {x: 610, y: 235, width: 56, height: 40, rx: 4, fill: C.red, opacity: 0.7}, mask);
      TX(g, 638, 258, "car", {"font-size": 12, fill: C.bg, "text-anchor": "middle", "font-weight": 700}, mask);
      TX(g, 780, 235, "E-hat(p) in [0,1]", {"font-size": 13, fill: C.orange, "text-anchor": "middle"});
      TX(g, 780, 258, "low = do not trust", {"font-size": 12, fill: C.dim, "text-anchor": "middle"});
      TX(g, 780, 281, "regularizer keeps", {"font-size": 12, fill: C.dim, "text-anchor": "middle"});
      TX(g, 780, 298, "E-hat from collapsing", {"font-size": 12, fill: C.dim, "text-anchor": "middle"});
      var eq3 = TX(g, 480, 400, "Eq. 3:  L = sum_p  E-hat_s(p) | It(p) - I-hat_s(p) |     (lambda_e = 0.2 keeps masks alive)", {"font-size": 15, fill: C.ink, "text-anchor": "middle"});
      var res = TX(g, 480, 445, "no-mask ablation: AbsRel 0.221   ->   with masks: 0.208   (KITTI)", {"font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0});
      return {update: function (t) {
        diff.setAttribute("opacity", String(seg(t, 0.1, 0.3)));
        eq1.setAttribute("opacity", String(seg(t, 0.2, 0.35)));
        mask.setAttribute("opacity", String(seg(t, 0.4, 0.6)));
        eq3.setAttribute("opacity", String(seg(t, 0.55, 0.7)));
        res.setAttribute("opacity", String(seg(t, 0.75, 0.9)));
      }};
    }
  );
  // ---- Scene 5: KITTI results ----
  step(
    "Scene 5 - Results: trained on KITTI video alone, the unsupervised model lands within ~0.005 AbsRel of the supervised state of the art, transfers zero-shot to Make3D, and its pose branch estimates odometry to ~2 cm.",
    "KITTI Test (AbsRel, lower better) - no depth labels used anywhere in training.",
    function (g) {
      heading(g, "Depth without depth labels");
      var rows = [
        {n: "Godard CS+K (sup. depth)", v: 0.124, col: C.dim},
        {n: "Garg (sup. pose)", v: 0.169, col: C.dim},
        {n: "Eigen (sup. depth, Fine)", v: 0.203, col: C.orange},
        {n: "Ours (unsup., KITTI+Cityscapes)", v: 0.198, col: C.teal},
        {n: "Ours (unsup., KITTI only)", v: 0.208, col: C.teal}
      ];
      var x0 = 380, wFull = 420, vmax = 0.25, bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 52;
        TX(g, x0 - 14, y + 16, rows[i].n, {"font-size": 14, fill: C.sub, "text-anchor": "end"});
        var b = hbar(g, x0, y, wFull, 22, rows[i].col);
        bars.push({b: b, v: rows[i].v});
        var vt = TX(g, x0 + wFull * (rows[i].v / vmax) + 10, y + 16, rows[i].v.toFixed(3), {"font-size": 14, fill: C.ink, opacity: 0});
        bars[i].vt = vt;
      }
      var notes = [
        TX(g, 480, 448, "Make3D direct transfer: AbsRel 0.383 vs 0.876 dataset mean (no Make3D training data)", {"font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0}),
        TX(g, 480, 474, "Odometry ATE: 0.021 / 0.020 m on KITTI seq 09/10 - 3x better than short-baseline ORB-SLAM", {"font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0})
      ];
      return {update: function (t) {
        for (var k = 0; k < bars.length; k++) {
          var f = seg(t, 0.08 + k * 0.1, 0.28 + k * 0.1);
          bars[k].b.set(f * bars[k].v / vmax);
          bars[k].vt.setAttribute("opacity", String(seg(t, 0.24 + k * 0.1, 0.34 + k * 0.1)));
        }
        notes[0].setAttribute("opacity", String(seg(t, 0.7, 0.85)));
        notes[1].setAttribute("opacity", String(seg(t, 0.82, 0.95)));
      }};
    }
  );

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.style.cssText = "position:relative;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#eef3f8";
    var svg = S("svg", {viewBox: "0 0 960 540", width: "100%"}, el);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0 0 L10 5 L0 10 z", fill: C.dim}, mk);

    TX(svg, 40, 54, "Unsupervised Depth and Ego-Motion from Video", {"font-size": 30, "font-weight": 800, fill: C.ink});
    TX(svg, 40, 84, "Zhou, Brown, Snavely, Lowe - CVPR 2017 - supervision from pixels alone, no labels", {"font-size": 17, fill: C.sub});
    S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
    var footerTx = TX(svg, 40, 522, "", {"font-size": 16, fill: C.dim});

    var scenes = STEPS.map(function (st) {
      var g = S("g", {display: "none"}, svg);
      st._api = st.build(g);
      st._g = g;
      return st;
    });

    var css = document.createElement("style");
    css.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px}.pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer}.pwa-ctl button:hover{background:#232f3f}.pwa-cap{font-size:13px;color:#9aa8b6;flex:1}.pwa-ind{font-size:13px;color:#66737f;font-variant-numeric:tabular-nums}";
    document.head.appendChild(css);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    el.appendChild(ctl);
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.addEventListener("click", fn);
      ctl.appendChild(b);
      return b;
    }
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    btn("Prev", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 0; render(); });
    var bPlay = btn("Pause", function () { playing = !playing; last = null; render(); });
    btn("Next", function () { idx = (idx + 1) % scenes.length; t = 0; render(); });
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    ctl.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    ctl.appendChild(indTx);

    var qs = new URLSearchParams(location.search);
    var s = parseInt(qs.get("step"), 10);
    if (s >= 1 && s <= scenes.length) { idx = s - 1; t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      var st = scenes[idx];
      for (var i = 0; i < scenes.length; i++) scenes[i]._g.setAttribute("display", i === idx ? "inline" : "none");
      st._api.update(clamp(t));
      footerTx.textContent = st.footer;
      footerTx.setAttribute("font-size", st.footer.length > 100 ? 14 : 16);
      capTx.textContent = st.caption;
      indTx.textContent = (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(64, ts - last);
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { idx = (idx + 1) % scenes.length; t = 0; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    function destroy() {
      cancelAnimationFrame(raf);
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (css.parentNode) css.parentNode.removeChild(css);
      el._pwaDestroy = null;
    }
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = { mount: mount };
})();