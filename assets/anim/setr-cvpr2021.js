/* setr-cvpr2021 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/lpips-cvpr2018.js and assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/setr-cvpr2021.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* pseudo-random but deterministic: stable per (i, phase) */
  function rnd(i, phase) { return ((i * 37 + phase * 91 + 13) * 2654435761 % 997) / 997; }

  /* ============ scene 1 — patchify: 480×480 → 900 tokens ============ */
  step("SETR reads segmentation like translation: cut the 480×480 image into 16×16 patches, linearly embed each one and add position embeddings — a 900-token sequence, never 691,200 pixels.",
    "Section 3.1: patch size 16 → (480/16)² = 900 tokens; a pixel-flatten encoder would need 3HW = 691,200",
    function (g) {
      TX(g, 60, 146, "One 480×480 image becomes 900 tokens", { "font-size": 18, "font-weight": 700, fill: C.teal });
      /* left: the image, 30×30 patches of 8px cells */
      var ix = 70, iy = 172, imgRows = [];
      for (var r = 0; r < 30; r++) {
        var rowG = S("g", { opacity: 0 }, g);
        for (var c = 0; c < 30; c++) {
          var i = r * 30 + c;
          S("rect", { x: ix + c * 8, y: iy + r * 8, width: 8, height: 8, fill: "hsl(" + Math.round(200 + rnd(i, 4) * 45) + ",28%," + Math.round(26 + rnd(i, 9) * 40) + "%)" }, rowG);
        }
        imgRows.push(rowG);
      }
      var hi = S("rect", { x: ix + 10 * 8 - 2, y: iy + 6 * 8 - 2, width: 12, height: 12, fill: "none", stroke: C.teal, "stroke-width": 2.4, opacity: 0 }, g);
      var hiTx = TX(g, ix + 96, iy + 46, "16×16 patch → one vector z", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      TX(g, ix + 120, iy + 264, "input image (grid = patches)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* arrow image → tokens */
      S("line", { x1: 328, y1: 292, x2: 390, y2: 292, stroke: C.teal, "stroke-width": 2 }, g);
      S("path", { d: "M383 287 L391 292 L383 297 Z", fill: C.teal }, g);
      /* middle: token strip, 45×20 = 900 cells */
      var tx0 = 400, ty0 = 222, tokRows = [];
      for (var tr = 0; tr < 20; tr++) {
        var tRow = S("g", { opacity: 0 }, g);
        for (var tc = 0; tc < 45; tc++) {
          var j = tr * 45 + tc;
          S("rect", { x: tx0 + tc * 7, y: ty0 + tr * 7, width: 6, height: 6, rx: 1, fill: "hsl(" + Math.round(160 + rnd(j, 6) * 30) + ",45%," + Math.round(38 + rnd(j, 11) * 26) + "%)" }, tRow);
        }
        tokRows.push(tRow);
      }
      TX(g, tx0 + 157, ty0 + 168, "900 tokens — the sequence the encoder reads", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* right: two stat boxes */
      S("rect", { x: 726, y: 200, width: 160, height: 84, rx: 10, fill: "#151c24", stroke: C.teal, "stroke-opacity": 0.5, "stroke-width": 1.4 }, g);
      TX(g, 806, 240, "900", { "font-size": 30, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(g, 806, 264, "tokens  (H/16 × W/16)", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      S("rect", { x: 726, y: 306, width: 160, height: 84, rx: 10, fill: "#151c24", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 806, 346, "691,200", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.dim });
      TX(g, 806, 370, "pixels if flattened (3HW)", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      var noteTx = TX(g, 60, 462, "z = W·x + b, then + position embedding — exactly ViT's patch embedding; a flatten encoder cannot train at this length.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var r = 0; r < 30; r++) imgRows[r].setAttribute("opacity", ease(clamp(t * 2.4 - r * 0.045, 0, 1)));
          var hf = clamp((t - 0.55) * 3, 0, 1);
          hi.setAttribute("opacity", hf);
          hiTx.setAttribute("opacity", hf);
          for (var tr2 = 0; tr2 < 20; tr2++) tokRows[tr2].setAttribute("opacity", ease(clamp(t * 2.2 - 0.5 - tr2 * 0.03, 0, 1)));
          noteTx.setAttribute("opacity", clamp(t * 2 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 2 — ViT encoder: global attention, constant width ============ */
  step("The encoder is a plain ViT: 24 transformer layers over those 900 tokens. Every patch attends to every other patch in every layer, and the sequence width never changes — no CNN blocks, no feature pyramid.",
    "Section 3.2: Z₀ = patch embeds + E_pos, then 24 × (multi-head self-attention + MLP); every layer outputs 900 × C",
    function (g) {
      TX(g, 60, 146, "24 layers of global self-attention", { "font-size": 18, "font-weight": 700, fill: C.blue });
      /* token strip 45×20, left */
      var tx0 = 70, ty0 = 200, ctr = [];
      for (var tr = 0; tr < 20; tr++) for (var tc = 0; tc < 45; tc++) {
        var j = tr * 45 + tc;
        S("rect", { x: tx0 + tc * 6.5, y: ty0 + tr * 6.5, width: 5.5, height: 5.5, rx: 1, fill: "hsl(" + Math.round(205 + rnd(j, 5) * 30) + ",40%," + Math.round(34 + rnd(j, 12) * 28) + "%)" }, g);
        ctr.push([tx0 + tc * 6.5 + 2.75, ty0 + tr * 6.5 + 2.75]);
      }
      TX(g, tx0 + 146, ty0 + 154, "900 tokens in", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* attention lines between random token pairs */
      var lines = [], lens = [];
      for (var k = 0; k < 14; k++) {
        var ai = Math.floor(rnd(k, 21) * 899), bi = (ai + 137 + Math.floor(rnd(k, 33) * 500)) % 900;
        var a = ctr[ai], b = ctr[bi];
        var ln = S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.orange, "stroke-width": 1.2, opacity: 0.75 }, g);
        var L = Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
        ln.setAttribute("stroke-dasharray", L);
        ln.setAttribute("stroke-dashoffset", L);
        lines.push(ln); lens.push(L);
      }
      /* input arrow */
      S("line", { x1: 372, y1: 265, x2: 430, y2: 265, stroke: C.teal, "stroke-width": 2 }, g);
      S("path", { d: "M423 260 L431 265 L423 270 Z", fill: C.teal }, g);
      /* encoder box */
      S("rect", { x: 440, y: 180, width: 230, height: 190, rx: 12, fill: "#151c24", stroke: C.blue, "stroke-width": 1.8 }, g);
      TX(g, 555, 214, "Transformer encoder", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(g, 555, 244, "× 24 layers", { "font-size": 15, "font-weight": 700, "text-anchor": "middle", fill: C.blue });
      TX(g, 555, 276, "multi-head self-attention", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 555, 300, "MLP + LayerNorm + residuals", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 555, 336, "width stays 900 × C", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      /* output arrow + Z stack */
      S("line", { x1: 676, y1: 265, x2: 696, y2: 265, stroke: C.teal, "stroke-width": 2 }, g);
      S("path", { d: "M694 260 L702 265 L694 270 Z", fill: C.teal }, g);
      var zNames = ["Z₁", "Z₆", "Z₁₂", "Z₁₈", "Z₂₄"], zG = [];
      for (var zi = 0; zi < 5; zi++) {
        var zg = S("g", { opacity: 0 }, g);
        S("rect", { x: 706, y: 190 + zi * 26, width: 158, height: 20, rx: 4, fill: zi === 0 ? C.grey : C.teal, opacity: 0.85 }, zg);
        TX(g, 785, 205 + zi * 26, zNames[zi] + "  —  900 × C", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: zi === 0 ? C.ink : "#04231c" }, zg);
        zG.push(zg);
      }
      TX(g, 785, 348, "one feature map per layer", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      /* equations */
      var eqTx = TX(g, 60, 420, "Z ← Z + MSA(LN(Z))        Z ← Z + MLP(LN(Z))        × 24", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
      var noteTx = TX(g, 60, 452, "Constant width at every layer — resolution only changes later, in the decoder.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < lines.length; i++) {
            lines[i].setAttribute("stroke-dashoffset", lens[i] * (1 - ease(clamp(t * 1.8 - i * 0.06, 0, 1))));
          }
          for (var z = 0; z < zG.length; z++) zG[z].setAttribute("opacity", ease(clamp(t * 1.8 - 0.4 - z * 0.1, 0, 1)));
          var q = clamp(t * 2 - 1.2, 0, 1);
          eqTx.setAttribute("opacity", q);
          noteTx.setAttribute("opacity", q);
        }
      };
    });

  /* ============ scene 3 — three decoders: Naive / PUP / MLA ============ */
  step("The encoder is identical in all three variants — only the decoder differs: Naive upsamples the final layer once by ×16, PUP recovers resolution through four progressive ×2 steps, MLA fuses all layers top-down.",
    "Fig 1 & 5: same 24-layer encoder — the decoders differ in how resolution is restored",
    function (g) {
      var pxs = [60, 360, 660], cols = [C.blue, C.teal, C.purple], names = ["Naive", "PUP", "MLA"];
      var panels = [];
      for (var p = 0; p < 3; p++) {
        var pg = S("g", { opacity: 0 }, g);
        panels.push(pg);
        S("rect", { x: pxs[p], y: 150, width: 240, height: 286, rx: 12, fill: "none", stroke: cols[p], "stroke-width": 1.4 }, pg);
        TX(pg, pxs[p] + 120, 180, names[p], { "font-size": 19, "font-weight": 800, fill: cols[p], "text-anchor": "middle" });
      }
      var cls = [C.teal, C.blue, C.orange, C.grey];
      /* --- Naive panel --- */
      var pn = panels[0];
      for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) {
        S("rect", { x: 160 + b * 10, y: 208 + a * 10, width: 8, height: 8, rx: 1, fill: C.teal, opacity: 0.85 }, pn);
      }
      S("line", { x1: 180, y1: 258, x2: 180, y2: 292, stroke: C.blue, "stroke-width": 2 }, pn);
      S("path", { d: "M175 287 L180 296 L185 287 Z", fill: C.blue }, pn);
      TX(pn, 192, 281, "×16 bilinear", { "font-size": 12.5, fill: C.sub });
      for (var mi = 0; mi < 8; mi++) for (var mj = 0; mj < 8; mj++) {
        S("rect", { x: 148 + mj * 8, y: 304 + mi * 8, width: 8, height: 8, fill: cls[Math.floor(rnd(mi * 8 + mj, 7) * 4)], opacity: 0.9 }, pn);
      }
      TX(pn, 180, 394, "segmentation mask", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
      TX(pn, 180, 416, "one coarse map, upscaled once", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      /* --- PUP panel --- */
      var pp = panels[1];
      TX(pp, 480, 214, "four ×2 steps", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(pp, 480, 234, "small conv between steps", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      var hs = [16, 40, 68, 100], scL = ["1/16", "1/8", "1/4", "1/1"], pupBars = [];
      for (var i = 0; i < 4; i++) {
        var bx = 388 + i * 54;
        pupBars.push(S("rect", { x: bx, y: 370, width: 36, height: 0, rx: 2, fill: C.teal, opacity: 0.85 }, pp));
        TX(pp, bx + 18, 390, scL[i], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub });
        if (i < 3) TX(pp, bx + 45, 352, "×2", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      }
      TX(pp, 480, 416, "features refined at every scale", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      /* --- MLA panel --- */
      var pm = panels[2];
      var zN = ["Z₆", "Z₁₂", "Z₁₈", "Z₂₄"];
      for (var z = 0; z < 4; z++) {
        S("rect", { x: 690 + z * 50, y: 198, width: 24, height: 24, rx: 3, fill: C.teal, opacity: 0.85 }, pm);
        TX(pm, 702 + z * 50, 240, zN[z], { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      }
      S("line", { x1: 780, y1: 248, x2: 780, y2: 258, stroke: C.purple, "stroke-width": 2 }, pm);
      S("path", { d: "M775 256 L780 265 L785 256 Z", fill: C.purple }, pm);
      S("rect", { x: 680, y: 270, width: 200, height: 44, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 1.2 }, pm);
      TX(pm, 780, 288, "reshape to 2D + conv-conv", { "font-size": 12, "text-anchor": "middle", fill: C.ink });
      TX(pm, 780, 305, "top-down add, concat", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      S("line", { x1: 780, y1: 314, x2: 780, y2: 324, stroke: C.purple, "stroke-width": 2 }, pm);
      S("path", { d: "M775 322 L780 331 L785 322 Z", fill: C.purple }, pm);
      for (var fi = 0; fi < 8; fi++) for (var fj = 0; fj < 8; fj++) {
        S("rect", { x: 744 + fj * 9, y: 336 + fi * 9, width: 9, height: 9, fill: cls[Math.floor(rnd(fi * 8 + fj, 12) * 4)], opacity: 0.9 }, pm);
      }
      TX(pm, 780, 428, "fused mask", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      /* badge */
      var badge = S("g", { opacity: 0 }, g);
      S("rect", { x: 218, y: 452, width: 524, height: 34, rx: 17, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.4 }, badge);
      TX(badge, 480, 474, "Same encoder features — only the decoder differs (Tables 2, 4, 5)", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          for (var p = 0; p < 3; p++) panels[p].setAttribute("opacity", ease(clamp(t * 1.7 - p * 0.22, 0, 1)));
          for (var i = 0; i < 4; i++) {
            var e = ease(clamp(t * 1.7 - 0.2 - i * 0.12, 0, 1));
            pupBars[i].setAttribute("height", hs[i] * e);
            pupBars[i].setAttribute("y", 370 - hs[i] * e);
          }
          badge.setAttribute("opacity", ease(clamp(t * 2 - 1.3, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — Cityscapes: the decoder alone adds ~+4/+5.5 ============ */
  step("On Cityscapes val, swapping the FCN decoder for PUP with the same ViT encoder gives +3.8 mIoU single-scale and +5.5 multi-scale.",
    "Table 6: Cityscapes val mIoU (%) — SETR-FCN vs SETR-PUP (DeiT), 80k iterations",
    function (g) {
      TX(g, 60, 126, "Cityscapes val mIoU (%) — the PUP decoder wins", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var rows = [
        { lab: "SETR-FCN · single-scale", v: 75.52, col: C.blue },
        { lab: "SETR-FCN · multi-scale", v: 76.61, col: C.grey },
        { lab: "SETR-PUP · single-scale", v: 79.34, col: C.teal },
        { lab: "SETR-PUP · multi-scale", v: 82.15, col: C.orange }
      ];
      var x0 = 60, labW = 250, wmax = 470, y0 = 168, rh = 56, bh = 32, max = 82.15;
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh;
        TX(g, x0 + labW - 12, y + bh - 9, rows[i].lab, { "font-size": 14.5, "text-anchor": "end", fill: C.sub });
        bars.push(S("rect", { x: x0 + labW, y: y, width: 0, height: bh, rx: 4, fill: rows[i].col, opacity: 0.85 }, g));
        vals.push(TX(g, x0 + labW, y + bh - 9, "", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      }
      var badge = S("g", { opacity: 0 }, g);
      S("rect", { x: 208, y: 420, width: 544, height: 34, rx: 17, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.4 }, badge);
      TX(badge, 480, 442, "Decoder swap alone: +3.8 (single-scale), +5.5 (multi-scale) mIoU", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.5 - i * 0.09, 0, 1));
            var w = rows[i].v / max * wmax * e;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", x0 + labW + w + 10);
            vals[i].textContent = (rows[i].v * e).toFixed(2);
          }
          badge.setAttribute("opacity", ease(clamp(t * 2 - 1.3, 0, 1)));
        }
      };
    });

  /* ============ scene 5 — ADE20K: transformer decoders dominate ============ */
  step("On ADE20K (150 classes, 20K images) both patch decoders beat the FCN decoder by roughly +7 mIoU; MLA finishes on top at 50.28 multi-scale.",
    "Table 4: ADE20K val mIoU (%) — SETR-FCN / SETR-PUP / SETR-MLA, single- vs multi-scale",
    function (g) {
      TX(g, 60, 126, "ADE20K val mIoU (%) — transformer decoders dominate", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var rows = [
        { lab: "SETR-FCN · single-scale", v: 39.91, col: C.blue },
        { lab: "SETR-FCN · multi-scale", v: 41.40, col: C.grey },
        { lab: "SETR-PUP · single-scale", v: 48.58, col: C.teal },
        { lab: "SETR-PUP · multi-scale", v: 50.09, col: C.teal },
        { lab: "SETR-MLA · single-scale", v: 48.64, col: C.purple },
        { lab: "SETR-MLA · multi-scale", v: 50.28, col: C.orange }
      ];
      var x0 = 60, labW = 250, wmax = 470, y0 = 160, rh = 42, bh = 26, max = 50.28;
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh;
        TX(g, x0 + labW - 12, y + bh - 8, rows[i].lab, { "font-size": 14, "text-anchor": "end", fill: C.sub });
        bars.push(S("rect", { x: x0 + labW, y: y, width: 0, height: bh, rx: 4, fill: rows[i].col, opacity: 0.85 }, g));
        vals.push(TX(g, x0 + labW, y + bh - 8, "", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      }
      var noteTx = TX(g, 60, 448, "FCN tops out near 40 — the patch decoders recover ~+9 mIoU over it.", { "font-size": 14, fill: C.sub, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var e = ease(clamp(t * 1.5 - i * 0.07, 0, 1));
            var w = rows[i].v / max * wmax * e;
            bars[i].setAttribute("width", w);
            vals[i].setAttribute("x", x0 + labW + w + 10);
            vals[i].textContent = (rows[i].v * e).toFixed(2);
          }
          noteTx.setAttribute("opacity", clamp(t * 2 - 1.3, 0, 1));
        }
      };
    });

  /* ============ scene 6 — headline: one recipe, three benchmarks ============ */
  step("One plain ViT beats CNN decoders on three benchmarks",
    "Tables 2, 4, 5: best SETR multi-scale mIoU per benchmark; Tables 2 & 6: random-init vs pretrained (Cityscapes val)",
    function (g) {
      var cards = [
        { x: 60, lab: "Cityscapes val", v: "82.15", col: C.teal, sub: "SETR best, multi-scale" },
        { x: 360, lab: "ADE20K val", v: "50.28", col: C.orange, sub: "SETR-MLA, multi-scale" },
        { x: 660, lab: "Pascal VOC val", v: "55.83", col: C.purple, sub: "SETR-MLA, multi-scale" }
      ];
      var cg = [];
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var gEl = S("g", { opacity: 0 }, g);
        S("rect", { x: c.x, y: 150, width: 240, height: 104, rx: 12, fill: "#151c24", stroke: c.col, "stroke-opacity": 0.5, "stroke-width": 1.4 }, gEl);
        TX(gEl, c.x + 120, 178, c.lab, { "font-size": 13, "text-anchor": "middle", fill: C.sub });
        TX(gEl, c.x + 120, 220, c.v, { "font-size": 34, "font-weight": 800, "text-anchor": "middle", fill: c.col });
        TX(gEl, c.x + 120, 244, c.sub, { "font-size": 11, "text-anchor": "middle", fill: C.dim });
        cg.push(gEl);
      }
      TX(g, 480, 296, "Same recipe everywhere: pretrained ViT encoder + patch decoder", { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      var rows = [
        { lab: "PUP, random init", v: 42.27, col: C.grey },
        { lab: "PUP, pretrained DeiT", v: 79.34, col: C.teal }
      ];
      var x0 = 60, labW = 230, wmax = 470, y0 = 322, rh = 44, bh = 26, max = 79.34;
      var bars = [], vals = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * rh;
        TX(g, x0 + labW - 12, y + bh - 8, rows[i].lab, { "font-size": 14, "text-anchor": "end", fill: C.sub });
        bars.push(S("rect", { x: x0 + labW, y: y, width: 0, height: bh, rx: 4, fill: rows[i].col, opacity: 0.85 }, g));
        vals.push(TX(g, x0 + labW, y + bh - 8, "", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      }
      TX(g, 60, 416, "Cityscapes val, single-scale: pretraining is worth +37 mIoU", { "font-size": 13.5, fill: C.sub });
      var badge = S("g", { opacity: 0 }, g);
      S("rect", { x: 250, y: 442, width: 460, height: 34, rx: 17, fill: C.teal, "fill-opacity": 0.1, stroke: C.teal, "stroke-opacity": 0.4 }, badge);
      TX(badge, 480, 464, "Pretrained ViT + patch decoder — no CNNs anywhere", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
      return {
        update: function (t) {
          for (var i = 0; i < cg.length; i++) cg[i].setAttribute("opacity", ease(clamp(t * 1.7 - i * 0.18, 0, 1)));
          for (var j = 0; j < rows.length; j++) {
            var e = ease(clamp(t * 1.6 - 0.3 - j * 0.14, 0, 1));
            var w = rows[j].v / max * wmax * e;
            bars[j].setAttribute("width", w);
            vals[j].setAttribute("x", x0 + labW + w + 10);
            vals[j].textContent = (rows[j].v * e).toFixed(2);
          }
          badge.setAttribute("opacity", ease(clamp(t * 2 - 1.3, 0, 1)));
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
    TX(svg, 40, 54, "SETR: segmentation as sequence-to-sequence", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Plain ViT encoder + Naive/PUP/MLA decoders — patch tokens replace CNN pyramids.", { "font-size": 17, fill: C.sub });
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