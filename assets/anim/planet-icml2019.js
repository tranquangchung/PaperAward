/* Learning Latent Dynamics for Planning from Pixels (ICML 2019) — Hafner, Lillicrap, Fischer,
 * Villegas, Ha, Lee, Davidson (Google Brain).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/a3c-icml2016.js.
 * Usage: <script src="assets/anim/planet-icml2019.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (a - b) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* little cheetah-ish scene inside a frame */
  function frameScene(gr, x, y, w, h) {
    S("line", { x1: x + 8, y1: y + h - 12, x2: x + w - 8, y2: y + h - 12, stroke: C.dim, "stroke-width": 2 }, gr);
    S("path", { d: "M" + (x + 22) + " " + (y + h - 26) + " l10 -6 l8 4 l10 -8 l9 6", stroke: C.orange,
      "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, gr);
  }

  /* ================= Scene 1: the problem ================= */
  step("No policy net: pixels in, imagination plans",
       "Model-free RL needs 100k+ real episodes; PlaNet learns a model and plans in it, using ~1k episodes",
       function (g) {
  var pL = panel(g, 40, 120, 420, 320, { title: "Model-free policy (e.g. D4PG)" });
  var pR = panel(g, 500, 120, 420, 320, { title: "PlaNet: model + planning" });
  miniImg(pL, 70, 180, 84, 62, "#1b2735", C.line, frameScene);
  TX(pL, 70, 266, "64x64 pixels only", { "font-size": 13, fill: C.dim });
  var a1 = sarr(pL, 162, 211, 206, 211, C.sub);
  S("rect", { x: 210, y: 187, width: 104, height: 48, rx: 8, fill: "#141b23", stroke: C.line }, pL);
  TX(pL, 262, 216, "policy net", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
  var a2 = sarr(pL, 322, 211, 362, 211, C.sub);
  S("rect", { x: 366, y: 187, width: 70, height: 48, rx: 8, fill: "#141b23", stroke: C.line }, pL);
  TX(pL, 401, 216, "action", { "text-anchor": "middle", "font-size": 15, fill: C.ink });
  var l1 = TX(pL, 70, 322, "every gradient comes from real experience", { "font-size": 15, opacity: 0 });
  var l2 = TX(pL, 70, 358, "100,000+ episodes per task", { "font-size": 20, "font-weight": 700, fill: C.red, opacity: 0 });
  miniImg(pR, 528, 180, 84, 62, "#1b2735", C.line, frameScene);
  var b1 = sarr(pR, 620, 211, 660, 211, C.teal);
  S("rect", { x: 664, y: 187, width: 110, height: 48, rx: 8, fill: "#141b23", stroke: C.teal }, pR);
  TX(pR, 719, 208, "world model", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
  TX(pR, 719, 227, "(RSSM)", { "text-anchor": "middle", "font-size": 12, fill: C.sub });
  var b2 = sarr(pR, 782, 211, 822, 211, C.teal);
  S("rect", { x: 826, y: 187, width: 72, height: 48, rx: 8, fill: "#141b23", stroke: C.teal }, pR);
  TX(pR, 862, 208, "CEM", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
  TX(pR, 862, 227, "planner", { "text-anchor": "middle", "font-size": 12, fill: C.sub });
  var loop = sarr(pR, 862, 181, 719, 181, C.orange, 2);
  var lo = TX(pR, 790, 172, "imagine", { "text-anchor": "middle", "font-size": 12, fill: C.orange, opacity: 0 });
  var b3 = sarr(pR, 856, 241, 856, 279, C.teal);
  S("rect", { x: 796, y: 283, width: 118, height: 44, rx: 8, fill: "#141b23", stroke: C.line }, pR);
  TX(pR, 855, 310, "first action", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
  var l3 = TX(pR, 528, 358, "the rest of the experience is imagined", { "font-size": 15, opacity: 0 });
  var l4 = TX(pR, 528, 394, "≈1,000 episodes per task", { "font-size": 20, "font-weight": 700, fill: C.teal, opacity: 0 });
  return { update: function (e) {
    a1.grow(ease(clamp(e * 3, 0, 1)));
    a2.grow(ease(clamp(e * 3 - 0.6, 0, 1)));
    b1.grow(ease(clamp(e * 3 - 0.3, 0, 1)));
    b2.grow(ease(clamp(e * 3 - 0.9, 0, 1)));
    loop.grow(ease(clamp(e * 3 - 1.4, 0, 1)));
    b3.grow(ease(clamp(e * 3 - 1.9, 0, 1)));
    l1.setAttribute("opacity", e > 0.35 ? 1 : 0);
    l2.setAttribute("opacity", e > 0.5 ? 1 : 0);
    lo.setAttribute("opacity", e > 0.7 ? 1 : 0);
    l3.setAttribute("opacity", e > 0.75 ? 1 : 0);
    l4.setAttribute("opacity", e > 0.85 ? 1 : 0);
  } };
  });  /* ================= Scene 2: RSSM ================= */
  step("RSSM: deterministic memory + stochastic state",
       "h_t = GRU memory, s_t = 30-d Gaussian; the encoder is the only path pixels take into the state",
       function (g) {
  var xs = [230, 480, 730];
  var ys = { a: 145, h: 235, s: 335, o: 425 };
  var hsq = [], scir = [], ocir = [], rcir = [], acir = [];
  var t, i;
  for (t = 0; t < 3; t++) {
    var x = xs[t];
    acir.push(S("circle", { cx: x, cy: ys.a, r: 16, fill: "#3a4552", stroke: C.line }, g));
    TX(g, x, ys.a + 5, "a" + (t + 1), { "text-anchor": "middle", "font-size": 14, fill: C.ink });
    hsq.push(S("rect", { x: x - 24, y: ys.h - 24, width: 48, height: 48, rx: 6,
      fill: "#141b23", stroke: C.blue, "stroke-width": 2.5 }, g));
    TX(g, x, ys.h + 6, "h" + (t + 1), { "text-anchor": "middle", "font-size": 15, fill: C.blue, "font-weight": 700 });
    scir.push(S("circle", { cx: x, cy: ys.s, r: 22, fill: "#141b23", stroke: C.orange, "stroke-width": 2.5 }, g));
    TX(g, x, ys.s + 5, "s" + (t + 1), { "text-anchor": "middle", "font-size": 15, fill: C.orange, "font-weight": 700 });
    ocir.push(S("circle", { cx: x - 30, cy: ys.o, r: 18, fill: "#141b23", stroke: C.sub, "stroke-width": 2 }, g));
    TX(g, x - 30, ys.o + 5, "o" + (t + 1), { "text-anchor": "middle", "font-size": 13, fill: C.sub });
    rcir.push(S("circle", { cx: x + 30, cy: ys.o, r: 18, fill: "#141b23", stroke: C.sub, "stroke-width": 2 }, g));
    TX(g, x + 30, ys.o + 5, "r" + (t + 1), { "text-anchor": "middle", "font-size": 13, fill: C.sub });
  }
  var arr = [];
  for (t = 0; t < 3; t++) {
    arr.push(sarr(g, xs[t] - 6, ys.a + 17, xs[t] - 4, ys.h - 27, C.dim, 2));
    arr.push(sarr(g, xs[t], ys.h + 27, xs[t], ys.s - 25, C.orange, 2.5));
    arr.push(sarr(g, xs[t] - 14, ys.h + 18, xs[t] - 28, ys.o - 16, C.sub, 1.5));
    arr.push(sarr(g, xs[t] + 14, ys.h + 18, xs[t] + 28, ys.o - 16, C.sub, 1.5));
    arr.push(sarr(g, xs[t] + 8, ys.s + 20, xs[t] + 24, ys.o - 14, C.sub, 1.5));
    if (t < 2) {
      arr.push(sarr(g, xs[t] + 26, ys.h, xs[t + 1] - 27, ys.h, C.blue, 2.5));
      arr.push(sarr(g, xs[t] + 10, ys.s - 16, xs[t + 1] - 16, ys.h + 16, C.orange, 2));
    }
  }
  /* dashed encoder arrows: o_t feeds the posterior of s_t */
  var enc = [];
  for (t = 0; t < 3; t++) {
    var ln = S("line", { x1: xs[t] - 30, y1: ys.o - 20, x2: xs[t] - 8, y2: ys.s + 20,
      stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 5", opacity: 0 }, g);
    enc.push(ln);
  }
  var lt = TX(g, 762, 384, "encoder q(s|h,o)", { "font-size": 13, fill: C.teal, opacity: 0 });
  var leg1 = TX(g, 120, 476, "h: memory (GRU)", { "font-size": 15, fill: C.blue, opacity: 0 });
  var leg2 = TX(g, 330, 476, "s: uncertainty (30-d Gaussian)", { "font-size": 15, fill: C.orange, opacity: 0 });
  var leg3 = TX(g, 640, 476, "- - encoder / inference", { "font-size": 15, fill: C.teal, opacity: 0 });
  return { update: function (e) {
    for (i = 0; i < arr.length; i++) arr[i].grow(ease(clamp(e * arr.length - i * 0.55, 0, 1)));
    for (i = 0; i < enc.length; i++) enc[i].setAttribute("opacity", e > 0.55 + i * 0.1 ? 1 : 0);
    lt.setAttribute("opacity", e > 0.75 ? 1 : 0);
    leg1.setAttribute("opacity", e > 0.8 ? 1 : 0);
    leg2.setAttribute("opacity", e > 0.85 ? 1 : 0);
    leg3.setAttribute("opacity", e > 0.9 ? 1 : 0);
  } };
  });

  /* ================= Scene 3: CEM planning ================= */
  step("CEM search inside the latent world model",
       "H=12 steps, J=1000 sequences, I=10 refits, K=100 elites; execute the first action, then replan",
       function (g) {
  var pL = panel(g, 40, 120, 280, 330, { title: "action proposal" });
  S("line", { x1: 70, y1: 380, x2: 290, y2: 380, stroke: C.line, "stroke-width": 2 }, pL);
  S("path", { d: "M70 380 Q180 245 290 380", fill: "none", stroke: C.dim, "stroke-width": 2 }, pL);
  var narrow = S("path", { d: "M148 380 Q180 255 212 380", fill: "none", stroke: C.teal,
    "stroke-width": 3, opacity: 0 }, pL);
  TX(pL, 180, 408, "proposal over next action", { "text-anchor": "middle", "font-size": 14 });
  var lt = TX(pL, 180, 436, "wide -> narrow each refit", { "text-anchor": "middle", "font-size": 14, fill: C.teal, opacity: 0 });
  var pM = panel(g, 350, 120, 330, 330, { title: "J = 1000 imagined sequences" });
  var dots = [], r, c;
  for (r = 0; r < 8; r++) {
    for (c = 0; c < 12; c++) {
      var d = S("circle", { cx: 374 + c * 24, cy: 172 + r * 31, r: 5, fill: C.dim, opacity: 0 }, pM);
      dots.push(d);
    }
  }
  var elite1 = TX(pM, 374, 440, "top K = 100 keep their actions", { "font-size": 14, fill: C.teal, opacity: 0 });
  var pR = panel(g, 710, 120, 210, 330, { title: "imagined return" });
  var hs = [42, 74, 108, 58, 126, 92];
  var bars = [];
  for (c = 0; c < 6; c++) {
    var hgt = hs[c];
    var b = S("rect", { x: 728 + c * 30, y: 400 - hgt, width: 20, height: hgt, rx: 3,
      fill: c === 4 || c === 2 ? C.teal : C.dim, opacity: 0 }, pR);
    bars.push(b);
  }
  S("line", { x1: 724, y1: 400, x2: 908, y2: 400, stroke: C.line, "stroke-width": 2 }, pR);
  var sc = TX(pR, 815, 428, "score = predicted reward", { "text-anchor": "middle", "font-size": 13, fill: C.sub, opacity: 0 });
  var tk = TX(g, 480, 476, "refit 10x, execute only the first action, replan next step",
    { "text-anchor": "middle", "font-size": 16, fill: C.ink, opacity: 0 });
  return { update: function (e) {
    for (var j = 0; j < dots.length; j++) {
      var row = Math.floor(j / 12);
      dots[j].setAttribute("opacity", e > 0.08 + row * 0.045 ? 0.9 : 0);
    }
    for (var k2 = 0; k2 < 6; k2++) if (k2 === 2 || k2 === 4) bars[k2].setAttribute("opacity", e > 0.6 ? 0.95 : 0);
    for (var k3 = 0; k3 < 6; k3++) if (k3 !== 2 && k3 !== 4) bars[k3].setAttribute("opacity", e > 0.45 + k3 * 0.04 ? 0.85 : 0);
    elite1.setAttribute("opacity", e > 0.62 ? 1 : 0);
    sc.setAttribute("opacity", e > 0.5 ? 1 : 0);
    narrow.setAttribute("opacity", e > 0.72 ? 1 : 0);
    lt.setAttribute("opacity", e > 0.78 ? 1 : 0);
    tk.setAttribute("opacity", e > 0.88 ? 1 : 0);
  } };
  });  /* ================= Scene 4: latent overshooting ================= */
  step("Latent overshooting trains multi-step priors",
       "multi-step prior p(s_t|s_{t-d}) pulled to the posterior by weighted KL with stop-gradient",
       function (g) {
  var xs = [150, 300, 450, 600, 750];
  var pT = panel(g, 60, 115, 840, 165, { title: "one-step training: errors compound" });
  var i, t;
  var tArr = [];
  for (i = 0; i < 5; i++) {
    S("rect", { x: xs[i] - 20, y: 185, width: 40, height: 40, rx: 6, fill: "#141b23",
      stroke: C.sub, "stroke-width": 2 }, pT);
    TX(pT, xs[i], 211, "s" + (i + 1), { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    if (i < 4) tArr.push(sarr(pT, xs[i] + 22, 205, xs[i + 1] - 24, 205, C.dim, 2));
  }
  var cone1 = S("line", { x1: 472, y1: 196, x2: 700, y2: 168, stroke: C.red,
    "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, pT);
  var cone2 = S("line", { x1: 472, y1: 214, x2: 700, y2: 252, stroke: C.red,
    "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, pT);
  var drift = TX(pT, 560, 270, "prediction drifts after a few steps",
    { "text-anchor": "middle", "font-size": 14, fill: C.red, opacity: 0 });
  var pB = panel(g, 60, 300, 840, 165, { title: "latent overshooting: train every distance" });
  for (i = 0; i < 5; i++) {
    S("rect", { x: xs[i] - 20, y: 370, width: 40, height: 40, rx: 6, fill: "#141b23",
      stroke: C.sub, "stroke-width": 2 }, pB);
    TX(pB, xs[i], 396, "s" + (i + 1), { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    if (i < 4) tArr.push(sarr(pB, xs[i] + 22, 390, xs[i + 1] - 24, 390, C.dim, 2));
  }
  var dstep = sarr(pB, 172, 432, 578, 432, C.orange, 2.5);
  var dlab = TX(pB, 375, 456, "d-step prior p(s_t | s_{t-d})",
    { "text-anchor": "middle", "font-size": 14, fill: C.orange, opacity: 0 });
  var ok = TX(pB, 640, 352, "long imagination stays aligned",
    { "text-anchor": "middle", "font-size": 14, fill: C.teal, opacity: 0 });
  return { update: function (e) {
    for (i = 0; i < tArr.length; i++) tArr[i].grow(ease(clamp(e * 6 - i * 0.4, 0, 1)));
    cone1.setAttribute("opacity", e > 0.45 ? 0.9 : 0);
    cone2.setAttribute("opacity", e > 0.45 ? 0.9 : 0);
    drift.setAttribute("opacity", e > 0.55 ? 1 : 0);
    dstep.grow(ease(clamp(e * 3 - 1.4, 0, 1)));
    dlab.setAttribute("opacity", e > 0.72 ? 1 : 0);
    ok.setAttribute("opacity", e > 0.82 ? 1 : 0);
  } };
  });

  /* ================= Scene 5: headline result ================= */
  step("1,000 episodes reach what 100,000 could not",
       "Table 1: PlaNet after 1k episodes vs D4PG after 100k; efficiency factor 40x-500x on six tasks",
       function (g) {
  var pL = panel(g, 40, 120, 470, 330, { title: "cheetah: episodes and score" });
  TX(pL, 64, 172, "real episodes used", { "font-size": 13, fill: C.dim });
  var barE1 = S("rect", { x: 64, y: 182, width: 0, height: 18, rx: 3, fill: C.red, opacity: 0.85 }, pL);
  TX(pL, 64, 222, "D4PG: 100,000", { "font-size": 14, fill: C.red });
  var barE2 = S("rect", { x: 64, y: 232, width: 0, height: 18, rx: 3, fill: C.teal, opacity: 0.85 }, pL);
  TX(pL, 64, 272, "PlaNet: 1,000", { "font-size": 14, fill: C.teal });
  TX(pL, 64, 302, "cheetah score (max ~1000)", { "font-size": 13, fill: C.dim });
  var barS1 = S("rect", { x: 64, y: 312, width: 0, height: 16, rx: 3, fill: C.red, opacity: 0.85 }, pL);
  var sl1 = TX(pL, 292, 325, "524", { "font-size": 14, fill: C.red, opacity: 0 });
  var barS2 = S("rect", { x: 64, y: 336, width: 0, height: 16, rx: 3, fill: C.teal, opacity: 0.85 }, pL);
  var sl2 = TX(pL, 350, 349, "662", { "font-size": 14, fill: C.teal, opacity: 0 });
  var pR = panel(g, 540, 120, 380, 330, { title: "episodes needed vs D4PG" });
  var chips = [
    ["cartpole", "x250", 560, 170], ["reacher", "x40", 740, 170],
    ["cheetah", "x500+", 560, 240], ["finger", "x300", 740, 240],
    ["cup", "x100", 560, 310], ["walker", "x90", 740, 310]
  ];
  var chipEls = [];
  for (var ci = 0; ci < chips.length; ci++) {
    var ch = chips[ci];
    var grp = S("g", { opacity: 0 }, pR);
    S("rect", { x: ch[2], y: ch[3], width: 160, height: 52, rx: 8, fill: "#10161d",
      stroke: C.line, "stroke-width": 1.5 }, grp);
    TX(grp, ch[2] + 80, ch[3] + 22, ch[0], { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    TX(grp, ch[2] + 80, ch[3] + 44, ch[1], { "text-anchor": "middle", "font-size": 17,
      "font-weight": 700, fill: C.teal });
    chipEls.push(grp);
  }
  var tk = TX(g, 480, 476, "near-ceiling on six tasks with under 1% of the episodes",
    { "text-anchor": "middle", "font-size": 16, fill: C.ink, opacity: 0 });
  return { update: function (e) {
    barE1.setAttribute("width", 422 * ease(clamp(e * 2.2, 0, 1)));
    barE2.setAttribute("width", 42 * ease(clamp(e * 2.2 - 0.7, 0, 1)));
    barS1.setAttribute("width", 220 * ease(clamp(e * 2.2 - 1.1, 0, 1)));
    barS2.setAttribute("width", 278 * ease(clamp(e * 2.2 - 1.5, 0, 1)));
    sl1.setAttribute("opacity", e > 0.62 ? 1 : 0);
    sl2.setAttribute("opacity", e > 0.72 ? 1 : 0);
    for (var ci = 0; ci < chipEls.length; ci++)
      chipEls[ci].setAttribute("opacity", e > 0.5 + ci * 0.07 ? 1 : 0);
    tk.setAttribute("opacity", e > 0.92 ? 1 : 0);
  } };
  });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Learning Latent Dynamics for Planning from Pixels", { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hafner et al. (ICML 2019): plans in a latent world model learned from pixels, no policy net", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label;
      b.className = cls;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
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
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };
})();