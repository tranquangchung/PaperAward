/* ReCamMaster: Camera-Controlled Generative Rendering from A Single Video (Bai et al., ICCV 2025) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/recammaster-iccv2025.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }
  /* bar with explicit value text and lo/hi scale */
  function hb2(g, x, y, wMax, val, lo, hi, color, label, txt) {
    var f = clamp((val - lo) / (hi - lo), 0.02, 1);
    var w = Math.max(4, wMax * f);
    S("rect", { x: x, y: y, width: w, height: 22, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 8, y + 16, txt, { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 16, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }  // shared tiny glyphs
  function person(g, x, y, s, color) {
    S("circle", { cx: x, cy: y - 1.6 * s, r: 0.45 * s, fill: "none", stroke: color, "stroke-width": 2 }, g);
    S("line", { x1: x, y1: y - 1.15 * s, x2: x, y2: y, stroke: color, "stroke-width": 2 }, g);
    S("line", { x1: x - 0.6 * s, y1: y - 0.7 * s, x2: x + 0.6 * s, y2: y - 0.5 * s, stroke: color, "stroke-width": 2 }, g);
    S("line", { x1: x, y1: y, x2: x - 0.5 * s, y2: y + 0.8 * s, stroke: color, "stroke-width": 2 }, g);
    S("line", { x1: x, y1: y, x2: x + 0.5 * s, y2: y + 0.8 * s, stroke: color, "stroke-width": 2 }, g);
  }
  function cam(g, x, y, ang, color) {
    var b = S("g", { transform: "translate(" + x + "," + y + ") rotate(" + ang + ")" }, g);
    S("rect", { x: -8, y: -6, width: 16, height: 12, rx: 2, fill: "none", stroke: color, "stroke-width": 2 }, b);
    S("path", { d: "M 8 -3 L 14 0 L 8 3 Z", fill: color }, b);
  }
  function vframe(g, x, y, w, h) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: C.panel, stroke: C.line, "stroke-width": 1.5 }, g);
  }

  step("One video in, a new camera angle out - same action, same timing.","",function(g){
    panel(g, 40, 95, 400, 310, "Source video (camera A)", C.sub);
    vframe(g, 70, 140, 340, 200);
    // simple scene: horizon + person mid-motion
    S("line", { x1: 80, y1: 300, x2: 400, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
    person(g, 240, 290, 26, C.ink);
    cam(g, 100, 375, 0, C.dim);
    TX(g, 125, 380, "filmed once, from here", { fill: C.dim, "font-size": 13 });

    arrow(g, 448, 250, 508, 250, C.teal);
    TX(g, 440, 232, "new path", { fill: C.teal, "font-size": 13 });
    TX(g, 440, 272, "+ prompt", { fill: C.sub, "font-size": 13 });

    panel(g, 518, 95, 402, 310, "Re-shot (camera B)", C.teal);
    vframe(g, 548, 140, 340, 200);
    // parallax-shifted background lines, same person pose
    S("line", { x1: 558, y1: 300, x2: 878, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: 640, y1: 160, x2: 640, y2: 230, stroke: C.line, "stroke-width": 1.5 }, g);
    S("line", { x1: 800, y1: 160, x2: 800, y2: 230, stroke: C.line, "stroke-width": 1.5 }, g);
    person(g, 690, 290, 26, C.ink);
    cam(g, 860, 375, 180, C.teal);
    TX(g, 640, 380, "phantom camera on this arc", { fill: C.teal, "font-size": 13 });

    bullets(g, 60, 440, [
      "keep: identity, content, dynamics locked to the source",
      "change: viewpoint, parallax, background reveal"
    ], C.sub, 14, 26);
  });

  step("How to feed the source video in? The concat axis is the whole game.","",function(g){
    panel(g, 40, 95, 275, 250, "(b) channel dim", C.dim);
    panel(g, 340, 95, 275, 250, "(c) view dim", C.dim);
    panel(g, 640, 95, 280, 250, "(a) frame dim - ours", C.teal);

    // channel: one row of wide tokens, each split into 2 channel halves
    for (var i = 0; i < 3; i++) {
      var x = 70 + i * 74;
      S("rect", { x: x, y: 175, width: 64, height: 40, fill: C.teal, opacity: 0.75 }, g);
      S("rect", { x: x + 32, y: 175, width: 32, height: 40, fill: C.blue, opacity: 0.75 }, g);
      S("rect", { x: x, y: 175, width: 64, height: 40, fill: "none", stroke: C.line }, g);
    }
    TX(g, 62, 250, "token dim x2:", { fill: C.sub, "font-size": 13 });
    TX(g, 62, 270, "prior sees new shapes", { fill: C.red, "font-size": 13 });

    // view: two token rows + new attention bar between
    for (var i = 0; i < 3; i++) {
      S("rect", { x: 370 + i * 74, y: 155, width: 64, height: 26, fill: C.teal, opacity: 0.7 }, g);
      S("rect", { x: 370 + i * 74, y: 245, width: 64, height: 26, fill: C.blue, opacity: 0.7 }, g);
    }
    S("rect", { x: 370, y: 197, width: 214, height: 30, rx: 4, fill: C.purple, opacity: 0.35 }, g);
    TX(g, 398, 217, "NEW attn layer", { fill: C.purple, "font-size": 13 });
    TX(g, 362, 300, "extra layer per block", { fill: C.red, "font-size": 13 });

    // frame: one column of 2f tokens, no new layer
    for (var i = 0; i < 6; i++) {
      var col = i < 3 ? C.teal : C.blue;
      S("rect", { x: 700, y: 130 + i * 26, width: 90, height: 20, fill: col, opacity: 0.7 }, g);
    }
    TX(g, 800, 148, "src frames", { fill: C.teal, "font-size": 13 });
    TX(g, 800, 252, "tgt frames", { fill: C.blue, "font-size": 13 });
    TX(g, 660, 300, "2f tokens, ZERO new layers", { fill: C.teal, "font-size": 13 });

    TX(g, 195, 395, "x_i = [x_s , x_t] frame-dim   in  R^(b x 2f x s x d)", { fill: C.ink, "font-size": 17 });
    TX(g, 268, 430, "the frozen 3D attention already mixes frames", { fill: C.sub, "font-size": 14 });
  });

  step("No real multi-camera video exists - so render it in a game engine.","",function(g){
    panel(g, 40, 95, 460, 350, "Unreal Engine 5 scene", C.sub);
    // floor grid
    for (var i = 0; i < 6; i++) {
      S("line", { x1: 80 + i * 70, y1: 380, x2: 160 + i * 55, y2: 250, stroke: C.line, "stroke-width": 1 }, g);
    }
    S("line", { x1: 70, y1: 380, x2: 470, y2: 380, stroke: C.line, "stroke-width": 1 }, g);
    S("line", { x1: 90, y1: 330, x2: 450, y2: 330, stroke: C.line, "stroke-width": 1 }, g);
    // boxes as set dressing
    S("rect", { x: 120, y: 270, width: 40, height: 60, fill: C.panel, stroke: C.dim }, g);
    S("rect", { x: 380, y: 255, width: 50, height: 75, fill: C.panel, stroke: C.dim }, g);
    person(g, 270, 350, 30, C.ink);
    // 10 cameras on an arc around the subject
    for (var i = 0; i < 10; i++) {
      var a = Math.PI * (0.15 + 0.7 * i / 9);
      var cx = 270 + 170 * Math.cos(a), cy = 330 - 130 * Math.sin(a);
      var deg = 180 * Math.atan2(330 - cy, 270 - cx) / Math.PI;
      cam(g, cx, cy, -deg, i === 2 ? C.teal : (i === 7 ? C.blue : C.dim));
    }
    TX(g, 80, 150, "10 synced cameras per scene", { fill: C.sub, "font-size": 14 });
    TX(g, 80, 172, "teal = source, blue = target", { fill: C.dim, "font-size": 12 });

    panel(g, 530, 95, 390, 350, "The dataset", C.teal);
    bullets(g, 555, 150, [
      "136K videos",
      "13.6K dynamic scenes",
      "40 3D environments",
      "122K camera trajectories",
      "10 synchronized cams / scene"
    ], C.ink, 15, 44);
    TX(g, 555, 390, "(source, target) = 2 of the 10 cams", { fill: C.sub, "font-size": 13 });
  });  step("Fine-tune only the 3D attention; the camera is a zero-init nudge.","",function(g){
    panel(g, 40, 95, 480, 350, "One DiT block (x N)", C.sub);
    var y = 140;
    for (var i = 0; i < 3; i++) {
      var by = y + i * 95;
      S("rect", { x: 70, y: by, width: 420, height: 75, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 85, y: by + 12, width: 180, height: 50, rx: 4, fill: C.dim, opacity: 0.25 }, g);
      TX(g, 100, by + 42, "FFN + norms (frozen)", { fill: C.dim, "font-size": 13 });
      S("rect", { x: 285, y: by + 12, width: 190, height: 50, rx: 4, fill: C.teal, opacity: 0.3 }, g);
      TX(g, 300, by + 42, "3D attention (tuned)", { fill: C.teal, "font-size": 13 });
    }
    // camera encoder feeding every block
    S("rect", { x: 545, y: 200, width: 130, height: 90, rx: 6, fill: C.orange, opacity: 0.2 }, g);
    TX(g, 560, 235, "E_c(cam_t)", { fill: C.orange, "font-size": 15 });
    TX(g, 560, 258, "FC 12 -> d", { fill: C.sub, "font-size": 12 });
    TX(g, 560, 276, "zero-init", { fill: C.sub, "font-size": 12 });
    for (var i = 0; i < 3; i++) {
      arrow(g, 543, 177 + i * 95, 497, 177 + i * 95, C.orange);
    }
    TX(g, 545, 330, "added to features", { fill: C.sub, "font-size": 12 });
    TX(g, 545, 348, "in every block", { fill: C.sub, "font-size": 12 });

    panel(g, 700, 95, 220, 350, "Training", C.teal);
    bullets(g, 720, 145, [
      "10K steps",
      "384 x 672",
      "lr 0.0001",
      "batch 40",
      "",
      "noise sched.",
      "200-500 steps",
      "on source latent",
      "",
      "drop f frames 20%",
      "drop f-1 frames 20%"
    ], C.ink, 13, 24);
  });

  step("Table 3: same backbone, same training - only the axis changes.","",function(g){
    panel(g, 40, 95, 880, 330, "Conditioning ablation (Table 3)", C.ink);
    var groups = [
      { x: 70, title: "FID (lower)", rows: [["chan", 74.09, C.dim], ["view", 80.51, C.dim], ["frame", 57.10, C.teal]], lo: 50, hi: 85 },
      { x: 360, title: "Mat.Pix K (higher)", rows: [["chan", 521.10, C.dim], ["view", 573.92, C.dim], ["frame", 906.03, C.teal]], lo: 450, hi: 950 },
      { x: 650, title: "FVD-V (lower)", rows: [["chan", 148.51, C.dim], ["view", 177.68, C.dim], ["frame", 90.38, C.teal]], lo: 80, hi: 190 }
    ];
    groups.forEach(function(gr){
      TX(g, gr.x, 155, gr.title, { fill: C.sub, "font-size": 14 });
      gr.rows.forEach(function(r, i){
        var y = 175 + i * 62;
        hb2(g, gr.x + 60, y, 140, r[1], gr.lo, gr.hi, r[2], r[0], r[1].toFixed(2));
      });
    });
    TX(g, 190, 385, "channel / view concat distort content and desync dynamics;", { fill: C.sub, "font-size": 14 });
    TX(g, 240, 405, "frame concat stays faithful to the source video", { fill: C.teal, "font-size": 14 });
  });

  step("Table 1: best FVD, FID, camera accuracy, and source consistency.","",function(g){
    panel(g, 40, 95, 500, 370, "FVD on 1000 re-shot WebVid videos", C.ink);
    var rows = [
      ["GCD", 367.32, C.red],
      ["Traj-Attn", 276.06, C.orange],
      ["DaS", 159.60, C.dim],
      ["ReCamMaster", 122.74, C.teal]
    ];
    rows.forEach(function(r, i){
      var y = 165 + i * 66;
      TX(g, 60, y + 16, r[0], { fill: C.ink, "font-size": 14 });
      hb2(g, 205, y, 250, r[1], 100, 380, r[2], "", r[1].toFixed(2));
    });
    TX(g, 60, 435, "lower is better", { fill: C.dim, "font-size": 12 });

    panel(g, 570, 95, 350, 370, "And the rest of Table 1", C.teal);
    bullets(g, 592, 150, [
      "FID  57.10",
      "(best baseline: 63.25)",
      "",
      "Mat.Pix  906.03K",
      "(best baseline: 639.39K)",
      "",
      "FVD-V  90.38",
      "(best baseline: 154.25)",
      "",
      "RotErr  1.22",
      "TransErr  4.85"
    ], C.ink, 14, 26);
  });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Re-shoot a video", "Three ways to condition", "A dataset from a game engine", "Fine-tune only the attention", "Frame concat wins the ablation", "Best on every metric"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  ReCamMaster (Bai et al.; ICCV 2025)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();