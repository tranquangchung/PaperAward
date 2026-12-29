/* hts-at-icassp2022 — animated explainer for Chen et al., ICASSP 2022,
 * "HTS-AT: A Hierarchical Token-Semantic Audio Transformer for Sound
 * Classification and Detection" (arXiv 2202.00874).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/dm-image-detection-icassp2023.js.
 * Usage: <script src="assets/anim/hts-at-icassp2022.js"></script>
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

  /* ============ scene 1 — AST is accurate but expensive, and blind to time ============ */
  step("Step 1: AST is accurate but expensive — one flat token sequence, unchanged through every block, global attention over all of it: ~600 GPU-hours and a batch of 12. And its single CLS token says WHAT happened, never WHEN.",
    "Long flat sequence -> quadratic attention -> costly, and blind to event timing",
    function (g) {
      TX(g, 60, 138, "AST: flat sequence, global attention, one label", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* spectrogram */
      S("rect", { x: 60, y: 170, width: 130, height: 150, rx: 6, fill: "#1a2430", stroke: C.line }, g);
      for (var i = 1; i < 5; i++) S("line", { x1: 60, y1: 170 + i * 30, x2: 190, y2: 170 + i * 30, stroke: C.line }, g);
      TX(g, 125, 342, "10 s clip", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 196, y1: 245, x2: 236, y2: 245, stroke: C.dim, "stroke-width": 2 }, g);
      /* flat token strip */
      var toks = [];
      for (i = 0; i < 26; i++) {
        toks.push(S("rect", { x: 242 + i * 16, y: 236, width: 12, height: 18, rx: 2, fill: C.blue, opacity: 0 }, g));
      }
      TX(g, 450, 226, "flat token sequence — length unchanged in every block", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      /* dense attention lines above the strip */
      var lines = S("g", { opacity: 0 }, g);
      var pts = [[250, 210], [330, 205], [420, 212], [520, 204], [600, 211], [660, 207]];
      for (i = 0; i < pts.length; i++) for (var j = i + 2; j < pts.length; j++) {
        S("line", { x1: pts[i][0], y1: pts[i][1], x2: pts[j][0], y2: pts[j][1], stroke: C.red, "stroke-width": 1, opacity: 0.5 }, lines);
      }
      TX(lines, 455, 190, "every token attends to every other", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      /* CLS token */
      S("line", { x1: 676, y1: 245, x2: 716, y2: 245, stroke: C.dim, "stroke-width": 2 }, g);
      var cls = S("g", { opacity: 0 }, g);
      S("circle", { cx: 745, cy: 245, r: 17, fill: "#141a21", stroke: C.orange, "stroke-width": 2 }, cls);
      TX(cls, 745, 250, "CLS", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      TX(cls, 745, 292, "1 clip label,", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(cls, 745, 310, "no times", { "font-size": 13, "text-anchor": "middle", fill: C.red });
      /* cost cards */
      var cards = [
        { x: 60, lab: "parameters", a: "AST  87M", b: "HTS-AT  31M" },
        { x: 350, lab: "training time", a: "AST  ~600 hrs", b: "HTS-AT  ~80 hrs" },
        { x: 640, lab: "batch size", a: "AST  12", b: "HTS-AT  128" }
      ];
      var gs = [];
      for (i = 0; i < 3; i++) {
        var cd = cards[i], gg = S("g", { opacity: 0 }, g);
        S("rect", { x: cd.x, y: 370, width: 260, height: 92, rx: 10, fill: "#141a21", stroke: C.line }, gg);
        TX(gg, cd.x + 130, 396, cd.lab, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        TX(gg, cd.x + 130, 424, cd.a, { "font-size": 15, "text-anchor": "middle", fill: C.red });
        TX(gg, cd.x + 130, 448, cd.b, { "font-size": 15, "text-anchor": "middle", fill: C.teal });
        gs.push(gg);
      }
      return {
        update: function (t) {
          for (var i = 0; i < 26; i++) toks[i].setAttribute("opacity", ease(clamp(t * 3 - i * 0.02, 0, 1)));
          lines.setAttribute("opacity", ease(clamp(t * 2.4 - 0.5, 0, 1)));
          cls.setAttribute("opacity", ease(clamp(t * 2.4 - 0.9, 0, 1)));
          for (i = 0; i < 3; i++) gs[i].setAttribute("opacity", ease(clamp(t * 2.2 - 1.1 - i * 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — patch in window order: time first ============ */
  step("Step 2: spectrogram axes mean different things, so time comes first. The clip is cut into 256-frame windows, patched 4x4 inside each, and tokens are ordered time -> frequency -> window — each moment's frequencies stay adjacent.",
    "Windows w1..w4 of 256 frames; token order: time -> frequency -> window",
    function (g) {
      TX(g, 60, 138, "Patch-Embed: windows of 256 frames first, then 4x4 patches", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* spectrogram body */
      var SX = 60, SY = 165, SW = 560, SH = 190;
      S("rect", { x: SX, y: SY, width: SW, height: SH, rx: 6, fill: "#1a2430", stroke: C.line }, g);
      var i, j;
      for (i = 1; i < 16; i++) S("line", { x1: SX + i * 35, y1: SY, x2: SX + i * 35, y2: SY + SH, stroke: C.line, opacity: 0.7 }, g);
      for (i = 1; i < 8; i++) S("line", { x1: SX, y1: SY + i * 23.75, x2: SX + SW, y2: SY + i * 23.75, stroke: C.line, opacity: 0.7 }, g);
      /* window dividers (dashed) */
      for (i = 1; i < 4; i++) {
        S("line", { x1: SX + i * 140, y1: SY - 6, x2: SX + i * 140, y2: SY + SH + 6, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      }
      for (i = 0; i < 4; i++) TX(g, SX + 70 + i * 140, SY + SH + 26, "w" + (i + 1), { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.orange });
      /* highlight one time column */
      var hl = S("rect", { x: SX + 3 * 35, y: SY, width: 35, height: SH, fill: C.teal, opacity: 0 }, g);
      TX(g, SX + 105 + 3 * 35, SY - 12, "same moment, all frequencies", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      /* right: why — time is the long axis */
      TX(g, 660, 190, "Time is the long", { "font-size": 15, fill: C.sub });
      TX(g, 660, 212, "axis (1024 frames);", { "font-size": 15, fill: C.sub });
      TX(g, 660, 234, "frequency is short", { "font-size": 15, fill: C.sub });
      TX(g, 660, 256, "(64 bins). Windows", { "font-size": 15, fill: C.sub });
      TX(g, 660, 278, "keep attention local", { "font-size": 15, fill: C.sub });
      TX(g, 660, 300, "to one chunk of time.", { "font-size": 15, fill: C.sub });
      /* token order strip */
      var wcols = [C.teal, C.blue, C.purple, C.orange];
      var strip = [];
      for (i = 0; i < 24; i++) {
        strip.push(S("rect", { x: 60 + i * 35, y: 428, width: 30, height: 22, rx: 4, fill: wcols[Math.floor(i / 6)], opacity: 0 }, g));
      }
      TX(g, 480, 420, "token order:  time -> frequency -> window", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      return {
        update: function (t) {
          hl.setAttribute("opacity", 0.25 * ease(clamp(t * 2.2 - 0.6, 0, 1)));
          for (var i = 0; i < 24; i++) strip[i].setAttribute("opacity", ease(clamp(t * 2.4 - 0.9 - i * 0.012, 0, 1)) * 0.9);
        }
      };
    });
  /* ============ scene 3 — window vs global attention ============ */
  step("Step 3: window attention computes scores only inside M×M blocks — the cost bends from quadratic to linear. Alternate groups shift the grid by half a window, so information still crosses window borders over depth.",
    "GA: O(ftD^2 + (ft)^2 D)   vs   WA: O(ftD^2 + M^2 ftD) — the quadratic term falls by ft/M^2",
    function (g) {
      TX(g, 60, 135, "Where the attention scores live", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var i, j;
      function grid(gx, gy, cell, n, fillc, strokec) {
        var cells = [];
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
          cells.push(S("rect", { x: gx + j * cell, y: gy + i * cell, width: cell - 3, height: cell - 3, rx: 2, fill: fillc, stroke: strokec || "none", "stroke-width": 1 }, g));
        }
        return cells;
      }
      /* left: global */
      var GX = 90, GY = 170, CELL = 19, N = 8;
      grid(GX, GY, CELL, N, C.blue);
      var gl = S("g", { opacity: 0 }, g);
      var gp = [[1, 1], [3, 6], [6, 2], [7, 5], [2, 4]];
      for (i = 0; i < gp.length; i++) for (j = i + 1; j < gp.length; j++) {
        S("line", {
          x1: GX + gp[i][1] * CELL + 7, y1: GY + gp[i][0] * CELL + 7,
          x2: GX + gp[j][1] * CELL + 7, y2: GY + gp[j][0] * CELL + 7,
          stroke: C.red, "stroke-width": 1.4, opacity: 0.75
        }, gl);
      }
      TX(g, GX + 76, GY + N * CELL + 26, "global: every pair", { "font-size": 14, "text-anchor": "middle", fill: C.red });
      TX(g, GX + 76, GY + N * CELL + 48, "O(ftD^2 + (ft)^2 D)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      /* middle: windowed */
      var MX = 400;
      grid(MX, GY, CELL, N, C.blue);
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
        S("rect", { x: MX + j * 4 * CELL, y: GY + i * 4 * CELL, width: 4 * CELL - 3, height: 4 * CELL - 3, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      }
      var wl = S("g", { opacity: 0 }, g);
      var wp = [[0, 4], [1, 6], [2, 5], [3, 7], [0, 5], [2, 7]];
      for (i = 0; i < wp.length; i++) {
        S("line", {
          x1: MX + wp[i][1] * CELL + 7, y1: GY + wp[i][0] * CELL + 7,
          x2: MX + wp[(i + 1) % wp.length][1] * CELL + 7, y2: GY + wp[(i + 1) % wp.length][0] * CELL + 7,
          stroke: C.teal, "stroke-width": 1.4, opacity: 0.8
        }, wl);
      }
      TX(g, MX + 76, GY + N * CELL + 26, "windows M x M: only inside", { "font-size": 14, "text-anchor": "middle", fill: C.teal });
      TX(g, MX + 76, GY + N * CELL + 48, "O(ftD^2 + M^2 ftD)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      /* right: shifted windows */
      var RX2 = 700;
      grid(RX2, GY, CELL, N, "#2a3644");
      var sl = S("g", { opacity: 0 }, g);
      for (i = 1; i < 4; i++) {
        S("line", { x1: RX2 + i * 2 * CELL - CELL / 2, y1: GY - CELL / 2, x2: RX2 + i * 2 * CELL - CELL / 2, y2: GY + N * CELL - CELL / 2, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, sl);
        S("line", { x1: RX2 - CELL / 2, y1: GY + i * 2 * CELL - CELL / 2, x2: RX2 + N * CELL - CELL / 2, y2: GY + i * 2 * CELL - CELL / 2, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, sl);
      }
      TX(g, RX2 + 76, GY + N * CELL + 26, "shifted group: borders move,", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      TX(g, RX2 + 76, GY + N * CELL + 48, "context crosses windows", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      var note = TX(g, 480, 420, "For 8x8 windows, the quadratic attention term shrinks by ft/M^2 — linear in the token count.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          gl.setAttribute("opacity", ease(clamp(t * 2.4 - 0.4, 0, 1)));
          wl.setAttribute("opacity", ease(clamp(t * 2.4 - 0.9, 0, 1)));
          sl.setAttribute("opacity", ease(clamp(t * 2.4 - 1.4, 0, 1)));
          note.setAttribute("opacity", ease(clamp(t * 2 - 1.5, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — patch-merge: quarter tokens, double channels ============ */
  step("Step 4: after each group a Patch-Merge layer stitches 2x2 neighbouring tokens into one wider token — the sequence quarters, channels double. Four groups take (T/P × F/P, D) down to (T/8P × F/8P, 8D); memory falls exponentially.",
    "Patch-Merge: quarter the tokens, double the channels — the sequence shrinks 8× over 4 groups",
    function (g) {
      TX(g, 60, 138, "The shrinking sequence: one Patch-Merge per group", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var stages = [
        { x: 70, cells: [8, 4], cw: 16, ch: 16, fill: C.grey, lab: "(T/P × F/P,  D)", grp: "Group 1 · 2 blocks" },
        { x: 280, cells: [4, 2], cw: 26, ch: 26, fill: C.blue, lab: "(T/2P × F/2P,  2D)", grp: "Group 2 · 2 blocks" },
        { x: 490, cells: [2, 1], cw: 38, ch: 38, fill: C.purple, lab: "(T/4P × F/4P,  4D)", grp: "Group 3 · 6 blocks" },
        { x: 690, cells: [1, 1], cw: 64, ch: 64, fill: C.teal, lab: "(T/8P × F/8P,  8D)", grp: "Group 4 · 2 blocks" }
      ];
      var gs = [], i, j;
      for (i = 0; i < 4; i++) {
        var st = stages[i], gg = S("g", { opacity: 0 }, g);
        var gw = st.cells[0] * (st.cw + 4), gh = st.cells[1] * (st.ch + 4);
        var gy = 300 - gh / 2;
        for (j = 0; j < st.cells[0] * st.cells[1]; j++) {
          var r = Math.floor(j / st.cells[0]), c = j % st.cells[0];
          S("rect", { x: st.x + c * (st.cw + 4), y: gy + r * (st.ch + 4), width: st.cw, height: st.ch, rx: 4, fill: st.fill, opacity: 0.85 }, gg);
        }
        TX(gg, st.x + gw / 2, 190, st.grp, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        TX(gg, st.x + gw / 2, 356, st.lab, { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
        if (i < 3) {
          S("line", { x1: st.x + gw + 12, y1: 300, x2: stages[i + 1].x - 14, y2: 300, stroke: C.teal, "stroke-width": 2 }, gg);
          S("polygon", { points: (stages[i + 1].x - 14) + ",300 " + (stages[i + 1].x - 24) + ",294 " + (stages[i + 1].x - 24) + ",306", fill: C.teal }, gg);
          TX(gg, (st.x + gw + stages[i + 1].x) / 2, 282, "merge", { "font-size": 12, "text-anchor": "middle", fill: C.teal });
        }
        gs.push(gg);
      }
      var n1 = TX(g, 480, 402, "Each merge: tokens ÷ 4, channels × 2 — windows merge too, so later attention covers longer spans.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var n2 = TX(g, 480, 428, "Net effect over 4 groups: tokens reduced 64× (3 merges), GPU memory down exponentially.", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) gs[i].setAttribute("opacity", ease(clamp(t * 2.4 - 0.3 - i * 0.35, 0, 1)));
          n1.setAttribute("opacity", ease(clamp(t * 2.2 - 1.6, 0, 1)));
          n2.setAttribute("opacity", ease(clamp(t * 2.2 - 1.8, 0, 1)));
        }
      };
    });
  /* ============ scene 5 — token-semantic head: a map, not one CLS ============ */
  step("Step 5: the readout. A token-semantic CNN scores every time segment for every class — an event-presence map. Averaging it over time gives the clip label (trained with BCE); its peaks localize events with no time labels anywhere.",
    "Token-semantic module alone: mAP 0.440 -> 0.453;   DESED event-based F1: PANN 35.1 -> HTS-AT 48.4",
    function (g) {
      TX(g, 60, 138, "From tokens to a timeline", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var i, j;
      /* latent tokens */
      for (i = 0; i < 4; i++) for (j = 0; j < 2; j++) {
        S("rect", { x: 70 + j * 26, y: 195 + i * 26, width: 22, height: 22, rx: 3, fill: C.teal, opacity: 0.85 }, g);
      }
      TX(g, 96, 320, "latent tokens", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("line", { x1: 136, y1: 247, x2: 186, y2: 247, stroke: C.dim, "stroke-width": 2 }, g);
      S("polygon", { points: "186,247 176,241 176,253", fill: C.dim }, g);
      /* CNN box */
      var cnn = S("g", { opacity: 0 }, g);
      S("rect", { x: 196, y: 190, width: 190, height: 114, rx: 10, fill: "#141a21", stroke: C.purple, "stroke-width": 2 }, cnn);
      TX(cnn, 291, 222, "Token-semantic CNN", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(cnn, 291, 248, "kernel (3, F/8P)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(cnn, 291, 270, "8D channels -> C classes", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("line", { x1: 392, y1: 247, x2: 406, y2: 247, stroke: C.dim, "stroke-width": 2 }, g);
      S("polygon", { points: "406,247 396,241 396,253", fill: C.dim }, g);
      /* presence map rows */
      var rows = [
        { name: "Dog", col: C.teal, pk: 0.45 },
        { name: "Speech", col: C.blue, pk: 0.15 },
        { name: "Alarm", col: C.orange, pk: 0.75 }
      ];
      var map = S("g", { opacity: 0 }, g);
      for (i = 0; i < 3; i++) {
        var ry = 190 + i * 40;
        TX(map, 470, ry + 18, rows[i].name, { "font-size": 14, "text-anchor": "end", fill: C.ink });
        S("rect", { x: 480, y: ry, width: 330, height: 26, rx: 4, fill: "#1a2430", stroke: C.line }, map);
        var pts = "480," + (ry + 24);
        for (j = 0; j <= 33; j++) {
          var fx = j / 33, d = Math.abs(fx - rows[i].pk);
          var v = Math.exp(-d * d * 90) * 20;
          pts += " " + (480 + j * 10) + "," + (ry + 24 - v);
        }
        pts += " 810," + (ry + 24);
        S("polygon", { points: pts, fill: rows[i].col, opacity: 0.55 }, map);
      }
      TX(map, 645, 320, "event-presence map: class x time", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      /* avg pool */
      var ap = S("g", { opacity: 0 }, g);
      S("line", { x1: 645, y1: 328, x2: 645, y2: 352, stroke: C.dim, "stroke-width": 2 }, ap);
      S("polygon", { points: "645,352 639,342 651,342", fill: C.dim }, ap);
      S("rect", { x: 480, y: 360, width: 330, height: 44, rx: 8, fill: "#141a21", stroke: C.teal, "stroke-width": 2 }, ap);
      TX(ap, 645, 387, "average over time -> (1, C) labels, BCE", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      TX(g, 60, 380, "peaks over time", { "font-size": 14, fill: C.dim });
      TX(g, 60, 400, "= when each", { "font-size": 14, fill: C.dim });
      TX(g, 60, 420, "sound occurs", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          cnn.setAttribute("opacity", ease(clamp(t * 2.6 - 0.4, 0, 1)));
          map.setAttribute("opacity", ease(clamp(t * 2.4 - 0.9, 0, 1)));
          ap.setAttribute("opacity", ease(clamp(t * 2.4 - 1.5, 0, 1)));
        }
      };
    });

  /* ============ scene 6 — headline: best mAP at a third of the parameters ============ */
  step("Step 6: the headline, Table 1. Unpretrained HTS-AT (0.440) already beats unpretrained AST (0.366); with the token-semantic module and Swin-T pretraining it reaches 0.471 — a new best on AudioSet at 31M parameters and ~80 GPU-hours.",
    "31M params, ~80 GPU-hrs, batch 128 — and 0.471 mAP, the best on AudioSet",
    function (g) {
      TX(g, 60, 132, "AudioSet mAP, single models (Table 1)", { "font-size": 19, "font-weight": 700, fill: C.ink });
      var rows = [
        { name: "AST", v: 0.366, c: C.grey },
        { name: "PANN", v: 0.434, c: C.grey },
        { name: "ASTP", v: 0.459, c: C.blue },
        { name: "HTS-AT", v: 0.440, c: C.teal },
        { name: "HTS-AT_HC", v: 0.453, c: C.teal },
        { name: "HTS-AT_HCP", v: 0.471, c: C.teal }
      ];
      var X0 = 250, SC = 1.25, BH = 20, bars = [], i;
      for (i = 0; i < 6; i++) {
        var y = 158 + i * 42;
        TX(g, 236, y + 15, rows[i].name, { "font-size": 14, "text-anchor": "end", fill: C.ink });
        var b = S("rect", { x: X0, y: y, width: 0, height: BH, rx: 3, fill: rows[i].c }, g);
        var vt = TX(g, X0, y + 15, "", { "font-size": 13, "font-weight": 700, fill: rows[i].c === C.grey ? C.sub : rows[i].c });
        bars.push({ b: b, vt: vt, v: rows[i].v, d: i * 0.09 });
      }
      S("line", { x1: X0, y1: 150, x2: X0, y2: 414, stroke: C.line, "stroke-width": 2 }, g);
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "parameters (AST: 87M)" },
        { x: 700, c: C.teal, label: "AudioSet mAP — new best" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) {
            var q = ease(clamp(t * 1.8 - bars[i].d, 0, 1));
            bars[i].b.setAttribute("width", bars[i].v * 1000 * SC * q);
            bars[i].vt.setAttribute("x", X0 + bars[i].v * 1000 * SC * q + 8);
            bars[i].vt.textContent = q > 0.95 ? bars[i].v.toFixed(3) : "";
          }
          var c = ease(clamp(t * 2.2 - 1.2, 0, 1));
          cnt.set([Math.round(31 * c) + "M", (0.471 * c).toFixed(3)]);
          cnt.hide(c > 0 ? 1 : 0);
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
    TX(svg, 40, 54, "The Cheap Audio Transformer", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chen et al., ICASSP 2022 — HTS-AT: can a hierarchical transformer beat AST at a third of the cost?",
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