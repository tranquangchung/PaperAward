/* brief-eccv2010 — animated explainer: BRIEF: Binary Robust Independent Elementary Features
 * (Calonder, Lepetit, Strecha, Fua — ECCV 2010, ECCV 2020 Koenderink Prize).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/swin-iccv2021.js.
 * Usage: <script src="assets/anim/brief-eccv2010.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* deterministic patch intensities (no RNG so snaps are stable) */
  function px(i, j) { return 70 + ((i * 37 + j * 53) % 80); }          /* mild gradient patch */
  function noisy(i, j) { return 40 + ((i * 91 + j * 173 + ((i * j) % 7) * 61) % 180); } /* strong noise */

  function drawPatch(g, x, y, cell, fn, markX, markY) {
    for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) {
      var v = fn(i, j);
      S("rect", { x: x + j * cell, y: y + i * cell, width: cell, height: cell,
        fill: "rgb(" + v + "," + v + "," + v + ")" }, g);
    }
    S("rect", { x: x, y: y, width: 8 * cell, height: 8 * cell, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    if (markX) S("circle", { cx: x + markX[1] * cell + cell / 2, cy: y + markX[0] * cell + cell / 2, r: 6, fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
    if (markY) S("rect", { x: x + markY[1] * cell + cell / 2 - 6, y: y + markY[0] * cell + cell / 2 - 6, width: 12, height: 12, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
  }

  function bitCells(g, x, y, w, bits, fill) {
    var out = [], cw = w / bits.length;
    for (var i = 0; i < bits.length; i++) {
      var cellG = S("g", {}, g);
      S("rect", { x: x + i * cw, y: y, width: cw - 3, height: 34, rx: 5, fill: C.grey }, cellG);
      TX(cellG, x + i * cw + (cw - 3) / 2, y + 24, String(bits[i]),
        { "font-size": 19, "font-weight": 700, fill: fill || C.ink, "text-anchor": "middle" });
      out.push(cellG);
    }
    return out;
  }

  /* ================= Scene 1 — one comparison = one bit ================= */
  step("One comparison = one bit: look at two pixels in the smoothed patch, keep 1 if the blue one is darker, discard everything else.",
    "Calonder et al. — ECCV 2010 · Eq. 1: one comparison, one bit",
    function (g) {
      TX(g, 40, 124, "A descriptor made of questions", { "font-size": 20, "font-weight": 800, fill: C.ink });
      drawPatch(g, 60, 150, 21, px, [2, 2], [5, 5]);
      TX(g, 60, 350, "patch p (smoothed)", { "font-size": 14, fill: C.dim });
      S("circle", { cx: 70, cy: 378, r: 6, fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      TX(g, 84, 383, "x :  p(x) = 120", { "font-size": 15, fill: C.blue });
      S("rect", { x: 218, y: 372, width: 12, height: 12, fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      TX(g, 238, 383, "y :  p(y) = 135", { "font-size": 15, fill: C.orange });

      var eq = TX(g, 320, 190, "τ(p; x, y)  :=  1  if p(x) < p(y),   0  otherwise", { "font-size": 18, fill: C.ink });
      TX(g, 320, 222, "120 < 135  →  bit = 1", { "font-size": 16, fill: C.teal });
      var bits = bitCells(g, 320, 250, 8 * 44, [1, 0, 1, 1, 0, 0, 1, 0], C.ink);
      TX(g, 320, 316, "8 tests  →  8 bits  (weights 2⁷ … 2⁰)", { "font-size": 14, fill: C.dim });
      var packed = TX(g, 320, 356, "01001101₂ = 77  — one byte", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 320, 396, "Real BRIEF: n_d = 128 / 256 / 512 tests  →  BRIEF-16 / 32 / 64 bytes", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        eq.setAttribute("opacity", sub(t, 0.25, 0.4));
        for (var i = 0; i < bits.length; i++)
          bits[i].setAttribute("opacity", sub(t, 0.4 + 0.05 * i, 0.48 + 0.05 * i));
        packed.setAttribute("opacity", sub(t, 0.85, 0.95));
      } };
    });

  /* ================= Scene 2 — smoothing ================= */
  step("Raw tests read exactly two pixels, so noise flips bits. Gaussian smoothing first: for hard pairs, smoothing slows the drop in recognition (Fig. 1), so σ = 2 with a 9×9 kernel.",
    "§3.1 Smoothing kernels — σ = 2, 9×9 discrete kernel",
    function (g) {
      TX(g, 40, 124, "Noise flips bits — smooth first", { "font-size": 20, "font-weight": 800, fill: C.ink });
      TX(g, 120, 158, "raw patch", { "font-size": 15, fill: C.red, "font-weight": 700 });
      drawPatch(g, 60, 170, 19, noisy, [3, 2], [3, 6]);
      var flip = TX(g, 60, 350, "bit = ?", { "font-size": 18, "font-weight": 700, fill: C.red });
      TX(g, 60, 382, "one speck can flip the test", { "font-size": 14, fill: C.dim });

      TX(g, 420, 158, "smoothed (σ = 2, 9×9)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      drawPatch(g, 360, 170, 19, px, [3, 2], [3, 6]);
      var stable = TX(g, 360, 350, "bit = 1  ✓", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 360, 382, "neighbors averaged → stable tests", { "font-size": 14, fill: C.dim });

      S("line", { x1: 300, y1: 260, x2: 350, y2: 260, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 342 254 L 352 260 L 342 266", fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      TX(g, 60, 440, "Wall-sequence sweep: harder pairs benefit most; recognition rate stays constant for variances 1–3.", { "font-size": 15, fill: C.sub });

      return { update: function (t) {
        flip.textContent = (Math.floor(t * 14) % 2 === 0) ? "bit = 1 ?" : "bit = 0 ?";
        stable.setAttribute("opacity", sub(t, 0.5, 0.7));
      } };
    });

  /* ================= Scene 3 — test placement ================= */
  step("Where the tests go matters: an i.i.d. Gaussian centred on the patch (G_II) wins; the regular polar grid (G_V) clearly loses.",
    "§3.2 Spatial arrangement — G_II = Gaussian(0, S²/25) · Fig. 2–3",
    function (g) {
      TX(g, 40, 124, "Placing the 128 tests inside the patch", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var panels = [
        { x: 70,  name: "G_I  uniform", col: C.sub, note: "evenly spread", badge: null },
        { x: 380, name: "G_II  Gaussian(0, S²/25)", col: C.teal, note: "dense near centre — winner", badge: "winner" },
        { x: 690, name: "G_V  regular polar grid", col: C.sub, note: "symmetric but rigid", badge: "loses" }
      ];
      var uni = [[0.2,0.3],[0.7,0.2],[0.4,0.5],[0.8,0.6],[0.3,0.8],[0.6,0.9],[0.15,0.6],[0.55,0.35],
                 [0.9,0.85],[0.35,0.15],[0.75,0.45],[0.5,0.7],[0.25,0.45],[0.65,0.65],[0.85,0.3],[0.45,0.9]];
      var gau = [[0.5,0.5],[0.45,0.42],[0.55,0.46],[0.48,0.58],[0.58,0.52],[0.42,0.5],[0.52,0.38],[0.4,0.44],
                 [0.6,0.58],[0.5,0.65],[0.35,0.55],[0.62,0.4],[0.47,0.33],[0.55,0.62],[0.38,0.62],[0.66,0.5]];
      var P = 150;
      for (var pi = 0; pi < panels.length; pi++) {
        var pn = panels[pi], pg = S("g", {}, g);
        TX(pg, pn.x, 160, pn.name, { "font-size": 16, "font-weight": 700, fill: pn.col });
        S("rect", { x: pn.x, y: 175, width: P, height: P, fill: "#161c24", stroke: C.line, "stroke-width": 2 }, pg);
        var dots = (pi === 2)
          ? [[0.5,0.5],[0.5,0.28],[0.5,0.72],[0.28,0.5],[0.72,0.5],[0.34,0.34],[0.66,0.66],[0.34,0.66],
             [0.66,0.34],[0.5,0.12],[0.5,0.88],[0.12,0.5],[0.88,0.5],[0.27,0.27],[0.73,0.73],[0.27,0.73]]
          : (pi === 0 ? uni : gau);
        for (var d = 0; d < dots.length; d++)
          S("circle", { cx: pn.x + dots[d][0] * P, cy: 175 + dots[d][1] * P, r: 4.5, fill: pn.badge === "winner" ? C.teal : C.blue }, pg);
        TX(pg, pn.x, 350, pn.note, { "font-size": 14, fill: pn.badge === "winner" ? C.teal : C.dim });
        if (pn.badge === "winner")
          TX(pg, pn.x, 376, "used for all BRIEF results", { "font-size": 14, fill: C.teal, "font-weight": 700 });
        if (pn.badge === "loses")
          TX(pg, pn.x, 376, "“clearly loses” (Fig. 3)", { "font-size": 14, fill: C.red });
      }
      TX(g, 70, 430, "G_III (two-step Gaussian, second variance S²/100) is a close second. Centre-biased random beats rigid regular layouts.", { "font-size": 15, fill: C.sub });
      return { update: function () {} };
    });
  /* ================= Scene 4 — descriptor size ================= */
  step("Storage: BRIEF-16/32/64 need 16/32/64 bytes; SURF-64 and U-SURF need 256. On Wall, 58–214 bits already match U-SURF's accuracy.",
    "§4 descriptor size · Fig. 8 — 58–214 bits vs U-SURF's 2048",
    function (g) {
      TX(g, 40, 124, "How much does one descriptor weigh?", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var rows = [
        { lab: "BRIEF-16", bytes: 16,  col: C.teal },
        { lab: "BRIEF-32", bytes: 32,  col: C.teal },
        { lab: "BRIEF-64", bytes: 64,  col: C.teal },
        { lab: "SURF-64 / U-SURF", bytes: 256, col: C.grey }
      ];
      var X0 = 260, SCALE = 2.3, bars = [], labs = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 62;
        TX(g, 40, y + 26, rows[i].lab, { "font-size": 16, fill: C.ink, "font-weight": 600 });
        bars.push(S("rect", { x: X0, y: y + 6, width: 0, height: 30, rx: 4, fill: rows[i].col }, g));
        labs.push(TX(g, X0 + 10, y + 27, rows[i].bytes + " bytes", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      }
      var note = TX(g, 40, 430, "Fig. 8: BRIEF needs 58–214 bits to match U-SURF's rate on Wall — U-SURF uses 2048.", { "font-size": 15, fill: C.sub });
      return { update: function (t) {
        for (var i = 0; i < rows.length; i++) {
          var w = rows[i].bytes * SCALE * sub(t, 0.1 + 0.12 * i, 0.3 + 0.12 * i);
          bars[i].setAttribute("width", w);
          labs[i].setAttribute("x", X0 + w + 12);
          labs[i].setAttribute("opacity", sub(t, 0.15 + 0.12 * i, 0.35 + 0.12 * i));
        }
        note.setAttribute("opacity", sub(t, 0.75, 0.9));
      } };
    });

  /* ================= Scene 5 — Hamming matching ================= */
  step("Matching is XOR + popcount. Matching pairs pile up at few differing bits; random pairs sit near 128 of 256 — a Gaussian you can threshold.",
    "§3.3 Distance distributions — Fig. 4 (~4000 Wall points, BRIEF-32)",
    function (g) {
      TX(g, 40, 124, "Matching = XOR + popcount", { "font-size": 20, "font-weight": 800, fill: C.ink });
      var A = [0,1,0,0,1,1,0,1], B = [0,1,0,0,0,1,0,1];
      var X = []; for (var i = 0; i < 8; i++) X.push(A[i] ^ B[i]);
      var rowA = bitCells(g, 60, 150, 8 * 44, A, C.ink);
      TX(g, 420, 174, "A", { "font-size": 15, fill: C.dim });
      var rowB = bitCells(g, 60, 196, 8 * 44, B, C.ink);
      TX(g, 420, 220, "B", { "font-size": 15, fill: C.dim });
      var rowX = bitCells(g, 60, 242, 8 * 44, X, C.red);
      TX(g, 420, 266, "A ⊕ B", { "font-size": 15, fill: C.dim });
      var pc = TX(g, 60, 316, "popcount = 2  →  two bits differ: a plausible match", { "font-size": 16, "font-weight": 700, fill: C.teal });

      /* histograms: 16 bins over 0..256 differing bits */
      var HX = 60, HY = 330, HW = 840, HH = 110, NB = 16;
      S("line", { x1: HX, y1: HY + HH, x2: HX + HW, y2: HY + HH, stroke: C.line, "stroke-width": 1 }, g);
      var matchH = [], nonH = [], bw = HW / NB;
      for (var b = 0; b < NB; b++) {
        var hm = Math.exp(-b / 3.2);                       /* matching: decays from 0 */
        var hn = Math.exp(-Math.pow(b - 8, 2) / 9);        /* non-matching: centre 8/16 = 128 */
        matchH.push(S("rect", { x: HX + b * bw + 2, y: HY + HH, width: bw / 2 - 2, height: 0, fill: C.teal }, g));
        nonH.push(S("rect", { x: HX + b * bw + bw / 2, y: HY + HH, width: bw / 2 - 2, height: 0, fill: C.red }, g));
        matchH[b].dataset.h = hm * HH * 0.92;
        nonH[b].dataset.h = hn * HH * 0.92;
      }
      TX(g, HX, HY + HH + 22, "0", { "font-size": 13, fill: C.dim });
      TX(g, HX + HW / 2 - 14, HY + HH + 22, "128", { "font-size": 13, fill: C.dim });
      TX(g, HX + HW - 30, HY + HH + 22, "256", { "font-size": 13, fill: C.dim });
      S("rect", { x: 560, y: 302, width: 12, height: 12, fill: C.teal }, g);
      TX(g, 578, 313, "matching", { "font-size": 14, fill: C.sub });
      S("rect", { x: 668, y: 302, width: 12, height: 12, fill: C.red }, g);
      TX(g, 686, 313, "non-matching (≈ Gaussian at 128)", { "font-size": 14, fill: C.sub });

      return { update: function (t) {
        for (var i = 0; i < rowX.length; i++)
          rowX[i].setAttribute("opacity", sub(t, 0.15 + 0.05 * i, 0.25 + 0.05 * i));
        pc.setAttribute("opacity", sub(t, 0.55, 0.7));
        for (var b = 0; b < NB; b++) {
          var p = sub(t, 0.5 + 0.02 * b, 0.7 + 0.02 * b);
          matchH[b].setAttribute("height", matchH[b].dataset.h * p);
          matchH[b].setAttribute("y", HY + HH - matchH[b].dataset.h * p);
          nonH[b].setAttribute("height", nonH[b].dataset.h * p);
          nonH[b].setAttribute("y", HY + HH - nonH[b].dataset.h * p);
        }
      } };
    });

  /* ================= Scene 6 — headline results ================= */
  step("The headline: BRIEF-64 computes 35–41x faster and matches 4–13x faster than SURF-64, in 64 bytes instead of 256 — and still wins on 5 of 6 sequences.",
    "Timing table §4 (512 keypoints, 2.66 GHz) · ECCV 2020 Koenderink Prize",
    function (g) {
      TX(g, 40, 124, "BRIEF-64 vs SURF-64 — 512 keypoints, 2.66 GHz x86-64", { "font-size": 20, "font-weight": 800, fill: C.ink });
      function panel(x0, title, vals, maxV, speedup) {
        TX(g, x0, 165, title, { "font-size": 16, "font-weight": 700, fill: C.sub });
        var base = 380, H = 190, bw2 = 74;
        S("line", { x1: x0 - 10, y1: base, x2: x0 + 210, y2: base, stroke: C.line, "stroke-width": 1 }, g);
        var bars = [], vls = [];
        for (var i = 0; i < vals.length; i++) {
          var x = x0 + i * 105;
          bars.push(S("rect", { x: x, y: base, width: bw2, height: 0, rx: 3, fill: i === 0 ? C.teal : C.grey }, g));
          vls.push(TX(g, x + bw2 / 2, base - 8, vals[i] + " ms", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        }
        TX(g, x0, 404, "BRIEF-64", { "font-size": 14, fill: C.teal });
        TX(g, x0 + 105, 404, "SURF-64", { "font-size": 14, fill: C.dim });
        return { bars: bars, vls: vls, base: base, H: H, maxV: maxV };
      }
      var p1 = panel(80,  "Descriptor computation", [9.57, 335], 335);
      var p2 = panel(520, "Matching (exact NN)",    [8.16, 28.3], 28.3);
      var sp1 = TX(g, 190, 196, "35–41× faster", { "font-size": 19, "font-weight": 800, fill: C.teal });
      var sp2 = TX(g, 630, 196, "4–13× faster", { "font-size": 19, "font-weight": 800, fill: C.teal });
      function grow(p, t0) {
        return function (t) {
          for (var i = 0; i < p.bars.length; i++) {
            var h = p.H * (p.bars[i].__v / p.maxV) * sub(t, t0 + 0.1 * i, t0 + 0.25 + 0.1 * i);
            p.bars[i].setAttribute("height", Math.max(h, 2));
            p.bars[i].setAttribute("y", p.base - Math.max(h, 2));
            p.vls[i].setAttribute("opacity", sub(t, t0 + 0.3 + 0.1 * i, t0 + 0.45 + 0.1 * i));
          }
        };
      }
      p1.bars[0].__v = 9.57; p1.bars[1].__v = 335;
      p2.bars[0].__v = 8.16; p2.bars[1].__v = 28.3;
      var g1 = grow(p1, 0.1), g2 = grow(p2, 0.2);
      var chips = [
        { x: 40,  w: 270, t: "64 bytes vs 256 bytes" },
        { x: 325, w: 320, t: "beats SURF on 5 of 6 sequences" },
        { x: 660, w: 260, t: "exception: Graffiti (rotation)", fs: 14 }
      ];
      var chipEls = [];
      for (var ci = 0; ci < chips.length; ci++) {
        var cg = S("g", {}, g);
        S("rect", { x: chips[ci].x, y: 432, width: chips[ci].w, height: 38, rx: 19, fill: "#16211d", stroke: C.teal, "stroke-width": 1.5 }, cg);
        TX(cg, chips[ci].x + chips[ci].w / 2, 456, chips[ci].t, { "font-size": chips[ci].fs || 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        chipEls.push(cg);
      }
      return { update: function (t) {
        g1(t); g2(t);
        sp1.setAttribute("opacity", sub(t, 0.5, 0.65));
        sp2.setAttribute("opacity", sub(t, 0.6, 0.75));
        for (var i = 0; i < chipEls.length; i++)
          chipEls[i].setAttribute("opacity", sub(t, 0.7 + 0.08 * i, 0.8 + 0.08 * i));
      } };
    });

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
    TX(svg, 40, 54, "BRIEF — a descriptor made of bits", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Calonder et al. — ECCV 2010 · Koenderink Prize 2020 · bits instead of floats, matched by popcount", { "font-size": 17, fill: C.sub });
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
