/* MM1: Methods, Analysis & Insights from Multimodal LLM Pre-training (ECCV 2024)
 * — McKinzie, Gan, Fauconnier et al. Apple.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/mm1-eccv2024.js"></script>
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

/* Scene 1 - too many knobs, all confounded */
step(
  "A VLM is assembled from many interacting choices - encoder, connector, data mixture, learning rate - and most papers change several at once.",
  "Nobody can tell which knob mattered until one moves at a time.",
  function (gr) {
    var lp = panel(gr, 40, 112, 470, 360, { title: "The multimodal pipeline", tcolor: C.blue });
    function box(x, w, label, sub, col) {
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: x, y: 190, width: w, height: 96, rx: 8, fill: "#1a2330", stroke: col, "stroke-width": 1.5 }, g);
      TX(g, x + w / 2, 224, label, { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, x + w / 2, 248, sub, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, x + w / 2, 272, "?  ?  ?", { "font-size": 14, fill: col, "text-anchor": "middle", "font-weight": 700 });
      return g;
    }
    var b1 = box(64, 120, "ViT encoder", "resolution? size?", C.orange);
    var b2 = box(216, 120, "Connector", "type? # tokens?", C.blue);
    var b3 = box(368, 120, "LLM", "size? LR?", C.teal);
    var a1 = arrow(lp, 186, 238, 28, C.dim, 2.5);
    var a2 = arrow(lp, 338, 238, 28, C.dim, 2.5);
    var gD = S("g", { opacity: 0 }, lp);
    S("rect", { x: 64, y: 330, width: 424, height: 108, rx: 8, fill: "#171d26", stroke: C.line, "stroke-width": 1.5 }, gD);
    TX(gD, 80, 356, "Pre-training data", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
    TX(gD, 80, 380, "captions? interleaved docs? text-only?", { "font-size": 12, fill: C.sub });
    TX(gD, 80, 402, "mixing ratios? synthetic captions? balance?", { "font-size": 12, fill: C.dim });
    TX(gD, 80, 424, "every choice interacts with the next", { "font-size": 12, fill: C.red });
    var rp = panel(gr, 550, 112, 370, 360, { title: "The MM1 answer", tcolor: C.teal });
    var rows = [
      ["1.", "lock a small base config", C.ink],
      ["2.", "move exactly one knob", C.ink],
      ["3.", "measure 0/4/8-shot + TextCore", C.ink],
      ["4.", "trust the ranking at scale", C.teal]
    ];
    var rs = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 176 + i * 58;
      var g = S("g", { opacity: 0 }, rp);
      TX(g, 576, y + 14, rows[i][0], { "font-size": 15, "font-weight": 700, fill: rows[i][2] });
      TX(g, 606, y + 14, rows[i][1], { "font-size": 14, fill: rows[i][2] });
      rs.push(g);
    }
    TX(rp, 576, 430, "ablate at 1.2B, fit the LR, then scale", { "font-size": 12.5, fill: C.dim });
    return {
      update: function (e) {
        var bs = [b1, b2, b3];
        for (var i = 0; i < bs.length; i++) bs[i].setAttribute("opacity", clamp((e - i * 0.09) * 4, 0, 1));
        a1.grow(clamp((e - 0.12) * 4, 0, 1));
        a2.grow(clamp((e - 0.2) * 4, 0, 1));
        gD.setAttribute("opacity", clamp((e - 0.3) * 3, 0, 1));
        for (var j = 0; j < rs.length; j++) rs[j].setAttribute("opacity", clamp((e - 0.42 - j * 0.1) * 4, 0, 1));
      }
    };
  }
);

