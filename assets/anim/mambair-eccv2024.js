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
/* Scene 1 - the trade-off dilemma */
step(
  "Restoration faces a dilemma: convolutional networks are cheap but see locally, transformers see globally but pay quadratically. Mamba, a selective state-space model, promises global context at linear cost.",
  "MambaIR asks: can a restoration backbone have both?",
  function (gr) {
    var lp = panel(gr, 40, 112, 560, 360, { title: "The receptive-field dilemma", tcolor: C.blue });
    var cards = [
      { y: 150, name: "CNN  (EDSR, RCAN)", tag: "small effective field - cheap", stroke: C.dim, er: "small" },
      { y: 262, name: "Transformer  (SwinIR, HAT)", tag: "global but quadratic, or windowed", stroke: C.orange, er: "windows" },
      { y: 374, name: "Mamba SSM", tag: "global at linear cost", stroke: C.teal, er: "full" }
    ];
    var cardGs = [];
    for (var c = 0; c < cards.length; c++) {
      var cd = cards[c];
      var g = S("g", { opacity: 0 }, lp);
      S("rect", { x: 64, y: cd.y, width: 512, height: 92, rx: 9, fill: "#141b23", stroke: cd.stroke, "stroke-width": c === 2 ? 2.5 : 1.5 }, g);
      TX(g, 84, cd.y + 30, cd.name, { "font-size": 15.5, "font-weight": 700, fill: C.ink });
      TX(g, 84, cd.y + 58, cd.tag, { "font-size": 13, fill: C.sub });
      /* mini 8x4 pixel grid with an effective-receptive-field blob */
      var gx = 400, gy = cd.y + 14, cs = 12;
      for (var r = 0; r < 4; r++) {
        for (var q = 0; q < 8; q++) {
          var d2 = Math.abs(r - 1.5) + Math.abs(q - 3.5);
          var fill = "#1a2330";
          if (cd.er === "small" && d2 < 1.6) fill = "#2b3a4d";
          if (cd.er === "windows" && (r < 2) === (q < 4)) fill = "#26313f";
          if (cd.er === "full") fill = "#153f34";
          if (cd.er === "windows" && d2 < 1.2) fill = "#31404f";
          S("rect", { x: gx + q * (cs + 2), y: gy + r * (cs + 2), width: cs, height: cs, rx: 2, fill: fill }, g);
        }
      }
      cardGs.push(g);
    }
    var rp = panel(gr, 620, 112, 300, 360, { title: "The question", tcolor: C.teal });
    var qs = [
      "Can one restoration backbone have",
      "a global receptive field",
      "AND linear compute?",
      "",
      "MambaIR: yes - but only after",
      "fixing two things about",
      "applying Mamba to 2D images."
    ];
    var qTx = [];
    for (var L = 0; L < qs.length; L++) {
      qTx.push(TX(rp, 646, 180 + L * 34, qs[L], { "font-size": 14.5, fill: L >= 4 ? C.teal : C.ink, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var i = 0; i < cardGs.length; i++) {
          cardGs[i].setAttribute("opacity", clamp((e - i * 0.18) * 4, 0, 1));
        }
        for (var j = 0; j < qTx.length; j++) {
          qTx[j].setAttribute("opacity", clamp((e - 0.45 - j * 0.07) * 5, 0, 1));
        }
      }
    };
  }
);

/* Scene 2 - the state-space recursion */
step(
  "A state-space model carries all past pixels in one hidden-state vector: discretize the continuous system, then recurse. Cost per token is constant, so total cost grows linearly with image size.",
  "Selectivity: the input decides, per pixel, what to remember and what to forget.",
  function (gr) {
    var tp = panel(gr, 40, 112, 880, 190, { title: "Discretized SSM: one hidden state, one step per pixel", tcolor: C.blue });
    var toks = [];
    for (var i = 0; i < 4; i++) {
      var x = 110 + i * 190;
      toks.push(S("rect", { x: x, y: 168, width: 74, height: 40, rx: 8, fill: "#1a2334", stroke: C.blue, "stroke-width": 1.8 }, tp));
      TX(tp, x + 37, 194, "x", { "font-size": 15, fill: C.blue, "text-anchor": "middle" });
      toks.push(S("circle", { cx: x + 130, cy: 188, r: 24, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, tp));
      if (i < 3) {
        var a = sarr(tp, x + 78, 188, x + 102, 188, C.sub, 2);
        toks.push(a.g);
        var a2 = sarr(tp, x + 158, 188, x + 184, 188, C.teal, 2);
        toks.push(a2.g);
      }
    }
    /* labels for pixels and hidden states */
    for (var k = 0; k < 4; k++) {
      var lx = 110 + k * 190;
      TX(tp, lx + 37, 236, "pixel", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(tp, lx + 130, 158, "h", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    }
    var eqg = S("g", { opacity: 0 }, tp);
    eqLine(eqg, 300, 264, [
      { t: "h(k) = A h(k-1) + B x(k)" }
    ], { "font-size": 16 });
    eqLine(eqg, 300, 290, [
      { t: "y(k) = C h(k) + D x(k)" }
    ], { "font-size": 16 });
    var bp = panel(gr, 40, 322, 430, 150, { title: "Cost per token", tcolor: C.teal });
    var ax = S("g", {}, bp);
    S("line", { x1: 80, y1: 432, x2: 430, y2: 432, stroke: C.dim, "stroke-width": 1.5 }, ax);
    S("line", { x1: 80, y1: 432, x2: 80, y2: 352, stroke: C.dim, "stroke-width": 1.5 }, ax);
    var lin = S("path", { d: "M" + 80 + " " + 432 + " L" + 420 + " " + 372, stroke: C.teal, "stroke-width": 3, fill: "none" }, ax);
    var qua = S("path", { d: "M" + 80 + " " + 432 + " Q " + 300 + " " + 424 + " " + 420 + " " + 356, stroke: C.red, "stroke-width": 3, fill: "none", "stroke-dasharray": "6 5" }, ax);
    TX(bp, 300, 366, "attention: quadratic", { "font-size": 12.5, fill: C.red });
    TX(bp, 150, 396, "Mamba: linear", { "font-size": 12.5, fill: C.teal });
    TX(bp, 250, 452, "sequence length (pixels)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var np = panel(gr, 490, 322, 430, 150, { title: "Why it trains fast", tcolor: C.blue });
    var ns = [
      "Unrolled, the recursion is one big convolution -",
      "the parallel scan evaluates it at every",
      "position at once, on GPU."
    ];
    var nTx = [];
    for (var n = 0; n < ns.length; n++) {
      nTx.push(TX(np, 516, 386 + n * 28, ns[n], { "font-size": 14, fill: C.ink, opacity: 0 }));
    }
    return {
      update: function (e) {
        for (var i = 0; i < toks.length; i++) {
          toks[i].setAttribute("opacity", clamp((e - i * 0.06) * 4, 0, 1));
        }
        eqg.setAttribute("opacity", clamp((e - 0.4) * 3, 0, 1));
        lin.setAttribute("stroke-dasharray", 600);
        lin.setAttribute("stroke-dashoffset", 600 * (1 - clamp((e - 0.35) * 2.5, 0, 1)));
        qua.setAttribute("stroke-dasharray", "6 5");
        qua.setAttribute("opacity", clamp((e - 0.55) * 3, 0, 1));
        for (var j = 0; j < nTx.length; j++) {
          nTx[j].setAttribute("opacity", clamp((e - 0.5 - j * 0.12) * 4, 0, 1));
        }
      }
    };
  }
);

/* Scene 3 - the two failure modes on images */
step(
  "Vanilla Mamba stumbles on 2D images twice: flattening pulls touching pixels far apart in the 1D sequence, and the large hidden state leaves most channels dormant.",
  "MambaIR's block adds exactly two fixes - one per failure.",
  function (gr) {
    var lp = panel(gr, 40, 112, 430, 360, { title: "Failure 1: local pixel forgetting", tcolor: C.red });
    /* 4x4 grid */
    var gx = 80, gy = 160, cs = 44;
    var cells = [];
    for (var r = 0; r < 4; r++) {
      for (var q = 0; q < 4; q++) {
        var cell = S("rect", { x: gx + q * (cs + 4), y: gy + r * (cs + 4), width: cs, height: cs, rx: 5, fill: "#1a2330", stroke: C.line, "stroke-width": 1 }, lp);
        cells.push(cell);
      }
    }
    var anchor = cells[0], neigh = cells[4];
    anchor.setAttribute("fill", "#3d1622");
    anchor.setAttribute("stroke", C.red);
    anchor.setAttribute("stroke-width", 2.5);
    neigh.setAttribute("fill", "#3a2c14");
    neigh.setAttribute("stroke", C.orange);
    neigh.setAttribute("stroke-width", 2.5);
    TX(lp, gx + cs / 2, gy + cs / 2 + 5, "A", { "font-size": 16, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
    TX(lp, gx + cs / 2, gy + cs + 4 + cs / 2 + 5, "B", { "font-size": 16, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    /* 1D strip */
    var sy = 380;
    TX(lp, 80, sy - 12, "flattened 1D sequence:", { "font-size": 12.5, fill: C.sub });
    var strip = [];
    for (var i = 0; i < 16; i++) {
      strip.push(S("rect", { x: 80 + i * 21, y: sy, width: 17, height: 17, rx: 3, fill: "#1a2330", stroke: C.line, "stroke-width": 0.8 }, lp));
    }
    strip[0].setAttribute("fill", C.red);
    strip[4].setAttribute("fill", C.orange);
    var gap = sarr(lp, 80 + 4 + 17, sy + 30, 80 + 4 * 21, sy + 30, C.red, 2);
    var t1 = TX(lp, 148, sy + 52, "A and B are neighbours in 2D,", { "font-size": 13, fill: C.ink, opacity: 0 });
    var t2 = TX(lp, 148, sy + 72, "far apart in the sequence.", { "font-size": 13, fill: C.ink, opacity: 0 });
    var rp = panel(gr, 490, 112, 430, 360, { title: "Failure 2: channel redundancy", tcolor: C.orange });
    TX(rp, 516, 158, "channel activations, last layer (no CA):", { "font-size": 12.5, fill: C.sub });
    var bars = [];
    var hs = [6, 4, 62, 5, 4, 6, 5, 70, 5, 4, 6, 5];
    for (var b = 0; b < hs.length; b++) {
      bars.push(S("rect", { x: 520 + b * 32, y: 400 - hs[b], width: 20, height: hs[b], rx: 3, fill: b === 2 || b === 7 ? C.teal : "#2b3a4d" }, rp));
    }
    S("line", { x1: 512, y1: 400, x2: 900, y2: 400, stroke: C.dim, "stroke-width": 1.5 }, rp);
    TX(rp, 620, 250, "most channels", { "font-size": 13.5, fill: C.ink, opacity: 0 });
    TX(rp, 620, 270, "never activate -", { "font-size": 13.5, fill: C.ink, opacity: 0 });
    TX(rp, 620, 290, "wasted capacity", { "font-size": 13.5, fill: C.ink, opacity: 0 });
    var note = TX(gr, 480, 490, "", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    return {
      update: function (e) {
        gap.grow(clamp((e - 0.3) * 2.5, 0, 1));
        t1.setAttribute("opacity", clamp((e - 0.45) * 3, 0, 1));
        t2.setAttribute("opacity", clamp((e - 0.55) * 3, 0, 1));
        for (var b = 0; b < bars.length; b++) {
          bars[b].setAttribute("opacity", clamp((e - 0.2 - b * 0.04) * 4, 0, 1));
        }
        note.textContent = clamp(e - 0.8, 0, 1) > 0 ? "red = pixel A, orange = its touching neighbour B" : "";
      }
    };
  }
);/* Scene 4 - anatomy of the residual state-space block */
step(
  "The RSSB splits the job: the vision state-space module gathers global context, then a bottleneck convolution and channel attention repair locality and redundancy - both halves wrapped in scaled residuals.",
  "Every arrow is a tensor of the same spatial size; the scales s and s' are learned per channel.",
  function (gr) {
    var pl = panel(gr, 40, 112, 880, 250, { title: "Residual state-space block (RSSB)", tcolor: C.blue });
    var gl = panel(gr, 70, 150, 380, 180, { title: "global context", tcolor: C.teal, stroke: "#1d4a3d" });
    var rl = panel(gr, 520, 150, 380, 180, { title: "local fix + attention", tcolor: C.orange, stroke: "#4a3a1d" });
    function box(parent, x, y, w, label, color) {
      S("rect", { x: x, y: y, width: w, height: 40, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.8 }, parent);
      TX(parent, x + w / 2, y + 25, label, { "font-size": 13.5, "font-weight": 700, fill: color, "text-anchor": "middle" });
    }
    box(gr, 92, 220, 60, "LN", C.sub);
    box(gr, 178, 220, 100, "VSSM", C.teal);
    box(gr, 304, 220, 40, "+", C.ink);
    box(gr, 542, 220, 60, "LN", C.sub);
    box(gr, 628, 220, 100, "Conv", C.orange);
    TX(gr, 678, 212, "bottleneck", { "font-size": 10.5, fill: C.orange, "text-anchor": "middle" });
    box(gr, 754, 220, 44, "CA", C.blue);
    box(gr, 824, 220, 40, "+", C.ink);
    var inA = sarr(gr, 54, 240, 88, 240, C.sub, 2.5);
    var a1 = sarr(gr, 156, 240, 174, 240, C.sub, 2);
    var a2 = sarr(gr, 282, 240, 300, 240, C.teal, 2);
    var mid = sarr(gr, 348, 240, 538, 240, C.teal, 2.5);
    var a3 = sarr(gr, 606, 240, 624, 240, C.sub, 2);
    var a4 = sarr(gr, 732, 240, 750, 240, C.orange, 2);
    var a5 = sarr(gr, 802, 240, 820, 240, C.blue, 2);
    var outA = sarr(gr, 868, 240, 902, 240, C.teal, 2.5);
    TX(gr, 52, 224, "F", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(gr, 420, 224, "Z", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(gr, 884, 224, "F'", { "font-size": 15, "font-weight": 700, fill: C.teal });
    /* residual skips */
    var sk1 = S("path", { d: "M" + 66 + " " + 264 + " Q " + 200 + " " + 322 + " " + 322 + " " + 266, stroke: C.dim, "stroke-width": 1.8, fill: "none", opacity: 0 }, gr);
    var sk2 = S("path", { d: "M" + 400 + " " + 264 + " Q " + 640 + " " + 330 + " " + 842 + " " + 266, stroke: C.dim, "stroke-width": 1.8, fill: "none", opacity: 0 }, gr);
    TX(gr, 200, 316, "s . F", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
    TX(gr, 630, 322, "s' . Z", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
    var ep = panel(gr, 40, 382, 880, 90, { title: "", rx: 10 });
    var e1 = S("g", { opacity: 0 }, ep);
    eqLine(e1, 90, 424, [{ t: "Z = VSSM(LN(F)) + s . F" }], { "font-size": 16 });
    var e2 = S("g", { opacity: 0 }, ep);
    eqLine(e2, 90, 456, [{ t: "F' = CA(Conv(LN(Z))) + s' . Z" }], { "font-size": 16 });
    TX(ep, 620, 424, "global half", { "font-size": 13, fill: C.teal });
    TX(ep, 620, 456, "local half", { "font-size": 13, fill: C.orange });
    var flow = [inA, a1, a2, mid, a3, a4, a5, outA];
    return {
      update: function (e) {
        for (var i = 0; i < flow.length; i++) {
          flow[i].grow(clamp((e - i * 0.09) * 3, 0, 1));
        }
        sk1.setAttribute("opacity", clamp((e - 0.5) * 3, 0, 1));
        sk2.setAttribute("opacity", clamp((e - 0.6) * 3, 0, 1));
        e1.setAttribute("opacity", clamp((e - 0.55) * 3, 0, 1));
        e2.setAttribute("opacity", clamp((e - 0.68) * 3, 0, 1));
      }
    };
  }
);

/* Scene 5 - four-direction scan and the local-convolution fix */
step(
  "The 2D selective scan unfolds the feature map into four directions, each with its own input-dependent SSM pass, and sums the outputs. The bottleneck convolution then mixes neighbours directly.",
  "Four directions: every pixel meets its nearest neighbours in at least one sequence.",
  function (gr) {
    var lp = panel(gr, 40, 112, 420, 360, { title: "2D selective scan: four directions", tcolor: C.blue });
    var gx = 90, gy = 160, cs = 44;
    for (var r = 0; r < 5; r++) {
      for (var q = 0; q < 6; q++) {
        S("rect", { x: gx + q * (cs + 4), y: gy + r * (cs + 4), width: cs, height: cs, rx: 5, fill: "#1a2330", stroke: C.line, "stroke-width": 1 }, lp);
      }
    }
    var ax = gx + 2 * (cs + 4) + cs / 2, ay = gy + 2 * (cs + 4) + cs / 2;
    S("circle", { cx: ax, cy: ay, r: 9, fill: C.ink }, lp);
    var d1 = sarr(lp, ax, ay, gx + 5 * (cs + 4) + cs, ay, C.teal, 2.5);
    var d2 = sarr(lp, ax, ay, ax, gy + 4 * (cs + 4) + cs, C.blue, 2.5);
    var d3 = sarr(lp, ax, ay, gx + 5 * (cs + 4) + cs - 10, ay + 2.4 * (cs + 4), C.orange, 2.5);
    var d4 = sarr(lp, ax, ay, gx - 4, ay + 2.4 * (cs + 4), C.red, 2.5);
    var legs = [
      { c: C.teal, t: "row scan" },
      { c: C.blue, t: "column scan" },
      { c: C.orange, t: "diagonal" },
      { c: C.red, t: "anti-diagonal" }
    ];
    var legTx = [];
    for (var L = 0; L < legs.length; L++) {
      legTx.push(TX(lp, 90 + (L % 2) * 160, 412 + Math.floor(L / 2) * 22, legs[L].t, { "font-size": 12.5, fill: legs[L].c, opacity: 0 }));
    }
    var note1 = TX(lp, 90, 462, "each direction: own selective SSM pass", { "font-size": 12.5, fill: C.sub, opacity: 0 });
    var rp = panel(gr, 480, 112, 440, 360, { title: "Sum, then fix locality", tcolor: C.teal });
    S("rect", { x: 520, y: 160, width: 360, height: 44, rx: 9, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, rp);
    TX(rp, 700, 188, "sum of four scan outputs", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var s1 = sarr(rp, 700, 210, 700, 240, C.sub, 2.5);
    S("rect", { x: 520, y: 246, width: 360, height: 88, rx: 9, fill: "#3a2c14", stroke: C.orange, "stroke-width": 2 }, rp);
    TX(rp, 700, 274, "bottleneck convolution", { "font-size": 14.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(rp, 700, 298, "compress channels by a factor, convolve,", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
    TX(rp, 700, 318, "expand back - cheap, local, efficient", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
    var s2 = sarr(rp, 700, 340, 700, 370, C.sub, 2.5);
    var fix = TX(rp, 700, 396, "neighbouring pixels touch again", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var fix2 = TX(rp, 700, 418, "ablation: removing it costs PSNR", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var dirs = [d1, d2, d3, d4];
    return {
      update: function (e) {
        for (var i = 0; i < dirs.length; i++) {
          dirs[i].grow(clamp((e - i * 0.1) * 2.6, 0, 1));
          legTx[i].setAttribute("opacity", clamp((e - 0.15 - i * 0.1) * 4, 0, 1));
        }
        note1.setAttribute("opacity", clamp((e - 0.5) * 3, 0, 1));
        s1.grow(clamp((e - 0.55) * 3, 0, 1));
        s2.grow(clamp((e - 0.7) * 3, 0, 1));
        fix.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
        fix2.setAttribute("opacity", clamp((e - 0.85) * 4, 0, 1));
      }
    };
  }
);

/* Scene 6 - headline results */
step(
  "On classic x4 super-resolution MambaIR beats SwinIR on every benchmark, matches or beats Restormer and Uformer on denoising, and scales where full attention runs out of memory.",
  "Global receptive field, linear compute - the dilemma, resolved.",
  function (gr) {
    var lp = panel(gr, 40, 112, 520, 360, { title: "Classic SR x4, PSNR (dB)", tcolor: C.blue });
    var groups = [
      { cx: 150, lab: "Set5", a: 32.92, b: 33.03 },
      { cx: 300, lab: "Urban100", a: 27.45, b: 27.68 },
      { cx: 450, lab: "Manga109", a: 32.03, b: 32.32 }
    ];
    var base = 420, scale = 32;
    S("line", { x1: 70, y1: base, x2: 530, y2: base, stroke: C.dim, "stroke-width": 1.5 }, lp);
    var bars = [], labTx = [];
    for (var g = 0; g < groups.length; g++) {
      var G = groups[g];
      var ha = (G.a - 26) * scale, hb = (G.b - 26) * scale;
      bars.push(S("rect", { x: G.cx - 50, y: base - ha, width: 44, height: ha, rx: 4, fill: "#2b3a4d", opacity: 0 }, lp));
      bars.push(S("rect", { x: G.cx + 2, y: base - hb, width: 44, height: hb, rx: 4, fill: C.teal, opacity: 0 }, lp));
      labTx.push(TX(lp, G.cx - 28, base - ha - 8, String(G.a), { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      labTx.push(TX(lp, G.cx + 24, base - hb - 8, String(G.b), { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      TX(lp, G.cx, base + 24, G.lab, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle" });
    }
    S("rect", { x: 84, y: 152, width: 14, height: 14, rx: 3, fill: "#2b3a4d" }, lp);
    TX(lp, 106, 164, "SwinIR", { "font-size": 12.5, fill: C.sub });
    S("rect", { x: 190, y: 152, width: 14, height: 14, rx: 3, fill: C.teal }, lp);
    TX(lp, 212, 164, "MambaIR", { "font-size": 12.5, fill: C.teal });
    var rp = panel(gr, 580, 112, 340, 360, { title: "Headlines", tcolor: C.teal });
    var chips = [
      { t: "+0.45 dB over SwinIR", s: "classic SR, similar cost" },
      { t: "SIDD 39.89 vs 39.77", s: "real denoising, beats Uformer" },
      { t: "MambaIR+ hits 27.80", s: "Urban100 with test-time self-ensemble" },
      { t: "48x48 to 84x84 inputs", s: "attention OOMs; MambaIR linear" }
    ];
    var chipGs = [];
    for (var c = 0; c < chips.length; c++) {
      var cy = 156 + c * 76;
      var cg = S("g", { opacity: 0 }, rp);
      S("rect", { x: 600, y: cy, width: 300, height: 62, rx: 9, fill: "#12241f", stroke: "#1d4a3d", "stroke-width": 1.5 }, cg);
      TX(cg, 616, cy + 26, chips[c].t, { "font-size": 14.5, "font-weight": 700, fill: C.teal });
      TX(cg, 616, cy + 48, chips[c].s, { "font-size": 12, fill: C.sub });
      chipGs.push(cg);
    }
    return {
      update: function (e) {
        for (var b = 0; b < bars.length; b++) {
          bars[b].setAttribute("opacity", clamp((e - b * 0.06) * 3, 0, 0.95));
          labTx[b].setAttribute("opacity", clamp((e - 0.15 - b * 0.06) * 3, 0, 1));
        }
        for (var c = 0; c < chipGs.length; c++) {
          chipGs[c].setAttribute("opacity", clamp((e - 0.3 - c * 0.13) * 4, 0, 1));
        }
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
    TX(svg, 40, 52, "MambaIR: A Simple Baseline for Image Restoration with State-Space Model", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Guo, Li, Dai, Ouyang, Ren, Xia - ECCV 2024 - selective state-space scans bring linear cost and a global field to images", { "font-size": 14, fill: C.sub });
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
