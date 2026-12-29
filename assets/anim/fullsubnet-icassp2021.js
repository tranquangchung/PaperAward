/* FullSubNet — ICASSP 2021 (Hao, Su, Horaud, Li; arXiv 2010.15508).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/clotho-icassp2020.js.
 * Usage: <script src="assets/anim/fullsubnet-icassp2021.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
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
  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  /* one frame of spectrum: NB bars of height h in [x, x+w], baseline y */
  function specBars(g, x, y, w, h, nb, color, seed) {
    var bw = w / nb, bars = [];
    for (var i = 0; i < nb; i++) {
      var bh = 8 + pr(i + (seed || 0) * 57) * (h - 8);
      bars.push(S("rect", { x: x + i * bw + 1.5, y: y - bh, width: bw - 3, height: bh,
        rx: 2, fill: color, opacity: 0.9 }, g));
    }
    return bars;
  }
  function lstmBox(g, x, y, w, h, label, color) {
    var p = panel(g, x, y, w, h, { stroke: color, title: label, tcolor: color });
    /* little recurrent arcs */
    var n = 3, r = (w - 40) / n;
    for (var i = 0; i < n; i++) {
      var cx = x + 20 + r * i + r / 2;
      S("circle", { cx: cx, cy: y + h / 2 + 10, r: 12, fill: "none", stroke: color, "stroke-width": 2 }, p);
      if (i < n - 1) S("line", { x1: cx + 12, y1: y + h / 2 + 10, x2: cx + r - 12, y2: y + h / 2 + 10,
        stroke: color, "stroke-width": 2 }, p);
    }
    return p;
  }

  /* ---------- scene 1: two readers, two blind spots ---------- */
  step("Two readers, two blind spots",
    "Hao et al., ICASSP 2021 — full-band and sub-band models miss opposite things",
    function (g) {
      var base = 200, H = 110;
      TX(g, 480, 130, "one frame of the noisy magnitude spectrum |X(t, f)|", { "text-anchor": "middle", fill: C.ink, "font-size": 18 });
      var bars = specBars(g, 120, base, 720, H, 24, C.blue, 3);
      /* full-band window: whole spectrum */
      var fb = S("rect", { x: 112, y: base - H - 18, width: 736, height: H + 30, rx: 8,
        fill: "none", stroke: C.teal, "stroke-width": 3, opacity: 0 }, g);
      var fbT = TX(g, 480, base + 44, "full-band model: sees ALL bins → global context, but misses local patterns",
        { "text-anchor": "middle", fill: C.teal, "font-size": 16, opacity: 0 });
      /* sub-band window: center + few neighbors (toy: 7 of 24) */
      var sbX = 120 + 720 * (10 / 24) - 7, sbW = 720 * (7 / 24) + 14;
      var sb = S("rect", { x: 480 + sbW / 2, y: base - H - 18, width: sbW, height: H + 30, rx: 8,
        fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      var sbT = TX(g, 480, base + 76, "sub-band model: center bin + 15 neighbors per side → local patterns, but blind to the rest",
        { "text-anchor": "middle", fill: C.orange, "font-size": 16, opacity: 0 });
      var q = TX(g, 480, base + 130, "This paper: read the spectrum with BOTH, jointly.",
        { "text-anchor": "middle", fill: C.ink, "font-size": 20, "font-weight": 700, opacity: 0 });
      return { update: function (t) {
        var e = ease(t * 1.4);
        fb.setAttribute("opacity", e);
        fbT.setAttribute("opacity", ease(t * 1.4 - 0.25));
        var e2 = ease(t * 1.4 - 0.4);
        sb.setAttribute("opacity", e2);
        sb.setAttribute("x", lerp(480 + sbW / 2, sbX, e2));
        sbT.setAttribute("opacity", ease(t * 1.4 - 0.65));
        q.setAttribute("opacity", ease(t * 1.4 - 0.9));
        for (var i = 0; i < bars.length; i++) bars[i].setAttribute("opacity", 0.35 + 0.65 * ease(t * 2 - i / bars.length));
      } };
    });

  /* ---------- scene 2: full-band stack ---------- */
  step("Full band first: G_full reads the whole spectrum",
    "Section 2.3 — 2×LSTM (512 units) + linear, ReLU output; 16 ms frames from a 512-sample Hanning window",
    function (g) {
      /* spectrogram: 5 frames x 14 bins */
      var sx = 60, sy = 130, fw = 26, bh = 12, rows = 14, cols = 5;
      TX(g, sx + (cols * fw) / 2, sy - 16, "noisy |X| spectrogram", { "text-anchor": "middle", "font-size": 15 });
      for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) {
        var v = pr(c * 31 + r * 7 + 5);
        S("rect", { x: sx + c * fw, y: sy + r * bh, width: fw - 3, height: bh - 3, rx: 2,
          fill: v > 0.66 ? C.teal : v > 0.33 ? C.blue : "#22303d", opacity: 0.85 }, g);
      }
      var a1 = arrow(g, sx + cols * fw + 8, sy + rows * bh / 2, 40, C.sub);
      var nb = panel(g, sx + cols * fw + 56, sy + rows * bh / 2 - 26, 118, 52, { title: "÷ μ_full", stroke: C.line });
      TX(nb, sx + cols * fw + 115, sy + rows * bh / 2 + 22, "normalize", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      var a2 = arrow(g, sx + cols * fw + 182, sy + rows * bh / 2, 36, C.sub);
      var l1 = lstmBox(g, sx + cols * fw + 226, sy + rows * bh / 2 - 30, 150, 60, "LSTM ×2 · 512", C.teal);
      var a3 = arrow(g, sx + cols * fw + 384, sy + rows * bh / 2, 30, C.sub);
      panel(g, sx + cols * fw + 422, sy + rows * bh / 2 - 24, 96, 48, { title: "Linear + ReLU", stroke: C.line, "font-size": 13 });
      /* output: per-frequency embeddings */
      var ox = sx + cols * fw + 545, oy = sy + rows * bh / 2 - 60;
      TX(g, ox + 40, oy - 14, "G_full output: one value per frequency", { "text-anchor": "middle", "font-size": 14, fill: C.teal });
      var cells = [];
      for (var i = 0; i < rows; i++) cells.push(S("rect", { x: ox, y: oy + i * 8.6, width: 80, height: 6.6, rx: 2,
        fill: C.teal, opacity: 0 }, g));
      TX(g, ox + 92, oy + 40, "1 (F) per frame", { "font-size": 13, fill: C.dim });
      var note = TX(g, 480, 400, "Sees every bin at once → global spectral patterns & cross-band dependencies — but no stationarity, no local detail.",
        { "text-anchor": "middle", "font-size": 16, fill: C.sub, opacity: 0 });
      return { update: function (t) {
        a1.grow(ease(t * 2)); a2.grow(ease(t * 2 - 0.3)); a3.grow(ease(t * 2 - 0.6));
        for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", 0.25 + 0.75 * ease(t * 2 - 0.8 - i * 0.02));
        note.setAttribute("opacity", ease(t * 1.5 - 0.9));
      } };
    });
  /* ---------- scene 3: sub-band unit = neighbors + embedding ---------- */
  step("The fusion: one sub-band unit per frequency",
    "Section 2.4 — center bin + 15 neighbors per side (circular pad) + the full-band embedding = 32 inputs",
    function (g) {
      /* wide toy spectrum, center bin highlighted, 7+7 shown of 15+15 */
      var x0 = 60, y0 = 150, nb = 24, bw = 20, ctr = 12;
      TX(g, x0 + nb * bw / 2, y0 - 18, "spectral bins (toy: 24 shown; real: F bins, N = 15)", { "text-anchor": "middle", "font-size": 15 });
      var cells = [];
      for (var i = 0; i < nb; i++) {
        var near = Math.abs(i - ctr) <= 7;
        cells.push(S("rect", { x: x0 + i * bw, y: y0, width: bw - 3, height: 26, rx: 4,
          fill: i === ctr ? C.orange : near ? "rgba(245,166,35,0.35)" : "#22303d",
          stroke: i === ctr ? C.orange : "none", "stroke-width": 2, opacity: 0 }, g));
      }
      /* circular wrap hints */
      var wrapL = TX(g, x0 - 12, y0 + 20, "…", { "font-size": 18, fill: C.dim, opacity: 0 });
      var wrapR = TX(g, x0 + nb * bw + 2, y0 + 20, "…", { "font-size": 18, fill: C.dim, opacity: 0 });
      var wrapT = TX(g, 480, y0 + 56, "at the edges: wrap around (circular padding) + subtract per-frequency mean μ_sub(f)",
        { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      /* vector assembly */
      var vy = 250;
      TX(g, x0, vy - 12, "sub-band unit (toy: 16 bins + 1 embedding = 17; real: 2N+2 = 32)", { "font-size": 15, fill: C.ink });
      var vcells = [];
      for (var j = 0; j < 16; j++) vcells.push(S("rect", { x: x0 + j * 22, y: vy, width: 19, height: 24, rx: 3,
        fill: (j >= 6 && j <= 9) ? C.orange : "#2c3947", opacity: 0 }, g));
      var emb = S("rect", { x: x0 + 16 * 22 + 8, y: vy, width: 40, height: 24, rx: 3,
        fill: C.teal, opacity: 0, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, x0 + 16 * 22 + 28, vy - 8, "G_full embedding", { "font-size": 13, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      /* shared stack: one LSTM serving three units */
      var a = arrow(g, x0 + 16 * 22 + 60, vy + 12, 46, C.sub);
      var lx = x0 + 16 * 22 + 116;
      lstmBox(g, lx, vy - 34, 210, 92, "2×LSTM · 384 + Linear", C.blue);
      TX(g, lx + 105, vy + 80, "SAME weights at every frequency f", { "text-anchor": "middle", "font-size": 14, fill: C.blue });
      var note = TX(g, 480, 430, "The two views meet here: every local unit also carries the global summary.",
        { "text-anchor": "middle", "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 });
      return { update: function (t) {
        for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", ease(t * 2 - i * 0.01));
        wrapL.setAttribute("opacity", ease(t * 2 - 0.3)); wrapR.setAttribute("opacity", ease(t * 2 - 0.3));
        wrapT.setAttribute("opacity", ease(t * 2 - 0.5));
        for (var j = 0; j < vcells.length; j++) vcells[j].setAttribute("opacity", ease(t * 2 - 0.4 - j * 0.015));
        emb.setAttribute("opacity", ease(t * 2 - 0.7));
        a.grow(ease(t * 2 - 0.8));
        note.setAttribute("opacity", ease(t * 1.6 - 1.1));
      } };
    });

  /* ---------- scene 4: cIRM masking with 32 ms lookahead ---------- */
  step("Regression with a 2-frame (32 ms) look-ahead",
    "Section 2.5 — cIRM, tanh(K=10) scale; frame t−3 predicted from frames t−1…t (τ = 2, 16 ms hop)",
    function (g) {
      /* timeline of frames */
      var ty = 150, fw = 90;
      TX(g, 480, ty - 20, "frame timeline (hop = 256 samples = 16 ms)", { "text-anchor": "middle", "font-size": 15 });
      var names = ["t−4", "t−3", "t−2", "t−1", "t"];
      for (var i = 0; i < 5; i++) {
        var x = 180 + i * fw;
        var isOut = i === 1, isIn = i >= 3;
        S("rect", { x: x, y: ty, width: fw - 16, height: 44, rx: 8,
          fill: isOut ? "rgba(45,212,167,0.18)" : isIn ? "rgba(90,167,240,0.18)" : "#1a222c",
          stroke: isOut ? C.teal : isIn ? C.blue : C.line, "stroke-width": 2 }, g);
        TX(g, x + (fw - 16) / 2, ty + 28, "x(" + names[i] + ")", { "text-anchor": "middle", "font-size": 16,
          fill: isOut ? C.teal : isIn ? C.blue : C.sub });
      }
      /* arrows from t-1,t to output t-3 */
      var a1 = S("path", { d: "M" + (180 + 3 * fw + 37) + " " + (ty + 50) + " C " + (180 + 3 * fw) + " " + (ty + 105) + ", " + (180 + fw + 60) + " " + (ty + 105) + ", " + (180 + fw + 37) + " " + (ty + 50),
        fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
      var lt = TX(g, 480, ty + 116, "look-ahead τ = 2 frames = 32 ms: model at frame t uses x(t−1), x(t) to output ŷ(t−3)",
        { "text-anchor": "middle", "font-size": 15, fill: C.sub, opacity: 0 });
      /* masking pipeline */
      var py = 320;
      panel(g, 100, py, 150, 60, { title: "noisy |X|", stroke: C.line });
      var b1 = arrow(g, 258, py + 30, 44, C.sub);
      panel(g, 310, py, 190, 60, { title: "cIRM ∈ (−1, 1)", stroke: C.teal, tcolor: C.teal });
      var b2 = arrow(g, 508, py + 30, 44, C.sub);
      panel(g, 560, py, 160, 60, { title: "× mask per bin", stroke: C.line });
      var b3 = arrow(g, 728, py + 30, 40, C.sub);
      panel(g, 776, py, 120, 60, { title: "iSTFT", stroke: C.line });
      var sq = TX(g, 405, py + 96, "scaled by K = 10, C = 0.1; paper names no loss — output regresses the cIRM",
        { "text-anchor": "middle", "font-size": 14, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        a1.setAttribute("opacity", ease(t * 2 - 0.2));
        lt.setAttribute("opacity", ease(t * 2 - 0.4));
        b1.grow(ease(t * 2 - 0.6)); b2.grow(ease(t * 2 - 0.8)); b3.grow(ease(t * 2 - 1.0));
        sq.setAttribute("opacity", ease(t * 2 - 1.0));
      } };
    });

  /* ---------- scene 5: headline ---------- */
  step("Headline: best of Table 1, with 6% fewer params than the full-band model",
    "DNS Challenge 2020 test set, 2 categories × 150 clips, SNR 0–20 dB; WB-PESQ / SI-SDR; 10.32 ms per 32 ms frame",
    function (g) {
      var rows = [
        ["Noisy", "—", "1.822", "9.033", ""],
        ["NSNet (baseline)", "5.1M", "2.365", "14.721", ""],
        ["Full-band only", "6.0M", "2.681", "13.580", ""],
        ["Sub-band only", "1.3M", "2.650", "14.673", ""],
        ["FullSubNet", "5.6M", "2.969", "15.750", "★"]
      ];
      var cols = ["Model", "#Params", "WB-PESQ (wr)", "SI-SDR (wr)"],
          cx = [120, 400, 540, 740], y0 = 150, rh = 52;
      for (var c = 0; c < 4; c++)
        TX(g, cx[c], y0 - 14, cols[c], { "font-size": 16, "font-weight": 700, fill: C.sub,
          "text-anchor": c === 1 || c === 2 || c === 3 ? "end" : "start" });
      var trs = [];
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r], hl = row[4] === "★";
        var gg = S("g", { opacity: 0 }, g);
        if (hl) S("rect", { x: 100, y: y0 + r * rh + 4, width: 700, height: rh - 6, rx: 8,
          fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.5 }, gg);
        TX(gg, cx[0], y0 + r * rh + 34, row[0], { "font-size": 17, fill: hl ? C.teal : C.ink, "font-weight": hl ? 700 : 400 });
        TX(gg, cx[1], y0 + r * rh + 34, row[1], { "font-size": 17, fill: C.sub, "text-anchor": "end" });
        TX(gg, cx[2], y0 + r * rh + 34, row[2], { "font-size": 17, fill: hl ? C.teal : C.ink, "text-anchor": "end" });
        TX(gg, cx[3], y0 + r * rh + 34, row[3], { "font-size": 17, fill: hl ? C.teal : C.ink, "text-anchor": "end" });
        trs.push(gg);
      }
      S("line", { x1: 100, y1: y0 + rows.length * rh + 14, x2: 800, y2: y0 + rows.length * rh + 14, stroke: C.line }, g);
      var badges = [
        ["5.6M params", "beats the 6.0M full-band ablation", C.teal],
        ["10.32 ms", "per 32-ms frame — real-time on a 2.4 GHz CPU", C.blue],
        ["Both conditions", "best SI-SDR wo (17.290) and wr (15.750)", C.orange]
      ];
      var bbs = [];
      for (var b = 0; b < 3; b++) {
        var bx = 100 + b * 250;
        var bb = S("g", { opacity: 0 }, g);
        S("rect", { x: bx, y: 440, width: 230, height: 44, rx: 10, fill: "#141b23", stroke: badges[b][2], "stroke-width": 1.5 }, bb);
        TX(bb, bx + 115, 458, badges[b][0], { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: badges[b][2] });
        TX(bb, bx + 115, 476, badges[b][1], { "text-anchor": "middle", "font-size": 11, fill: C.sub });
        bbs.push(bb);
      }
      return { update: function (t) {
        for (var r = 0; r < trs.length; r++) trs[r].setAttribute("opacity", ease(t * 2 - r * 0.2));
        for (var b = 0; b < 3; b++) bbs[b].setAttribute("opacity", ease(t * 2 - 1.3 - b * 0.2));
      } };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "FullSubNet (ICASSP 2021)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hao, Su, Horaud & Li: read every frequency with a full-band summary AND its sub-band neighbors — jointly, in real time", { "font-size": 17, fill: C.sub });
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