/* Scene 2 - encoder lesson: resolution is the biggest lever */
step(
  "Encoder ablations (Table 1, 2.9B LLM): 224 to 336 lifts 8-shot from 62.2 to 66.0, while ViT-L to ViT-H adds under 1% and contrastive beats reconstructive.",
  "Resolution first, then encoder data - encoder size barely helps.",
  function (gr) {
    var lp = panel(gr, 40, 112, 880, 360, { title: "8-shot average after pre-training - one encoder change at a time", tcolor: C.orange });
    var rows = [
      ["AIM ViT/600M, recon, 224", 60.7, C.dim],
      ["CLIP ViT-L, 224", 62.2, C.dim],
      ["CLIP ViT-L, 336", 66.0, C.blue],
      ["CLIP ViT-H, 336", 66.3, C.dim],
      ["CLIP ViT-H, 378", 66.4, C.teal]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 168 + i * 52;
      var g = S("g", { opacity: 0 }, lp);
      TX(g, 64, y + 13, rows[i][0], { "font-size": 13, fill: rows[i][2] === C.dim ? C.ink : rows[i][2] });
      S("rect", { x: 330, y: y, width: 480, height: 18, rx: 4, fill: C.line, opacity: 0.4 }, g);
      var w = (rows[i][1] - 55) / 15 * 480;
      var fg = S("rect", { x: 330, y: y, width: 0, height: 18, rx: 4, fill: rows[i][2] }, g);
      var vt = TX(g, 330 + w + 10, y + 14, rows[i][1].toFixed(1), { "font-size": 13, fill: rows[i][2], opacity: 0 });
      bars.push({ grp: g, fg: fg, vt: vt, w: w });
    }
    var gN = S("g", { opacity: 0 }, lp);
    TX(gN, 64, 440, "224 to 336: about +3%", { "font-size": 13, "font-weight": 700, fill: C.blue });
    TX(gN, 330, 440, "ViT-L to ViT-H: under 1%", { "font-size": 13, fill: C.sub });
    TX(gN, 620, 440, "contrastive > reconstructive", { "font-size": 13, fill: C.sub });
    return {
      update: function (e) {
        for (var j = 0; j < bars.length; j++) {
          var p = clamp((e - 0.06 - j * 0.11) * 3, 0, 1);
          bars[j].grp.setAttribute("opacity", clamp((e - 0.06 - j * 0.11) * 4, 0, 1));
          bars[j].fg.setAttribute("width", bars[j].w * p);
          bars[j].vt.setAttribute("opacity", p > 0.9 ? 1 : 0);
        }
        gN.setAttribute("opacity", clamp((e - 0.68) * 3, 0, 1));
      }
    };
  }
);
/* Scene 3 - connector lesson: tokens matter, architecture does not */
step(
  "Connector ablations: at matched token count, average pooling, attention pooling and C-Abstractor all land in the same place - but 64 versus 144 tokens is a real difference.",
  "Spend the budget on tokens, not on connector cleverness.",
  function (gr) {
    var lp = panel(gr, 40, 112, 430, 360, { title: "Connector type (matched tokens)", tcolor: C.blue });
    var cols = [["average pooling", C.dim, 140], ["attention pooling", C.dim, 145], ["C-Abstractor", C.blue, 148]];
    var bars = [];
    for (var i = 0; i < cols.length; i++) {
      var x = 78 + i * 128;
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: x, y: 240, width: 84, height: 180, rx: 4, fill: C.line, opacity: 0.35 }, g);
      var fg = S("rect", { x: x, y: 420, width: 84, height: 0, rx: 4, fill: cols[i][1] }, g);
      TX(g, x + 42, 444, cols[i][0], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      bars.push({ grp: g, fg: fg, h: cols[i][2] });
    }
    var gE = S("g", { opacity: 0 }, lp);
    S("line", { x1: 60, y1: 258, x2: 450, y2: 258, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, gE);
    TX(gE, 255, 228, "all within noise of each other", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle" });
    TX(gE, 255, 190, "the connector's architecture", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(gE, 255, 208, "barely changes the outcome", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var rp = panel(gr, 510, 112, 410, 360, { title: "Token count", tcolor: C.orange });
    var t1 = S("g", { opacity: 0 }, rp);
    S("rect", { x: 545, y: 210, width: 340, height: 46, rx: 6, fill: "#1a2330", stroke: C.dim, "stroke-width": 1.5 }, t1);
    TX(t1, 565, 239, "64 tokens - less visual detail", { "font-size": 13.5, fill: C.sub });
    var t2 = S("g", { opacity: 0 }, rp);
    S("rect", { x: 545, y: 310, width: 340, height: 46, rx: 6, fill: "#1a2330", stroke: C.orange, "stroke-width": 1.5 }, t2);
    TX(t2, 565, 339, "144 tokens - the MM1 default", { "font-size": 13.5, fill: C.orange });
    var aT = sarr(rp, 715, 260, 715, 306, C.orange, 2.5);
    TX(rp, 545, 402, "more tokens carry more information;", { "font-size": 12.5, fill: C.dim });
    TX(rp, 545, 422, "the connector only delivers it", { "font-size": 12.5, fill: C.dim });
    return {
      update: function (e) {
        for (var j = 0; j < bars.length; j++) {
          var p = clamp((e - 0.05 - j * 0.1) * 3, 0, 1);
          bars[j].grp.setAttribute("opacity", clamp((e - 0.05 - j * 0.1) * 4, 0, 1));
          bars[j].fg.setAttribute("height", bars[j].h * p);
          bars[j].fg.setAttribute("y", 420 - bars[j].h * p);
        }
        gE.setAttribute("opacity", clamp((e - 0.42) * 3, 0, 1));
        t1.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
        t2.setAttribute("opacity", clamp((e - 0.6) * 4, 0, 1));
        aT.grow(clamp((e - 0.66) * 4, 0, 1));
      }
    };
  }
);

/* Scene 4 - data mixture is the strongest lever */
step(
  "The winning blend is 45% captions, 45% interleaved documents, 10% text-only; drop interleaved below half and 8-shot collapses to 45% while 4-shot falls to 43.7%.",
  "Data mixture moved the score more than any architecture choice.",
  function (gr) {
    var lp = panel(gr, 40, 112, 400, 360, { title: "The 45/45/10 mixture", tcolor: C.teal });
    var segs = [
      ["captions", 0.45, C.blue],
      ["interleaved", 0.45, C.teal],
      ["text-only", 0.10, C.orange]
    ];
    var x = 70;
    var rects = [];
    for (var i = 0; i < segs.length; i++) {
      var w = 340 * segs[i][1];
      var g = S("g", { opacity: 0 }, lp);
      var r = S("rect", { x: x, y: 180, width: w, height: 46, fill: segs[i][2], opacity: 0.85 }, g);
      if (segs[i][1] >= 0.2) TX(g, x + w / 2, 208, segs[i][0], { "font-size": 12, fill: "#0e1217", "font-weight": 700, "text-anchor": "middle" });
      rects.push({ g: g, x: x, w: w });
      x += w;
    }
    var gl = S("g", { opacity: 0 }, lp);
    S("rect", { x: 300, y: 238, width: 10, height: 10, rx: 2, fill: C.orange }, gl);
    TX(gl, 316, 247, "text-only: 10%", { "font-size": 11.5, fill: C.sub });
    var gP = S("g", { opacity: 0 }, lp);
    TX(gP, 70, 268, "captions: zero-shot 25.8 to 39.3", { "font-size": 12.5, fill: C.sub });
    TX(gP, 70, 290, "VeCap captions (7%): +2.4 / +4 few-shot", { "font-size": 12.5, fill: C.sub });
    TX(gP, 70, 312, "text-only data: keeps TextCore sharp", { "font-size": 12.5, fill: C.sub });
    TX(gP, 70, 344, "interleaved docs come from OBELICS-style web data", { "font-size": 11.5, fill: C.dim });
    var rp = panel(gr, 480, 112, 440, 360, { title: "Few-shot without enough interleaved data", tcolor: C.red });
    function pair(y, label, bad, good, colBad, colGood) {
      var g = S("g", { opacity: 0 }, rp);
      TX(g, 504, y, label, { "font-size": 13, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 504, y: y + 10, width: 380 * bad, height: 20, rx: 4, fill: colBad }, g);
      TX(g, 504 + 380 * bad + 8, y + 25, (bad * 100).toFixed(1) + "%", { "font-size": 12, fill: colBad });
      S("rect", { x: 504, y: y + 38, width: 380 * good, height: 20, rx: 4, fill: colGood }, g);
      TX(g, 504 + 380 * good + 8, y + 53, ">" + (good * 100).toFixed(0) + "%", { "font-size": 12, fill: colGood });
      return g;
    }
    var p1 = pair(180, "8-shot", 0.45, 0.61, C.red, C.teal);
    var p2 = pair(290, "4-shot", 0.437, 0.58, C.red, C.teal);
    TX(rp, 504, 400, "red: interleaved < 50%    teal: at least 50%", { "font-size": 12, fill: C.dim });
    return {
      update: function (e) {
        for (var j = 0; j < rects.length; j++) rects[j].g.setAttribute("opacity", clamp((e - 0.05 - j * 0.1) * 4, 0, 1));
        gl.setAttribute("opacity", clamp((e - 0.3) * 4, 0, 1));
        gP.setAttribute("opacity", clamp((e - 0.4) * 3, 0, 1));
        p1.setAttribute("opacity", clamp((e - 0.5) * 4, 0, 1));
        p2.setAttribute("opacity", clamp((e - 0.62) * 4, 0, 1));
      }
    };
  }
);

/* Scene 5 - headline: fit the LR, then 30B beats 80B */
step(
  "A learning-rate law fitted on 9M-to-1.2B models - exp(-0.4214 ln N - 0.5535), weight decay 0.1x - is reused unchanged at scale: MM1-30B at 16-shot beats IDEFICS-80B on COCO captioning, 125.3 vs 116.6.",
  "Recipe discipline beats raw parameter count.",
  function (gr) {
    var lp = panel(gr, 40, 112, 400, 360, { title: "Fit small, scale free", tcolor: C.blue });
    var g1 = S("g", { opacity: 0 }, lp);
    eqLine(g1, 70, 190, [{ t: "eta = exp(-0.4214 ln(N) - 0.5535)" }], { "font-size": 17, fill: C.ink });
    TX(g1, 70, 218, "N = tokens the model will see", { "font-size": 12, fill: C.dim });
    var g2 = S("g", { opacity: 0 }, lp);
    TX(g2, 70, 258, "grid search at 9M / 85M / 302M / 1.2B", { "font-size": 13, fill: C.sub });
    TX(g2, 70, 282, "weight decay = 0.1 x learning rate", { "font-size": 13, fill: C.sub });
    var g3 = S("g", { opacity: 0 }, lp);
    TX(g3, 70, 322, "then: 3B / 7B / 30B + MoE variants", { "font-size": 13, fill: C.ink });
    TX(g3, 70, 346, "200k steps, ~100B tokens, seq 4096,", { "font-size": 12, fill: C.dim });
    TX(g3, 70, 366, "16 images per sequence, batch 512", { "font-size": 12, fill: C.dim });
    var g4 = S("g", { opacity: 0 }, lp);
    var ln0 = Math.log(9e6), ln1 = Math.log(1.2e9);
    var path = "";
    for (var s2 = 0; s2 <= 24; s2++) {
      var lx = ln0 + (ln1 - ln0) * (s2 / 24);
      var eta = Math.exp(-0.4214 * lx - 0.5535);
      path += (s2 ? " L" : "M") + (80 + 320 * (s2 / 24)).toFixed(1) + " " + (398 + (1 - eta / 6.7e-4) * 46).toFixed(1);
    }
    S("path", { d: path, fill: "none", stroke: C.blue, "stroke-width": 2 }, g4);
    var dots = [9e6, 85e6, 302e6, 1.2e9];
    for (var d2 = 0; d2 < dots.length; d2++) {
      var td = (Math.log(dots[d2]) - ln0) / (ln1 - ln0);
      var etad = Math.exp(-0.4214 * Math.log(dots[d2]) - 0.5535);
      S("circle", { cx: (80 + 320 * td).toFixed(1), cy: (398 + (1 - etad / 6.7e-4) * 46).toFixed(1), r: 3.5, fill: C.orange }, g4);
    }
    S("line", { x1: 80, y1: 452, x2: 400, y2: 452, stroke: C.line, "stroke-width": 1 }, g4);
    TX(g4, 80, 390, "eta: fitted on the grid, reused at scale", { "font-size": 10.5, fill: C.dim });
    TX(g4, 80, 466, "9M tokens", { "font-size": 10.5, fill: C.dim });
    TX(g4, 400, 466, "1.2B tokens", { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
    var rp = panel(gr, 480, 112, 440, 360, { title: "COCO captioning, few-shot", tcolor: C.teal });
    var rows = [
      ["MM1-3B (8-shot)", 114.6, C.dim],
      ["MM1-7B (8-shot)", 116.3, C.dim],
      ["IDEFICS-80B (16-shot)", 116.6, C.dim],
      ["MM1-30B (16-shot)", 125.3, C.teal]
    ];
    var bars = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 180 + i * 62;
      var g = S("g", { opacity: 0 }, rp);
      TX(g, 504, y, rows[i][0], { "font-size": 13, fill: rows[i][2] === C.teal ? C.teal : C.ink });
      S("rect", { x: 504, y: y + 10, width: 380, height: 20, rx: 4, fill: C.line, opacity: 0.4 }, g);
      var w = (rows[i][1] - 105) / 25 * 380;
      var fg = S("rect", { x: 504, y: y + 10, width: 0, height: 20, rx: 4, fill: rows[i][2] }, g);
      var vt = TX(g, 504 + w + 8, y + 25, rows[i][1].toFixed(1), { "font-size": 13, fill: rows[i][2], opacity: 0 });
      bars.push({ grp: g, fg: fg, vt: vt, w: w });
    }
    TX(rp, 504, 448, "30B beats 80B with less than half the parameters", { "font-size": 12.5, fill: C.sub });
    return {
      update: function (e) {
        g1.setAttribute("opacity", clamp(e * 5, 0, 1));
        g2.setAttribute("opacity", clamp((e - 0.12) * 4, 0, 1));
        g3.setAttribute("opacity", clamp((e - 0.24) * 4, 0, 1));
        g4.setAttribute("opacity", clamp((e - 0.4) * 3, 0, 1));
        for (var j = 0; j < bars.length; j++) {
          var p = clamp((e - 0.3 - j * 0.12) * 3, 0, 1);
          bars[j].grp.setAttribute("opacity", clamp((e - 0.3 - j * 0.12) * 4, 0, 1));
          bars[j].fg.setAttribute("width", bars[j].w * p);
          bars[j].vt.setAttribute("opacity", p > 0.9 ? 1 : 0);
        }
      }
    };
  }
);

function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "MM1", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "McKinzie et al. - ECCV 2024 - ablate every knob at small scale, then scale the winning recipe to 30B", { "font-size": 14, fill: C.sub });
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