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

  function box2(g, x, y, w, h, l1, l2, col, fs) {
    el("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: C.panel2, stroke: col, "stroke-width": 1.3 }, g);
    TX(x + w / 2, y + (l2 ? h / 2 - 4 : h / 2 + (fs || 13) * 0.35), l1, { fill: col, "font-size": fs || 13, "font-weight": 700, "text-anchor": "middle" }, g);
    if (l2) TX(x + w / 2, y + h / 2 + 16, l2, { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g);
  }
  function wavePath(x0, y0, w, amp, freq, n) {
    var d = "";
    for (var i = 0; i <= n; i++) {
      var x = x0 + w * i / n;
      var y = y0 - amp * Math.sin(2 * Math.PI * freq * i / n);
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }

  function buildS1(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g), g3 = el("g", { opacity: 0 }, g);
    el("path", { d: wavePath(70, 210, 170, 26, 5, 120), stroke: C.teal, "stroke-width": 2, fill: "none" }, g1);
    box2(g1, 70, 250, 170, 44, "44.1 kHz waveform", "mono, full band", C.teal, 13);
    box2(g1, 300, 180, 210, 108, "Conv encoder", "strides [2, 4, 8, 8] + snake", C.blue, 14);
    TX(405, 306, "striding factor M = 512", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g1);
    arrow(240, 234, 296, 234, C.dim, g1);
    const rows = [[1023, 42, 771, 913], [88, 640, 15, 302], [511, 733, 264, 90], [199, 8, 456, 687], [340, 977, 51, 233], [765, 128, 809, 44], [26, 594, 371, 715], [852, 205, 63, 498], [147, 366, 934, 12]];
    rows.forEach(function (r, ci) {
      r.forEach(function (v, i) {
        const x = 584 + i * 50, y = 126 + ci * 25;
        el("rect", { x: x, y: y, width: 46, height: 22, rx: 5, fill: C.panel2, stroke: ci === 0 ? C.green : C.line, "stroke-width": 1 }, g2);
        TX(x + 23, y + 15, String(v), { fill: ci === 0 ? C.green : C.dim, "font-size": 11, "text-anchor": "middle" }, g2);
      });
    });
    TX(682, 116, "9 residual codebooks x 10 bits", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g2);
    arrow(510, 234, 580, 234, C.dim, g2);
    box2(g3, 300, 330, 210, 64, "Conv decoder", "strides [8, 8, 4, 2] + snake", C.violet, 14);
    TX(405, 410, "dim 1536 (54M params)", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g3);
    arrow(405, 288, 405, 326, C.dim, g3);
    arrow(600, 354, 516, 362, C.dim, g3);
    el("path", { d: wavePath(570, 380, 200, 15, 6, 120), stroke: C.green, "stroke-width": 2, fill: "none" }, g3);
    TX(866, 378, "reconstructed", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g3);
    TX(670, 412, "86 tokens per second (S = 44100 / 512)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g2);
    arrow(514, 382, 562, 378, C.dim, g3);
    const bn = banner(g, "One 76M-parameter model, 8 kbps tokens", "22M encoder + 54M decoder; only the discrete stream is transmitted", C.blue, 430);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.28); fade(g2, t, 0.26, 0.58); fade(g3, t, 0.56, 0.84); fade(bn, t, 0.82, 1.0);
      }
    };
  }

  function buildS2(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g), g3 = el("g", { opacity: 0 }, g);
    function axes(x0, y0, w, h) {
      el("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g1);
      el("line", { x1: x0, y1: y0 - h, x2: x0, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g1);
    }
    // relu panel
    const rx = 110, ry = 300, rw = 300, rh = 130;
    axes(rx, ry, rw, rh);
    var d1 = "";
    for (var i = 0; i <= 100; i++) {
      var u = -2 + 4 * i / 100;
      var v = Math.max(0, u) / 2.3;
      d1 += (i === 0 ? "M" : "L") + (rx + rw * i / 100).toFixed(1) + " " + (ry - v * rh).toFixed(1);
    }
    el("path", { d: d1, stroke: C.dim, "stroke-width": 2.5, fill: "none" }, g1);
    TX(rx + rw / 2, ry + 24, "ReLU: max(0, x)", { fill: C.dim, "font-size": 13, "text-anchor": "middle" }, g1);
    TX(rx + rw / 2, ry - rh - 12, "no periodicity", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g1);
    // snake panel
    const sx = 560, sy = 300, sw = 300, sh = 130, a = 2.2;
    el("line", { x1: sx, y1: sy, x2: sx + sw, y2: sy, stroke: C.line, "stroke-width": 1.5 }, g2);
    el("line", { x1: sx, y1: sy - sh, x2: sx, y2: sy, stroke: C.line, "stroke-width": 1.5 }, g2);
    var d2 = "", sc = 2.6;
    for (var j = 0; j <= 200; j++) {
      var u2 = -2.5 + 5 * j / 200;
      var v2 = (u2 + Math.pow(Math.sin(a * u2), 2) / a) / sc;
      d2 += (j === 0 ? "M" : "L") + (sx + sw * j / 200).toFixed(1) + " " + (sy - v2 * sh).toFixed(1);
    }
    el("path", { d: d2, stroke: C.green, "stroke-width": 2.5, fill: "none" }, g2);
    TX(820, 350, "snake(x) = x + (1/a) sin^2(a x)", { fill: C.green, "font-size": 13, "text-anchor": "middle" }, g2);
    TX(sx + sw / 2, sy - sh - 12, "learnable period per channel", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g2);
    const bn = banner(g, "Periodic prior for oscillating signals",
      "ablation: ReLU -> snake lifts SI-SDR 6.92 to 9.12, mel 1.17 to 1.09 (Table 2)", C.green, 420);
    box2(g3, 240, 350, 300, 44, "shown with fixed a (toy)", "alpha is learned in the model", C.amber, 12);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.32); fade(g2, t, 0.30, 0.64); fade(g3, t, 0.62, 0.82); fade(bn, t, 0.80, 1.0);
      }
    };
  }

  function buildS3(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g);
    box2(g1, 70, 180, 190, 72, "z_e(x)", "encoder latent, D dims", C.blue, 14);
    arrow(260, 216, 330, 216, C.dim, g1);
    TX(295, 200, "W_in", { fill: C.amber, "font-size": 13, "text-anchor": "middle", "font-weight": 700 }, g1);
    TX(295, 240, "+ L2 norm", { fill: C.dim, "font-size": 11, "text-anchor": "middle" }, g1);
    // 2D unit circle space
    const cx = 560, cy = 250, R = 110;
    el("circle", { cx: cx, cy: cy, r: R, stroke: C.line, "stroke-width": 1.5, fill: C.panel }, g1);
    TX(cx, cy - R - 14, "projected + normalized space (2-D toy view)", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g1);
    const angs = [0.3, 1.1, 1.9, 2.6, 3.4, 4.1, 4.9, 5.6];
    angs.forEach(function (an, i) {
      el("circle", { cx: cx + R * Math.cos(an), cy: cy - R * Math.sin(an), r: 5, fill: C.violet, opacity: 0.85 }, g2);
      TX(cx + (R + 18) * Math.cos(an), cy - (R + 18) * Math.sin(an) + 4, "e" + (i + 1), { fill: C.dim, "font-size": 10, "text-anchor": "middle" }, g2);
    });
    const pa = 1.95;
    el("circle", { cx: cx + R * Math.cos(pa), cy: cy - R * Math.sin(pa), r: 8, fill: C.green }, g2);
    el("line", { x1: cx, y1: cy, x2: cx + R * Math.cos(pa), y2: cy - R * Math.sin(pa), stroke: C.green, "stroke-width": 2 }, g2);
    TX(cx + (R - 52) * Math.cos(pa) - 8, cy - (R - 52) * Math.sin(pa) - 10, "cosine = nearest", { fill: C.green, "font-size": 11, "text-anchor": "middle" }, g2);
    box2(g2, 90, 320, 340, 64, "k = argmin ||z_proj - l2(e_j)||^2", "10-bit codes: 1024 entries, no k-means init", C.green, 13);
    arrow(430, 330, 470, 300, C.dim, g2);
    const bn = banner(g, "Search by direction, not magnitude",
      "L2 distance on normalized vectors = cosine distance; then expand the win with W_out", C.teal, 420);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.34); fade(g2, t, 0.32, 0.66); fade(bn, t, 0.64, 0.9);
      }
    };
  }  function buildS4(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g);
    TX(110, 130, "full rate", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g1);
    for (var i = 0; i < 9; i++) {
      el("rect", { x: 76, y: 142 + i * 27, width: 68, height: 22, rx: 5, fill: C.panel2, stroke: C.green, "stroke-width": 1.2 }, g1);
      TX(110, 157 + i * 27, "CB" + (i + 1), { fill: C.green, "font-size": 10, "text-anchor": "middle" }, g1);
    }
    TX(110, 400, "8 kbps (9 CB)", { fill: C.ink, "font-size": 12, "text-anchor": "middle", "font-weight": 700 }, g1);
    var exA = [1, 1, 0, 1, 0, 1, 0, 0, 1], exB = [1, 0, 1, 0, 1, 1, 1, 0, 0];
    [[210, "training example 1", exA], [440, "training example 2", exB]].forEach(function (row) {
      TX(row[0] + 100, 130, row[1], { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g1);
      for (var j = 0; j < 9; j++) {
        var keep = row[2][j] === 1;
        el("rect", { x: row[0] + j * 24, y: 142, width: 20, height: 218, rx: 4, fill: keep ? C.green : C.panel2, opacity: keep ? 0.75 : 1, stroke: keep ? C.green : C.red, "stroke-width": keep ? 0 : 1.2, "stroke-dasharray": keep ? "none" : "3 3" }, g1);
        TX(row[0] + j * 24 + 10, 376, keep ? "keep" : "drop", { fill: keep ? C.green : C.red, "font-size": 9, "text-anchor": "middle" }, g1);
      }
    });
    TX(795, 130, "inference: keep only the first CBs", { fill: C.ink, "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, g2);
    var ops = [[8, "8 kbps", 9], [5.33, "5.33 kbps", 6], [2.67, "2.67 kbps", 4], [1.78, "1.78 kbps", 2]];
    ops.forEach(function (o, i) {
      var w = 84 + o[0] * 18, y = 160 + i * 52;
      el("rect", { x: 690, y: y, width: w, height: 34, rx: 6, fill: C.panel2, stroke: C.blue, "stroke-width": 1.3 }, g2);
      TX(702, y + 22, o[1] + "  (" + o[2] + " CB)", { fill: C.blue, "font-size": 11, "font-weight": 700 }, g2);
    });
    TX(795, 400, "one checkpoint, four bitrates", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g2);
    const bn = banner(g, "Quantizer dropout: drop each codebook w.p. p = 0.5",
      "applying it to every example (SoundStream style) hurt full-bandwidth quality (Fig. 2)", C.green, 430);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.40); fade(g2, t, 0.38, 0.70); fade(bn, t, 0.68, 0.92);
      }
    };
  }

  function buildS5(g) {
    const g1 = el("g", { opacity: 0 }, g), g2 = el("g", { opacity: 0 }, g);
    const x0 = 110, y0 = 380, w = 660, h = 210;
    var lo = 8.6, hi = 10.1;
    var lx = function (i) { return x0 + w * i / 31; };
    var ly = function (v) { return y0 - h * (v - lo) / (hi - lo); };
    el("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g1);
    el("line", { x1: x0, y1: y0 - h, x2: x0, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g1);
    [9.0, 9.5, 10.0].forEach(function (v) {
      el("line", { x1: x0, y1: ly(v), x2: x0 + w, y2: ly(v), stroke: C.line, "stroke-width": 0.5, "stroke-dasharray": "3 4" }, g1);
      TX(x0 - 8, ly(v) + 4, v.toFixed(1), { fill: C.dim, "font-size": 11, "text-anchor": "end" }, g1);
    });
    TX(x0 + w / 2, y0 + 24, "codebook index", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g1);
    var enc = [9.28, 9.60, 9.63, 9.66, 9.66, 9.66, 9.65, 9.55, 9.40, 9.33, 9.27, 9.20, 9.15, 9.05, 8.92, 9.15, 9.41, 9.38, 9.20, 9.05, 8.92, 8.85, 8.80, 8.77, 8.75, 8.78, 8.76, 8.75, 8.75, 8.76, 8.75, 8.75];
    var prp = [];
    for (var i = 0; i <= 31; i++) prp.push(i < 9 ? 9.7 + 0.27 * Math.min(1, i / 3) : 9.97);
    var dE = "", dP = "";
    enc.forEach(function (v, i) { dE += (i ? "L" : "M") + lx(i).toFixed(1) + " " + ly(v).toFixed(1); });
    prp.forEach(function (v, i) { dP += (i ? "L" : "M") + lx(i).toFixed(1) + " " + ly(v).toFixed(1); });
    el("path", { d: dE, stroke: C.green, "stroke-width": 2.5, fill: "none" }, g1);
    el("path", { d: dP, stroke: C.amber, "stroke-width": 2.5, fill: "none" }, g2);
    TX(130, 352, "EnCodec: decays to ~8.8 bits", { fill: C.green, "font-size": 12 }, g2);
    TX(lx(17), ly(9.97) - 14, "proposed: flat near 10 bits", { fill: C.amber, "font-size": 12, "text-anchor": "middle" }, g2);
    TX(x0 + w, y0 + 44, "curves traced from Figure 1 (approximate)", { fill: C.dim, "font-size": 10, "text-anchor": "end", "font-style": "italic" }, g2);
    const bn = banner(g, "Every transmitted bit carries entropy", "bitrate efficiency 99% vs 62% without the adversarial loss (Table 2)", C.amber, 436);
    return {
      update: function (t) {
        fade(g1, t, 0.00, 0.36); fade(g2, t, 0.34, 0.68); fade(bn, t, 0.66, 0.9);
      }
    };
  }

  function buildS6(g) {
    const baseY = 380;
    const specs = [
      [180, 4.18 / 4.5 * 180, C.green, "4.18"], [290, 3.16 / 4.5 * 180, C.red, "3.16"],
      [560, 10.75 / 11.5 * 180, C.green, "10.75"], [670, 9.59 / 11.5 * 180, C.red, "9.59"]
    ];
    const bars = specs.map(function (s) { return vbar(g, s[0], baseY, s[1], s[2], s[3]); });
    TX(235, 422, "ViSQOL", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(615, 422, "SI-SDR (dB)", { fill: C.ink, "font-size": 14, "font-weight": 700, "text-anchor": "middle" }, g);
    TX(180, baseY + 22, "DAC 8 kbps", { fill: C.green, "font-size": 11, "text-anchor": "middle" }, g);
    TX(290, baseY + 22, "EnCodec 24", { fill: C.red, "font-size": 11, "text-anchor": "middle" }, g);
    TX(560, baseY + 22, "DAC 8 kbps", { fill: C.green, "font-size": 11, "text-anchor": "middle" }, g);
    TX(670, baseY + 22, "EnCodec 24", { fill: C.red, "font-size": 11, "text-anchor": "middle" }, g);
    TX(480, 122, "Table 3: DAC at full 22.05 kHz bandwidth vs EnCodec's 12 kHz-bandwidth config", { fill: C.dim, "font-size": 12, "text-anchor": "middle" }, g);
    const bn = banner(g, "8 kbps DAC beats EnCodec at 24 kbps", "Mel 0.93 vs 1.61, STFT 1.60 vs 3.97, and 91.16x compression (Tables 1, 3)", C.green, 432);
    return {
      update: function (t) {
        grow(bars[0], t, 0.05, 0.35); grow(bars[1], t, 0.20, 0.50);
        grow(bars[2], t, 0.40, 0.70); grow(bars[3], t, 0.55, 0.85);
        fade(bn, t, 0.80, 1.0);
      }
    };
  }

  var STEPS = [
    {
      build: buildS1, title: "Waveform in, tokens out", subtitle: "Strided Snake convolutions at stride 512, then nine residual FAQ codebooks",
      footer: "Descript Audio Codec (Kumar et al., NeurIPS 2023) - full pipeline",
      caption: "The encoder downsamples 44.1 kHz audio by a factor of 512 to 86 frames per second; nine 10-bit residual codebooks turn each frame into 90 transmitted bits (~8 kbps); a wide Snake decoder rebuilds the waveform."
    },
    {
      build: buildS2, title: "Snake: a periodic activation", subtitle: "x + (1/a) sin^2(a x) replaces ReLU everywhere in the codec",
      footer: "Ablation: the single biggest quality change in the paper",
      caption: "Audio is highly periodic; the sine-squared term gives the network a learnable oscillatory prior. Replacing ReLU with snake lifts SI-SDR from 6.92 to 9.12 in the ablation (Table 2)."
    },
    {
      build: buildS3, title: "FAQ: cosine search in a small space", subtitle: "Project the latent, L2-normalize, then nearest-codebook lookup",
      footer: "Finite scalar quantization with 10-bit codes (1024 entries)",
      caption: "Codes are matched by direction after L2-normalization, so euclidean distance becomes cosine distance; no k-means initialization or restarts are needed, and code usage stays high."
    },
    {
      build: buildS4, title: "Quantizer dropout buys every bitrate", subtitle: "Drop each codebook beyond the first with probability p = 0.5 during training",
      footer: "One checkpoint serves 1.78, 2.67, 5.33 and 8 kbps",
      caption: "Probabilistic dropout keeps the full-rate path well trained (unlike dropping for every example); at inference, unused codebooks are simply not transmitted."
    },
    {
      build: buildS5, title: "Codebooks that use their bits", subtitle: "Entropy per codebook across a large test set (Figure 1, traced approximately)",
      footer: "FAQ vs EnCodec code utilization",
      caption: "EnCodec's later codebooks decay toward ~8.8 bits of entropy, wasting transmitted bits; the proposed model stays flat near 10 bits, which is why its bitrate efficiency reaches 99%."
    },
    {
      build: buildS6, title: "Headline: 8 kbps beats 24 kbps", subtitle: "Objective scores vs EnCodec's best configuration (Table 3)",
      footer: "All numbers from Table 3; compression factor from Table 1",
      caption: "At 8 kbps with full 22.05 kHz bandwidth, DAC scores ViSQOL 4.18 and SI-SDR 10.75, above EnCodec at 24 kbps (3.16 and 9.59) - a 91.16x compression factor."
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
