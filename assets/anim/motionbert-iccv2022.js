/* MotionBERT: A Unified Perspective on Learning Human Motion Representations (Zhu et al., ICCV 2022) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/motionbert-iccv2022.js"></script>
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
  }  step("One 2D skeleton feeds three tasks - and today that means three separate networks.","",function(g){
    panel(g, 40, 100, 330, 370, "Same motion, three jobs", C.ink);
    /* clean front-view stick figure */
    var J = { head: [200,140], neck: [200,175], shL: [160,190], shR: [240,190], elL: [140,240], elR: [260,240], wrL: [125,285], wrR: [275,285], hipL: [175,290], hipR: [225,290], knL: [170,360], knR: [230,360], anL: [165,425], anR: [235,425] };
    var b = [["head","neck"],["neck","shL"],["neck","shR"],["shL","elL"],["elL","wrL"],["shR","elR"],["elR","wrR"],["shL","hipL"],["shR","hipR"],["hipL","knL"],["knL","anL"],["hipR","knR"],["knR","anR"]];
    b.forEach(function(p){
      S("line", { x1: J[p[0]][0], y1: J[p[0]][1], x2: J[p[1]][0], y2: J[p[1]][1], stroke: C.teal, "stroke-width": 3 }, g);
    });
    for (var k in J) S("circle", { cx: J[k][0], cy: J[k][1], r: 5, fill: C.ink }, g);
    TX(g, 60, 165, "2D pose (u,v) x T frames", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 455, "17 joints x 243 frames", { fill: C.dim, "font-size": 13 });
    panel(g, 410, 100, 510, 370, "Three tasks, three models", C.ink);
    var rows = [
      [150, "3D human pose", "Human3.6M  MPJPE ~37 mm", C.teal],
      [260, "Action recognition", "NTU  X-view ~97%", C.blue],
      [370, "Mesh recovery", "3DPW  PA-MPJPE ~41 mm", C.purple]
    ];
    rows.forEach(function(r){
      S("rect", { x: 435, y: r[0], width: 460, height: 86, rx: 8, fill: "#10161d", stroke: C.line }, g);
      TX(g, 455, r[0] + 30, r[1], { fill: r[3], "font-size": 17, "font-weight": "bold" });
      TX(g, 455, r[0] + 58, r[2], { fill: C.sub, "font-size": 14 });
    });
    TX(g, 435, 452, "each task trains its own backbone", { fill: C.dim, "font-size": 13 });
  });

  step("Pretext: project 3D mocap to 2D, corrupt it, rebuild the 3D.","",function(g){
    panel(g, 40, 100, 880, 250, "Masked motion autoencoding", C.ink);
    var bx = [70, 260, 450, 640, 800];
    var labs = ["3D mocap", "project", "2D + noise", "encoder", "3D out"];
    bx.forEach(function(x, i){
      S("rect", { x: x, y: 160, width: 140, height: 60, rx: 8, fill: "#10161d", stroke: i === 3 ? C.teal : C.line, "stroke-width": i === 3 ? 2 : 1 }, g);
      TX(g, x + 70, 195, labs[i], { fill: i === 3 ? C.teal : C.ink, "font-size": 15, "text-anchor": "middle" });
      if (i < 4) arrow(g, x + 140, 190, bx[i + 1] - 6, 190, C.dim);
    });
    TX(g, 265, 245, "mask 15% of joints", { fill: C.orange, "font-size": 13 });
    TX(g, 452, 245, "Gaussian + uniform noise", { fill: C.orange, "font-size": 13 });
    TX(g, 640, 145, "DSTformer", { fill: C.teal, "font-size": 13 });
    panel(g, 40, 370, 430, 100, "L3D: rebuild the truth", C.teal);
    bullets(g, 60, 415, ["L2 + velocity loss on 3D joints", "video adds L2D: reproject, match 2D"], C.sub, 13, 26);
    panel(g, 500, 370, 420, 100, "Why 2D? any mocap is free 3D", C.blue);
    bullets(g, 520, 415, ["Human3.6M + AMASS as 3D source", "PoseTrack videos: L2D keeps them in"], C.sub, 13, 26);
  });

  step("DSTformer: one branch does joints-then-time, the other time-then-joints.","",function(g){
    panel(g, 40, 100, 560, 370, "Dual Stream Transformer", C.ink);
    S("rect", { x: 70, y: 150, width: 150, height: 50, rx: 8, fill: "#10161d", stroke: C.line }, g);
    TX(g, 145, 180, "X (joints x frames)", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
    arrow(g, 220, 165, 270, 145, C.teal);
    arrow(g, 220, 185, 270, 225, C.blue);
    /* top branch: S-T */
    S("rect", { x: 270, y: 120, width: 105, height: 44, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 322, 147, "S-attn", { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
    arrow(g, 375, 142, 415, 142, C.teal);
    S("rect", { x: 415, y: 120, width: 105, height: 44, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 467, 147, "T-attn", { fill: C.teal, "font-size": 13, "text-anchor": "middle" });
    TX(g, 395, 110, "stream 1: S-T", { fill: C.teal, "font-size": 12 });
    /* bottom branch: T-S */
    S("rect", { x: 270, y: 205, width: 105, height: 44, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 322, 232, "T-attn", { fill: C.blue, "font-size": 13, "text-anchor": "middle" });
    arrow(g, 375, 227, 415, 227, C.blue);
    S("rect", { x: 415, y: 205, width: 105, height: 44, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 467, 232, "S-attn", { fill: C.blue, "font-size": 13, "text-anchor": "middle" });
    TX(g, 395, 270, "stream 2: T-S", { fill: C.blue, "font-size": 12 });
    /* blend */
    arrow(g, 520, 142, 545, 175, C.teal);
    arrow(g, 520, 227, 545, 195, C.blue);
    S("circle", { cx: 555, cy: 185, r: 16, fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 555, 190, "+", { fill: C.purple, "font-size": 18, "text-anchor": "middle" });
    TX(g, 300, 320, "X = alpha * X_st  +  beta * X_ts", { fill: C.ink, "font-size": 16 });
    TX(g, 300, 350, "alpha + beta = 1, learned per token", { fill: C.sub, "font-size": 13 });
    panel(g, 630, 100, 290, 370, "Why both orders?", C.teal);
    bullets(g, 650, 155, [
      "S-T: spatial first reads",
      "limb layout, then motion",
      "",
      "T-S: temporal first reads",
      "dynamics, then layout",
      "",
      "blend = adaptive weights",
      "on the two views"
    ], C.sub, 13, 26);
  });  step("Table 7: dual-stream DSTformer wins on 5-run mean MPJPE.","",function(g){
    panel(g, 40, 100, 560, 370, "Architecture ablation (Table 7)", C.ink);
    TX(g, 60, 145, "mean MPJPE on Human3.6M, 5 runs (mm)", { fill: C.sub, "font-size": 14 });
    var rows = [
      ["S + T (naive)", 41.76, C.dim],
      ["ST-MHSA", 41.54, C.dim],
      ["T-S", 41.05, C.dim],
      ["S-T", 40.58, C.dim],
      ["S-T + T-S avg", 39.87, C.orange],
      ["DSTformer (alpha,beta)", 39.25, C.teal]
    ];
    rows.forEach(function(r, i){
      var y = 175 + i * 46;
      TX(g, 60, y + 16, r[0], { fill: C.ink, "font-size": 14 });
      hb2(g, 240, y, 290, r[1], 38, 42.5, r[2], "", r[1].toFixed(2));
    });
    panel(g, 630, 100, 290, 370, "Reading it", C.teal);
    bullets(g, 650, 155, [
      "naive stacking of two",
      "independent streams is",
      "WORSE than one (41.76)",
      "",
      "per-frame adaptive",
      "weights are the win:",
      "39.25 mm, and the",
      "smallest spread (0.27)"
    ], C.sub, 13, 26);
  });

  step("Freeze the pretrained backbone: still far ahead of a random one.","",function(g){
    panel(g, 40, 100, 880, 370, "Partial finetuning (Table 4)", C.ink);
    TX(g, 70, 145, "frozen backbone, only 1-2 epochs of head training", { fill: C.sub, "font-size": 14 });
    /* row 1: MPJPE */
    TX(g, 70, 185, "MPJPE 3D pose (mm)", { fill: C.ink, "font-size": 15 });
    hb2(g, 330, 168, 300, 404.4, 0, 430, C.red, "Random", "404.4");
    hb2(g, 330, 210, 300, 40.3, 0, 430, C.teal, "Pretrained", "40.3");
    /* row 2: MPVE */
    TX(g, 70, 285, "MPVE mesh (mm)", { fill: C.ink, "font-size": 15 });
    hb2(g, 330, 268, 300, 114.4, 0, 430, C.red, "Random", "114.4");
    hb2(g, 330, 310, 300, 72.1, 0, 430, C.teal, "Pretrained", "72.1");
    /* row 3: action x-view */
    TX(g, 70, 385, "Action X-view acc (%)", { fill: C.ink, "font-size": 15 });
    hb2(g, 330, 368, 300, 47.6, 0, 100, C.red, "Random", "47.6");
    hb2(g, 330, 410, 300, 87.3, 0, 100, C.teal, "Pretrained", "87.3");
    TX(g, 680, 185, "10x better pose", { fill: C.teal, "font-size": 14 });
    TX(g, 680, 385, "+39.7 points", { fill: C.teal, "font-size": 14 });
    TX(g, 680, 410, "one-shot: 46.8 -> 60.7%", { fill: C.sub, "font-size": 13 });
  });

  step("Tiny linear heads on the shared encoder: new state of the art, three times.","",function(g){
    panel(g, 40, 100, 440, 370, "Pose + action (Tables 1-2)", C.ink);
    TX(g, 60, 155, "Human3.6M MPJPE, T=243 (mm)", { fill: C.sub, "font-size": 14 });
    hb2(g, 230, 168, 220, 37.5, 30, 45, C.teal, "Ours finetune", "37.5");
    hb2(g, 230, 204, 220, 39.2, 30, 45, C.dim, "Ours scratch", "39.2");
    hb2(g, 230, 240, 220, 42.1, 30, 45, C.dim, "P-STMO", "42.1");
    TX(g, 60, 292, "NTU X-sub / X-view acc (%)", { fill: C.sub, "font-size": 14 });
    hb2(g, 230, 305, 220, 97.2, 90, 100, C.teal, "Ours finetune", "97.2");
    hb2(g, 230, 341, 220, 96.8, 90, 100, C.dim, "CTR-GCN", "96.8");
    hb2(g, 230, 377, 220, 95.7, 90, 100, C.dim, "PoseConv3D", "95.7");
    TX(g, 60, 438, "NTU-120 one-shot: 67.4% vs 54.2% best prior", { fill: C.orange, "font-size": 14 });
    panel(g, 510, 100, 410, 370, "Mesh recovery (Table 3)", C.ink);
    TX(g, 530, 155, "3DPW PA-MPJPE (mm)", { fill: C.sub, "font-size": 14 });
    hb2(g, 700, 168, 190, 40.6, 30, 90, C.teal, "Ours+HybrIK", "40.6");
    hb2(g, 700, 204, 190, 45.6, 30, 90, C.dim, "Mesh Graphormer", "45.6");
    hb2(g, 700, 240, 190, 47.2, 30, 90, C.dim, "Ours finetune", "47.2");
    bullets(g, 530, 295, [
      "pretrain on mocap + video,",
      "then a 3-layer GCN head:",
      "beats task-specific SOTA",
      "on all three tasks",
      "with a shared backbone"
    ], C.sub, 14, 28);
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
      headTx.textContent = ["Three tasks, three isolated models", "Corrupt 2D, recover 3D", "DSTformer: two streams, one blend", "Both streams beat one", "A frozen encoder goes far", "Tiny heads: SOTA on three tasks"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  MotionBERT (Zhu et al.; ICCV 2022)";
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