/* DCCRN: Deep Complex Convolution Recurrent Network for Phase-Aware
 * Speech Enhancement (Interspeech 2020, arXiv 2008.00264) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dccrn-interspeech2020.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }

  /* ============ scene 1 — phase is the missing half ============ */
  step("One time-frequency cell. Noisy speech Y = 3 + 4j, clean speech S = 1 + 0j. A magnitude mask can shrink 5 to 1 but keeps the noisy phase; a complex ratio mask rotates AND scales in one multiply and lands exactly on clean speech.",
    "Section 2.3: CRM target, equation (5).",
    function (g) {
      TX(g, 60, 132, "One cell is enough to see the problem", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var src = box(g, 330, 158, 300, 42, "noisy cell  Y = 3 + 4j   (|Y| = 5)", C.blue, 13);
      var a1 = box(g, 90, 240, 360, 46, "magnitude mask: 5 → 1, keep phase 53°", C.red, 12.5);
      var a2 = box(g, 90, 316, 360, 46, "result  1·e^(j53°)  — wrong phase", C.red, 12.5);
      var b1 = box(g, 520, 240, 360, 46, "CRM mask  M = 0.12 − 0.16j", C.teal, 12.5);
      var b2 = box(g, 520, 316, 360, 46, "M·Y = 1 + 0j  = clean S, exactly", C.teal, 12.5);
      var ar1 = arrow(g, 400, 200, 270, 236, C.red);
      var ar2 = arrow(g, 270, 286, 270, 312, C.red);
      var ar3 = arrow(g, 560, 200, 700, 236, C.teal);
      var ar4 = arrow(g, 700, 286, 700, 312, C.teal);
      var note = TX(g, 60, 420, "Complex multiply = rotate + scale at once. Magnitude-only masks keep the noisy phase — wrong under strong noise.", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          show(src, ease(clamp(t / 0.12, 0, 1)));
          var e1 = ease(clamp((t - 0.18) / 0.14, 0, 1));
          show(a1, e1); show(a2, ease(clamp((t - 0.30) / 0.14, 0, 1)));
          show(ar1, e1); show(ar2, ease(clamp((t - 0.30) / 0.14, 0, 1)));
          var e2 = ease(clamp((t - 0.46) / 0.14, 0, 1));
          show(b1, e2); show(b2, ease(clamp((t - 0.58) / 0.14, 0, 1)));
          show(ar3, e2); show(ar4, ease(clamp((t - 0.58) / 0.14, 0, 1)));
          show([note], ease(clamp((t - 0.74) / 0.16, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — complex convolution ============ */
  step("Complex convolution (Eq. 1): one complex filter W = Wr + jWi splits into four real convolutions wired exactly like a complex product. Complex batch norm and a real PReLU follow, so every layer rotates and scales each cell as one complex number.",
    "Section 2.2: complex Conv2d, equation (1).",
    function (g) {
      TX(g, 60, 132, "Complex convolution = four real convs, one complex multiply", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 60, 156, "complex filter W = Wr + jWi acting on complex input X = Xr + jXi:", { "font-size": 13, fill: C.dim });
      var c1 = box(g, 80, 176, 190, 40, "Xr * Wr", C.orange, 13);
      var c2 = box(g, 80, 232, 190, 40, "−Xi * Wi", C.orange, 13);
      var c3 = box(g, 80, 300, 190, 40, "Xr * Wi", C.blue, 13);
      var c4 = box(g, 80, 356, 190, 40, "Xi * Wr", C.blue, 13);
      var s1 = box(g, 360, 196, 220, 46, "real part:  Xr*Wr − Xi*Wi", C.orange, 12.5);
      var s2 = box(g, 360, 316, 220, 46, "imag part:  Xr*Wi + Xi*Wr", C.blue, 12.5);
      var fo = box(g, 680, 252, 220, 50, "Fout = Re + j·Im", C.teal, 14);
      var a1 = arrow(g, 270, 196, 356, 214, C.orange);
      var a2 = arrow(g, 270, 252, 356, 226, C.orange);
      var a3 = arrow(g, 270, 320, 356, 334, C.blue);
      var a4 = arrow(g, 270, 376, 356, 344, C.blue);
      var a5 = arrow(g, 580, 219, 676, 268, C.teal);
      var a6 = arrow(g, 580, 339, 676, 286, C.teal);
      var note = TX(g, 60, 440, "Fout = (Xr*Wr − Xi*Wi) + j(Xr*Wi + Xi*Wr) — the network never has to relearn this algebra.", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var e0 = ease(clamp(t / 0.10, 0, 1));
          show([c1, c2, c3, c4], e0);
          var e1 = ease(clamp((t - 0.22) / 0.14, 0, 1));
          show(s1, e1); show(a1, e1); show(a2, e1);
          var e2 = ease(clamp((t - 0.38) / 0.14, 0, 1));
          show(s2, e2); show(a3, e2); show(a4, e2);
          var e3 = ease(clamp((t - 0.56) / 0.16, 0, 1));
          show(fo, e3); show(a5, e3); show(a6, e3);
          show([note], ease(clamp((t - 0.76) / 0.16, 0, 1)));
        }
      };
    });

  /* ============ scene 3 — complex LSTM bottleneck ============ */
  step("The CRN bottleneck gets the same treatment (Eqs. 2-4): a real LSTM and an imaginary LSTM each see both inputs, and four streams are recombined with complex-multiply signs, so temporal context stays phase-sensitive.",
    "Section 2.2: complex LSTM, equations (2)-(4).",
    function (g) {
      TX(g, 60, 132, "Complex LSTM: the multiply rule, now over time", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var xr = box(g, 70, 190, 130, 42, "Xr", C.orange, 14);
      var xi = box(g, 70, 300, 130, 42, "Xi", C.blue, 14);
      var lr = box(g, 300, 170, 190, 46, "LSTM_r  (real)", C.orange, 13);
      var li = box(g, 300, 316, 190, 46, "LSTM_i  (imag)", C.blue, 13);
      var frr = TX(g, 540, 176, "Frr", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 });
      var fri = TX(g, 540, 226, "Fri", { "font-size": 13, "font-weight": 700, fill: C.orange, opacity: 0 });
      var fir = TX(g, 540, 322, "Fir", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
      var fii = TX(g, 540, 372, "Fii", { "font-size": 13, "font-weight": 700, fill: C.blue, opacity: 0 });
      var fo = box(g, 640, 240, 260, 54, "Fout = (Frr − Fii) + j(Fri + Fir)", C.teal, 12.5);
      var a1 = arrow(g, 200, 205, 296, 190, C.orange);
      var a2 = arrow(g, 200, 320, 296, 336, C.blue);
      var a3 = arrow(g, 200, 212, 296, 200, C.blue);
      var a4 = arrow(g, 200, 312, 296, 330, C.orange);
      var a5 = arrow(g, 490, 190, 636, 252, C.teal);
      var a6 = arrow(g, 490, 216, 636, 258, C.teal);
      var a7 = arrow(g, 490, 336, 636, 282, C.teal);
      var a8 = arrow(g, 490, 362, 636, 288, C.teal);
      var note = TX(g, 60, 440, "Base DCCRN: two 256-unit real LSTMs. DCCRN-CL: complex LSTM, 128 units on each part — best WSJ0 PESQ.", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var e0 = ease(clamp(t / 0.10, 0, 1));
          show([xr, xi], e0);
          var e1 = ease(clamp((t - 0.16) / 0.14, 0, 1));
          show([lr, li], e1); show([a1, a2, a3, a4], e1);
          var e2 = ease(clamp((t - 0.36) / 0.16, 0, 1));
          show([frr, fri, fir, fii], e2);
          var e3 = ease(clamp((t - 0.58) / 0.18, 0, 1));
          show(fo, e3); show([a5, a6, a7, a8], e3);
          show([note], ease(clamp((t - 0.80) / 0.14, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — three resynthesis patterns ============ */
  step("The mask can be applied three ways (Eqs. 7-9). DCCRN-R ignores cross terms, DCCRN-C does the full complex product, DCCRN-E works in polar form with a tanh-bounded magnitude — the listening-safe choice for the real-time track.",
    "Section 2.3: equations (7)-(9).",
    function (g) {
      TX(g, 60, 132, "Three ways to turn the mask into speech", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var r1 = box(g, 60, 164, 170, 44, "DCCRN-R", C.dim, 13);
      var t1 = TX(g, 250, 192, "S~ = (Yr·Mr) + j(Yi·Mi)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n1 = TX(g, 620, 192, "no cross terms", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var r2 = box(g, 60, 234, 170, 44, "DCCRN-C", C.blue, 13);
      var t2 = TX(g, 250, 262, "S~ = (YrMr − YiMi) + j(YrMi + YiMr)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 620, 262, "full complex product", { "font-size": 12.5, fill: C.dim, opacity: 0 });
      var r3 = box(g, 60, 304, 170, 44, "DCCRN-E", C.teal, 13);
      var t3 = TX(g, 250, 332, "S~ = Ymag·Mmag·exp(j(Yph + Mph))", { "font-size": 15, fill: C.sub, opacity: 0 });
      var n3 = TX(g, 620, 332, "polar, tanh in [0,1]", { "font-size": 12.5, fill: C.teal, opacity: 0 });
      var note = TX(g, 60, 420, "DCCRN-CL (complex LSTM) had the best PESQ but over-suppressed some clips; DCCRN-E won the real-time track,", { "font-size": 13, fill: C.sub });
      var note2 = TX(g, 60, 442, "and DCCRN-E-Aug (more room impulse responses in training) was sent to the non-real-time track.", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          var e1 = ease(clamp((t - 0.06) / 0.14, 0, 1));
          show(r1, e1); show([t1, n1], e1);
          var e2 = ease(clamp((t - 0.26) / 0.14, 0, 1));
          show(r2, e2); show([t2, n2], e2);
          var e3 = ease(clamp((t - 0.46) / 0.14, 0, 1));
          show(r3, e3); show([t3, n3], e3);
          var e4 = ease(clamp((t - 0.70) / 0.18, 0, 1));
          show([note, note2], e4);
        }
      };
    });

  /* ============ scene 5 — Table 1: small but sharp ============ */
  step("Table 1, average PESQ on simulated WSJ0: every DCCRN beats the 9.6M LSTM and 6.1M CRN with 3.7M parameters, and DCCRN-CL (3.498) matches DCUNET (3.500) whose compute is almost six times higher.",
    "Table 1: PESQ on the simulated WSJ0 dataset.",
    function (g) {
      TX(g, 60, 132, "Average PESQ on WSJ0 (Table 1), higher is better", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "LSTM  9.6M", v: 3.326, c: C.dim },
        { n: "CRN  6.1M", v: 3.329, c: C.dim },
        { n: "DCCRN-C  3.7M", v: 3.409, c: C.blue },
        { n: "DCCRN-R  3.7M", v: 3.424, c: C.blue },
        { n: "DCCRN-E  3.7M", v: 3.433, c: C.blue },
        { n: "DCCRN-CL  3.7M", v: 3.498, c: C.teal },
        { n: "DCUNET  3.6M", v: 3.500, c: C.orange }
      ];
      function X(v) { return 280 + (v - 3.30) / 0.22 * 560; }
      S("path", { d: "M280 142 L280 384", stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        var y = 148 + i * 32;
        var col = rows[i].c;
        TX(g, 272, y + 14, rows[i].n, { "font-size": 12, fill: col === C.dim ? C.sub : col, "text-anchor": "end" });
        var r = S("rect", { x: 280, y: y, width: 0.001, height: 20, rx: 3, fill: col, opacity: 0 }, g);
        var lb = TX(g, X(rows[i].v) + 8, y + 14, rows[i].v.toFixed(3), { "font-size": 11.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, opacity: 0 });
        bars.push({ r: r, lb: lb, w: X(rows[i].v) - 280 });
      }
      var note = TX(g, 60, 398, "Complex arithmetic at 3.7M parameters beats magnitude mapping at 6-10M; DCCRN-CL ≈ DCUNET at ~6× less compute.", { "font-size": 13, fill: C.sub });
      var counters = makeCounters(g, [
        { x: 160, c: C.teal, label: "DCCRN-CL avg PESQ" },
        { x: 480, c: C.teal, label: "parameters" },
        { x: 800, c: C.orange, label: "DCUNET compute ratio" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var b = bars[i];
            var e = ease(clamp((t - 0.04 - i * 0.05) / 0.26, 0, 1));
            b.r.setAttribute("opacity", 0.9);
            b.r.setAttribute("width", Math.max(b.w * e, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.28 - i * 0.04) / 0.10, 0, 1)));
          }
          show([note], ease(clamp((t - 0.62) / 0.14, 0, 1)));
          var ec = ease(clamp((t - 0.74) / 0.12, 0, 1));
          counters.set(["3.498", "3.7M", "~6×"]);
          counters.hide(ec);
        }
      };
    });

  /* ============ scene 6 — headline: DNS 2020 MOS ============ */
  step("DNS challenge blind test, P.808 MOS (Table 3). In the real-time track DCCRN-E averages 3.42 with 4.00 on non-reverb speech — first place — at 3.7M parameters and 3.12 ms per frame on a laptop CPU.",
    "Table 3: MOS on the DNS challenge blind test set.",
    function (g) {
      TX(g, 60, 132, "DNS 2020 blind test, average MOS (Table 3), track 1", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var rows = [
        { n: "Noisy", v: 2.85, c: C.dim },
        { n: "NSNet  1.3M", v: 3.03, c: C.dim },
        { n: "Team 17", v: 3.34, c: C.blue },
        { n: "Team 9", v: 3.39, c: C.blue },
        { n: "DCCRN-E  3.7M", v: 3.42, c: C.teal }
      ];
      function X(v) { return 300 + (v - 2.8) / 0.6 * 560; }
      S("path", { d: "M300 146 L300 320", stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], i;
      for (i = 0; i <= 6; i++) {
        S("line", { x1: 300 + i * 93.3, y1: 320, x2: 300 + i * 93.3, y2: 326, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 300 + i * 93.3, 342, (2.8 + i / 10).toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      for (i = 0; i < rows.length; i++) {
        var y = 150 + i * 34;
        var col = rows[i].c;
        TX(g, 292, y + 16, rows[i].n, { "font-size": 12.5, fill: col === C.dim ? C.sub : col, "text-anchor": "end" });
        var r = S("rect", { x: 300, y: y, width: 0.001, height: 22, rx: 3, fill: col, opacity: 0 }, g);
        var lb = TX(g, X(rows[i].v) + 8, y + 16, rows[i].v.toFixed(2), { "font-size": 11.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, opacity: 0 });
        bars.push({ r: r, lb: lb, w: X(rows[i].v) - 300 });
      }
      var strip = box(g, 120, 368, 760, 32, "First place, real-time track: DCCRN-E — 3.42 avg MOS, 4.00 on non-reverb speech.", C.teal, 12.5);
      var counters = makeCounters(g, [
        { x: 160, c: C.teal, label: "avg MOS, track 1 (Table 3)" },
        { x: 480, c: C.teal, label: "real-time track rank" },
        { x: 780, c: C.blue, label: "per frame, i5-8250U" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var b = bars[i];
            var e = ease(clamp((t - 0.04 - i * 0.06) / 0.30, 0, 1));
            b.r.setAttribute("opacity", 0.9);
            b.r.setAttribute("width", Math.max(b.w * e, 0.001));
            b.lb.setAttribute("opacity", ease(clamp((t - 0.30 - i * 0.05) / 0.12, 0, 1)));
          }
          var es = ease(clamp((t - 0.62) / 0.14, 0, 1));
          show(strip, es);
          var ec = ease(clamp((t - 0.74) / 0.12, 0, 1));
          counters.set(["3.42", "1st", "3.12 ms"]);
          counters.hide(ec);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DCCRN: complex-valued speech enhancement", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Complex convolutions + complex LSTMs on a CRM target won the DNS 2020 real-time track.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();