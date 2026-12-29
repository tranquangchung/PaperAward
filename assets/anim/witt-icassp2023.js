/* witt-icassp2023 — animated explainer for Yang et al., ICASSP 2023,
 * "WITT: A Wireless Image Transmission Transformer for Semantic
 * Communications" (arXiv 2211.00937).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/hts-at-icassp2022.js.
 * Usage: <script src="assets/anim/witt-icassp2023.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fade(t, a, b, c, d) { return ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c))); }
  function lerp(a, b, q) { return a + (b - a) * q; }

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the CNN deep JSCC ceiling ============ */
  step("Step 1: CNN-based deep JSCC trains one encoder-channel-decoder pair end to end, but its capacity saturates: on high-resolution images it degrades and falls behind separation-based schemes (BPG + LDPC).",
    "CNN deep JSCC collapses as resolution grows; WITT keeps climbing",
    function (g) {
      var x0 = 90, x1 = 560, y0 = 400, yTop = 140;
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: yTop, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, x0, y0 + 30, "resolution: 32x32  ->  2K  (CIFAR10, Kodak, CLIC2021)", { "font-size": 14, fill: C.dim });
      TX(g, x0 - 14, yTop - 12, "PSNR", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      /* resolution ladder */
      var lw = [26, 44, 70], ll = ["CIFAR10", "Kodak", "CLIC2021"];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 130 + i * 120, y: 108 - 0, width: 0, height: 0, fill: "none" }, g);
      }
      /* curves: schematic, no numeric ticks */
      var cnn = "M " + x0 + " " + (y0 - 60) + " C " + (x0 + 120) + " " + (y0 - 70) + " " + (x0 + 200) + " " + (y0 - 40) + " " + (x0 + 300) + " " + (y0 - 90) + " S " + (x1 - 60) + " " + (y0 - 60) + " " + x1 + " " + (y0 - 40);
      var witt = "M " + x0 + " " + (y0 - 55) + " C " + (x0 + 140) + " " + (y0 - 110) + " " + (x0 + 260) + " " + (y0 - 150) + " " + (x0 + 360) + " " + (y0 - 190) + " S " + (x1 - 40) + " " + (y0 - 215) + " " + x1 + " " + (y0 - 230);
      var sep = "M " + x0 + " " + (y0 - 58) + " C " + (x0 + 150) + " " + (y0 - 100) + " " + (x0 + 280) + " " + (y0 - 130) + " " + (x0 + 380) + " " + (y0 - 150) + " S " + (x1 - 40) + " " + (y0 - 165) + " " + x1 + " " + (y0 - 175);
      var pSep = S("path", { d: sep, fill: "none", stroke: C.grey, "stroke-width": 3, "stroke-dasharray": "7 6" }, g);
      var pCnn = S("path", { d: cnn, fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      var pWitt = S("path", { d: witt, fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      [pSep, pCnn, pWitt].forEach(function (p) {
        var L = 900; p.setAttribute("stroke-dasharray", p === pSep ? "7 6" : L); if (p !== pSep) p.setAttribute("stroke-dashoffset", L);
      });
      var lg = TX(g, x1 - 10, yTop + 6, "WITT (Swin)", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      var lg2 = TX(g, x1 - 10, yTop + 28, "CNN deep JSCC", { "font-size": 14, fill: C.blue, "text-anchor": "end" });
      var lg3 = TX(g, x1 - 10, yTop + 50, "BPG + LDPC (sep.)", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      var notes = [
        TX(g, 620, 170, "CNN model capacity saturates:", { "font-size": 16, fill: C.ink }),
        TX(g, 620, 196, "the gap to separation-based", { "font-size": 16, fill: C.sub }),
        TX(g, 620, 222, "schemes widens with resolution.", { "font-size": 16, fill: C.sub }),
        TX(g, 620, 262, "WITT swaps the CNN backbone for", { "font-size": 16, fill: C.ink }),
        TX(g, 620, 288, "a hierarchical Swin Transformer,", { "font-size": 16, fill: C.sub }),
        TX(g, 620, 314, "linear in image size.", { "font-size": 16, fill: C.sub })
      ];
      var cross = TX(g, 300, 250, "CNN falls behind", { "font-size": 15, fill: C.blue, opacity: 0 });
      return {
        update: function (t) {
          var d = ease(clamp(t * 1.6, 0, 1));
          pCnn.setAttribute("stroke-dashoffset", 900 * (1 - d));
          pWitt.setAttribute("stroke-dashoffset", 900 * (1 - ease(clamp(t * 1.6 - 0.3, 0, 1))));
          pSep.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
          cross.setAttribute("opacity", fade(t, 0.55, 0.7, 2, 3));
          lg.setAttribute("opacity", ease(clamp(t * 2 - 0.4, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — the token pyramid ============ */
  step("Step 2: The image is split into 2-pixel patches (tokens, top-left to bottom-right). Swin stages then patch-merge the grid H/2 -> H/4 -> H/8 -> H/16 while channels grow C1 -> C4, ending in a small semantic space.",
    "Hierarchical patch merging: fewer, richer tokens at linear cost",
    function (g) {
      TX(g, 40, 148, "input image", { "font-size": 14, fill: C.sub });
      TX(g, 40, 168, "H x W x 3", { "font-size": 13, fill: C.dim });
      S("rect", { x: 40, y: 175, width: 64, height: 80, fill: C.grey, stroke: C.sub, rx: 4 }, g);
      var stages = [
        { x: 150, cols: 10, rows: 5, cw: 12, lab: "H/2 x W/2", w: "C1" },
        { x: 330, cols: 7, rows: 4, cw: 14, lab: "H/4 x W/4", w: "C2" },
        { x: 500, cols: 4, rows: 2, cw: 20, lab: "H/8 x W/8", w: "C3" },
        { x: 640, cols: 2, rows: 1, cw: 30, lab: "H/16 x W/16", w: "C4" }
      ];
      var groups = [];
      stages.forEach(function (st, si) {
        var grp = S("g", { opacity: 0 }, g);
        var gw = st.cols * st.cw, gh = st.rows * st.cw;
        var gy = 300 - gh / 2;
        for (var r = 0; r < st.rows; r++) for (var c = 0; c < st.cols; c++) {
          S("rect", {
            x: st.x + c * st.cw, y: gy + r * st.cw, width: st.cw - 2, height: st.cw - 2,
            fill: si === 3 ? C.teal : si === 2 ? C.purple : si === 1 ? C.blue : C.grey, stroke: C.line, rx: 2
          }, grp);
        }
        TX(grp, st.x + gw / 2, 372, st.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(grp, st.x + gw / 2, 196, "stage " + (si + 1) + "  (" + st.w + ")", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        if (si > 0) {
          S("line", { x1: stages[si - 1].x + stages[si - 1].cols * stages[si - 1].cw + 6, y1: 300, x2: st.x - 8, y2: 300, stroke: C.dim, "stroke-width": 2 }, grp);
          S("polygon", { points: (st.x - 8) + ",300 " + (st.x - 18) + ",294 " + (st.x - 18) + ",306", fill: C.dim }, grp);
        }
        groups.push(grp);
      });
      /* ModNet + FC */
      var mN = S("rect", { x: 730, y: 262, width: 86, height: 76, fill: "none", stroke: C.teal, "stroke-width": 2, rx: 8 }, g);
      TX(g, 773, 292, "Channel", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 773, 310, "ModNet", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      var fN = S("rect", { x: 840, y: 276, width: 60, height: 48, fill: "none", stroke: C.orange, "stroke-width": 2, rx: 8 }, g);
      TX(g, 870, 304, "FC -> C", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      S("line", { x1: 706, y1: 300, x2: 726, y2: 300, stroke: C.dim, "stroke-width": 2 }, g);
      S("line", { x1: 820, y1: 300, x2: 836, y2: 300, stroke: C.dim, "stroke-width": 2 }, g);
      TX(g, 480, 420, "patch merging halves the grid; Swin blocks (W-MSA / SW-MSA) mix tokens inside windows", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 446, "decoder mirrors it: FC -> ModNet -> patch division -> Swin blocks", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          groups.forEach(function (grp, i) { grp.setAttribute("opacity", ease(clamp(t * 2.2 - i * 0.45, 0, 1))); });
          mN.setAttribute("opacity", ease(clamp(t * 2.2 - 1.6, 0, 1)));
          fN.setAttribute("opacity", ease(clamp(t * 2.2 - 1.9, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — windowed vs shifted attention ============ */
  step("Step 3: A Swin block attends only inside local windows (W-MSA) to keep cost linear; the next block shifts the window partition (SW-MSA) so tokens can attend across borders. Alternating the two restores global context.",
    "Regular windows -> linear cost; shifted windows -> cross-border links",
    function (g) {
      function grid(gx, gy, cw, n) {
        var cells = [];
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
          cells.push(S("rect", { x: gx + c * cw, y: gy + r * cw, width: cw - 2, height: cw - 2, fill: C.grey, stroke: C.line, rx: 2 }, g));
        }
        return cells;
      }
      var cw = 26, n = 8;
      var gA = { x: 90, y: 150 }, gB = { x: 420, y: 150 }, gC = { x: 740, y: 150 };
      grid(gA.x, gA.y, cw, n); grid(gB.x, gB.y, cw, n); grid(gC.x, gC.y, cw, n);
      /* regular windows: four 4x4 teal borders */
      for (var w = 0; w < 4; w++) {
        var wx = gA.x + (w % 2) * 4 * cw, wy = gA.y + Math.floor(w / 2) * 4 * cw;
        S("rect", { x: wx - 3, y: wy - 3, width: 4 * cw + 4, height: 4 * cw + 4, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      }
      /* shifted windows: orange dashed, offset by half a window */
      var sw = S("g", {}, g);
      for (var w2 = 0; w2 < 4; w2++) {
        var sx = gB.x + (w2 % 2) * 4 * cw - 2 * cw, sy = gB.y + Math.floor(w2 / 2) * 4 * cw - 2 * cw;
        S("rect", { x: sx, y: sy, width: 4 * cw, height: 4 * cw, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, sw);
      }
      /* attention lines inside one window (left) */
      var la = S("g", {}, g);
      S("line", { x1: gA.x + 20, y1: gA.y + 30, x2: gA.x + 85, y2: gA.y + 78, stroke: C.teal, "stroke-width": 2 }, la);
      S("line", { x1: gA.x + 85, y1: gA.y + 78, x2: gA.x + 40, y2: gA.y + 95, stroke: C.teal, "stroke-width": 2 }, la);
      /* crossing lines in shifted panel */
      var lb = S("g", {}, g);
      S("line", { x1: gB.x + 90, y1: gB.y + 90, x2: gB.x + 140, y2: gB.y + 40, stroke: C.orange, "stroke-width": 2 }, lb);
      S("line", { x1: gB.x + 40, y1: gB.y + 140, x2: gB.x + 120, y2: gB.y + 110, stroke: C.orange, "stroke-width": 2 }, lb);
      /* third panel: alternating */
      var alt = S("g", {}, g);
      S("rect", { x: gC.x - 3, y: gC.y - 3, width: 4 * cw + 4, height: 4 * cw + 4, fill: "none", stroke: C.teal, "stroke-width": 2 }, alt);
      S("rect", { x: gC.x + 2 * cw - 3, y: gC.y + 2 * cw - 3, width: 4 * cw + 4, height: 4 * cw + 4, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, alt);
      TX(g, gA.x + 4 * cw, 400, "W-MSA: regular windows", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, gB.x + 4 * cw, 400, "SW-MSA: shifted by half", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      TX(g, gC.x + 4 * cw, 400, "alternate every block", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 440, "cost of attention scales with tokens in a window, not all tokens: linear in image size", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          sw.setAttribute("opacity", ease(clamp(t * 2 - 0.4, 0, 1)));
          sw.setAttribute("transform", "translate(" + (1 - ease(clamp(t * 2 - 0.4, 0, 1))) * -20 + " 0)");
          lb.setAttribute("opacity", ease(clamp(t * 2 - 0.9, 0, 1)));
          alt.setAttribute("opacity", ease(clamp(t * 2 - 1.3, 0, 1)));
        }
      };
    });
  /* ============ scene 4 — Channel ModNet: one model, two codecs ============ */
  step("Step 4: Channel ModNet reads the coding SNR through cascaded 3-layer nets (SM modules) and turns it into gain vectors sm_j multiplied into the features: output = input odot sm_j. Feed 3 dB or 13 dB and the same weights behave like different codecs.",
    "SNR-conditioned gains: retrain-free adaptation across 1-13 dB",
    function (g) {
      TX(g, 70, 160, "SNR_j", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var snrTx = TX(g, 70, 186, "= 3 dB", { "font-size": 16, fill: C.orange });
      /* three-layer SM net */
      var smBoxes = [];
      for (var i = 0; i < 3; i++) {
        smBoxes.push(S("rect", { x: 70 + i * 56, y: 210, width: 44, height: 40, fill: "none", stroke: C.purple, "stroke-width": 2, rx: 6 }, g));
        TX(g, 92 + i * 56, 235, i === 2 ? "sm_j" : "FC", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
        if (i < 2) S("line", { x1: 114 + i * 56, y1: 230, x2: 126 + i * 56, y2: 230, stroke: C.dim, "stroke-width": 2 }, g);
      }
      TX(g, 154, 272, "x7 modules, coarse-to-fine", { "font-size": 13, fill: C.dim });
      /* sm vector dots */
      var dots = [];
      for (var d = 0; d < 7; d++) {
        dots.push(S("circle", { cx: 90 + d * 26, cy: 320, r: 9, fill: C.purple }, g));
      }
      TX(g, 90, 356, "sm_j (gains)", { "font-size": 13, fill: C.dim });
      /* feature strip, multiply, output strip */
      TX(g, 420, 160, "input features", { "font-size": 15, fill: C.sub });
      var inCells = [], outCells = [];
      for (var c = 0; c < 10; c++) {
        inCells.push(S("rect", { x: 420 + c * 24, y: 180, width: 18, height: 60, fill: C.teal, rx: 2 }, g));
      }
      TX(g, 420, 268, "x  sm_j  (element-wise)", { "font-size": 15, fill: C.ink });
      for (var c2 = 0; c2 < 10; c2++) {
        outCells.push(S("rect", { x: 420 + c2 * 24, y: 300, width: 18, height: 60, fill: C.teal, rx: 2 }, g));
      }
      TX(g, 420, 388, "output = input odot sm_j", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      /* right note */
      TX(g, 720, 190, "Same weights,", { "font-size": 17, fill: C.ink });
      TX(g, 720, 216, "different SNR input:", { "font-size": 17, fill: C.ink });
      TX(g, 720, 252, "3 dB -> low gains,", { "font-size": 15, fill: C.sub });
      TX(g, 720, 276, "protect the weak symbols", { "font-size": 15, fill: C.sub });
      TX(g, 720, 306, "13 dB -> high gains,", { "font-size": 15, fill: C.sub });
      TX(g, 720, 330, "push fidelity harder", { "font-size": 15, fill: C.sub });
      TX(g, 720, 366, "-> one model covers", { "font-size": 15, fill: C.teal });
      TX(g, 720, 390, "SNR 1-13 dB", { "font-size": 15, fill: C.teal });
      var lo = [0.35, 0.5, 0.3, 0.6, 0.4, 0.55, 0.3, 0.45, 0.35, 0.5];
      var hi = [0.8, 0.95, 0.7, 1.0, 0.85, 0.9, 0.75, 0.85, 0.8, 0.9];
      return {
        update: function (t) {
          var q = ease(clamp(t * 2 - 1, 0, 1));  /* switch lo -> hi at t=0.5 */
          snrTx.textContent = q < 0.5 ? "= 3 dB" : "= 13 dB";
          snrTx.setAttribute("fill", q < 0.5 ? C.orange : C.teal);
          for (var i = 0; i < 10; i++) {
            var v = lerp(lo[i], hi[i], q), h = 60 * v;
            outCells[i].setAttribute("height", h);
            outCells[i].setAttribute("y", 360 - h);
            outCells[i].setAttribute("fill", q < 0.5 ? C.blue : C.teal);
          }
          for (var d2 = 0; d2 < 7; d2++) {
            dots[d2].setAttribute("r", lerp(5, 10, q) * (0.7 + 0.3 * ((d2 % 3) / 2)));
            dots[d2].setAttribute("fill", q < 0.5 ? C.blue : C.purple);
          }
        }
      };
    });

  /* ============ scene 5 — the analog fading channel ============ */
  step("Step 5: No quantizer, no clipping: the projected symbols go over the fading channel as analog values, y-hat = h odot y + n (per-symbol gains h, Gaussian noise). The bandwidth price is the CBR, R = C / (2 x 3 x 2^n x 2^n).",
    "Analog transmission: distortions stay analog, CBR prices the bandwidth",
    function (g) {
      /* input stems */
      TX(g, 90, 150, "y (C dims per token)", { "font-size": 15, fill: C.sub });
      var ys = [], gains = [];
      for (var i = 0; i < 9; i++) {
        var hgt = 40 + (i * 37) % 55;
        ys.push(S("line", { x1: 100 + i * 26, y1: 260, x2: 100 + i * 26, y2: 260 - hgt, stroke: C.teal, "stroke-width": 4 }, g));
        gains.push(S("rect", { x: 94 + i * 26, y: 260 - hgt - 26, width: 12, height: 8, fill: C.orange, opacity: 0 }, g));
      }
      S("line", { x1: 80, y1: 260, x2: 330, y2: 260, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 100, 186, "gains h", { "font-size": 13, fill: C.orange, opacity: 0.0 });
      var gainTx = TX(g, 380, 176, "h  (CSI per symbol)", { "font-size": 13, fill: C.orange });
      /* channel box */
      var ch = S("rect", { x: 380, y: 190, width: 170, height: 90, fill: "none", stroke: C.blue, "stroke-width": 2, rx: 10 }, g);
      TX(g, 465, 226, "h odot y + n", { "font-size": 18, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 465, 254, "fading + Gaussian noise", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 336, y1: 235, x2: 374, y2: 235, stroke: C.dim, "stroke-width": 2 }, g);
      S("line", { x1: 556, y1: 235, x2: 594, y2: 235, stroke: C.dim, "stroke-width": 2 }, g);
      /* output stems with jitter */
      TX(g, 620, 150, "y-hat at decoder", { "font-size": 15, fill: C.sub });
      var outs = [];
      for (var j = 0; j < 9; j++) {
        outs.push(S("line", { x1: 630 + j * 26, y1: 260, x2: 630 + j * 26, y2: 260 - 40, stroke: C.red, "stroke-width": 4 }, g));
      }
      S("line", { x1: 610, y1: 260, x2: 860, y2: 260, stroke: C.line, "stroke-width": 2 }, g);
      var base = [46, 70, 52, 80, 60, 74, 48, 66, 56];
      /* notes */
      TX(g, 90, 330, "no quantizer, no clipping:", { "font-size": 16, fill: C.ink });
      TX(g, 90, 356, "noise scales and shifts every symbol", { "font-size": 15, fill: C.sub });
      TX(g, 90, 382, "instead of crossing a cliff", { "font-size": 15, fill: C.sub });
      var cbr = S("g", { opacity: 0 }, g);
      S("rect", { x: 470, y: 316, width: 400, height: 96, fill: "none", stroke: C.line, "stroke-width": 1, rx: 10 }, cbr);
      TX(cbr, 490, 348, "R = C / (2 x 3 x 2^n x 2^n)", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(cbr, 490, 376, "CBR 1/3 (CIFAR10), 1/16 (Kodak, CLIC2021)", { "font-size": 14, fill: C.sub });
      TX(cbr, 490, 400, "trained with SNR uniform 1-13 dB", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var gt = ease(clamp(t * 2, 0, 1));
          gains.forEach(function (rc, i) { rc.setAttribute("opacity", gt * (0.5 + 0.5 * (((i * 53) % 7) / 7))); });
          gainTx.setAttribute("opacity", gt);
          var jt = ease(clamp(t * 1.5 - 0.4, 0, 1));
          for (var j = 0; j < 9; j++) {
            var jit = jt * 10 * Math.sin(t * 40 + j * 1.7);
            outs[j].setAttribute("y2", 260 - base[j] * 0.72 + jit);
            outs[j].setAttribute("x2", 630 + j * 26 + jit * 0.4);
          }
          cbr.setAttribute("opacity", ease(clamp(t * 2 - 1.2, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: same bandwidth, better picture ============ */
  step("Step 6: At identical bandwidth R = 0.0208 over AWGN at SNR = 10 dB (Fig. 5), WITT reconstructs at 26.16 dB PSNR vs 24.81 (CNN deep JSCC), 25.22 (BPG + LDPC) and 25.70 (BPG + Capacity) - and costs 2.5x fewer FLOPs than ADJSCC.",
    "Same R, higher PSNR; 198 G FLOPs and 116 ms on one RTX 3090",
    function (g) {
      var X0 = 260, SC = 150, BH = 24;
      var rows = [
        { lab: "Deep JSCC", v: 24.81, c: C.grey },
        { lab: "BPG + LDPC", v: 25.22, c: C.grey },
        { lab: "BPG + Capacity", v: 25.70, c: C.blue },
        { lab: "WITT", v: 26.16, c: C.teal }
      ];
      var bars = [], vals = [];
      rows.forEach(function (r, i) {
        var y = 150 + i * 44;
        TX(g, X0 - 14, y + 17, r.lab, { "font-size": 16, fill: r.c === C.grey ? C.sub : r.c, "text-anchor": "end" });
        bars.push(S("rect", { x: X0, y: y, width: 0, height: BH, fill: r.c, rx: 4 }, g));
        vals.push(TX(g, X0 + 10, y + 17, "", { "font-size": 15, fill: C.ink }));
      });
      TX(g, X0, 128, "PSNR (dB), AWGN SNR = 10 dB, R = 0.0208", { "font-size": 15, fill: C.dim });
      var note = TX(g, 40, 330, "WITT avoids block artifacts and keeps sharper textures at the same or lower bandwidth.", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 40, 356, "On the perceptual metric (Fig. 6, MS-SSIM dB) WITT leads every baseline at every SNR.", { "font-size": 15, fill: C.sub });
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "WITT PSNR, dB @ R = 0.0208" },
        { x: 700, c: C.blue, label: "fewer FLOPs than ADJSCC (198 G vs 511 G)" }
      ]);
      return {
        update: function (t) {
          var b = ease(clamp(t * 1.6, 0, 1));
          rows.forEach(function (r, i) {
            var w = (r.v - 24) * SC * b;
            bars[i].setAttribute("width", Math.max(0, w));
            vals[i].setAttribute("x", X0 + Math.max(0, w) + 10);
            vals[i].textContent = b > 0.95 ? r.v.toFixed(2) : "";
          });
          var c = ease(clamp(t * 2.2 - 1.2, 0, 1));
          cnt.set([(26.16 * c).toFixed(2), (2.5 * c).toFixed(1) + "x"]);
          note.setAttribute("opacity", ease(clamp(t * 2 - 0.6, 0, 1)));
          note2.setAttribute("opacity", ease(clamp(t * 2 - 1.0, 0, 1)));
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "The Wireless Image Transformer", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yang et al., ICASSP 2023 — WITT: can a Swin Transformer beat codec-plus-LDPC over fading channels?",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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