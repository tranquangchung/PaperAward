(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(x, y, txt, attrs, parent) {
    const n = el("text", Object.assign({ x: x, y: y }, attrs), parent);
    n.textContent = txt;
    return n;
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp01((t - a) / (b - a))); }
  const C = {
    bg: "#0e1420", panel: "#182234", panel2: "#1f2c44", ink: "#e8eefc", dim: "#93a3c0",
    line: "#33415e", blue: "#5aa2ff", green: "#4ade80", amber: "#fbbf24",
    red: "#f87171", violet: "#c084fc", teal: "#2dd4bf"
  };
  function fade(g, t, a, b) {
    const o = seg(t, a, b);
    g.setAttribute("opacity", o);
    return o;
  }
  function arrow(x1, y1, x2, y2, col, parent) {
    el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, parent);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang - 0.45), y2: y2 - 8 * Math.sin(ang - 0.45), stroke: col, "stroke-width": 2 }, parent);
    el("line", { x1: x2, y1: y2, x2: x2 - 8 * Math.cos(ang + 0.45), y2: y2 - 8 * Math.sin(ang + 0.45), stroke: col, "stroke-width": 2 }, parent);
  }
  function banner(root, txt1, txt2, col, y) {
    const yy = y === undefined ? 400 : y;
    const g = el("g", { opacity: 0 }, root);
    el("rect", { x: 60, y: yy, width: 840, height: 56, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.5 }, g);
    TX(480, yy + 24, txt1, { fill: col, "font-size": 16, "font-weight": 800, "text-anchor": "middle" }, g);
    TX(480, yy + 44, txt2, { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g);
    return g;
  }
  function panel(g, x, y, w, h, stroke) {
    return el("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: C.panel, stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  function box(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 13) * 0.35, txt, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
  }
  function picGlyph(g, x, y, w, h) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: C.line }, g);
    el("circle", { cx: x + w * 0.3, cy: y + h * 0.32, r: Math.min(w, h) * 0.13, fill: C.amber, opacity: 0.85 }, g);
    el("path", { d: "M" + (x + 6) + " " + (y + h - 6) + " L" + (x + w * 0.42) + " " + (y + h * 0.5) + " L" + (x + w * 0.66) + " " + (y + h * 0.78) + " L" + (x + w * 0.8) + " " + (y + h * 0.62) + " L" + (x + w - 6) + " " + (y + h - 6) + " Z", fill: C.teal, opacity: 0.7 }, g);
  }
  function vbar(g, cx, baseY, h, col, vtxt) {
    const bg = el("g", { opacity: 0 }, g);
    const r = el("rect", { x: cx - 34, y: baseY, width: 68, height: 0, rx: 4, fill: col, opacity: 0.92 }, bg);
    const vt = TX(cx, baseY - 8, vtxt, { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, bg);
    return {
      g: bg, h: h, baseY: baseY,
      set: function (s) {
        r.setAttribute("y", baseY - h * s);
        r.setAttribute("height", Math.max(0.01, h * s));
        vt.setAttribute("y", baseY - h * s - 8);
        vt.setAttribute("opacity", s);
      }
    };
  }
  function grow(bar, t, a, b) {
    bar.g.setAttribute("opacity", 1);
    bar.set(seg(t, a, b));
  }

  function sq(g, x, y, w, h, txt, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.panel2, stroke: col, "stroke-width": 1.4 }, g);
    TX(x + w / 2, y + h / 2 + (fs || 11) * 0.35, txt, { fill: col, "font-size": fs || 11, "font-weight": 700, "text-anchor": "middle" }, g);
  }

  function buildS1(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g), g3 = el("g", { opacity: 0 }, g);
    function panel(par, gx, title, sub, col) {
      el("rect", { x: gx, y: 108, width: 270, height: 290, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1 }, par);
      TX(gx + 135, 134, title, { fill: col, "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, par);
      TX(gx + 135, 154, sub, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, par);
    }
    // MHA panel: 4 Q, 4 KV, 1:1 links
    panel(g1, 55, "MHA", "H query, key, value heads", C.red);
    for (var i = 0; i < 4; i++) {
      var x = 83 + i * 58;
      sq(g1, x, 172, 42, 30, "Q" + (i + 1), C.blue);
      sq(g1, x, 292, 42, 30, "KV", C.green);
      el("line", { x1: x + 21, y1: 202, x2: x + 21, y2: 290, stroke: C.line, "stroke-width": 1.5 }, g1);
    }
    TX(190, 356, "cache: H per token", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g1);
    TX(190, 374, "(toy: H = 4)", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g1);
    // MQA panel: 4 Q -> 1 KV
    panel(g2, 345, "MQA", "one shared KV head for all", C.amber);
    for (var j = 0; j < 4; j++) {
      var x2 = 373 + j * 58;
      sq(g2, x2, 172, 42, 30, "Q" + (j + 1), C.blue);
      el("line", { x1: x2 + 21, y1: 202, x2: 498, y2: 290, stroke: C.line, "stroke-width": 1.2 }, g2);
    }
    sq(g2, 459, 292, 78, 30, "shared KV", C.amber, 10);
    TX(480, 356, "cache: 1 per token", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g2);
    TX(480, 374, "quality can suffer", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g2);
    // GQA panel: 4 Q -> 2 KV (groups)
    panel(g3, 635, "GQA", "one KV head per group of Q heads", C.green);
    for (var k = 0; k < 4; k++) {
      var x3 = 663 + k * 58;
      sq(g3, x3, 172, 42, 30, "Q" + (k + 1), C.blue);
      var cxk = k < 2 ? 731 : 847;
      el("line", { x1: x3 + 21, y1: 202, x2: cxk, y2: 290, stroke: C.line, "stroke-width": 1.2 }, g3);
    }
    sq(g3, 692, 292, 78, 30, "KV group 1", C.green, 10);
    sq(g3, 808, 292, 78, 30, "KV group 2", C.green, 10);
    TX(770, 356, "cache: G per token", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g3);
    TX(770, 374, "G = 1 is MQA, G = H is MHA", { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g3);
    var bn = banner(g, "G groups: a dial between MQA and MHA", "GQA shares one mean-pooled key/value head within each group of query heads", C.green, 424);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.26); fade(g2, t, 0.24, 0.50); fade(g3, t, 0.48, 0.76); fade(bn, t, 0.78, 1.0);
      }
    };
  }

  function buildS2(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g);
    // left: original projections, 4 K + 4 V in two groups
    TX(150, 122, "original checkpoint (one layer)", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g1);
    var ys = [140, 180, 240, 280];
    var names = ["K1", "K2", "K3", "K4"];
    for (var i = 0; i < 4; i++) {
      sq(g1, 70, ys[i], 74, 30, names[i], i < 2 ? C.violet : C.teal);
      sq(g1, 156, ys[i], 74, 30, "V" + (i + 1), i < 2 ? C.violet : C.teal);
    }
    TX(150, 225, "group 1 (heads 1-2)", { fill: C.violet, "font-size": 10, "text-anchor": "middle" }, g1);
    TX(150, 326, "group 2 (heads 3-4)", { fill: C.teal, "font-size": 10, "text-anchor": "middle" }, g1);
    // arrows to pooled
    arrow(234, 158, 330, 200, C.violet, g1);
    arrow(234, 198, 330, 208, C.violet, g1);
    arrow(234, 258, 330, 250, C.teal, g1);
    arrow(234, 298, 330, 242, C.teal, g1);
    g2.appendChild(el("g", {}));
    // pooled heads
    sq(g2, 334, 186, 92, 34, "pooled K1", C.green, 11);
    sq(g2, 334, 232, 92, 34, "pooled V1", C.green, 11);
    sq(g2, 452, 186, 92, 34, "pooled K2", C.green, 11);
    sq(g2, 452, 232, 92, 34, "pooled V2", C.green, 11);
    TX(438, 158, "mean of each group", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g2);
    // formula
    TX(690, 150, "pooled projection:", { fill: C.ink, "font-size": 12, "font-weight": 700 }, g2);
    TX(690, 176, "W^K[h] = mean of W^K[i], i in h", { fill: C.blue, "font-size": 12 }, g2);
    TX(690, 210, "query projections W^Q[i] unchanged:", { fill: C.ink, "font-size": 12, "font-weight": 700 }, g2);
    TX(690, 236, "each head still forms its own query", { fill: C.dim, "font-size": 11 }, g2);
    el("rect", { x: 70, y: 348, width: 820, height: 52, rx: 8, fill: C.panel, stroke: C.line, "stroke-width": 1 }, g2);
    TX(480, 370, "Mean pooling beats picking the first head or random init", { fill: C.amber, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g2);
    TX(480, 390, "Figure 4: T5-Large, uptrained to MQA with alpha = 0.05", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g2);
    var bn = banner(g, "Convert the checkpoint in seconds", "No retraining: only the key/value matrices are pooled", C.blue, 424);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.40); fade(g2, t, 0.38, 0.80); fade(bn, t, 0.80, 1.0);
      }
    };
  }

  function buildS3(g) {
    const x0 = 130, y0 = 386, w = 620, h = 220;
    el("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    el("line", { x1: x0, y1: y0 - h, x2: x0, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    var lo = 53.4, hi = 57.7;
    function lx(a) { return x0 + w * a / 0.1; }
    function ly(v) { return y0 - h * (v - lo) / (hi - lo); }
    var ticks = [54, 55, 56, 57];
    ticks.forEach(function (v) {
      el("line", { x1: x0, y1: ly(v), x2: x0 + w, y2: ly(v), stroke: C.line, "stroke-width": 0.5, "stroke-dasharray": "3 5" }, g);
      TX(x0 - 10, ly(v) + 4, String(v), { fill: C.dim, "font-size": 11, "text-anchor": "end" }, g);
    });
    [0, 0.05, 0.1].forEach(function (a) {
      TX(lx(a), y0 + 20, a === 0 ? "0" : String(a), { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    });
    TX(x0 + w / 2, y0 + 44, "uptraining proportion \u03B1 (fraction of original steps)", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, g);
    TX(48, y0 - h / 2, "performance", { fill: C.ink, "font-size": 12, "text-anchor": "middle", transform: "rotate(-90 48 " + (y0 - h / 2) + ")" }, g);
    // MHA flat reference
    var g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g), g3 = el("g", { opacity: 0 }, g);
    el("line", { x1: lx(0), y1: ly(57.4), x2: lx(0.1), y2: ly(57.4), stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g1);
    TX(lx(0) + 6, ly(57.4) - 8, "MHA", { fill: C.red, "font-size": 11 }, g1);
    // MQA: 53.9 -> 57.0 -> 57.05 (approx from Fig 5)
    var mqa = [[0, 53.9], [0.05, 57.0], [0.1, 57.05]];
    el("path", { d: mqa.map(function (p, i) { return (i ? "L" : "M") + lx(p[0]).toFixed(1) + " " + ly(p[1]).toFixed(1); }).join(" "), stroke: C.amber, "stroke-width": 2.5, fill: "none" }, g2);
    mqa.forEach(function (p) { el("rect", { x: lx(p[0]) - 4, y: ly(p[1]) - 4, width: 8, height: 8, fill: C.amber }, g2); });
    TX(lx(0.1) - 6, ly(57.05) + 18, "MQA", { fill: C.amber, "font-size": 11, "text-anchor": "end" }, g2);
    // GQA: 56.7 -> 57.3 -> 57.35 (approx)
    var gqa = [[0, 56.7], [0.05, 57.3], [0.1, 57.35]];
    el("path", { d: gqa.map(function (p, i) { return (i ? "L" : "M") + lx(p[0]).toFixed(1) + " " + ly(p[1]).toFixed(1); }).join(" "), stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g3);
    gqa.forEach(function (p) { el("rect", { x: lx(p[0]) - 4, y: ly(p[1]) - 4, width: 8, height: 8, fill: C.blue }, g3); });
    TX(lx(0.1) - 6, ly(57.35) - 10, "GQA-8", { fill: C.blue, "font-size": 11, "text-anchor": "end" }, g3);
    // alpha = 0.05 marker
    el("line", { x1: lx(0.05), y1: y0, x2: lx(0.05), y2: y0 - h, stroke: C.green, "stroke-width": 1, "stroke-dasharray": "4 4" }, g3);
    TX(lx(0.05), y0 - h - 8, "5%: gains saturate", { fill: C.green, "font-size": 11, "text-anchor": "middle" }, g3);
    TX(x0 + w + 8, 130, "curves traced from", { fill: C.dim, "font-size": 10 }, g3);
    TX(x0 + w + 8, 144, "Figure 5 (approx.)", { fill: C.dim, "font-size": 10 }, g3);
    var bn = banner(g, "GQA is fine right after conversion; MQA needs the uptraining", "GQA starts much higher at \u03B1 = 0 and both plateau by 5%", C.green, 436);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.25); fade(g2, t, 0.22, 0.52); fade(g3, t, 0.50, 0.82); fade(bn, t, 0.82, 1.0);
      }
    };
  }  function buildS4(g) {
    const x0 = 130, y0 = 370, w = 700, h = 210;
    el("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    el("line", { x1: x0, y1: y0 - h, x2: x0, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    var hi = 2.4;
    function ly(v) { return y0 - h * v / hi; }
    [0, 1, 2].forEach(function (v) {
      el("line", { x1: x0, y1: ly(v), x2: x0 + w, y2: ly(v), stroke: C.line, "stroke-width": 0.5, "stroke-dasharray": "3 5" }, g);
      TX(x0 - 10, ly(v) + 4, String(v), { fill: C.dim, "font-size": 11, "text-anchor": "end" }, g);
    });
    TX(46, y0 - h / 2, "time per sample (s)", { fill: C.ink, "font-size": 12, "text-anchor": "middle", transform: "rotate(-90 46 " + (y0 - h / 2) + ")" }, g);
    var groups = [1, 4, 8, 16, 32, 64];
    var gqa = [0.55, 0.55, 0.55, 0.75, 0.95, 2.2];
    function lx(i) { return x0 + 55 + i * 115; }
    groups.forEach(function (gv, i) {
      TX(lx(i), y0 + 22, String(gv), { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
    });
    TX(x0 + w / 2, y0 + 44, "number of GQA groups (G)", { fill: C.ink, "font-size": 12, "text-anchor": "middle" }, g);
    var g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g), g3 = el("g", { opacity: 0 }, g);
    // MHA flat reference near top
    el("line", { x1: lx(0), y1: ly(2.2), x2: lx(5), y2: ly(2.2), stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g1);
    TX(lx(2) - 8, ly(2.2) - 8, "MHA", { fill: C.red, "font-size": 11, "text-anchor": "end" }, g1);
    // MQA flat at bottom
    el("line", { x1: lx(0), y1: ly(0.55), x2: lx(5), y2: ly(0.55), stroke: C.amber, "stroke-width": 2, "stroke-dasharray": "2 5" }, g2);
    TX(lx(2) - 8, ly(0.55) + 16, "MQA", { fill: C.amber, "font-size": 11, "text-anchor": "end" }, g2);
    // GQA curve
    var d = gqa.map(function (v, i) { return (i ? "L" : "M") + lx(i).toFixed(1) + " " + ly(v).toFixed(1); }).join(" ");
    el("path", { d: d, stroke: C.blue, "stroke-width": 2.5, fill: "none" }, g3);
    gqa.forEach(function (v, i) { el("rect", { x: lx(i) - 4, y: ly(v) - 4, width: 8, height: 8, fill: C.blue }, g3); });
    TX(lx(2), ly(0.55) - 12, "1 to 8 groups: nearly free", { fill: C.green, "font-size": 11, "text-anchor": "middle" }, g3);
    TX(lx(4) - 6, ly(2.2) + 20, "64 groups: back to MHA cost", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, g3);
    TX(x0 + w - 4, 130, "traced from Figure 6", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, g3);
    TX(x0 + w - 4, 144, "(approximate values)", { fill: C.dim, "font-size": 10, "text-anchor": "end" }, g3);
    var bn = banner(g, "G = 8 is the sweet spot the paper picks", "Adding groups past 8 climbs toward full multi-head cost", C.green, 436);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.25); fade(g2, t, 0.22, 0.45); fade(g3, t, 0.42, 0.78); fade(bn, t, 0.80, 1.0);
      }
    };
  }

  function buildS5(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g);
    TX(260, 126, "time per sample (s), T5-XXL", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g1);
    el("line", { x1: 80, y1: 380, x2: 440, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g1);
    var barsT = [[150, 1.51 / 1.6 * 190, C.red, "1.51"], [260, 0.24 / 1.6 * 190, C.amber, "0.24"], [370, 0.28 / 1.6 * 190, C.green, "0.28"]];
    var labsT = ["MHA-XXL", "MQA-XXL", "GQA-8-XXL"];
    var bT = [], lT = [];
    barsT.forEach(function (b, i) {
      var bar = vbar(g1, b[0], 380, b[1], b[2], b[3]);
      bT.push(bar);
      lT.push(TX(b[0], 402, labsT[i], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g1));
    });
    TX(710, 126, "average quality (7 benchmarks)", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g2);
    el("line", { x1: 520, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g2);
    var barsQ = [[590, 47.2 / 50 * 190, C.red, "47.2"], [710, 46.6 / 50 * 190, C.amber, "46.6"], [830, 47.1 / 50 * 190, C.green, "47.1"]];
    var labsQ = ["MHA-XXL", "MQA-XXL", "GQA-8-XXL"];
    var bQ = [], lQ = [];
    barsQ.forEach(function (b, i) {
      var bar = vbar(g2, b[0], 380, b[1], b[2], b[3]);
      bQ.push(bar);
      lQ.push(TX(b[0], 402, labsQ[i], { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g2));
    });
    TX(710, 160, "bars from 0; the small gaps are the point", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g2);
    var bn = banner(g, "Near-MHA quality at ~5x faster decoding", "GQA-8-XXL: 0.28 s vs MHA-XXL 1.51 s per sample; average 47.1 vs 47.2 (Table 1)", C.green, 430);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.20); fade(g2, t, 0.18, 0.38);
        for (var i = 0; i < 3; i++) {
          grow(bT[i], t, 0.20 + i * 0.10, 0.34 + i * 0.10);
          grow(bQ[i], t, 0.55 + i * 0.10, 0.69 + i * 0.10);
        }
        fade(bn, t, 0.85, 1.0);
      }
    };
  }

  const STEPS = [
    {
      title: "Three ways to share attention heads",
      subtitle: "MHA, MQA, and GQA differ in how many key/value heads serve the query heads",
      footer: "KV cache per token per layer: H (MHA) vs G (GQA) vs 1 (MQA)",
      caption: "The grouped-query layout from Figure 2: GQA shares one key/value head within each group of query heads, interpolating between MQA and MHA. Toy example with H = 4 query heads.",
      build: buildS1
    },
    {
      title: "Convert a checkpoint by averaging projections",
      subtitle: "Mean-pool each group's key/value matrices; query projections stay untouched",
      footer: "Figure 4: mean pooling beats first-head selection and random init (T5-Large, \u03B1 = 0.05)",
      caption: "Checkpoint conversion: each group's key and value projection matrices are averaged into one shared matrix per group, so a pretrained MHA checkpoint becomes GQA without retraining.",
      build: buildS2
    },
    {
      title: "Uptrain on just 5% of the original steps",
      subtitle: "Performance vs uptraining proportion \u03B1 for T5-XXL models",
      footer: "The XXL conversion plus uptraining costs roughly 600 TPUv3 chip-days",
      caption: "Uptraining curve traced from Figure 5 (approximate): MQA starts low and recovers; GQA starts much higher and both plateau by \u03B1 = 0.05.",
      build: buildS3
    },
    {
      title: "More groups cost more — up to 8 is nearly free",
      subtitle: "Time per sample vs number of GQA groups (input 2048, output 512)",
      footer: "Latency traced from Figure 6 (approximate values)",
      caption: "Time per sample rises only modestly from 1 to 8 groups, then climbs through 16 and 32 groups toward MHA-level cost by 64 groups.",
      build: buildS4
    },
    {
      title: "Headline: GQA-8 keeps quality, cuts latency",
      subtitle: "T5-XXL models from Table 1",
      footer: "MHA-XXL 1.51 s vs GQA-8-XXL 0.28 s per sample; average 47.2 vs 47.1",
      caption: "Table 1 headline: GQA-8-XXL nearly matches MHA-XXL average quality (47.1 vs 47.2) while decoding about five times faster (0.28 s vs 1.51 s per sample).",
      build: buildS5
    }
  ];  function mount(host) {
    if (host._pwaDestroy) host._pwaDestroy();
    const W = 960, H = 540;
    const svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", preserveAspectRatio: "xMidYMid meet" });
    svg.style.display = "block";
    svg.style.background = C.bg;
    svg.style.borderRadius = "12px";
    host.appendChild(svg);
    el("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);
    const titleTx = TX(40, 54, "", { fill: C.ink, "font-size": 24, "font-weight": 800 }, svg);
    const subTx = TX(40, 84, "", { fill: C.dim, "font-size": 15 }, svg);
    const sceneRoot = el("g", {}, svg);
    el("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    const footTx = TX(40, 522, "", { fill: C.dim, "font-size": 15 }, svg);
    const scenes = STEPS.map(function (s) {
      const g = el("g", { display: "none" }, sceneRoot);
      const api = s.build(g);
      return { g: g, api: api, step: s };
    });
    let cur = -1, playing = true, t0 = null, raf = null;
    const DUR = 2600, HOLD = 500;
    function show(i) {
      if (i === cur) return;
      if (cur >= 0) scenes[cur].g.setAttribute("display", "none");
      cur = i;
      scenes[cur].g.setAttribute("display", null);
      scenes[cur].api.update(0);
      titleTx.textContent = scenes[cur].step.title;
      subTx.textContent = scenes[cur].step.subtitle;
      footTx.textContent = scenes[cur].step.footer;
      t0 = null;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      const el0 = ts - t0;
      const total = DUR + HOLD;
      const t = playing ? Math.min(el0 / DUR, 1) : 1;
      scenes[cur].api.update(t);
      if (el0 >= total && playing) { show((cur + 1) % STEPS.length); }
      raf = requestAnimationFrame(frame);
    }
    function startLoop() { if (raf === null) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } }
    const ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;";
    const prevB = document.createElement("button");
    prevB.className = "pwa-nav"; prevB.textContent = "\u25C0 Prev";
    const playB = document.createElement("button");
    playB.className = "pwa-play"; playB.textContent = "Pause";
    const nextB = document.createElement("button");
    nextB.className = "pwa-nav"; nextB.textContent = "Next \u25B6";
    const ind = document.createElement("span");
    ind.className = "pwa-ind";
    ind.style.cssText = "color:#93a3c0;font-size:13px;margin-left:4px;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(ind);
    host.appendChild(ctl);
    const cap = document.createElement("div");
    cap.className = "pwa-cap";
    cap.style.cssText = "color:#93a3c0;font-size:14px;margin-top:8px;line-height:1.5;";
    host.appendChild(cap);
    function setCaption() {
      cap.textContent = scenes[cur].step.caption;
      ind.textContent = "step " + (cur + 1) + " / " + STEPS.length;
    }
    prevB.addEventListener("click", function () { show((cur - 1 + STEPS.length) % STEPS.length); setCaption(); });
    nextB.addEventListener("click", function () { show((cur + 1) % STEPS.length); setCaption(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      t0 = null;
    });
    show(0);
    setCaption();
    const q = new URLSearchParams(location.search);
    const stepParam = parseInt(q.get("step"), 10);
    if (!isNaN(stepParam) && stepParam >= 1 && stepParam <= STEPS.length) {
      playing = false;
      playB.textContent = "Play";
      show(stepParam - 1);
      scenes[cur].api.update(1);
      setCaption();
    } else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      playing = false;
      playB.textContent = "Play";
      scenes[cur].api.update(1);
    }
    startLoop();
    host._pwaDestroy = function () {
      stopLoop();
      if (svg.parentNode) svg.parentNode.removeChild(svg);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (cap.parentNode) cap.parentNode.removeChild(cap);
      host._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();
