/* Adversarial Discriminative Domain Adaptation (CVPR 2017)
 * — Tzeng, Hoffman, Saenko, Darrell. UC Berkeley / TTIC.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/adda-cvpr2017.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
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
/* Scene 1 - the old judge lags behind the generators */
step(
  "Metrics like CLIP or HPSv2 were trained on narrow diffusion-era data, so their rankings drift from human judgment.",
  "A referee that has seen only pretty images cannot rank the new era.",
  function (gr) {
    var lp = panel(gr, 40, 112, 430, 360, { title: "Images a metric must rank", tcolor: C.orange });
    function frame(y, col) {
      return S("rect", { x: 76, y: y, width: 104, height: 54, rx: 5, fill: "#1a2330", stroke: col, "stroke-width": 1.5 }, lp);
    }
    var g1 = S("g", { opacity: 0 }, lp);
    frame(158, C.red);
    S("path", { d: "M 88 176 l 10 16 l 14 -20 l 8 22 l 12 -16 l 10 12", fill: "none", stroke: C.red, "stroke-width": 2 }, g1);
    S("circle", { cx: 160, cy: 196, r: 5, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g1);
    TX(g1, 200, 180, "broken generation", { "font-size": 12.5, fill: C.ink });
    TX(g1, 200, 198, "melting anatomy, garbled text", { "font-size": 11, fill: C.dim });
    var g2 = S("g", { opacity: 0 }, lp);
    frame(222, C.orange);
    S("ellipse", { cx: 118, cy: 248, rx: 26, ry: 13, fill: C.orange, opacity: 0.35 }, g2);
    S("ellipse", { cx: 142, cy: 252, rx: 18, ry: 10, fill: C.orange, opacity: 0.3 }, g2);
    TX(g2, 200, 244, "early diffusion (SD v2.0)", { "font-size": 12.5, fill: C.ink });
    TX(g2, 200, 262, "HPSv3 score -0.24", { "font-size": 11, fill: C.dim });
    var g3 = S("g", { opacity: 0 }, lp);
    frame(286, C.blue);
    S("circle", { cx: 116, cy: 308, r: 12, fill: C.blue, opacity: 0.4, stroke: C.blue, "stroke-width": 1.5 }, g3);
    S("rect", { x: 138, y: 300, width: 28, height: 22, rx: 3, fill: C.blue, opacity: 0.3, stroke: C.blue, "stroke-width": 1.5 }, g3);
    TX(g3, 200, 308, "frontier model (Flux-dev)", { "font-size": 12.5, fill: C.ink });
    TX(g3, 200, 326, "HPSv3 score 10.43", { "font-size": 11, fill: C.dim });
    var g4 = S("g", { opacity: 0 }, lp);
    frame(350, C.teal);
    S("rect", { x: 84, y: 358, width: 88, height: 18, fill: "#274a63" }, g4);
    S("rect", { x: 84, y: 376, width: 88, height: 20, fill: "#1f3a4d" }, g4);
    S("circle", { cx: 150, cy: 366, r: 6, fill: C.teal, opacity: 0.7 }, g4);
    TX(g4, 200, 372, "real photograph", { "font-size": 12.5, fill: C.ink });
    TX(g4, 200, 390, "the quality ceiling itself", { "font-size": 11, fill: C.dim });
    var rp = panel(gr, 510, 112, 410, 360, { title: "Spearman with human rankings", tcolor: C.teal });
    var rows = [
      ["CLIP", 0.3, C.red],
      ["ImageReward", 0.77, C.dim],
      ["PickScore", 0.81, C.dim],
      ["HPSv2", 0.87, C.dim],
      ["HPSv3", 0.94, C.teal]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 186 + i * 52;
      TX(rp, 536, y + 12, rows[i][0], { "font-size": 12.5, fill: rows[i][2] === C.teal ? C.teal : C.ink });
      var bg = S("rect", { x: 650, y: y, width: 200, height: 14, rx: 3, fill: C.line, opacity: 0.5 }, rp);
      var fg = S("rect", { x: 650, y: y, width: 0, height: 14, rx: 3, fill: rows[i][2] }, rp);
      var vt = TX(rp, 650 + rows[i][1] * 200 + 10, y + 12, rows[i][1].toFixed(2), { "font-size": 12, fill: rows[i][2], opacity: 0 });
      bars.push({ fg: fg, vt: vt, w: rows[i][1] * 200 });
    }
    TX(rp, 536, 448, "11 generators, 132,000 pairs, human vote", { "font-size": 11.5, fill: C.dim });
    return {
      update: function (e) {
        var gs = [g1, g2, g3, g4];
        for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp((e - i * 0.08) * 4, 0, 1));
        for (var j = 0; j < bars.length; j++) {
          var p = clamp((e - 0.3 - j * 0.08) * 2.5, 0, 1);
          bars[j].fg.setAttribute("width", bars[j].w * p);
          bars[j].vt.setAttribute("opacity", p > 0.9 ? 1 : 0);
        }
      }
    };
  }
);

