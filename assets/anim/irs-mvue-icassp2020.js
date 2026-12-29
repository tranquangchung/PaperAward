/* assets/anim/irs-mvue-icassp2020.js - animated explainer for
   Optimal Channel Estimation for IRS via MVU + DFT training (ICASSP 2020).
   Engine shared lineage. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/irs-mvue-icassp2020.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* ================= scene 1 — system model ================= */
  step(
    "A transmitter with M antennas talks to a receiver through two routes: a direct link h_d, and a reflection off the IRS whose K passive elements each apply a phase (and attenuation) phi_t. The receiver only ever sees the sum - the cascaded channel - never the two IRS hops alone.",
    "One snapshot: s_t = (h_d + V phi_t) x_t + n_t",
    function (g) {
      var Ax = 130, Ay = 250, Ix = 400, Iy = 150, Bx = 670, By = 250, j;
      S("rect", { x: Ax - 46, y: Ay - 60, width: 92, height: 120, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      for (j = 0; j < 4; j++) dot(g, Ax - 18 + (j % 2) * 36, Ay - 30 + Math.floor(j / 2) * 44, 6, C.blue);
      TX(g, Ax, Ay + 82, "node A", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, Ax, Ay + 102, "M antennas", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: Bx - 40, y: By - 40, width: 80, height: 80, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
      dot(g, Bx, By, 8, C.teal);
      TX(g, Bx, By + 62, "node B", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var els = [], ig = S("g", {}, g);
      S("rect", { x: Ix - 78, y: Iy - 26, width: 156, height: 52, rx: 8, fill: "#1a222c", stroke: C.purple, "stroke-width": 1.5 }, ig);
      for (j = 0; j < 12; j++) els.push(dot(ig, Ix - 66 + j * 12, Iy, 4, C.purple));
      TX(g, Ix, Iy - 40, "IRS: K passive elements", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      TX(g, Ix, Iy + 46, "patterns phi_t", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var d1 = arrow(g, Ax + 50, Ay - 30, Ix - 84, Iy + 8, C.blue);
      var d2 = arrow(g, Ix + 84, Iy + 8, Bx - 46, By - 22, C.blue);
      var d3 = arrow(g, Ax + 40, Ay + 20, Bx - 46, By + 14, C.orange, true);
      TX(g, 250, 180, "G^H", { "font-size": 15, fill: C.blue });
      TX(g, 545, 180, "h", { "font-size": 15, fill: C.blue });
      TX(g, 390, 288, "direct link h_d", { "font-size": 14, fill: C.orange });
      var eq = TX(g, 400, 378, "s_t = (h_d + G^H diag(phi_t) h) x_t + n_t  =  (h_d + V phi_t) x_t + n_t", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var note = TX(g, 400, 398, "V = G^H diag(h): the cascaded channel - the only thing training can learn", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.purple, label: "IRS elements K" },
        { x: 400, c: C.blue, label: "antennas M" },
        { x: 600, c: C.teal, label: "training slots T = K+1" }
      ]);
      ctr.set(["50", "10", "51"]);
      return {
        update: function (t) {
          var e = ease(t), i, o;
          o = clamp(e * 2.4, 0, 1);
          d1[0].setAttribute("opacity", o); d1[1].setAttribute("opacity", o);
          o = clamp(e * 2.4 - 0.5, 0, 1);
          d2[0].setAttribute("opacity", o); d2[1].setAttribute("opacity", o);
          o = clamp(e * 2.4 - 0.9, 0, 1);
          d3[0].setAttribute("opacity", o); d3[1].setAttribute("opacity", o);
          for (i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp(e * 3 - i * 0.06, 0, 1));
          eq.setAttribute("opacity", clamp(e * 2.6 - 1.2, 0, 1));
          note.setAttribute("opacity", clamp(e * 2.6 - 1.6, 0, 1));
        }
      };
    }
  );

  /* ================= scene 2 — on/off probing ================= */
  step(
    "The on/off baseline spends T = K+1 slots: slot 1 switches every element off so the receiver reads h_d, then each remaining slot lights exactly one element to read one reflected link. The reflected link is a difference of two noisy observations, so its variance doubles to 2 sigma^2.",
    "on/off: var(h_d) = sigma^2, var(v_k) = 2 sigma^2",
    function (g) {
      var slots = [], j, k, sx0 = 60, sw = 82, gap = 6;
      TX(g, 400, 128, "T = K + 1 = 51 training slots (8 shown)", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      for (k = 0; k < 8; k++) {
        var sg = S("g", { opacity: 0 }, g);
        slots.push(sg);
        var x = sx0 + k * (sw + gap);
        S("rect", { x: x, y: 150, width: sw, height: 150, rx: 8, fill: "#131a22", stroke: k === 0 ? C.orange : C.line, "stroke-width": 1.5 }, sg);
        TX(sg, x + sw / 2, 172, k === 0 ? "slot 1" : "slot " + (k + 1), { "font-size": 13, "text-anchor": "middle", fill: C.dim });
        for (j = 0; j < 6; j++) {
          var on = k > 0 && j === k - 1;
          dot(sg, x + 18 + (j % 3) * 23, 205 + Math.floor(j / 3) * 26, 7, on ? C.purple : "#2a3440");
        }
        TX(sg, x + sw / 2, 272, k === 0 ? "off -> h_d" : "el " + k + " -> v_" + k, { "font-size": 11, "text-anchor": "middle", fill: k === 0 ? C.orange : C.sub });
        TX(sg, x + sw / 2, 290, k === 0 ? "sigma^2" : "2 sigma^2", { "font-size": 11, "text-anchor": "middle", fill: k === 0 ? C.orange : C.red });
      }
      var n1 = TX(g, 400, 340, "Each reflected link is (k-th observation) minus (all-off observation):", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var n2 = TX(g, 400, 362, "two independent noise draws enter, so the variance doubles.", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var n3 = TX(g, 400, 392, "And any error in h_d leaks into every v_k.", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i, o;
          for (i = 0; i < 8; i++) {
            o = clamp(e * 2.6 - i * 0.18, 0, 1);
            slots[i].setAttribute("opacity", o);
          }
          n1.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          n2.setAttribute("opacity", clamp(e * 2.4 - 1.5, 0, 1));
          n3.setAttribute("opacity", clamp(e * 2.4 - 1.8, 0, 1));
        }
      };
    }
  );

  /* ================= scene 3 — the design goal ================= */
  step(
    "The MVU covariance is sigma^2 (Phi^H Phi)^-1 tensor I_M: it never depends on the true channel. So the training matrix Phi can be designed before any data arrives. Equalizing every link's variance means orthogonal columns of equal norm: Phi^H Phi = alpha I. Larger alpha means smaller variance.",
    "design goal: Phi^H Phi = alpha I, maximize alpha under hardware limits",
    function (g) {
      var R = 6, Cn = 5, x0 = 90, y0 = 150, cw = 34, ch = 34, r, c, cells = [];
      TX(g, x0 + (Cn * cw) / 2, 132, "Phi  (T x (K+1))", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      for (r = 0; r < R; r++) for (c = 0; c < Cn; c++) {
        var fill = c === 0 ? C.orange : (C.bg);
        var cell = S("rect", { x: x0 + c * cw, y: y0 + r * ch, width: cw - 3, height: ch - 3, rx: 4, fill: c === 0 ? "#3a2c1c" : "#1a222c", stroke: c === 0 ? C.orange : C.line, "stroke-width": 1.2, opacity: 0 }, g);
        cells.push({ el: cell, c: c, r: r });
        TX(g, x0 + c * cw + (cw - 3) / 2, y0 + r * ch + 21, c === 0 ? "1" : "phi", { "font-size": 10, "text-anchor": "middle", fill: c === 0 ? C.orange : C.dim });
      }
      var bars = [], bx = 330, by = 300, bw = 26;
      for (c = 0; c < Cn; c++) {
        var bb = S("rect", { x: bx + c * (bw + 14), y: by, width: bw, height: 0, rx: 4, fill: c === 0 ? C.orange : C.teal, opacity: 0 }, g);
        bars.push(bb);
      }
      S("line", { x1: bx - 12, y1: by - 120, x2: bx + Cn * (bw + 14) + 10, y2: by - 120, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      TX(g, bx + 100, by - 130, "cap: alpha <= T", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      TX(g, bx + 100, by + 26, "squared column norms", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var t1 = TX(g, 620, 170, "constraints:", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var t2 = TX(g, 620, 196, "column 1 stays all ones", { "font-size": 14, fill: C.dim });
      var t3 = TX(g, 620, 218, "|phi| <= 1  (passive)", { "font-size": 14, fill: C.dim });
      var t4 = TX(g, 620, 240, "phases from set L", { "font-size": 14, fill: C.dim });
      var t5 = TX(g, 620, 274, "trace bound:", { "font-size": 15, "font-weight": 700, fill: C.sub });
      var t6 = TX(g, 620, 298, "alpha = tr(Phi^H Phi)/(K+1) <= T", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i, o;
          for (i = 0; i < cells.length; i++) {
            o = clamp(e * 2.2 - cells[i].r * 0.12 - cells[i].c * 0.05, 0, 1);
            cells[i].el.setAttribute("opacity", o);
          }
          for (i = 0; i < bars.length; i++) {
            o = clamp(e * 2.2 - 0.6, 0, 1);
            bars[i].setAttribute("opacity", o);
            bars[i].setAttribute("height", 120 * o);
            bars[i].setAttribute("y", by - 120 * o);
          }
          t1.setAttribute("opacity", clamp(e * 2.4 - 0.8, 0, 1));
          t2.setAttribute("opacity", clamp(e * 2.4 - 1.0, 0, 1));
          t3.setAttribute("opacity", clamp(e * 2.4 - 1.2, 0, 1));
          t4.setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          t5.setAttribute("opacity", clamp(e * 2.4 - 1.6, 0, 1));
          t6.setAttribute("opacity", clamp(e * 2.4 - 1.8, 0, 1));
        }
      };
    }
  );

  /* ================= scene 4 — the DFT pattern ================= */
  step(
    "The optimum is a slice of the DFT matrix: entry (t, k) is exp(-j 2 pi (t-1)(k-1)/T), a full cycle of quantized phases across T slots. DFT columns are orthogonal with squared norm T, so Phi^H Phi = T I and alpha = T - the cap is attained with every attenuation at one.",
    "DFT patterns: orthogonal columns, alpha = T = 51, beta = 1",
    function (g) {
      var R = 6, Cn = 4, x0 = 110, y0 = 160, cw = 52, ch = 40, r, c, cells = [], hues = [];
      function phaseColor(ph) {
        var h = ((ph % 360) + 360) % 360;
        return "hsl(" + h + ", 62%, 52%)";
      }
      TX(g, x0 + (Cn * cw) / 2, 138, "columns = phase staircases (hue = phase)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      for (r = 0; r < R; r++) for (c = 0; c < Cn; c++) {
        var deg = c === 0 ? 0 : (360 * r * c) / R;
        var cell = S("rect", { x: x0 + c * cw, y: y0 + r * ch, width: cw - 4, height: ch - 4, rx: 5, fill: phaseColor(deg), stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        cells.push(cell);
      }
      var ok = TX(g, x0 + (Cn * cw) / 2, y0 + R * ch + 30, "inner products between columns: 0", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      var ok2 = TX(g, x0 + (Cn * cw) / 2, y0 + R * ch + 52, "squared norm of each column: T", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      var b1 = TX(g, 560, 180, "Phi^H Phi = T I_(K+1)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var b2 = TX(g, 560, 210, "alpha = T = 51", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var b3 = TX(g, 560, 240, "all beta = 1, phases on the", { "font-size": 14, fill: C.dim });
      var b4 = TX(g, 560, 260, "T-th roots of unity: hardware-legal", { "font-size": 14, fill: C.dim });
      var b5 = TX(g, 560, 292, "row and column permutations", { "font-size": 14, fill: C.dim });
      var b6 = TX(g, 560, 312, "stay equally optimal", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), i, o;
          for (i = 0; i < cells.length; i++) {
            o = clamp(e * 2.4 - (i % R) * 0.1 - Math.floor(i / R) * 0.15, 0, 1);
            cells[i].setAttribute("opacity", o);
          }
          ok.setAttribute("opacity", clamp(e * 2.2 - 0.9, 0, 1));
          ok2.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
          b1.setAttribute("opacity", clamp(e * 2.2 - 0.8, 0, 1));
          b2.setAttribute("opacity", clamp(e * 2.2 - 1.1, 0, 1));
          b3.setAttribute("opacity", clamp(e * 2.2 - 1.4, 0, 1));
          b4.setAttribute("opacity", clamp(e * 2.2 - 1.6, 0, 1));
          b5.setAttribute("opacity", clamp(e * 2.2 - 1.8, 0, 1));
          b6.setAttribute("opacity", clamp(e * 2.2 - 2.0, 0, 1));
        }
      };
    }
  );

  /* ================= scene 5 — variance vs IRS size ================= */
  step(
    "Sweep the surface size K with sigma^2 = 1e-2 and M = 10, T = K+1. On/off error stays pinned at sigma^2 and 2 sigma^2 no matter how big the surface gets. The proposed error falls like 1/(K+1): from about 1e-3 at K = 10 to below 1e-4 at K = 100. Bigger IRS, better estimates.",
    "on/off flat in K; proposed falls as sigma^2 / (K+1)",
    function (g) {
      var x0 = 110, x1 = 700, y0 = 150, y1 = 360, j, N = 40;
      S("line", { x1: x0, y1: y1, x2: x1, y2: y1, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, (x0 + x1) / 2, y1 + 30, "IRS elements K  (10 -> 100)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      TX(g, 60, (y0 + y1) / 2, "MSE", { "font-size": 14, fill: C.sub, transform: "rotate(-90 60 " + ((y0 + y1) / 2) + ")" });
      function KtoX(K) { return x0 + (K - 10) / 90 * (x1 - x0); }
      function varToY(v) { return y1 - (Math.log10(v) + 5) / (-2 + 5) * (y1 - y0); }
      var flat1 = [], flat2 = [], prop = [];
      for (j = 0; j <= N; j++) {
        var K = 10 + j * (90 / N), x = KtoX(K);
        flat1.push(x + "," + varToY(1e-2));
        flat2.push(x + "," + varToY(2e-2));
        prop.push(x + "," + varToY(1e-2 / (K + 1)));
      }
      var p1 = S("polyline", { points: flat2.join(" "), fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      var p2 = S("polyline", { points: flat1.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "7 4" }, g);
      var p3 = S("polyline", { points: prop.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, x1 - 8, varToY(2e-2) - 8, "on/off v_k: 2 sigma^2", { "font-size": 13, "text-anchor": "end", fill: C.red });
      TX(g, x1 - 8, varToY(1e-2) - 8, "on/off h_d: sigma^2", { "font-size": 13, "text-anchor": "end", fill: C.orange });
      TX(g, x0 + 150, varToY(1e-2 / 11) - 10, "proposed: sigma^2/(K+1)", { "font-size": 13, fill: C.teal });
      var n = TX(g, (x0 + x1) / 2, 402, "K = 10: 9.1e-4   ->   K = 100: 9.9e-5  (factor ~100 gain in T)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t);
          p1.setAttribute("opacity", clamp(e * 2, 0, 1));
          p2.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          p3.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          n.setAttribute("opacity", clamp(e * 2.2 - 1.2, 0, 1));
        }
      };
    }
  );

  /* ================= scene 6 — headline: MSE on the CRLB ================= */
  step(
    "Monte Carlo, R = 1000 draws, Rayleigh and correlated Rayleigh channels, K = 50, M = 10, T = 51. Measured MSE lands exactly on the analytic Cramér-Rao lines: the proposed DFT training reaches sigma^2/T for every link, a factor T = 51 below on/off - and the estimator is just M inverse FFTs.",
    "proposed MSE = CRLB = sigma^2 / T  (factor 51 below on/off)",
    function (g) {
      var x0 = 90, y0 = 140, bw = 130, gap = 60, base = 340, SC = 190, j;
      var defs = [
        { x: x0, lab: "on/off h_d", val: "sigma^2", h: SC * 0.62, col: C.orange },
        { x: x0 + bw + gap, lab: "on/off v_1", val: "2 sigma^2", h: SC * 0.82, col: C.red },
        { x: x0 + 2 * (bw + gap), lab: "proposed", val: "sigma^2 / 51", h: SC * 0.16, col: C.teal }
      ];
      S("line", { x1: x0 - 20, y1: base, x2: 720, y2: base, stroke: C.dim, "stroke-width": 1.5 }, g);
      var bars = [], labs = [];
      for (j = 0; j < 3; j++) {
        var d = defs[j];
        var b = S("rect", { x: d.x, y: base, width: bw, height: 0, rx: 6, fill: d.col, opacity: 0.85 }, g);
        bars.push(b);
        var v = TX(g, d.x + bw / 2, base - d.h - 12, d.val, { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: d.col, opacity: 0 });
        labs.push(v);
        TX(g, d.x + bw / 2, base + 26, d.lab, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, 400, 392, "measured MSE (R = 1000, K = 50, M = 10, T = 51) sits on the analytic CRLB", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      var gap1 = TX(g, 640, 200, "factor T = 51", { "font-size": 16, "font-weight": 800, fill: C.teal });
      var gap2 = TX(g, 640, 222, "less noise per link", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "variance per link" },
        { x: 420, c: C.blue, label: "ops to estimate" },
        { x: 640, c: C.purple, label: "Monte Carlo draws" }
      ]);
      ctr.set(["sigma^2 / T", "O(TM log T)", "1000"]);
      return {
        update: function (t) {
          var e = ease(t), i, o;
          for (i = 0; i < 3; i++) {
            o = clamp(e * 2 - i * 0.25, 0, 1);
            bars[i].setAttribute("height", defs[i].h * o);
            bars[i].setAttribute("y", base - defs[i].h * o);
            labs[i].setAttribute("opacity", clamp(e * 2 - i * 0.25 - 0.4, 0, 1));
          }
          gap1.setAttribute("opacity", clamp(e * 2 - 1.0, 0, 1));
          gap2.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "IRS TRAINING PATTERNS: A DFT SLICE HITS THE CRAMER-RAO BOUND", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Orthogonal, equal-norm column patterns make every cascaded-link estimate land on the bound", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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