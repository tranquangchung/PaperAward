/* timesformer-icml2021 — animated explainer for Bertasius, Wang & Torresani
 * 2021, "Is Space-Time Attention All You Need for Video Understanding?"
 * (ICML 2021). PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/yarn-iclr2024.js.
 * Usage: <script src="assets/anim/timesformer-icml2021.js"></script>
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

  /* a frame with a cols x rows patch grid; returns the cell rects */
  function gridFrame(parent, x, y, w, h, cols, rows) {
    var g = S("g", null, parent), cells = [], i, j, cw = w / cols, rh = h / rows;
    S("rect", { x: x, y: y, width: w, height: h, fill: "#141a21", stroke: C.line, "stroke-width": 1.5 }, g);
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      cells.push(S("rect", {
        x: x + i * cw, y: y + j * rh, width: cw, height: rh,
        fill: "none", stroke: C.line, "stroke-width": 1
      }, g));
    }
    return { g: g, cells: cells, cw: cw, rh: rh };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — clip → space-time patch tokens ============ */
  step("Step 1: a clip becomes tokens. Each frame is cut into 16x16 patches, embedded linearly, and joined with a class token plus space and time positional embeddings - one flat sequence for the Transformer.",
    "8 frames x 196 patches + 1 CLS token = 1569 tokens per 224px clip (ViT-B/16 patching)",
    function (g) {
      /* left: stacked clip frames */
      var i, fs = [];
      for (i = 0; i < 3; i++) {
        fs.push(S("rect", { x: 60, y: 160 + i * 82, width: 130, height: 70, fill: "#141a21", stroke: C.grey, "stroke-width": 1.5 }, g));
      }
      TX(g, 60, 150, "8-frame clip", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 125, 425, "224 x 224 each", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* arrow */
      S("line", { x1: 205, y1: 255, x2: 278, y2: 255, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "278,249 292,255 278,261", fill: C.sub }, g);
      TX(g, 240, 240, "patch", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* middle: one frame with 4x4 grid (16x16 in reality) */
      var fr = gridFrame(g, 300, 150, 210, 210, 4, 4);
      var lit = [];
      for (i = 0; i < 16; i++) {
        lit.push(S("rect", {
          x: 300 + (i % 4) * fr.cw, y: 150 + Math.floor(i / 4) * fr.rh,
          width: fr.cw, height: fr.rh, fill: C.blue, opacity: 0
        }, g));
      }
      TX(g, 405, 388, "16 x 16 patches per frame", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 405, 408, "(196 tokens per frame)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* right: token strip */
      var cls = S("rect", { x: 560, y: 195, width: 20, height: 20, rx: 3, fill: C.teal, opacity: 0 }, g);
      TX(g, 570, 238, "z0 = [CLS]", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var clsTx = g.lastChild;
      var toks = [];
      for (i = 0; i < 12; i++) {
        toks.push(S("rect", { x: 600 + i * 26, y: 195, width: 20, height: 20, rx: 3, fill: C.blue, opacity: 0 }, g));
      }
      var strip = [
        TX(g, 560, 268, "z(1..1568): frame patches", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 560, 292, "+ E_space + E_time", { "font-size": 14, fill: C.sub, opacity: 0 }),
        TX(g, 560, 316, "= one flat token sequence", { "font-size": 14, fill: C.dim, opacity: 0 })
      ];
      return {
        update: function (t) {
          var q = ease(t), i;
          for (i = 0; i < 3; i++) fs[i].setAttribute("opacity", 0.5 + 0.5 * clamp(q * 4 - i * 0.7, 0, 1));
          for (i = 0; i < 16; i++) {
            lit[i].setAttribute("opacity", 0.85 * clamp(q * 24 - i * 1.2, 0, 1));
          }
          cls.setAttribute("opacity", clamp(q * 30 - 18, 0, 1));
          clsTx.setAttribute("opacity", clamp(q * 30 - 18, 0, 1));
          for (i = 0; i < 12; i++) toks[i].setAttribute("opacity", 0.85 * clamp(q * 30 - 19 - i, 0, 1));
          for (i = 0; i < 3; i++) strip[i].setAttribute("opacity", clamp(q * 30 - 22 - i * 2, 0, 1));
        }
      };
    });

  /* ============ scene 2 — three neighborhoods ============ */
  step("Step 2: the design question. Which patches may attend to which? Joint = everything (costly). Spatial = one frame. Temporal = one spot across time. TimeSformer splits attention into the last two.",
    "Joint = NF+1 keys, spatial = N, temporal = F - divided attention needs only N+F+2 comparisons per patch",
    function (g) {
      var FX = 70, FW = 170, FH = 95, FY = [125, 245, 365];
      var frames = [], i;
      for (i = 0; i < 3; i++) frames.push(gridFrame(g, FX, FY[i], FW, FH, 4, 3));
      /* query cell: col 2, row 1 of middle frame */
      var qc = frames[1], qi = 1 * 4 + 2;
      var qRect = S("rect", {
        x: FX + 2 * qc.cw, y: FY[1] + qc.rh, width: qc.cw, height: qc.rh,
        fill: "none", stroke: C.ink, "stroke-width": 2.5
      }, g);
      /* phase overlays */
      var redG = S("g", { opacity: 0 }, g), blueG = S("g", { opacity: 0 }, g), orangeG = S("g", { opacity: 0 }, g);
      var f, c;
      for (f = 0; f < 3; f++) for (c = 0; c < 12; c++) {
        S("rect", { x: FX + (c % 4) * frames[0].cw, y: FY[f] + Math.floor(c / 4) * frames[0].rh, width: frames[0].cw, height: frames[0].rh, fill: C.red, opacity: 0.45 }, redG);
      }
      for (c = 0; c < 12; c++) {
        if (c === qi) continue;
        S("rect", { x: FX + (c % 4) * qc.cw, y: FY[1] + Math.floor(c / 4) * qc.rh, width: qc.cw, height: qc.rh, fill: C.blue, opacity: 0.5 }, blueG);
      }
      for (f = 0; f < 3; f++) {
        if (f === 1) continue;
        S("rect", { x: FX + 2 * qc.cw, y: FY[f] + qc.rh, width: qc.cw, height: qc.rh, fill: C.orange, opacity: 0.6 }, orangeG);
      }
      for (i = 0; i < 3; i++) TX(g, FX, FY[i] - 8, i === 1 ? "frame t (query here)" : "frame " + (i === 0 ? "t-1" : "t+1"), { "font-size": 12, fill: C.dim });
      /* right: three method labels */
      function block(y, col, title, sub) {
        var t1 = TX(g, 320, y, title, { "font-size": 16, "font-weight": 700, fill: col });
        var t2 = TX(g, 320, y + 22, sub, { "font-size": 14, fill: C.dim });
        return [t1, t2];
      }
      var bJ = block(155, C.red, "JOINT (Eq. 5): all NF+1 = 1569 keys", "every patch of every frame - OOM at 448 px or 32 frames");
      var bS = block(225, C.blue, "SPATIAL (Eq. 6): N = 196 keys", "the query frame only");
      var bT = block(295, C.orange, "TEMPORAL (Eq. 6): F = 8 keys", "same location, every frame");
      var bD1 = TX(g, 320, 372, "Divided: temporal pass, then spatial pass", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var bD2 = TX(g, 320, 396, "N+F+2 = 206 comparisons per patch", { "font-size": 15, fill: C.sub });
      var bD3 = TX(g, 320, 420, "...and it scores higher than joint on K400/K600", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          redG.setAttribute("opacity", 1 - ease((t - 0.28) / 0.08));
          blueG.setAttribute("opacity", fade(t, 0.30, 0.36, 0.60, 0.66));
          orangeG.setAttribute("opacity", ease((t - 0.64) / 0.06));
          var oJ = 0.45 + 0.55 * (1 - ease((t - 0.28) / 0.08));
          var oS = 0.45 + 0.55 * fade(t, 0.30, 0.36, 0.60, 0.66);
          var oT = 0.45 + 0.55 * ease((t - 0.64) / 0.06);
          var b, i;
          for (i = 0; i < 2; i++) { bJ[i].setAttribute("opacity", oJ); bS[i].setAttribute("opacity", oS); bT[i].setAttribute("opacity", oT); }
          var oD = ease((t - 0.78) / 0.12);
          bD1.setAttribute("opacity", oD); bD2.setAttribute("opacity", oD); bD3.setAttribute("opacity", oD);
          qRect.setAttribute("stroke", t > 0.64 ? C.orange : (t > 0.30 ? C.blue : C.ink));
        }
      };
    });

  /* ============ scene 3 — temporal pass ============ */
  step("Step 3: the temporal pass. One patch compares itself to its own location in the other frames - a weighted sum over F keys, then a residual. Motion is captured with 8 keys instead of 1569.",
    "Time-first: each patch attends along its own space-time trajectory - Eq. 6 applied over time",
    function (g) {
      var FX = 70, FW = 170, FH = 95, FY = [125, 245, 365];
      var frames = [], i;
      for (i = 0; i < 3; i++) frames.push(gridFrame(g, FX, FY[i], FW, FH, 4, 3));
      var cw = frames[0].cw, rh = frames[0].rh;
      var qx = FX + 2 * cw, cx = qx + cw / 2;
      var qy = [FY[0] + rh, FY[1] + rh, FY[2] + rh];
      var colCells = [], qCell;
      for (i = 0; i < 3; i++) {
        colCells.push(S("rect", { x: qx, y: qy[i], width: cw, height: rh, fill: C.orange, opacity: 0 }, g));
      }
      qCell = colCells[1];
      var w = [0.3, 0.5, 0.2];
      for (i = 0; i < 3; i++) {
        TX(g, qx + cw + 8, qy[i] + rh / 2 + 5, "a=" + w[i].toFixed(1), { "font-size": 13, fill: C.orange, opacity: 0 });
      }
      var wTxs = [];
      /* gather the alpha labels just created */
      var all = g.querySelectorAll("text");
      for (i = all.length - 3; i < all.length; i++) wTxs.push(all[i]);
      /* vertical link through the column */
      var link = S("line", { x1: cx, y1: qy[0] + rh / 2, x2: cx, y2: qy[2] + rh / 2, stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      /* middle: pipeline boxes */
      var BX = 400, BW = 250;
      function box(y, txt, col, fs) {
        var gg = S("g", { opacity: 0 }, g);
        S("rect", { x: BX, y: y, width: BW, height: 46, rx: 8, fill: "#141a21", stroke: col, "stroke-width": 1.5 }, gg);
        TX(gg, BX + BW / 2, y + 28, txt, { "font-size": fs || 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        return gg;
      }
      var boxes = [
        box(140, "temporal attention: F = 8 keys", C.orange),
        box(216, "softmax -> weights alpha", C.orange),
        box(292, "weighted sum of V, + residual", C.orange),
        box(368, "z' time  (Eq. 6)", C.teal)
      ];
      var arrows = [];
      for (i = 0; i < 3; i++) {
        arrows.push(S("line", { x1: BX + BW / 2, y1: 186 + i * 76, x2: BX + BW / 2, y2: 216 + i * 76, stroke: C.sub, "stroke-width": 1.5, opacity: 0 }, g));
      }
      /* arrow from frames to box 1 */
      var feed = S("path", { d: "M 250 290 C 320 290 330 163 398 163", fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
      /* right notes */
      var notes = [
        TX(g, 700, 160, "Same spot, every frame:", { "font-size": 15, fill: C.ink }),
        TX(g, 700, 184, "so the patch attends only", { "font-size": 15, fill: C.sub }),
        TX(g, 700, 208, "to its own trajectory -", { "font-size": 15, fill: C.sub }),
        TX(g, 700, 232, "F = 8 keys, not 1569.", { "font-size": 15, fill: C.orange, "font-weight": 700 }),
        TX(g, 700, 286, "Catches motion,", { "font-size": 14, fill: C.dim }),
        TX(g, 700, 308, "appearance change,", { "font-size": 14, fill: C.dim }),
        TX(g, 700, 330, "and where things go.", { "font-size": 14, fill: C.dim })
      ];
      return {
        update: function (t) {
          var i;
          for (i = 0; i < 3; i++) {
            colCells[i].setAttribute("opacity", 0.65 * clamp(t * 5 - i * 0.5, 0, 1));
            if (wTxs[i]) wTxs[i].setAttribute("opacity", clamp(t * 5 - 1.5 - i * 0.4, 0, 1));
          }
          link.setAttribute("opacity", clamp(t * 4 - 1, 0, 1) * 0.9);
          feed.setAttribute("opacity", clamp(t * 4 - 1.2, 0, 1) * 0.9);
          for (i = 0; i < 4; i++) boxes[i].setAttribute("opacity", clamp(t * 4 - 0.8 - i * 0.5, 0, 1));
          for (i = 0; i < 3; i++) arrows[i].setAttribute("opacity", clamp(t * 4 - 1.1 - i * 0.5, 0, 1));
          for (i = 0; i < 7; i++) notes[i].setAttribute("opacity", clamp(t * 4 - 1.4 - (i > 3 ? 1 : 0) - i * 0.15, 0, 1));
        }
      };
    });

  /* ============ scene 4 — spatial pass + block ============ */
  step("Step 4: the spatial pass finishes the block. The same patch now attends within its own frame (N keys), then residual + MLP + LayerNorm. Twelve such blocks, then the class token is read out.",
    "Divided space-time block = time attn, space attn, MLP - each with residual; distinct Q/K/V per pass",
    function (g) {
      /* left: one frame, query connects within frame */
      var fr = gridFrame(g, 70, 150, 210, 210, 4, 4);
      var qc = 1 * 4 + 2; /* col 2, row 1 */
      var qx = 70 + (qc % 4) * fr.cw + fr.cw / 2, qy = 150 + Math.floor(qc / 4) * fr.rh + fr.rh / 2;
      var lines = [];
      for (var c = 0; c < 16; c++) {
        if (c === qc) continue;
        lines.push(S("line", {
          x1: qx, y1: qy,
          x2: 70 + (c % 4) * fr.cw + fr.cw / 2, y2: 150 + Math.floor(c / 4) * fr.rh + fr.rh / 2,
          stroke: C.blue, "stroke-width": 1.5, opacity: 0
        }, g));
      }
      S("rect", { x: 70 + (qc % 4) * fr.cw, y: 150 + Math.floor(qc / 4) * fr.rh, width: fr.cw, height: fr.rh, fill: C.orange, opacity: 0.7 }, g);
      S("rect", { x: 70 + (qc % 4) * fr.cw, y: 150 + Math.floor(qc / 4) * fr.rh, width: fr.cw, height: fr.rh, fill: "none", stroke: C.ink, "stroke-width": 2 }, g);
      TX(g, 175, 390, "spatial attention - N = 196 keys", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, 175, 410, "(within this frame)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* right: block pipeline */
      var BX = 430, BW = 260;
      var labels = [
        "input z (from temporal pass)", "spatial attention + residual",
        "MLP + residual", "LayerNorm -> next block"
      ];
      var cols = [C.sub, C.blue, C.blue, C.teal];
      var boxes = [], i;
      for (i = 0; i < 4; i++) {
        var gg = S("g", { opacity: 0 }, g);
        S("rect", { x: BX, y: 130 + i * 66, width: BW, height: 46, rx: 8, fill: "#141a21", stroke: cols[i], "stroke-width": 1.5 }, gg);
        TX(gg, BX + BW / 2, 158 + i * 66, labels[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
        boxes.push(gg);
        if (i < 3) S("line", { x1: BX + BW / 2, y1: 176 + i * 66, x2: BX + BW / 2, y2: 196 + i * 66, stroke: C.sub, "stroke-width": 1.5 }, gg);
      }
      TX(g, BX + BW / 2, 420, "x 12 blocks (ViT-B/16), then read [CLS]", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* far-right notes */
      var notes = [
        TX(g, 730, 150, "Block internals:", { "font-size": 15, fill: C.ink, "font-weight": 700 }),
        TX(g, 730, 180, "time pass, space pass,", { "font-size": 14, fill: C.sub }),
        TX(g, 730, 200, "MLP - each with residual", { "font-size": 14, fill: C.sub }),
        TX(g, 730, 230, "Distinct Q/K/V matrices", { "font-size": 14, fill: C.sub }),
        TX(g, 730, 250, "for the time and space passes", { "font-size": 14, fill: C.sub }),
        TX(g, 730, 300, "Space-first variant:", { "font-size": 14, fill: C.teal, "font-weight": 700 }),
        TX(g, 730, 322, "swap the two passes -", { "font-size": 14, fill: C.dim }),
        TX(g, 730, 342, "about 0.5% lower K400,", { "font-size": 14, fill: C.dim }),
        TX(g, 730, 362, "so the paper keeps time-first", { "font-size": 14, fill: C.dim })
      ];
      return {
        update: function (t) {
          var i;
          for (i = 0; i < lines.length; i++) {
            lines[i].setAttribute("opacity", 0.7 * clamp(t * 6 - i * 0.12, 0, 1));
          }
          for (i = 0; i < 4; i++) boxes[i].setAttribute("opacity", clamp(t * 4 - 0.6 - i * 0.45, 0, 1));
          for (i = 0; i < 9; i++) notes[i].setAttribute("opacity", clamp(t * 4 - 1.2 - i * 0.12, 0, 1));
        }
      };
    });

  /* ============ scene 5 — why divided is cheap ============ */
  step("Step 5: the payoff of splitting. Joint attention compares each patch with all 1569 tokens; divided time-then-space needs only 206 - and joint attention runs out of GPU memory on bigger inputs.",
    "Cost: 206 vs 1569 comparisons per patch; joint attention OOMs at 448 px or 32 frames",
    function (g) {
      TX(g, 70, 140, "Attention comparisons per patch - 8 frames @ 224 px", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var X0 = 260, WMAX = 540;
      function barRow(y, label, keys, col, txtIn) {
        TX(g, 70, y + 22, label, { "font-size": 15, fill: C.sub });
        var bar = S("rect", { x: X0, y: y, width: 0, height: 30, rx: 4, fill: col }, g);
        var val = txtIn
          ? TX(g, X0 + WMAX * keys / 1569 - 12, y + 21, "NF+1 = 1569 keys", { "font-size": 14, fill: C.bg, "font-weight": 700, "text-anchor": "end" })
          : TX(g, X0 + WMAX * keys / 1569 + 12, y + 21, "N+F+2 = 206 keys", { "font-size": 14, fill: C.teal, "font-weight": 700 });
        return { bar: bar, val: val, w: WMAX * keys / 1569 };
      }
      var r1 = barRow(170, "Joint (Eq. 5)", 1569, C.red, true);
      var r2 = barRow(240, "Divided (Eq. 6)", 206, C.teal, false);
      var notes = [
        TX(g, 70, 330, "~ 7.6x fewer comparisons per patch - and higher accuracy", { "font-size": 16, fill: C.teal, "font-weight": 700 }),
        TX(g, 70, 362, "Joint attention: GPU memory overflow at 448 px or 32 frames; divided scales gracefully", { "font-size": 15, fill: C.sub }),
        TX(g, 70, 390, "K400 training: TimeSformer 416 V100-h -> 75.8%   vs   SlowFast 3840 h -> 75.6%   vs   I3D 1440 h -> 73.4%", { "font-size": 14, fill: C.dim }),
        TX(g, 70, 416, "Inference on 20K K400 videos: TimeSformer 36 min   vs   SlowFast 14.88 h", { "font-size": 14, fill: C.dim })
      ];
      return {
        update: function (t) {
          var p = ease(clamp(t * 1.5, 0, 1));
          r1.bar.setAttribute("width", r1.w * p);
          r2.bar.setAttribute("width", r2.w * p);
          r1.val.setAttribute("opacity", p);
          r2.val.setAttribute("opacity", p);
          for (var i = 0; i < 4; i++) notes[i].setAttribute("opacity", clamp(t * 3 - 0.9 - i * 0.35, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline result ============ */
  step("Step 6: the headline. TimeSformer-L posts the best top-1 accuracy in the paper's Kinetics tables - 80.7% on K400 and 82.2% on K600 - while needing only 3 spatial crops at inference.",
    "TimeSformer-L: 80.7% K400, 82.2% K600 top-1 - best in Tables 5 & 6, at low inference cost",
    function (g) {
      var X0 = 70;
      function group(x0, title, axisNote, rows, base, span, bw) {
        TX(g, x0, 138, title, { "font-size": 17, "font-weight": 700, fill: C.ink });
        var bars = [], vals = [], i;
        for (i = 0; i < rows.length; i++) {
          var y = 165 + i * 42;
          TX(g, x0, y + 15, rows[i][0], { "font-size": 13, fill: rows[i][2] === C.teal ? C.ink : C.sub });
          bars.push(S("rect", { x: x0 + 180, y: y, width: 0, height: 22, rx: 3, fill: rows[i][2] }, g));
          vals.push(TX(g, x0 + 188, y + 16, "", { "font-size": 14, fill: rows[i][2], "font-weight": 700 }));
        }
        TX(g, x0, 300, axisNote, { "font-size": 12, fill: C.dim });
        return { bars: bars, vals: vals, rows: rows, base: base, span: span, bw: bw, x0: x0 };
      }
      var k4 = group(X0, "Kinetics-400 top-1", "bar length scaled from 79.0",
        [["TimeSformer-L", 80.7, C.teal], ["X3D-XXL", 80.4, C.grey], ["SlowFast-R50", 79.8, C.grey]], 79, 2, 175);
      var k6 = group(520, "Kinetics-600 top-1", "bar length scaled from 81.0",
        [["TimeSformer-L", 82.2, C.teal], ["X3D-XL", 81.9, C.grey], ["SlowFast", 81.8, C.grey]], 81, 2, 175);
      TX(g, 70, 336, "L = 96-frame clips, base = 8. Inference: 3 spatial crops vs 30 views for most rivals.", { "font-size": 15, fill: C.sub });
      TX(g, 70, 362, "All numbers from the paper's Tables 5 & 6 (ImageNet-21K pretraining, video-level val).", { "font-size": 13, fill: C.dim });
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "K400 top-1, TimeSformer-L" },
        { x: 480, c: C.teal, label: "K600 top-1, TimeSformer-L" },
        { x: 720, c: C.blue, label: "inference: 20K K400 videos" }
      ]);
      function fillGroup(gp, p) {
        var i;
        for (i = 0; i < 3; i++) {
          var w = gp.bw * clamp((gp.rows[i][1] - gp.base) / gp.span, 0, 1) * p;
          gp.bars[i].setAttribute("width", w);
          gp.vals[i].setAttribute("x", gp.x0 + 188 + w);
          gp.vals[i].setAttribute("opacity", p);
          if (p > 0.05) gp.vals[i].textContent = (gp.base + (gp.rows[i][1] - gp.base) * p).toFixed(1);
        }
      }
      return {
        update: function (t) {
          var p = ease(clamp((t - 0.1) / 0.65, 0, 1));
          fillGroup(k4, p);
          fillGroup(k6, p);
          cnt.set([
            (77 + 3.7 * p).toFixed(1) + "%",
            (78 + 4.2 * p).toFixed(1) + "%",
            Math.round(888 - 852 * p) + " min"
          ]);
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
    TX(svg, 40, 54, "TimeSformer: Divided Space-Time Attention", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bertasius, Wang & Torresani, ICML 2021 - a ViT for video: one temporal pass, then one spatial pass, per block.",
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