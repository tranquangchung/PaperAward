/* NaturalSpeech — End-to-End Text to Speech Synthesis with Human-Level Quality (arXiv 2022).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/naturalspeech-arxiv2022.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  /* bell-curve polyline helper: rebuilds points for center/sigma/peak each frame */
  function bellPath(cx, sigma, peak, baseY, hw) {
    var W = hw || 132, pts = "", i, dx;
    for (i = 0; i <= 60; i++) {
      dx = -W + i * (2 * W / 60);
      pts += (cx + dx).toFixed(1) + "," + (baseY - peak * Math.exp(-(dx * dx) / (2 * sigma * sigma))).toFixed(1) + " ";
    }
    return pts;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

/* ---------- Scene 1: MOS hid the gap, CMOS exposed it ---------- */
step("MOS said \"nearly human\" - CMOS said no", "LJSpeech: MOS (Table 1) vs paired CMOS vs recordings", function (g) {
  var i;
  TX(g, 100, 128, "MOS vs human recordings (1-5)", { "font-size": 15, fill: C.sub });
  var mosAxis = 250;
  S("line", { x1: mosAxis, y1: 140, x2: mosAxis, y2: 356, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, mosAxis - 8, 374, "4.25", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
  var rows = [
    ["Human Recordings", 4.52, C.dim, ""],
    ["VITS", 4.49, C.teal, "p=0.2429"],
    ["Grad-TTS", 4.37, C.sub, ""],
    ["Glow-TTS", 4.33, C.sub, ""],
    ["FS2+HiFiGAN", 4.32, C.sub, ""]
  ];
  var bars = [], vals = [], ps = [];
  for (i = 0; i < rows.length; i++) {
    TX(g, 100, 164 + i * 46, rows[i][0], { "font-size": 14, fill: rows[i][2], "font-weight": i === 1 ? 700 : 400 });
    bars.push(S("rect", { x: mosAxis, y: 150 + i * 46, width: 0, height: 22, rx: 3, fill: rows[i][2] === C.dim ? "#3a4653" : rows[i][2] }));
    bars[i].setAttribute("fill", i === 0 ? "#3a4653" : rows[i][2]);
    g.appendChild(bars[i]);
    vals.push(TX(g, mosAxis + 8, 166 + i * 46, rows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: i === 0 ? C.sub : C.bg, opacity: 0 }));
    if (rows[i][3]) ps.push(TX(g, mosAxis + 78, 166 + i * 46, rows[i][3], { "font-size": 13, "font-weight": 700, fill: C.bg, opacity: 0 }));
  }
  TX(g, 520, 128, "CMOS vs recordings (-3..3)", { "font-size": 15, fill: C.sub });
  var zero = 700;
  S("line", { x1: zero, y1: 140, x2: zero, y2: 356, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, zero, 394, "0 = human", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  var crows = [
    ["VITS", -0.19, "p=2.9e-04"],
    ["Grad-TTS", -0.23, ""],
    ["Glow-TTS", -0.23, ""],
    ["FS2+HiFiGAN", -0.30, "p=5.1e-20"]
  ];
  var cbar = [], cval = [], cp = [];
  for (i = 0; i < crows.length; i++) {
    var cy = 160 + i * 64;
    TX(g, 520, cy - 8, crows[i][0], { "font-size": 14, fill: C.sub });
    cbar.push(S("rect", { x: zero, y: cy, width: 0, height: 22, rx: 3, fill: C.red }));
    g.appendChild(cbar[i]);
    cval.push(TX(g, zero - 8, cy + 16, crows[i][1].toFixed(2), { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "end", opacity: 0 }));
    if (crows[i][2]) cp.push(TX(g, zero + 10, cy + 16, crows[i][2], { "font-size": 13, fill: C.orange, opacity: 0 }));
  }
  var note = TX(g, 100, 414, "Same systems: MOS hides a gap every paired test says is significant.", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [
    { x: 180, c: C.teal, label: "VITS MOS (looks human)" },
    { x: 480, c: C.red, label: "VITS CMOS (still worse)" },
    { x: 780, c: C.orange, label: "CMOS p-value" }
  ]);
  return {
    update: function (t) {
      for (i = 0; i < rows.length; i++) {
        var e = ease((t - 0.05 - i * 0.06) / 0.18);
        bars[i].setAttribute("width", ((rows[i][1] - 4.25) * 1150 * e).toFixed(1));
        vals[i].setAttribute("opacity", e > 0.9 ? "1" : "0");
      }
      var p1 = ease((t - 0.35) / 0.12);
      if (ps[0]) ps[0].setAttribute("opacity", p1);
      for (i = 0; i < crows.length; i++) {
        var ce = ease((t - 0.45 - i * 0.08) / 0.15);
        cbar[i].setAttribute("x", (zero - Math.abs(crows[i][1]) * 420 * ce).toFixed(1));
        cbar[i].setAttribute("width", (Math.abs(crows[i][1]) * 420 * ce).toFixed(1));
        cval[i].setAttribute("x", (zero - Math.abs(crows[i][1]) * 420 * ce - 8).toFixed(1));
        cval[i].setAttribute("opacity", ce > 0.9 ? "1" : "0");
      }
      var p2 = ease((t - 0.8) / 0.12);
      for (i = 0; i < cp.length; i++) cp[i].setAttribute("opacity", p2);
      note.setAttribute("opacity", ease((t - 0.9) / 0.1).toFixed(2));
      ct.set(["4.49", "-0.19", "0.0003"]);
    }
  };
});

/* ---------- Scene 2: define human-level first ---------- */
step("First define \"human-level\", then claim it", "20+ judges x 50+ utterances, CMOS head-to-head, Wilcoxon p > 0.05", function (g) {
  TX(g, 100, 148, "Definition 1 (the paper's most quoted line)", { "font-size": 15, fill: C.dim });
  var s1 = TX(g, 100, 190, "TTS quality shows NO statistically significant difference", { "font-size": 22, "font-weight": 800, fill: C.ink, opacity: 0 });
  var s2 = TX(g, 100, 222, "from the scores of human recordings.", { "font-size": 22, "font-weight": 800, fill: C.teal, opacity: 0 });
  var boxes = [
    ["20+ native judges", "hear BOTH versions"],
    ["50+ utterances", "enough to test"],
    ["CMOS -3..+3", "paired head-to-head"],
    ["Wilcoxon test", "is gap systematic?"]
  ];
  var bs = [], i;
  for (i = 0; i < 4; i++) {
    var bx = 100 + i * 207, by = 248;
    var bg = S("g", { opacity: 0 }, g);
    bs.push(bg);
    S("rect", { x: bx, y: by, width: 195, height: 62, rx: 10, fill: "#131a22", stroke: C.line }, bg);
    TX(bg, bx + 14, by + 26, boxes[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(bg, bx + 14, by + 48, boxes[i][1], { "font-size": 12, fill: C.sub });
  }
  var rx = 350, ry = 348;
  var ruler = S("g", { opacity: 0 }, g);
  S("line", { x1: rx, y1: ry, x2: rx + 260, y2: ry, stroke: C.line, "stroke-width": 3 }, ruler);
  TX(ruler, rx, ry + 24, "-3", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  TX(ruler, rx + 130, ry + 24, "0 = same", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(ruler, rx + 260, ry + 24, "+3", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  S("line", { x1: rx + 130, y1: ry - 12, x2: rx + 130, y2: ry + 12, stroke: C.sub, "stroke-width": 2 }, ruler);
  var mark = S("circle", { cx: rx + 130, cy: ry, r: 9, fill: C.teal, opacity: 0 }, ruler);
  var verdict = TX(g, rx + 130, ry + 54, "", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var pass = TX(g, rx + 130, ry - 26, "p > 0.05 → human-level", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var ct = makeCounters(g, [
    { x: 180, c: C.blue, label: "judges (minimum)" },
    { x: 480, c: C.orange, label: "utterances (minimum)" },
    { x: 780, c: C.teal, label: "p-value for parity" }
  ]);
  return {
    update: function (t) {
      s1.setAttribute("opacity", ease((t - 0.05) / 0.15).toFixed(2));
      s2.setAttribute("opacity", ease((t - 0.15) / 0.15).toFixed(2));
      for (i = 0; i < 4; i++) bs[i].setAttribute("opacity", ease((t - 0.3 - i * 0.1) / 0.12).toFixed(2));
      var re = ease((t - 0.72) / 0.15);
      ruler.setAttribute("opacity", re.toFixed(2));
      mark.setAttribute("opacity", ease((t - 0.8) / 0.1).toFixed(2));
      pass.setAttribute("opacity", ease((t - 0.84) / 0.1).toFixed(2));
      verdict.textContent = "NS1: CMOS -0.01, p = 0.69  ✓";
      verdict.setAttribute("opacity", ease((t - 0.88) / 0.1).toFixed(2));
      ct.set(["20", "50", "> 0.05"]);
    }
  };
});/* ---------- Scene 3: prior/posterior gap + bidirectional flow ---------- */
step("The prior and the posterior never meet - until both flow", "L_bwd simplifies q(z|x); L_fwd enhances p(z'|y); both KLs shrink", function (g) {
  var baseY = 330;
  TX(g, 100, 128, "one latent frame: text-side prior vs speech-side posterior", { "font-size": 15, fill: C.sub });
  var baseLine = S("line", { x1: 120, y1: baseY, x2: 840, y2: baseY, stroke: C.line, "stroke-width": 1.5 }, g);
  var ghostP = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "4 5", opacity: 0 }, g);
  var ghostQ = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 5", opacity: 0 }, g);
  var bellP = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
  var bellQ = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 3 }, g);
  var labP = TX(g, 300, 190, "prior p(z'|y)  — from text", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  var labQ = TX(g, 640, 168, "posterior q(z|x)  — from speech", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  var gB = S("g", { transform: "translate(560,354) rotate(180)" }, g);
  var arB = arrow(gB, 0, 0, 160, C.orange);
  var labB = TX(g, 580, 359, "f⁻¹ : simplify posterior  (L_bwd)", { "font-size": 14, fill: C.orange, "text-anchor": "start", opacity: 0 });
  var arF = arrow(g, 400, 386, 160, C.teal);
  var labF = TX(g, 580, 391, "f : enhance prior  (L_fwd)", { "font-size": 14, fill: C.teal, "text-anchor": "start", opacity: 0 });
  var ct = makeCounters(g, [
    { x: 180, c: C.blue, label: "bells converge to" },
    { x: 480, c: C.teal, label: "KL after training" },
    { x: 780, c: C.orange, label: "flow directions trained" }
  ]);
  return {
    update: function (t) {
      var pcx = 300, qcx = 640, psig = 46, qsig = 22, ppeak = 110, qpeak = 150;
      var bwd = ease((t - 0.15) / 0.3);   /* f^-1: posterior simplifies, moves to midpoint */
      var fwd = ease((t - 0.55) / 0.3);   /* f: prior enhances, moves to midpoint */
      ghostP.setAttribute("opacity", (0.35 * bwd).toFixed(2));
      ghostQ.setAttribute("opacity", (0.35 * bwd).toFixed(2));
      ghostP.setAttribute("points", bellPath(300, 46, 110, baseY));
      ghostQ.setAttribute("points", bellPath(640, 22, 150, baseY));
      /* both bells converge on one distribution at the midpoint */
      pcx = lerp(300, 470, fwd);
      psig = lerp(46, 34, fwd);
      ppeak = lerp(110, 130, fwd);
      qcx = lerp(640, 470, bwd);
      qsig = lerp(22, 34, bwd);
      qpeak = lerp(150, 130, bwd);
      bellP.setAttribute("points", bellPath(pcx, psig, ppeak, baseY));
      bellQ.setAttribute("points", bellPath(qcx, qsig, qpeak, baseY));
      labP.setAttribute("x", pcx); labP.setAttribute("y", baseY - ppeak - 40);
      labQ.setAttribute("x", qcx); labQ.setAttribute("y", baseY - qpeak - 14);
      labB.setAttribute("opacity", bwd.toFixed(2));
      labF.setAttribute("opacity", fwd.toFixed(2));
      arB.grow(ease((t - 0.1) / 0.12));
      arF.grow(ease((t - 0.5) / 0.12));
      var kl = (Math.max(0, 1 - 0.5 * bwd - 0.5 * fwd)).toFixed(2);
      ct.set([(bwd > 0.5 && fwd > 0.5) ? "1" : "2", "≈ " + kl, (fwd > 0.5) ? "2" : "1"]);
    }
  };
});

/* ---------- Scene 4: the four modules ---------- */
step("Four modules, one goal: close the gap end-to-end", "(a) durator  (b) bidirectional flow  (c) phoneme pre-training  (d) memory VAE", function (g) {
  var i, cells;
  function panel(x, y, w, h, tag, title) {
    var pg = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: C.line }, pg);
    TX(pg, x + 14, y + 24, tag, { "font-size": 14, "font-weight": 800, fill: C.orange });
    TX(pg, x + 40, y + 24, title, { "font-size": 14, "font-weight": 700, fill: C.ink });
    return pg;
  }
  /* (a) durator */
  var pa = panel(100, 112, 366, 148, "(a)", "Differentiable durator");
  var ph = ["hh", "aa", "l", "ow"], widths = [64, 40, 52, 76], px = 116;
  for (i = 0; i < 4; i++) {
    S("rect", { x: px, y: 146, width: 74, height: 26, rx: 5, fill: "#1c2530", stroke: C.blue }, pa);
    TX(pa, px + 37, 164, ph[i], { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
    px += 84;
  }
  var fb = [];
  px = 116;
  for (i = 0; i < 8; i++) {
    fb.push(S("rect", { x: px + i * 42, y: 240, width: 38, height: 0, rx: 4, fill: C.teal }, pa));
    pa.appendChild(fb[i]);
  }
  TX(pa, 116, 196, "learnable upsampling -> 8 frames (soft, no hard count)", { "font-size": 12, fill: C.dim });
  /* (b) bidirectional flow */
  var pb = panel(494, 112, 366, 148, "(b)", "Bidirectional prior/posterior");
  S("polyline", { points: bellPath(590, 16, 48, 240, 70), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, pb);
  S("polyline", { points: bellPath(750, 16, 48, 240, 70), fill: "none", stroke: C.red, "stroke-width": 2.5 }, pb);
  var gB2 = S("g", { transform: "translate(760,162) rotate(180)" }, pb);
  arrow(gB2, 0, 0, 130, C.orange).grow(1);
  arrow(pb, 630, 184, 130, C.teal).grow(1);
  TX(pb, 770, 167, "f⁻¹", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "start" });
  TX(pb, 770, 189, "f", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "start" });
  TX(pb, 590, 256, "prior", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  TX(pb, 750, 256, "posterior", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  /* (c) phoneme pre-training */
  var pc = panel(100, 272, 366, 148, "(c)", "Phoneme pre-training (200M sent.)");
  var toks = ["ph1", "ph2", "M", "ph4", "ph5"];
  cells = [];
  for (i = 0; i < 5; i++) {
    var isM = toks[i] === "M";
    S("rect", { x: 116 + i * 68, y: 306, width: 58, height: 26, rx: 5, fill: isM ? "#3a2530" : "#1c2530", stroke: isM ? C.red : C.line }, pc);
    TX(pc, 145 + i * 68, 324, toks[i], { "font-size": 12, fill: isM ? C.red : C.sub, "text-anchor": "middle", "font-weight": isM ? 800 : 400 });
  }
  var sup = ["sp1", "sp2", "sp3", "M"];
  for (i = 0; i < 4; i++) {
    var isM2 = sup[i] === "M";
    S("rect", { x: 116 + i * 86, y: 344, width: 76, height: 26, rx: 5, fill: isM2 ? "#3a2530" : "#1c2530", stroke: isM2 ? C.red : C.line }, pc);
    TX(pc, 154 + i * 86, 362, sup[i], { "font-size": 12, fill: isM2 ? C.red : C.sub, "text-anchor": "middle", "font-weight": isM2 ? 800 : 400 });
  }
  TX(pc, 116, 396, "mixed-phoneme MLM: predict both masked types", { "font-size": 12, fill: C.dim });
  /* (d) memory VAE */
  var pd = panel(494, 272, 366, 148, "(d)", "Memory mechanism in the VAE");
  S("rect", { x: 510, y: 330, width: 56, height: 30, rx: 6, fill: "#131a22", stroke: C.teal }, pd);
  TX(pd, 538, 350, "z", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  arrow(pd, 570, 345, 40, C.dim).grow(1);
  S("rect", { x: 614, y: 330, width: 86, height: 30, rx: 6, fill: "#131a22", stroke: C.orange }, pd);
  TX(pd, 657, 350, "Attention", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
  arrow(pd, 704, 345, 34, C.dim).grow(1);
  S("rect", { x: 742, y: 330, width: 96, height: 30, rx: 6, fill: "#131a22", stroke: C.line }, pd);
  TX(pd, 790, 350, "Decoder", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  cells = [];
  for (i = 0; i < 12; i++) {
    cells.push(S("rect", { x: 614 + (i % 6) * 16, y: 386 + Math.floor(i / 6) * 14, width: 13, height: 11, rx: 2, fill: "#27313d" }, pd));
  }
  TX(pd, 716, 398, "memory bank M", { "font-size": 12, fill: C.dim });
  var ct = makeCounters(g, [
    { x: 180, c: C.teal, label: "modules" },
    { x: 480, c: C.orange, label: "pre-training sentences" },
    { x: 780, c: C.blue, label: "model params" }
  ]);
  return {
    update: function (t) {
      pa.setAttribute("opacity", ease((t - 0.02) / 0.12).toFixed(2));
      pb.setAttribute("opacity", ease((t - 0.24) / 0.12).toFixed(2));
      pc.setAttribute("opacity", ease((t - 0.46) / 0.12).toFixed(2));
      pd.setAttribute("opacity", ease((t - 0.68) / 0.12).toFixed(2));
      for (i = 0; i < 8; i++) {
        var h = 10 + 22 * ease((t - 0.08 - i * 0.012) / 0.1);
        fb[i].setAttribute("height", h.toFixed(1));
        fb[i].setAttribute("y", (240 - h).toFixed(1));
      }
      for (i = 0; i < 12; i++) cells[i].setAttribute("fill", i % 5 === 2 ? C.teal : "#27313d");
      ct.set(["4", "200M", "28.7M"]);
    }
  };
});/* ---------- Scene 5: train every path, then delete one ---------- */
step("Train every path - then delete the posterior", "Eq 5: L_bwd + L_fwd + L_rec + L_e2e trained jointly; inference keeps one path", function (g) {
  function box(parent, x, y, w, label, sub, color) {
    S("rect", { x: x, y: y, width: w, height: 44, rx: 8, fill: "#131a22", stroke: color || C.line }, parent);
    TX(parent, x + w / 2, y + (sub ? 19 : 27), label, { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    if (sub) TX(parent, x + w / 2, y + 36, sub, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  }
  TX(g, 100, 128, "TRAINING - both paths, four losses", { "font-size": 15, "font-weight": 700, fill: C.teal });
  var train = S("g", {}, g);
  box(train, 100, 144, 140, "Phoneme enc.", "pre-trained MLM", C.blue);
  arrow(train, 244, 166, 28).grow(1);
  box(train, 276, 144, 104, "Durator", "soft expand", C.teal);
  arrow(train, 384, 166, 28).grow(1);
  box(train, 416, 144, 92, "prior p(z'|y)", null, C.blue);
  arrow(train, 512, 166, 28, C.teal).grow(1);
  box(train, 544, 144, 80, "flow f", null, C.orange);
  arrow(train, 628, 166, 28).grow(1);
  box(train, 660, 144, 100, "Attn(z, M, M)", "memory bank", C.orange);
  arrow(train, 764, 166, 28).grow(1);
  box(train, 796, 144, 104, "Wave Decoder", "→ waveform", C.teal);
  TX(g, 584, 214, "L_bwd + L_fwd", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g, 710, 214, "L_rec", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });

  var speech = S("g", {}, g);
  box(speech, 100, 246, 140, "speech x", "linear spectrogram", C.line);
  arrow(speech, 244, 268, 28).grow(1);
  box(speech, 276, 246, 104, "encoder φ", "16-layer WaveNet", C.red);
  arrow(speech, 384, 268, 28).grow(1);
  box(speech, 416, 246, 92, "post q(z|x)", null, C.red);
  TX(g, 516, 274, "↑ meets the flow (training only)", { "font-size": 12, fill: C.dim });
  TX(g, 100, 316, "L_e2e: sample z' ~ p(z'|y), run f, attend, decode - GAN loss only (lengths differ)", { "font-size": 13, fill: C.dim });

  TX(g, 100, 348, "INFERENCE - text only", { "font-size": 15, "font-weight": 700, fill: C.teal });
  var infer = S("g", {}, g);
  box(infer, 100, 360, 110, "text y", null, C.blue);
  arrow(infer, 214, 382, 24).grow(1);
  box(infer, 242, 360, 92, "durator", null, C.teal);
  arrow(infer, 338, 382, 24).grow(1);
  box(infer, 366, 360, 84, "prior", null, C.blue);
  arrow(infer, 454, 382, 24, C.teal).grow(1);
  box(infer, 482, 360, 84, "flow f", null, C.orange);
  arrow(infer, 570, 382, 24).grow(1);
  box(infer, 598, 360, 100, "Attn + M", null, C.orange);
  arrow(infer, 702, 382, 24).grow(1);
  box(infer, 730, 360, 110, "waveform x", null, C.teal);
  var strike = S("g", { opacity: 0 }, g);
  S("line", { x1: 280, y1: 242, x2: 376, y2: 294, stroke: C.red, "stroke-width": 3 }, strike);
  S("line", { x1: 376, y1: 242, x2: 280, y2: 294, stroke: C.red, "stroke-width": 3 }, strike);
  var gone = TX(g, 430, 300, "φ discarded after training", { "font-size": 13, "font-weight": 700, fill: C.red, opacity: 0 });
  var ct = makeCounters(g, [
    { x: 180, c: C.orange, label: "losses (Eq 5)" },
    { x: 480, c: C.teal, label: "paths at inference" },
    { x: 780, c: C.blue, label: "mel / vocoder stages" }
  ]);
  return {
    update: function (t) {
      var dimPhase = ease((t - 0.55) / 0.2);
      speech.setAttribute("opacity", (1 - 0.75 * dimPhase).toFixed(2));
      strike.setAttribute("opacity", dimPhase.toFixed(2));
      gone.setAttribute("opacity", dimPhase.toFixed(2));
      infer.setAttribute("opacity", dimPhase > 0.5 ? "1" : "0.55");
      ct.set(["4", "1", "0"]);
    }
  };
});

/* ---------- Scene 6: headline result ---------- */
step("Human-level on LJSpeech under the paper's test", "MOS 4.56 vs 4.58 (p=0.71) - CMOS -0.01 (p=0.69) - RTF 0.013 (Tables 2-3, 6)", function (g) {
  var i;
  TX(g, 100, 128, "MOS vs recordings", { "font-size": 15, fill: C.sub });
  var ax = 260;
  S("line", { x1: ax, y1: 140, x2: ax, y2: 236, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, ax - 8, 260, "4.50", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
  TX(g, 100, 166, "Human", { "font-size": 14, fill: C.sub });
  var b1 = S("rect", { x: ax, y: 150, width: 0, height: 24, rx: 3, fill: "#3a4653" }, g);
  var v1 = TX(g, ax + 8, 168, "4.58 ± 0.13", { "font-size": 14, "font-weight": 700, fill: C.sub, opacity: 0 });
  TX(g, 100, 216, "NaturalSpeech", { "font-size": 14, "font-weight": 700, fill: C.teal });
  var b2 = S("rect", { x: ax, y: 200, width: 0, height: 24, rx: 3, fill: C.teal }, g);
  var v2 = TX(g, ax + 8, 218, "4.56 ± 0.13", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
  TX(g, 100, 244, "Wilcoxon p = 0.7145", { "font-size": 13, fill: C.dim });

  TX(g, 480, 128, "CMOS vs recordings", { "font-size": 15, fill: C.sub });
  var z0 = 560;
  S("line", { x1: z0, y1: 140, x2: z0, y2: 236, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, z0, 262, "0 = human", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
  TX(g, 480, 158, "NaturalSpeech", { "font-size": 14, "font-weight": 700, fill: C.teal });
  var b3 = S("rect", { x: z0, y: 164, width: 0, height: 24, rx: 3, fill: C.teal }, g);
  var v3 = TX(g, z0 - 8, 182, "-0.01", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "end", opacity: 0 });
  TX(g, 480, 216, "p = 0.6902 → not significant", { "font-size": 13, fill: C.dim });
  TX(g, 480, 244, "VITS was -0.20 (p=2.9e-04)", { "font-size": 13, fill: C.red });

  var stamp = S("g", { opacity: 0 }, g);
  S("rect", { x: 660, y: 128, width: 220, height: 76, rx: 12, fill: "none", stroke: C.teal, "stroke-width": 3 }, stamp);
  TX(stamp, 770, 160, "HUMAN-LEVEL", { "font-size": 21, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(stamp, 770, 186, "Definition 1 satisfied", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
  TX(g, 660, 268, "28.7M params - RTF 0.013 on V100", { "font-size": 13, fill: C.dim });
  TX(g, 660, 290, "faster than VITS, beats all prior TTS", { "font-size": 13, fill: C.dim });
  var note = TX(g, 100, 330, "Ablations: durator -0.12 CMOS, pre-training -0.09, flow -0.09, memory -0.06.", { "font-size": 15, fill: C.dim, opacity: 0 });
  var ct = makeCounters(g, [
    { x: 180, c: C.teal, label: "MOS (vs human 4.58)" },
    { x: 480, c: C.teal, label: "CMOS (vs human 0)" },
    { x: 780, c: C.blue, label: "RTF (seconds/sec)" }
  ]);
  return {
    update: function (t) {
      var e1 = ease((t - 0.05) / 0.2), e2 = ease((t - 0.2) / 0.2);
      b1.setAttribute("width", (160 * e1).toFixed(1));
      v1.setAttribute("opacity", e1 > 0.9 ? "1" : "0");
      b2.setAttribute("width", (120 * e2).toFixed(1));
      v2.setAttribute("opacity", e2 > 0.9 ? "1" : "0");
      var e3 = ease((t - 0.4) / 0.15);
      b3.setAttribute("x", (z0 - 24 * e3).toFixed(1));
      b3.setAttribute("width", (24 * e3).toFixed(1));
      v3.setAttribute("x", (z0 - 24 * e3 - 8).toFixed(1));
      v3.setAttribute("opacity", e3 > 0.9 ? "1" : "0");
      var e4 = ease((t - 0.6) / 0.2);
      stamp.setAttribute("opacity", e4.toFixed(2));
      stamp.setAttribute("transform", "translate(0," + ((1 - e4) * 14).toFixed(1) + ")");
      note.setAttribute("opacity", ease((t - 0.85) / 0.12).toFixed(2));
      ct.set(["4.56", "-0.01", "0.013"]);
    }
  };
});

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "NaturalSpeech: text, straight to human-level", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "An end-to-end VAE that trains both flow directions until TTS cannot be told from recordings.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();