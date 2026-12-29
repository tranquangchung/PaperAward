/* Efficient Low-rank Multimodal Fusion (LMF) — animated explainer.
 * Zhun Liu, Ying Shen, ... Louis-Philippe Morency — ACL 2018.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/libero-neurips2023.js.
 * Usage: <script src="assets/anim/low-rank-multimodal-fusion-acl2018.js"></script>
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2]];
    p.push([x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)]);
    p.push([x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]);
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }

  /* rounded card */
  function CARD(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131a22", stroke: color || C.line, "stroke-width": 1.5 }, g);
  }

  /* horizontal bar growing left to right */
  function BAR(g, x, y, wMax, h, color) {
    var r = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: color }, g);
    return {
      set: function (frac) { r.setAttribute("width", Math.max(0, wMax * frac).toFixed(1)); },
      el: r
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: three encoders, three vectors ---- */
  step(
    "Step 1: each modality gets its own encoder — an LSTM for words, feed-forward nets for acoustics and visuals — producing one compact vector each.",
    "Step 1 of 6 — encode each modality",
    function (g) {
      var rows = [
        { y: 130, inp: "Words (GloVe 300-d)", enc: "LSTM", z: "z1  (32-d + 1)", col: C.blue },
        { y: 230, inp: "COVAREP acoustics", enc: "2-layer FFN", z: "z2  (32-d + 1)", col: C.orange },
        { y: 330, inp: "Facet visuals", enc: "2-layer FFN", z: "z3  (64-d + 1)", col: C.purple }
      ];
      var groups = rows.map(function (r) {
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, 50, r.y, 230, 64, C.line);
        TX(grp, 66, r.y + 27, r.inp, { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(grp, 66, r.y + 50, "raw features per time step", { "font-size": 13, fill: C.dim });
        ARR(grp, 288, r.y + 32, 356, r.y + 32, C.dim, 3);
        CARD(grp, 364, r.y, 170, 64, r.col);
        TX(grp, 380, r.y + 27, r.enc, { "font-size": 16, "font-weight": 700, fill: r.col });
        TX(grp, 380, r.y + 50, "sequence → vector", { "font-size": 13, fill: C.dim });
        ARR(grp, 542, r.y + 32, 610, r.y + 32, C.dim, 3);
        CARD(grp, 618, r.y, 190, 64, C.teal);
        TX(grp, 634, r.y + 27, r.z, { "font-size": 16, "font-weight": 700, fill: C.teal });
        TX(grp, 634, r.y + 50, "trailing 1 appended", { "font-size": 13, fill: C.dim });
        return grp;
      });
      var note = S("g", { opacity: 0 }, g);
      CARD(note, 50, 414, 758, 52, C.line);
      TX(note, 429, 446, "The appended 1 lets the fusion keep unimodal and bimodal terms, not just trimodal ones.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) groups[i].setAttribute("opacity", ph(t, i * 0.2, i * 0.2 + 0.24));
          note.setAttribute("opacity", ph(t, 0.72, 0.95));
        }
      };
    }
  );

  /* ---- Scene 2: the tensor explosion (TFN baseline) ---- */
  step(
    "Step 2: TFN's tensor fusion outer-products the three vectors — 32 x 32 x 64 = 65,536 entries — and learns a weight tensor of the very same shape.",
    "Step 2 of 6 — the outer product explodes",
    function (g) {
      var dims = [
        { x: 70, w: 60, h: 150, t: "32", s: "text" },
        { x: 250, w: 60, h: 150, t: "32", s: "acoustic" },
        { x: 430, w: 60, h: 150, t: "64", s: "visual" }
      ];
      var boxes = dims.map(function (d, i) {
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, d.x, 140, d.w, d.h, C.blue);
        TX(grp, d.x + d.w / 2, 210, d.t, { "font-size": 24, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(grp, d.x + d.w / 2, 128, d.s, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        if (i < 2) TX(grp, d.x + d.w + 34, 220, "x", { "font-size": 26, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
        return grp;
      });
      var arrow1 = ARR(g, 520, 215, 590, 215, C.dim, 3);
      var cube = S("g", { opacity: 0 }, g);
      /* fake 3D cube of the tensor */
      S("rect", { x: 600, y: 150, width: 130, height: 130, fill: "#131a22", stroke: C.red, "stroke-width": 2 }, cube);
      S("path", { d: "M600 150 L640 110 L770 110 L730 150 Z", fill: "#1a2230", stroke: C.red, "stroke-width": 2 }, cube);
      S("path", { d: "M730 150 L770 110 L770 240 L730 280 Z", fill: "#10161e", stroke: C.red, "stroke-width": 2 }, cube);
      TX(cube, 665, 222, "Z", { "font-size": 26, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(cube, 665, 310, "65,536 entries", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      var grow = S("g", { opacity: 0 }, g);
      var steps = [
        { n: "1 modality", w: 30 }, { n: "2 modalities", w: 90 }, { n: "3 modalities", w: 250 }, { n: "4 modalities", w: 380 }
      ];
      TX(grow, 70, 372, "Cost multiplies with every new modality:", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var bars = steps.map(function (s, i) {
        var y = 392 + i * 26;
        TX(grow, 70, y + 14, s.n, { "font-size": 13, fill: C.dim });
        var b = BAR(grow, 220, y, 300, 18, i === 3 ? C.red : C.grey);
        TX(grow, 540, y + 14, ["d1", "d1 x d2", "d1 x d2 x d3 = 65,536", "x d4 — hopeless"][i], { "font-size": 13, fill: i === 3 ? C.red : C.dim });
        return { bar: b, w: [30, 90, 250, 380][i] / 380 };
      });
      var wnote = S("g", { opacity: 0 }, g);
      CARD(wnote, 600, 370, 290, 92, C.red);
      TX(wnote, 745, 402, "Learned weight W: same shape", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(wnote, 745, 430, "~12.5M fusion parameters", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      TX(wnote, 745, 452, "per output unit", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) boxes[i].setAttribute("opacity", ph(t, i * 0.1, i * 0.1 + 0.14));
          arrow1.setAttribute("opacity", ph(t, 0.3, 0.4));
          cube.setAttribute("opacity", ph(t, 0.34, 0.5));
          grow.setAttribute("opacity", ph(t, 0.52, 0.62));
          for (var j = 0; j < 4; j++) bars[j].bar.set(ph(t, 0.54 + j * 0.06, 0.66 + j * 0.06) * bars[j].w);
          wnote.setAttribute("opacity", ph(t, 0.8, 0.95));
        }
      };
    }
  );

  /* ---- Scene 3: low-rank decomposition of W ---- */
  step(
    "Step 3: LMF never learns W freely. It builds W as a sum of r = 4 rank-one pieces, each an outer product of three small per-modality factors.",
    "Step 3 of 6 — low-rank factors",
    function (g) {
      var big = S("g", { opacity: 0 }, g);
      CARD(big, 60, 150, 150, 150, C.red);
      TX(big, 135, 218, "W", { "font-size": 30, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
      TX(big, 135, 246, "order-3 tensor", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(big, 135, 132, "instead of free ...", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var eq = S("g", { opacity: 0 }, g);
      TX(eq, 260, 232, "=", { "font-size": 30, "font-weight": 800, fill: C.sub });
      TX(eq, 300, 200, "r", { "font-size": 13, fill: C.sub });
      TX(eq, 302, 268, "i=1", { "font-size": 13, fill: C.sub });
      TX(eq, 330, 240, "Σ", { "font-size": 40, "font-weight": 700, fill: C.sub });
      var pieces = [];
      for (var i = 0; i < 4; i++) {
        var x = 380 + i * 130;
        var p = S("g", { opacity: 0 }, g);
        CARD(p, x, 160, 110, 110, [C.blue, C.orange, C.purple, C.teal][i]);
        TX(p, x + 55, 200, "w1 x w2 x w3", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(p, x + 55, 226, "piece " + (i + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        TX(p, x + 55, 250, "outer product", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        if (i < 3) TX(p, x + 118, 222, "+", { "font-size": 22, "font-weight": 700, fill: C.sub });
        pieces.push(p);
      }
      var bar = S("g", { opacity: 0 }, g);
      TX(bar, 70, 350, "Fusion parameters (Table 3):", { "font-size": 16, "font-weight": 700, fill: C.sub });
      TX(bar, 220, 380, "TFN", { "font-size": 14, fill: C.dim });
      var b1 = BAR(bar, 290, 366, 560, 20, C.red);
      TX(bar, 220, 414, "LMF r=4", { "font-size": 14, fill: C.dim });
      var b2 = BAR(bar, 290, 400, 560, 20, C.teal);
      var v1 = TX(bar, 290 + 560 + 10, 381, "", { "font-size": 14, "font-weight": 700, fill: C.red });
      var v2 = TX(bar, 290 + 560 + 10, 415, "", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 462, "4 pieces capture what 12.5M free parameters could express — about 11x fewer weights.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          big.setAttribute("opacity", ph(t, 0, 0.14));
          eq.setAttribute("opacity", ph(t, 0.12, 0.24));
          for (var i = 0; i < 4; i++) pieces[i].setAttribute("opacity", ph(t, 0.2 + i * 0.09, 0.32 + i * 0.09));
          bar.setAttribute("opacity", ph(t, 0.58, 0.68));
          b1.set(ph(t, 0.6, 0.76));
          b2.set(ph(t, 0.64, 0.8) * 0.09);
          v1.textContent = ph(t, 0.72, 0.8) > 0.9 ? "~12.5M" : "";
          v2.textContent = ph(t, 0.76, 0.84) > 0.9 ? "~1.1M" : "";
          note.setAttribute("opacity", ph(t, 0.84, 0.96));
        }
      };
    }
  );

  /* ---- Scene 4: the trick — project, then multiply ---- */
  step(
    "Step 4: the distributivity trick (Eq. 6). Project each vector with its own factors first, then multiply the small projections element-wise. The tensor is never built.",
    "Step 4 of 6 — project, then multiply",
    function (g) {
      /* struck-through Z in the background */
      var ghost = S("g", { opacity: 0 }, g);
      CARD(ghost, 355, 108, 250, 44, C.line);
      TX(ghost, 480, 136, "Z (65,536 entries)", { "font-size": 16, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 375, y1: 122, x2: 585, y2: 138, stroke: C.red, "stroke-width": 3 }, ghost);
      var lanes = [
        { y: 180, col: C.blue, z: "z1 (33-d)", u: "u1 = Σi w1(i) z1" },
        { y: 260, col: C.orange, z: "z2 (33-d)", u: "u2 = Σi w2(i) z2" },
        { y: 340, col: C.purple, z: "z3 (65-d)", u: "u3 = Σi w3(i) z3" }
      ];
      var lanesG = lanes.map(function (l, i) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 70, l.y + 34, l.z, { "font-size": 17, "font-weight": 700, fill: l.col });
        ARR(grp, 190, l.y + 28, 260, l.y + 28, C.dim, 3);
        CARD(grp, 268, l.y, 300, 56, l.col);
        TX(grp, 418, l.y + 35, l.u, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(grp, 418, l.y + 74, "r = 4 small projections, no tensor", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        ARR(grp, 576, l.y + 28, 660, 288 + (i - 1) * 0, C.dim, 3);
        return grp;
      });
      var lam = S("g", { opacity: 0 }, g);
      S("circle", { cx: 700, cy: 288, r: 44, fill: "#131a22", stroke: C.teal, "stroke-width": 2.5 }, lam);
      TX(lam, 700, 296, "Λ", { "font-size": 30, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(lam, 700, 360, "element-wise", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(lam, 700, 378, "product", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var out = S("g", { opacity: 0 }, g);
      ARR(out, 748, 288, 816, 288, C.teal, 3);
      CARD(out, 820, 258, 100, 60, C.teal);
      TX(out, 870, 296, "h", { "font-size": 24, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      var eqn = S("g", { opacity: 0 }, g);
      TX(eqn, 480, 452, "h = Λ [ Σi w(i) z ]   —   same math as tensor fusion, linear cost", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          ghost.setAttribute("opacity", ph(t, 0, 0.12));
          for (var i = 0; i < 3; i++) lanesG[i].setAttribute("opacity", ph(t, 0.08 + i * 0.12, 0.22 + i * 0.12));
          lam.setAttribute("opacity", ph(t, 0.5, 0.64));
          out.setAttribute("opacity", ph(t, 0.66, 0.78));
          eqn.setAttribute("opacity", ph(t, 0.8, 0.94));
        }
      };
    }
  );

  /* ---- Scene 5: cost becomes linear ---- */
  step(
    "Step 5: complexity drops from the product of all sizes to r times their sum — linear in the number of modalities. Adding a 4th modality adds a factor set instead of multiplying everything.",
    "Step 5 of 6 — product to sum",
    function (g) {
      var hdr = S("g", { opacity: 0 }, g);
      TX(hdr, 70, 130, "Fusion cost per output unit (3 modalities, 32 / 32 / 64):", { "font-size": 16, "font-weight": 700, fill: C.sub });
      TX(hdr, 250, 170, "TFN:  d_y x (32 x 32 x 64)", { "font-size": 15, fill: C.red });
      TX(hdr, 250, 240, "LMF:  d_y x 4 x (32 + 32 + 64)", { "font-size": 15, fill: C.teal });
      var b1 = BAR(g, 250, 180, 600, 24, C.red);
      var b2 = BAR(g, 250, 250, 600, 24, C.teal);
      var v1 = TX(g, 250, 226, "", { "font-size": 15, "font-weight": 700, fill: C.red });
      var v2 = TX(g, 250, 296, "", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var add = S("g", { opacity: 0 }, g);
      CARD(add, 70, 340, 820, 110, C.line);
      TX(add, 480, 374, "Add a 4th modality of size d4:", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(add, 480, 404, "TFN:  cost x d4        LMF:  cost + r x d4", { "font-size": 17, fill: C.sub, "text-anchor": "middle" });
      TX(add, 480, 432, "New modality = one new set of factors — nothing else changes.", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          hdr.setAttribute("opacity", ph(t, 0, 0.14));
          b1.set(ph(t, 0.1, 0.34));
          v1.textContent = ph(t, 0.3, 0.4) > 0.9 ? "65,536 units" : "";
          b2.set(ph(t, 0.4, 0.62) * 0.03);
          v2.textContent = ph(t, 0.58, 0.68) > 0.9 ? "512 weights" : "";
          add.setAttribute("opacity", ph(t, 0.72, 0.92));
        }
      };
    }
  );

  /* ---- Scene 6: results ---- */
  step(
    "Step 6: results. Rank 4 wins every benchmark while training 3.3x faster — MOSI MAE 0.912 vs TFN's 0.970, and best F1 on all IEMOCAP classes.",
    "Step 6 of 6 — cheaper and better",
    function (g) {
      function panel(x, title, rows, col) {
        var grp = S("g", { opacity: 0 }, g);
        CARD(grp, x, 120, 270, 250, C.line);
        TX(grp, x + 135, 154, title, { "font-size": 17, "font-weight": 800, fill: col, "text-anchor": "middle" });
        var bars = rows.map(function (r, i) {
          var y = 180 + i * 66;
          TX(grp, x + 20, y + 14, r.name, { "font-size": 14, fill: C.sub });
          var b = BAR(grp, x + 20, y + 22, 230, 18, r.tf ? C.grey : col);
          return { bar: b, frac: r.frac, val: TX(grp, x + 20, y + 56, r.val, { "font-size": 13, "font-weight": 700, fill: r.tf ? C.dim : col }) };
        });
        return { grp: grp, bars: bars };
      }
      var p1 = panel(50, "Training speed (IPS)", [
        { name: "TFN", val: "340.74", frac: 0.3, tf: true },
        { name: "LMF r=4", val: "1134.82", frac: 1.0 }
      ], C.teal);
      var p2 = panel(345, "MOSI MAE (lower better)", [
        { name: "TFN", val: "0.970", frac: 0.94, tf: true },
        { name: "LMF r=4", val: "0.912", frac: 0.884 }
      ], C.blue);
      var p3 = panel(640, "Fusion parameters", [
        { name: "TFN", val: "~12.5M", frac: 1.0, tf: true },
        { name: "LMF r=4", val: "~1.1M", frac: 0.09 }
      ], C.orange);
      var panels = [p1, p2, p3];
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 420, "Better accuracy, 11x fewer parameters, 3.3x faster training — Quadro K4200, CMU-MOSI.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(note, 480, 452, "Ranks above 4 grow unstable — r = 4 is the paper's sweet spot.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            panels[i].grp.setAttribute("opacity", ph(t, i * 0.12, i * 0.12 + 0.18));
            var t0 = 0.15 + i * 0.12;
            for (var j = 0; j < 2; j++) panels[i].bars[j].bar.set(ph(t, t0 + j * 0.08, t0 + 0.2 + j * 0.08) * panels[i].bars[j].frac);
          }
          note.setAttribute("opacity", ph(t, 0.66, 0.88));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "Low-rank multimodal fusion: shrink the tensor", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Fuse text, acoustics, and visuals with a sum of small factors instead of one giant outer-product tensor.", { "font-size": 17, fill: C.sub });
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