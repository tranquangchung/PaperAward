/* PaperAward animation — PoseNet (ICCV 2015)
   id: posenet-iccv2015 · vanilla JS + inline SVG, no libraries. */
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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function hbar(parent, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 3, fill: color }, parent);
  }
  function arrow(parent, x1, y1, x2, y2) {
    var gA = S("g", {}, parent);
    var dir = y2 >= y1 ? 1 : -1;
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2 - 6 * dir, stroke: C.sub, "stroke-width": 2 }, gA);
    S("path", { d: "M " + (x1 - 4) + " " + (y2 - 7 * dir) + " L " + x2 + " " + y2 + " L " + (x2 + 4) + " " + (y2 - 7 * dir) + " Z", fill: C.sub }, gA);
    return gA;
  }


step("Where am I? The classic way stored a 3D map and matched against it.", "SIFT relocalization: gigabytes of features, minutes per query. PoseNet: 50 MB, 5 ms (Fig 13).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "Two ways to answer: where is this photo?", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  F(S("rect", { x: 42, y: 150, width: 420, height: 290, rx: 14, fill: "#131b24", stroke: C.line }, g), 0.1);
  F(TX(g, 66, 188, "Old way: SIFT + 3D map", { "font-size": 20, "font-weight": 700, fill: C.orange }), 0.15);
  var old = [["Store", "gigabytes of local features + SfM map"],
             ["Query", "match, RANSAC, PnP, relocalize"],
             ["Speed", "minutes per query"],
             ["Fragile", "blur, dusk, fog, crowds defeat SIFT"]];
  for (var i = 0; i < old.length; i++) {
    F(TX(g, 66, 228 + i * 44, old[i][0], { "font-size": 16, "font-weight": 700, fill: C.sub }), 0.2 + 0.08 * i);
    F(TX(g, 150, 228 + i * 44, old[i][1], { "font-size": 15, fill: C.ink }), 0.22 + 0.08 * i);
  }
  F(S("rect", { x: 498, y: 150, width: 420, height: 290, rx: 14, fill: "#131b24", stroke: C.teal, "stroke-width": 2 }, g), 0.5);
  F(TX(g, 522, 188, "PoseNet: regress the pose", { "font-size": 20, "font-weight": 700, fill: C.teal }), 0.55);
  var nw = [["Input", "one RGB image, 224 x 224 crop"],
            ["Model", "convnet pretrained on Places"],
            ["Output", "7 numbers: position + quaternion"],
            ["Cost", "50 MB of weights, 5 ms per frame"]];
  for (var j = 0; j < nw.length; j++) {
    F(TX(g, 522, 228 + j * 44, nw[j][0], { "font-size": 16, "font-weight": 700, fill: C.sub }), 0.6 + 0.08 * j);
    F(TX(g, 606, 228 + j * 44, nw[j][1], { "font-size": 15, fill: C.ink }), 0.62 + 0.08 * j);
  }
  F(S("rect", { x: 42, y: 452, width: 876, height: 34, rx: 8, fill: "#10151b", stroke: C.line }, g), 0.9);
  F(TX(g, 60, 475, "PoseNet is trained per scene on photos auto-labelled by structure from motion — no 3D map needed at test time.", { "font-size": 15, fill: C.sub }), 0.95);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("The pose itself is just seven numbers.", "p = [x, q]: 3 position values in metres + 4 quaternion values, normalized at test time.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "p = [x, q] — one vector replaces the map", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  var cam = S("g", {}, g);
  S("circle", { cx: 150, cy: 300, r: 10, fill: C.blue }, cam);
  S("line", { x1: 150, y1: 300, x2: 320, y2: 230, stroke: C.blue, "stroke-width": 2 }, cam);
  S("line", { x1: 150, y1: 300, x2: 320, y2: 300, stroke: C.blue, "stroke-width": 2 }, cam);
  S("line", { x1: 150, y1: 300, x2: 320, y2: 370, stroke: C.blue, "stroke-width": 2 }, cam);
  S("line", { x1: 320, y1: 230, x2: 320, y2: 370, stroke: C.blue, "stroke-dasharray": "4 5" }, cam);
  F(TX(g, 60, 400, "camera position x, yaw and pitch as a rotation q", { "font-size": 15, fill: C.sub }), 0.2);
  F(cam, 0.1);
  var slots = [["x", "metres", C.teal], ["y", "metres", C.teal], ["z", "metres", C.teal],
               ["q0", "unit quat", C.orange], ["q1", "unit quat", C.orange], ["q2", "unit quat", C.orange], ["q3", "unit quat", C.orange]];
  for (var i = 0; i < slots.length; i++) {
    var bx = 430 + (i % 4) * 118, by = 180 + Math.floor(i / 4) * 120;
    F(S("rect", { x: bx, y: by, width: 104, height: 92, rx: 10, fill: "#131b24", stroke: slots[i][2] }, g), 0.3 + 0.07 * i);
    F(TX(g, bx + 22, by + 40, slots[i][0], { "font-size": 26, "font-weight": 800, fill: slots[i][2] }), 0.35 + 0.07 * i);
    F(TX(g, bx + 14, by + 70, slots[i][1], { "font-size": 13, fill: C.sub }), 0.4 + 0.07 * i);
  }
  F(S("rect", { x: 430, y: 420, width: 470, height: 60, rx: 10, fill: "#10151b", stroke: C.line }, g), 0.85);
  F(TX(g, 450, 446, "Any 4-D output becomes a valid rotation:", { "font-size": 15, fill: C.sub }), 0.9);
  F(TX(g, 450, 468, "divide the predicted quaternion by its own length", { "font-size": 15, fill: C.ink }), 0.93);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("A GoogLeNet pretrained on Places, lightly rewired for pose.", "23 trainable layers: 3 softmax classifiers become affine regressors; an extra FC-2048 feeds the final pose head.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "From classifier to regressor", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  var steps = [["224 x 224 crop", "smallest side rescaled to 256 px", C.blue],
               ["GoogLeNet backbone", "Places-pretrained, 6 inception modules", C.teal],
               ["FC-2048 features", "extra localization layer, not in GoogLeNet", C.teal],
               ["3 affine regressors", "replacing the 2 intermediate classifiers", C.orange],
               ["7 pose outputs", "position + quaternion, normalized", C.orange]];
  for (var i = 0; i < steps.length; i++) {
    var y0 = 160 + i * 62;
    F(S("rect", { x: 42, y: y0, width: 470, height: 50, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.1 + 0.1 * i);
    F(TX(g, 62, y0 + 22, steps[i][0], { "font-size": 17, "font-weight": 700, fill: steps[i][2] }), 0.15 + 0.1 * i);
    F(TX(g, 62, y0 + 42, steps[i][1], { "font-size": 13.5, fill: C.sub }), 0.18 + 0.1 * i);
    if (i < steps.length - 1) arrow(g, 277, y0 + 50, 277, y0 + 62);
  }
  F(S("rect", { x: 560, y: 160, width: 358, height: 290, rx: 12, fill: "#10151b", stroke: C.line }, g), 0.65);
  F(TX(g, 582, 196, "Why pretraining?", { "font-size": 19, "font-weight": 700, fill: C.teal }), 0.7);
  var whys = ["A few thousand labelled photos per scene", "are too few to train a convnet from scratch.", "Places weights already encode buildings,", "light and scene structure from millions", "of everyday photos."];
  for (var j = 0; j < whys.length; j++) {
    F(TX(g, 582, 230 + j * 28, whys[j], { "font-size": 14.5, fill: C.ink }), 0.75 + 0.05 * j);
  }
  F(TX(g, 582, 398, "Transfer: Places > ImageNet > random init,", { "font-size": 12.5, "font-weight": 700, fill: C.orange }), 1.0);
  F(TX(g, 582, 420, "faster training AND better pose (Fig 10).", { "font-size": 12.5, "font-weight": 700, fill: C.orange }), 1.03);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("One loss balances two very different error scales.", "Position error is in metres; orientation error is in radians — beta keeps them comparable.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "loss = position error + beta x orientation error", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  F(S("rect", { x: 42, y: 156, width: 560, height: 150, rx: 14, fill: "#131b24", stroke: C.line }, g), 0.1);
  F(TX(g, 66, 212, "|| x_hat - x ||^2 + beta || q_hat - q / ||q|| ||^2", { "font-size": 17.5, "font-weight": 700, fill: C.ink }), 0.2);
  F(TX(g, 66, 250, "squared position error, in metres squared", { "font-size": 14.5, fill: C.teal }), 0.3);
  F(TX(g, 66, 274, "true rotation normalized first, so the target is unit", { "font-size": 14.5, fill: C.orange }), 0.35);
  F(S("rect", { x: 42, y: 330, width: 560, height: 130, rx: 14, fill: "#10151b", stroke: C.line }, g), 0.5);
  F(TX(g, 66, 366, "beta grid-searched per scene:", { "font-size": 16, "font-weight": 700, fill: C.sub }), 0.55);
  F(TX(g, 66, 396, "indoor scenes: 120 - 750", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.6);
  F(TX(g, 66, 424, "outdoor scenes: 250 - 2000", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.65);
  F(TX(g, 380, 396, "optimal beta = ratio of", { "font-size": 14, fill: C.sub }), 0.7);
  F(TX(g, 380, 418, "expected errors,", { "font-size": 14, fill: C.sub }), 0.72);
  F(TX(g, 380, 440, "at the end of training", { "font-size": 14, fill: C.sub }), 0.74);
  F(S("rect", { x: 640, y: 156, width: 278, height: 304, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.8);
  F(TX(g, 662, 192, "Training, one hour", { "font-size": 18, "font-weight": 700, fill: C.teal }), 0.85);
  var tr = [["optimizer", "SGD, momentum 0.9"], ["batch size", "75"], ["learning rate", "1e-5"],
            ["schedule", "-90% every 80 epochs"], ["hardware", "half a Titan Black GPU"],
            ["labels", "SfM camera poses"]];
  for (var i = 0; i < tr.length; i++) {
    F(TX(g, 662, 226 + i * 38, tr[i][0], { "font-size": 13.5, fill: C.sub }), 0.88 + 0.03 * i);
    F(TX(g, 662, 244 + i * 38, tr[i][1], { "font-size": 14.5, fill: C.ink }), 0.9 + 0.03 * i);
  }
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("At test time: one crop, or average many.", "Center crop localizes in 5 ms; averaging 128 dense crops costs 95 ms and improves accuracy.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "Two ways to run it", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  F(S("rect", { x: 42, y: 156, width: 420, height: 250, rx: 14, fill: "#131b24", stroke: C.teal, "stroke-width": 2 }, g), 0.1);
  F(TX(g, 66, 194, "Center crop", { "font-size": 20, "font-weight": 700, fill: C.teal }), 0.15);
  F(TX(g, 66, 232, "one 224 x 224 window", { "font-size": 15, fill: C.sub }), 0.2);
  F(TX(g, 66, 290, "5 ms", { "font-size": 56, "font-weight": 800, fill: C.teal }), 0.3);
  F(TX(g, 66, 330, "per pose, on one GPU frame", { "font-size": 15, fill: C.ink }), 0.35);
  F(TX(g, 66, 366, "good enough for the headline results", { "font-size": 14, fill: C.sub }), 0.4);
  F(S("rect", { x: 498, y: 156, width: 420, height: 250, rx: 14, fill: "#131b24", stroke: C.orange, "stroke-width": 2 }, g), 0.5);
  F(TX(g, 522, 194, "Dense crops", { "font-size": 20, "font-weight": 700, fill: C.orange }), 0.55);
  F(TX(g, 522, 232, "128 uniformly spaced crops, averaged", { "font-size": 15, fill: C.sub }), 0.6);
  F(TX(g, 522, 290, "95 ms", { "font-size": 56, "font-weight": 800, fill: C.orange }), 0.7);
  F(TX(g, 522, 330, "per pose — and more accurate", { "font-size": 15, fill: C.ink }), 0.75);
  F(TX(g, 522, 366, "e.g. King s College: 1.92 m to 1.66 m median", { "font-size": 14, fill: C.sub }), 0.8);
  F(S("rect", { x: 42, y: 430, width: 876, height: 56, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.9);
  F(TX(g, 62, 456, "Feeding bigger images does not help: field of view matters more than resolution.", { "font-size": 16, "font-weight": 700, fill: C.ink }), 0.93);
  F(TX(g, 62, 478, "No feature matching, no RANSAC, no graph optimization — the net just outputs the pose.", { "font-size": 14, fill: C.sub }), 0.96);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("Cambridge Landmarks: median position error, metres, test frames.", "Orientation error improves in all 12 scenes; position error in 9 of 12 (Table 6).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 124, "Median position error (m) — grey: NN features, teal: PoseNet", { "font-size": 22, "font-weight": 700, fill: C.ink }), 0);
  var scenes = [["King s College", 3.34, 1.92], ["Street", 1.95, 3.67], ["Old Hospital", 5.38, 2.31],
                ["Shop Facade", 2.10, 1.46], ["St Mary s Church", 4.48, 2.65]];
  var scale = 62, bx = 260;
  for (var i = 0; i < scenes.length; i++) {
    var y0 = 150 + i * 52;
    F(TX(g, 42, y0 + 20, scenes[i][0], { "font-size": 15, fill: C.sub }), 0.05 * i);
    var bn = hbar(g, bx, y0, scenes[i][1] * scale, 18, C.dim);
    F(bn, 0.1 + 0.05 * i);
    var bp = hbar(g, bx, y0 + 22, scenes[i][2] * scale, 18, C.teal);
    F(bp, 0.15 + 0.05 * i);
    F(TX(g, bx + scenes[i][1] * scale + 8, y0 + 14, scenes[i][1].toFixed(2), { "font-size": 13, fill: C.dim }), 0.2 + 0.05 * i);
    F(TX(g, bx + scenes[i][2] * scale + 8, y0 + 36, scenes[i][2].toFixed(2), { "font-size": 13, fill: C.teal }), 0.22 + 0.05 * i);
  }
  F(S("rect", { x: 42, y: 418, width: 876, height: 72, rx: 12, fill: "#131b24", stroke: C.teal, "stroke-width": 2 }, g), 0.6);
  F(TX(g, 66, 452, "~2 m and 6 degrees median — across a 50,000 m2 outdoor scene", { "font-size": 19, "font-weight": 800, fill: C.teal }), 0.65);
  F(TX(g, 66, 478, "50 MB of weights, 5 ms per frame, no stored 3D map (Fig 13).", { "font-size": 15, fill: C.ink }), 0.7);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "PoseNet: camera pose as pure regression", { "font-size": 26, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "Kendall, Grimes & Cipolla (ICCV 2015) · One RGB image in, seven numbers out", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