/* Scene 2 - HPDv3: wide coverage, consensus labels */
step(
  "HPDv3 mixes real photos, 16 generators and Midjourney user picks; only pairs with over 95% annotator agreement reach training.",
  "Wide coverage in, noisy labels out.",
  function (gr) {
    var lp = panel(gr, 40, 112, 880, 360, { title: "HPDv3 - the wide-spectrum dataset", tcolor: C.blue });
    function card(x, title, col, l1, l2) {
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: x, y: 150, width: 252, height: 88, rx: 6, fill: "#1a2330", stroke: col, "stroke-width": 1.5 }, g);
      TX(g, x + 14, 174, title, { "font-size": 13.5, "font-weight": 700, fill: col });
      TX(g, x + 14, 198, l1, { "font-size": 11.5, fill: C.sub });
      TX(g, x + 14, 218, l2, { "font-size": 11.5, fill: C.dim });
      return g;
    }
    var c1 = card(64, "57,759 real photos", C.teal, "top 10% aesthetic per category", "12 categories, JourneyDB mix");
    var c2 = card(344, "16 generators", C.blue, "GAN, diffusion, transformer, AR", "on 103,700 HPDv2 prompts");
    var c3 = card(624, "331,955 Midjourney picks", C.orange, "labels harvested from Discord", "authentic user preferences");
    var a1 = sarr(lp, 190, 242, 440, 272, C.dim, 2);
    var a2 = sarr(lp, 470, 242, 480, 272, C.dim, 2);
    var a3 = sarr(lp, 750, 242, 520, 272, C.dim, 2);
    var gF = S("g", { opacity: 0 }, lp);
    S("rect", { x: 356, y: 276, width: 248, height: 36, rx: 6, fill: "#173042", stroke: C.teal, "stroke-width": 1.5 }, gF);
    TX(gF, 480, 299, "1.08M text-image pairs", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var gA = S("g", { opacity: 0 }, lp);
    S("rect", { x: 64, y: 344, width: 240, height: 62, rx: 6, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, gA);
    TX(gA, 184, 368, "9-19 annotators per pair", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
    TX(gA, 184, 390, "16-of-20 qualification quiz first", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var a4 = sarr(lp, 308, 375, 352, 375, C.dim, 2);
    var gG = S("g", { opacity: 0 }, lp);
    S("rect", { x: 356, y: 344, width: 248, height: 62, rx: 6, fill: "#1a2330", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, gG);
    TX(gG, 480, 368, "keep pairs above 95% agreement", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle" });
    TX(gG, 480, 390, "disputed pairs never train the model", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var a5 = sarr(lp, 608, 375, 652, 375, C.teal, 2.5);
    var gR = S("g", { opacity: 0 }, lp);
    S("rect", { x: 656, y: 344, width: 240, height: 62, rx: 6, fill: "#173042", stroke: C.teal, "stroke-width": 1.5 }, gR);
    TX(gR, 776, 368, "1.17M training comparisons", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(gR, 776, 390, "convergence 76.5% vs 59.9% (HPDv2)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (e) {
        var cs = [c1, c2, c3];
        for (var i = 0; i < cs.length; i++) cs[i].setAttribute("opacity", clamp((e - i * 0.08) * 4, 0, 1));
        a1.grow(clamp((e - 0.22) * 4, 0, 1));
        a2.grow(clamp((e - 0.22) * 4, 0, 1));
        a3.grow(clamp((e - 0.22) * 4, 0, 1));
        gF.setAttribute("opacity", clamp((e - 0.34) * 4, 0, 1));
        gA.setAttribute("opacity", clamp((e - 0.46) * 4, 0, 1));
        a4.grow(clamp((e - 0.52) * 4, 0, 1));
        gG.setAttribute("opacity", clamp((e - 0.58) * 4, 0, 1));
        a5.grow(clamp((e - 0.66) * 4, 0, 1));
        gR.setAttribute("opacity", clamp((e - 0.72) * 4, 0, 1));
      }
    };
  }
);/* Scene 3 - scores become Gaussians */
step(
  "The VLM head predicts a mean and a spread per score; ranking integrates the sigmoid over both Gaussians, so contested pairs stay soft.",
  "Modeling disagreement beats forcing it.",
  function (gr) {
    var lp = panel(gr, 40, 112, 880, 360, { title: "The scorer: a VLM that doubts itself", tcolor: C.teal });
    function bell(g, m, y, hw, h, col, dash) {
      var d = "M " + (m - hw) + " " + y +
        " C " + (m - hw * 0.55) + " " + y + " " + (m - hw * 0.42) + " " + (y - h * 1.33) + " " + m + " " + (y - h) +
        " C " + (m + hw * 0.42) + " " + (y - h * 1.33) + " " + (m + hw * 0.55) + " " + y + " " + (m + hw) + " " + y;
      return S("path", { d: d, fill: "none", stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    }
    var gIn = S("g", { opacity: 0 }, lp);
    S("rect", { x: 70, y: 158, width: 96, height: 60, rx: 5, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, gIn);
    S("circle", { cx: 104, cy: 182, r: 10, fill: C.orange, opacity: 0.4 }, gIn);
    S("path", { d: "M 84 208 l 16 -14 l 14 10 l 12 -8 l 20 12", fill: "none", stroke: C.sub, "stroke-width": 1.5 }, gIn);
    TX(gIn, 118, 236, "image + prompt c", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var a1 = sarr(lp, 172, 188, 208, 188, C.dim, 2);
    var gV = S("g", { opacity: 0 }, lp);
    S("rect", { x: 212, y: 162, width: 120, height: 52, rx: 6, fill: "#173042", stroke: C.teal, "stroke-width": 1.5 }, gV);
    TX(gV, 272, 184, "Qwen2-VL-7B", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(gV, 272, 202, "joint image-text view", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    var a2 = sarr(lp, 336, 188, 372, 188, C.dim, 2);
    var gM = S("g", { opacity: 0 }, lp);
    S("rect", { x: 376, y: 162, width: 92, height: 52, rx: 6, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, gM);
    TX(gM, 422, 184, "MLP head", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    TX(gM, 422, 202, "last two layers", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    var gBell = S("g", { opacity: 0 }, lp);
    bell(gBell, 560, 300, 90, 96, C.blue);
    bell(gBell, 640, 300, 120, 74, C.orange, "6 4");
    TX(gBell, 560, 322, "N(mu1, sigma1)", { "font-size": 11.5, fill: C.blue, "text-anchor": "middle" });
    TX(gBell, 668, 322, "N(mu2, sigma2)", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle" });
    TX(gBell, 606, 352, "hard pair: sigma widens", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var a3 = sarr(lp, 472, 188, 520, 220, C.dim, 2);
    eqLine(lp, 70, 300, [
      { t: "P(x" }, { t: "1", m: "sub" }, { t: " ≻ x" }, { t: "2", m: "sub" }, { t: " | c) = ∬ sigmoid(r" },
      { t: "1", m: "sub" }, { t: " − r" }, { t: "2", m: "sub" }, { t: ") 𝒩 𝒩 d r" },
      { t: "1", m: "sub" }, { t: " d r" }, { t: "2", m: "sub" }
    ], { "font-size": 15, fill: C.ink });
    TX(lp, 70, 340, "RankNet: sigmoid(r1 − r2), one confident number", { "font-size": 12.5, fill: C.red });
    TX(lp, 70, 362, "per pair. HPSv3 averages over both Gaussians,", { "font-size": 12.5, fill: C.teal });
    TX(lp, 70, 384, "so annotator disagreement softens the gradient.", { "font-size": 12.5, fill: C.teal });
    TX(lp, 70, 428, "7B beats CLIP by 13.4 points on HPDv3;", { "font-size": 12.5, fill: C.sub });
    TX(lp, 70, 450, "the uncertainty loss adds 2.88% on PickScore.", { "font-size": 12.5, fill: C.sub });
    return {
      update: function (e) {
        gIn.setAttribute("opacity", clamp((e - 0) * 4, 0, 1));
        a1.grow(clamp((e - 0.08) * 4, 0, 1));
        gV.setAttribute("opacity", clamp((e - 0.14) * 4, 0, 1));
        a2.grow(clamp((e - 0.2) * 4, 0, 1));
        gM.setAttribute("opacity", clamp((e - 0.26) * 4, 0, 1));
        a3.grow(clamp((e - 0.32) * 4, 0, 1));
        gBell.setAttribute("opacity", clamp((e - 0.4) * 4, 0, 1));
      }
    };
  }
);

/* Scene 4 - CoHP loop */
step(
  "CoHP first hires the best model for the prompt (model-wise), then re-noises that model's winner each round (sample-wise), four rounds per stage.",
  "Choose, score, re-noise, repeat.",
  function (gr) {
    var lp = panel(gr, 40, 112, 880, 360, { title: "CoHP - chain-of-human-preference", tcolor: C.orange });
    var gP = S("g", { opacity: 0 }, lp);
    S("rect", { x: 64, y: 150, width: 130, height: 34, rx: 17, fill: "#173042", stroke: C.teal, "stroke-width": 1.5 }, gP);
    TX(gP, 129, 172, "prompt c", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
    var models = ["Flux-dev", "Playground v2.5", "SD3", "Kolors"];
    var mg = [];
    for (var i = 0; i < 4; i++) {
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: 244, y: 142 + i * 44, width: 168, height: 36, rx: 6, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 328, 165 + i * 44, models[i] + "  x4 images", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
      mg.push(g);
    }
    var a1 = sarr(lp, 198, 167, 240, 200, C.dim, 2);
    var gJ = S("g", { opacity: 0 }, lp);
    S("rect", { x: 452, y: 176, width: 110, height: 56, rx: 8, fill: "#173042", stroke: C.teal, "stroke-width": 2 }, gJ);
    TX(gJ, 507, 200, "HPSv3", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(gJ, 507, 220, "mean of r(i,j)", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    var a2 = sarr(lp, 416, 204, 448, 204, C.dim, 2);
    var a3 = sarr(lp, 566, 204, 608, 204, C.teal, 2.5);
    var gG = S("g", { opacity: 0 }, lp);
    S("rect", { x: 612, y: 172, width: 150, height: 64, rx: 8, fill: "#20301f", stroke: C.teal, "stroke-width": 1.5 }, gG);
    TX(gG, 687, 196, "golden model m*", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(gG, 687, 218, "m* = argmax r-bar", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    var gL = S("g", { opacity: 0 }, lp);
    S("rect", { x: 244, y: 350, width: 150, height: 46, rx: 6, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5 }, gL);
    TX(gL, 319, 370, "generate batch", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
    TX(gL, 319, 388, "B images per round", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    var a4 = sarr(lp, 687, 240, 330, 344, C.dim, 2);
    var a5 = sarr(lp, 398, 373, 448, 373, C.dim, 2);
    var gK = S("g", { opacity: 0 }, lp);
    S("rect", { x: 452, y: 344, width: 150, height: 58, rx: 6, fill: "#1a2330", stroke: C.orange, "stroke-width": 1.5 }, gK);
    TX(gK, 527, 366, "keep best I*k", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle" });
    TX(gK, 527, 386, "blend with noise", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    var a6 = S("path", { d: "M 527 340 C 527 310 340 320 322 344", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, lp);
    TX(gK, 527, 424, "strength 0.8, then 0.5 - x4 rounds", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var a7 = sarr(lp, 606, 373, 656, 373, C.teal, 2.5);
    var gOut = S("g", { opacity: 0 }, lp);
    S("rect", { x: 660, y: 344, width: 156, height: 58, rx: 8, fill: "#173042", stroke: C.teal, "stroke-width": 2 }, gOut);
    TX(gOut, 738, 366, "golden image", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(gOut, 738, 388, "11.59 -> 12.84 score", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    TX(lp, 70, 262, "model-wise:", { "font-size": 12, fill: C.sub });
    TX(lp, 70, 280, "pick the artist", { "font-size": 12, fill: C.sub });
    TX(lp, 70, 316, "sample-wise:", { "font-size": 12, fill: C.sub });
    TX(lp, 70, 334, "polish the pick", { "font-size": 12, fill: C.sub });
    return {
      update: function (e) {
        gP.setAttribute("opacity", clamp(e * 4, 0, 1));
        a1.grow(clamp((e - 0.06) * 4, 0, 1));
        for (var i = 0; i < mg.length; i++) mg[i].setAttribute("opacity", clamp((e - 0.1 - i * 0.05) * 4, 0, 1));
        a2.grow(clamp((e - 0.3) * 4, 0, 1));
        gJ.setAttribute("opacity", clamp((e - 0.36) * 4, 0, 1));
        a3.grow(clamp((e - 0.44) * 4, 0, 1));
        gG.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
        a4.grow(clamp((e - 0.56) * 4, 0, 1));
        gL.setAttribute("opacity", clamp((e - 0.62) * 4, 0, 1));
        a5.grow(clamp((e - 0.68) * 4, 0, 1));
        gK.setAttribute("opacity", clamp((e - 0.72) * 4, 0, 1));
        a6.setAttribute("opacity", clamp((e - 0.78) * 4, 0, 1) * 0.9);
        a7.grow(clamp((e - 0.84) * 4, 0, 1));
        gOut.setAttribute("opacity", clamp((e - 0.88) * 4, 0, 1));
      }
    };
  }
);

/* Scene 5 - headline numbers */
step(
  "HPSv3 agrees with humans at 0.94 Spearman, holds 76.9% accuracy where rivals collapse, and its CoHP wins 87% of user comparisons.",
  "A judge humans trust - strong enough to run the show.",
  function (gr) {
    function bars(px, pw, title, col, rows, note) {
      var p = panel(gr, px, 112, pw, 360, { title: title, tcolor: col });
      var items = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 180 + i * 80;
        var lab = TX(p, px + 22, y, rows[i][0], { "font-size": 12.5, fill: C.ink, opacity: 0 });
        var bg = S("rect", { x: px + 22, y: y + 10, width: pw - 90, height: 15, rx: 3, fill: C.line, opacity: 0.5 }, p);
        var fg = S("rect", { x: px + 22, y: y + 10, width: 0, height: 15, rx: 3, fill: col }, p);
        var vt = TX(p, px + 22 + (pw - 90) * rows[i][3] + 8, y + 23, rows[i][1], { "font-size": 12.5, "font-weight": 700, fill: col, opacity: 0 });
        var sb = TX(p, px + 22, y + 46, rows[i][2], { "font-size": 10.5, fill: C.dim, opacity: 0 });
        items.push({ fg: fg, vt: vt, lab: lab, sb: sb, w: (pw - 90) * rows[i][3] });
      }
      var nt = TX(p, px + 22, 430, note, { "font-size": 11, fill: C.sub, opacity: 0 });
      items.note = nt;
      return items;
    }
    var b1 = bars(40, 280, "Spearman vs humans", C.teal, [
      ["CLIP", "0.30", "weakest of all", 0.3],
      ["HPSv2", "0.87", "ties some models", 0.87],
      ["HPSv3", "0.94", "Kendall 0.82", 0.94]
    ], "11 generators, 132,000 pairs");
    var b2 = bars(340, 280, "Accuracy on HPDv3", C.blue, [
      ["HPSv2", "65.3%", "rivals fall 14.2 / 19.1 pts", 0.653],
      ["PickScore", "65.6%", "from HPDv2 to HPDv3", 0.656],
      ["HPSv3", "76.9%", "drops only 8.5 pts", 0.769]
    ], "pairwise preference accuracy");
    var b3 = bars(640, 280, "CoHP user study", C.orange, [
      ["vs ImageReward", "87%", "win rate, 100 pairs", 0.87],
      ["vs PickScore / HPSv2", "clear", "margins in pairwise votes", 0.75],
      ["CoHP rounds", "4+4", "score 11.59 to 12.84", 0.64]
    ], "quality climbs, then plateaus");
    function grow(items, e, base) {
      for (var i = 0; i < items.length; i++) {
        var f = clamp((e - base - i * 0.12) * 3, 0, 1);
        items[i].fg.setAttribute("width", items[i].w * f);
        items[i].vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
        items[i].lab.setAttribute("opacity", clamp((e - base - i * 0.12) * 4, 0, 1));
        items[i].sb.setAttribute("opacity", clamp((e - base - i * 0.12 - 0.06) * 4, 0, 1));
      }
      items.note.setAttribute("opacity", clamp((e - base - 0.4) * 3, 0, 1));
    }
    return {
      update: function (e) {
        grow(b1, e, 0);
        grow(b2, e, 0.15);
        grow(b3, e, 0.3);
      }
    };
  }
);function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "HPSv3", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Ma, Wu, Sun, Li - ICCV 2025 - a VLM judge with Gaussian scores ranks images like humans, then polishes them", { "font-size": 14, fill: C.sub });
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
