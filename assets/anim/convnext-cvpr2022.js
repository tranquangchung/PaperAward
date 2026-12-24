/* convnext-cvpr2022 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/swin-iccv2021.js.
 * Usage: <script src="assets/anim/convnext-cvpr2022.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the recipe comes first ============ */
  step("Nothing architectural changes: train the stock ResNet-50 with the ViT recipe.",
    "AdamW lr 4e-3 · 300 epochs (not 90) · Mixup + CutMix + RandAugment · StochDepth + EMA → 76.1 → 78.8 top-1",
    function (g) {
      /* left: stock ResNet-50 bottleneck */
      var parts = ["1×1  C/4", "3×3  C", "1×1  4C"];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: 60, y: 150 + i * 56, width: 130, height: 40, rx: 6, fill: "#1a222c", stroke: C.line }, g);
        TX(g, 125, 176 + i * 56, parts[i], { "font-size": 15, "text-anchor": "middle" });
      }
      S("path", { d: "M45 170 L45 300 M51 292 L45 302 L39 292", stroke: C.dim, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 125, 330, "stock ResNet-50 block", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M205 230 L255 230 M247 224 L257 230 L247 236", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      /* middle: recipe checklist, revealed line by line */
      S("rect", { x: 265, y: 135, width: 330, height: 210, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 285, 168, "the modern training recipe", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var items = ["AdamW, lr 4e-3, cosine, warmup 20 ep", "300 epochs (was 90), batch 4096",
                   "Mixup + CutMix + RandAugment", "StochDepth 0.1 + label smoothing + EMA"];
      var rows = [];
      for (i = 0; i < 4; i++) {
        rows.push(TX(g, 285, 205 + i * 34, "✓  " + items[i], { "font-size": 15, fill: C.teal, opacity: 0 }));
      }
      /* right: accuracy bar grows 76.1 → 78.8 */
      var barOld = S("rect", { x: 640, y: 175, width: 0, height: 34, rx: 5, fill: C.grey }, g);
      TX(g, 640, 165, "SGD, 90 ep", { "font-size": 15, fill: C.dim });
      var barNew = S("rect", { x: 640, y: 245, width: 0, height: 34, rx: 5, fill: C.teal }, g);
      TX(g, 640, 235, "ViT recipe, 300 ep", { "font-size": 15, fill: C.sub });
      var labOld = TX(g, 650, 198, "76.1", { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 });
      var labNew = TX(g, 650, 268, "78.8", { "font-size": 18, "font-weight": 700, fill: C.bg, opacity: 0 });
      var gainTx = TX(g, 640, 330, "+2.7 for free", { "font-size": 17, "font-weight": 700, fill: C.orange, opacity: 0 });
      TX(g, 640, 370, "ImageNet-1K top-1, ~4.5 GFLOPs regime", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "ResNet-50 baseline" },
        { x: 480, c: C.teal, label: "after recipe swap" },
        { x: 780, c: C.orange, label: "free gain" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) rows[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1));
          barOld.setAttribute("width", (76.1 - 74) * 40 * clamp(e * 2, 0, 1));
          labOld.setAttribute("opacity", clamp(e * 2 - 0.5, 0, 1));
          barNew.setAttribute("width", (78.8 - 74) * 40 * clamp(e * 2 - 0.8, 0, 1));
          labNew.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          gainTx.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          ctr.set(["76.1", "78.8", "+2.7"]);
        }
      };
    });

  /* ============ scene 2 — macro design: copy Swin's layout ============ */
  step("Match Swin's macro design: 1:3:9:3 stage widths, deeper middle, patchify stem.",
    "ResNet-50 blocks (3,4,6,3) → ConvNeXt (3,3,9,3); stem 7×7 s2 + maxpool → 4×4 s4 conv · 78.8 → 79.4 → 79.5",
    function (g) {
      var i;
      /* stage silhouettes: 4 columns each, width ∝ C, height ∝ depth */
      var res = [[64, 3], [128, 4], [256, 6], [512, 3]];
      var cnx = [[96, 3], [192, 3], [384, 9], [768, 3]];
      TX(g, 130, 150, "ResNet-50", { "font-size": 17, "text-anchor": "middle", fill: C.sub });
      TX(g, 420, 150, "ConvNeXt (Swin-like)", { "font-size": 17, "text-anchor": "middle", fill: C.purple });
      for (i = 0; i < 4; i++) {
        var w = 14 + res[i][0] / 16, h = 16 * res[i][1];
        S("rect", { x: 60 + i * 38, y: 330 - h, width: w, height: h, rx: 3, fill: C.grey }, g);
        TX(g, 60 + i * 38 + w / 2, 348, String(res[i][0]), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        var w2 = 14 + cnx[i][0] / 16, h2 = 16 * cnx[i][1];
        S("rect", { x: 330 + i * 52, y: 330 - h2, width: w2, height: h2, rx: 3, fill: C.purple }, g);
        TX(g, 330 + i * 52 + w2 / 2, 348, String(cnx[i][0]), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 130, 372, "blocks (3,4,6,3)", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 420, 372, "blocks (3,3,9,3) · ratio 1:3:9:3", { "font-size": 14, "text-anchor": "middle", fill: C.purple });
      S("path", { d: "M510 240 L560 240 M552 234 L562 240 L552 246", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      /* patchify stem */
      S("rect", { x: 580, y: 165, width: 120, height: 120, rx: 6, fill: "#1a222c", stroke: C.line }, g);
      for (i = 1; i < 4; i++) {
        S("line", { x1: 580 + i * 30, y1: 165, x2: 580 + i * 30, y2: 285, stroke: C.dim, "stroke-width": 1 }, g);
        S("line", { x1: 580, y1: 165 + i * 30, x2: 700, y2: 165 + i * 30, stroke: C.dim, "stroke-width": 1 }, g);
      }
      TX(g, 640, 305, "image", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M710 225 L755 225 M747 219 L757 225 L747 231", stroke: C.sub, fill: "none", "stroke-width": 1.5 }, g);
      var cells = [];
      for (i = 0; i < 49; i++)
        cells.push(S("rect", { x: 765 + (i % 7) * 12, y: 195 + Math.floor(i / 7) * 12, width: 10, height: 10, rx: 2, fill: C.purple, opacity: 0 }, g));
      TX(g, 806, 305, "4×4 conv, stride 4", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      TX(g, 580, 360, "no max-pool: one conv is the stem", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.purple, label: "stage ratio" },
        { x: 480, c: C.purple, label: "stem kernel / stride" },
        { x: 780, c: C.teal, label: "top-1 so far" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 49; i++) cells[i].setAttribute("opacity", clamp(e * 53 - 4 - i, 0, 1) * 0.9);
          ctr.set(["1:3:9:3", "4×4 / 4", "79.5"]);
        }
      };
    });

  /* ============ scene 3 — the block becomes MLP-shaped ============ */
  step("The bottleneck inverts: expand ×4, GELU, project back — an MLP with a conv as attention.",
    "ResNeXt bottleneck → depthwise conv + inverted bottleneck (width ×4) → 79.5 → 80.5 → 80.6 at 4.6 GFLOPs",
    function (g) {
      var i;
      /* left: ResNeXt bottleneck */
      var L = [["1×1 conv · C/4", 40], ["3×3 conv · C", 90], ["1×1 conv · 4C", 140]];
      TX(g, 150, 150, "ResNeXt block (ResNet-era)", { "font-size": 17, "text-anchor": "middle", fill: C.sub });
      for (i = 0; i < 3; i++) {
        S("rect", { x: 65, y: 175 + i * 62, width: 170, height: 42, rx: 6, fill: "#1a222c", stroke: C.line }, g);
        TX(g, 150, 201 + i * 62, L[i][0], { "font-size": 15, "text-anchor": "middle" });
      }
      S("path", { d: "M35 195 L35 340 M41 332 L35 342 L29 332", stroke: C.dim, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 150, 390, "compress → mix → expand", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* arrow with morph note */
      S("path", { d: "M290 260 L370 260 M362 254 L372 260 L362 266", stroke: C.orange, fill: "none", "stroke-width": 2 }, g);
      TX(g, 330, 235, "invert", { "font-size": 15, "text-anchor": "middle", fill: C.orange });
      TX(g, 330, 292, "+ 7×7 DW", { "font-size": 15, "text-anchor": "middle", fill: C.orange });
      /* right: ConvNeXt block */
      var R = ["LayerNorm", "DW conv 7×7", "Linear · ×4", "GELU", "Linear · ×1"];
      var cols = [C.purple, C.blue, C.teal, C.red, C.teal];
      TX(g, 590, 150, "ConvNeXt block", { "font-size": 17, "text-anchor": "middle", fill: C.purple });
      var rects = [];
      for (i = 0; i < 5; i++) {
        rects.push(S("rect", { x: 500, y: 170 + i * 44, width: 180, height: 34, rx: 6, fill: "#1a222c", stroke: cols[i], "stroke-width": 1.4 }, g));
        TX(g, 590, 192 + i * 44, R[i], { "font-size": 15, "text-anchor": "middle", fill: i === 3 ? C.red : C.ink });
      }
      S("path", { d: "M470 190 L470 360 M476 352 L470 362 L464 352", stroke: C.purple, fill: "none", "stroke-width": 1.5 }, g);
      TX(g, 740, 200, "one residual,", { "font-size": 16, fill: C.sub });
      TX(g, 740, 224, "one activation —", { "font-size": 16, fill: C.sub });
      TX(g, 740, 248, "exactly a Transformer", { "font-size": 16, fill: C.ink });
      TX(g, 740, 272, "MLP block, with a", { "font-size": 16, fill: C.ink });
      TX(g, 740, 296, "depthwise conv as", { "font-size": 16, fill: C.ink });
      TX(g, 740, 320, "the mixer", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "expansion factor" },
        { x: 480, c: C.blue, label: "depthwise kernel" },
        { x: 780, c: C.teal, label: "top-1 after block surgery" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 5; i++) rects[i].setAttribute("opacity", clamp(e * 6 - i, 0, 1));
          ctr.set(["×4", "7×7", "80.6"]);
        }
      };
    });
  /* ============ scene 4 — big kernels, saturating at 7 ============ */
  step("Depthwise conv up front, then sweep the kernel: gains saturate exactly at 7×7.",
    "79.9 (3×3) → 80.4 (5×5) → 80.6 (7×7), no further gain at 9 or 11 · FLOPs stay ≈4.1–4.3G · 7 = Swin's window size",
    function (g) {
      var i;
      var ks = [3, 5, 7, 9, 11], acc = [79.9, 80.35, 80.57, 80.57, 80.47];
      var base = 350, bars = [], vals = [];
      TX(g, 90, 140, "ImageNet-1K top-1 vs kernel size", { "font-size": 18, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 5; i++) {
        var x = 90 + i * 100, h = (acc[i] - 79.2) * 60;
        bars.push(S("rect", { x: x, y: base, width: 60, height: 0, rx: 5, fill: i === 2 ? C.teal : (acc[i] >= 80.5 ? C.purple : C.grey) }, g));
        vals.push(TX(g, x + 30, base - 10, acc[i].toFixed(1), { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: i === 2 ? C.teal : C.ink, opacity: 0 }));
        TX(g, x + 30, base + 26, ks[i] + "×" + ks[i], { "font-size": 16, "text-anchor": "middle", fill: C.sub });
        /* kernel glyph: square split into ks×ks cells, drawn small */
        var gs = 40, gx = x + 10, gy = 175;
        S("rect", { x: gx, y: gy, width: gs, height: gs, rx: 3, fill: "none", stroke: C.line }, g);
        for (var j = 1; j < ks; j++) {
          S("line", { x1: gx + j * gs / ks, y1: gy, x2: gx + j * gs / ks, y2: gy + gs, stroke: C.dim, "stroke-width": 0.8 }, g);
          S("line", { x1: gx, y1: gy + j * gs / ks, x2: gx + gs, y2: gy + j * gs / ks, stroke: C.dim, "stroke-width": 0.8 }, g);
        }
      }
      S("line", { x1: 70, y1: base, x2: 590, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 630, 200, "Swin's window is ≥ 7×7 —", { "font-size": 17, fill: C.sub });
      TX(g, 630, 226, "ViT patches are 16×16 —", { "font-size": 17, fill: C.sub });
      TX(g, 630, 252, "a 7×7 conv finally matches", { "font-size": 17, fill: C.ink });
      TX(g, 630, 278, "the Transformer's reach.", { "font-size": 17, fill: C.ink });
      TX(g, 630, 330, "Saturation at 7×7 also holds", { "font-size": 15, fill: C.dim });
      TX(g, 630, 352, "in the ResNet-200 regime.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.grey, label: "start: 3×3 kernel" },
        { x: 500, c: C.teal, label: "peak: 7×7 kernel" },
        { x: 760, c: C.purple, label: "gain (FLOPs ≈ same)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 5; i++) {
            var h = (acc[i] - 79.2) * 60 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vals[i].setAttribute("y", base - h - 10);
            vals[i].setAttribute("opacity", clamp(e * 6 - i - 0.5, 0, 1));
          }
          ctr.set(["79.9", "80.6", "+0.7"]);
        }
      };
    });

  /* ============ scene 5 — strip the block down (micro design) ============ */
  step("Micro design: fewer activations, fewer norms, LayerNorm everywhere, separate downsampling.",
    "one GELU +0.7 → 81.3 · fewer norms → 81.4 · BatchNorm → LayerNorm → 81.5 · separate 2×2 s=2 downsampling + LN → 82.0",
    function (g) {
      var i;
      /* left: bloated ResNet-era block vs clean ConvNeXt block */
      TX(g, 150, 145, "ResNet-era block", { "font-size": 16, "text-anchor": "middle", fill: C.sub });
      var old = ["conv+BN+ReLU", "conv+BN", "conv+BN+ReLU", "conv+BN"];
      for (i = 0; i < 4; i++) {
        S("rect", { x: 70, y: 160 + i * 44, width: 160, height: 34, rx: 6, fill: "#1a222c", stroke: C.line }, g);
        TX(g, 150, 182 + i * 44, old[i], { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      }
      TX(g, 150, 356, "2 ReLU · 4 BN per block", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      S("path", { d: "M250 250 L300 250 M292 244 L302 250 L292 256", stroke: C.teal, fill: "none", "stroke-width": 2 }, g);
      TX(g, 420, 145, "ConvNeXt block", { "font-size": 16, "text-anchor": "middle", fill: C.teal });
      var neu = ["LayerNorm", "DW 7×7", "Linear ×4", "GELU", "Linear ×1"];
      for (i = 0; i < 5; i++) {
        S("rect", { x: 340, y: 160 + i * 44, width: 160, height: 34, rx: 6, fill: "#1a222c", stroke: i === 3 ? C.red : C.teal, "stroke-width": 1.3 }, g);
        TX(g, 420, 182 + i * 44, neu[i], { "font-size": 14, "text-anchor": "middle", fill: i === 3 ? C.red : C.ink });
      }
      TX(g, 420, 400, "1 GELU · 1 LN per block", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      /* right: the four micro steps with running accuracy */
      var stepsTxt = [
        ["2 activations → 1 GELU", "81.3", "+0.7"],
        ["fewer norm layers", "81.4", "+0.1"],
        ["BatchNorm → LayerNorm", "81.5", "+0.1"],
        ["separate downsampling", "82.0", "+0.5"]
      ];
      var rows = [], accs = [];
      TX(g, 560, 150, "the final strip-down", { "font-size": 18, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 4; i++) {
        S("rect", { x: 560, y: 172 + i * 56, width: 340, height: 44, rx: 8, fill: "#141b23", stroke: C.line }, g);
        rows.push(TX(g, 578, 200 + i * 56, stepsTxt[i][0], { "font-size": 14, fill: C.sub, opacity: 0 }));
        accs.push(TX(g, 882, 200 + i * 56, "→ " + stepsTxt[i][1] + " (" + stepsTxt[i][2] + ")", { "font-size": 15, "font-weight": 700, "text-anchor": "end", fill: C.teal, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 620, c: C.grey, label: "before micro design" },
        { x: 760, c: C.teal, label: "ConvNeXt-T final" },
        { x: 890, c: C.orange, label: "vs Swin-T" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 4; i++) {
            rows[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1));
            accs[i].setAttribute("opacity", clamp(e * 5 - i - 0.4, 0, 1));
          }
          ctr.set(["80.6", "82.0", "81.3"]);
        }
      };
    });

  /* ============ scene 6 — headline: ConvNeXt vs Swin ============ */
  step("Result: same compute as Swin-T, higher accuracy — and it scales further (XL: 87.8).",
    "ImageNet-1K top-1: ConvNeXt-T/S/B 82.1 / 83.1 / 83.8 vs Swin-T/S/B 81.3 / 83.0 / 83.5 · COCO & ADE20K too",
    function (g) {
      var i;
      var pairs = [["T", 81.3, 82.1], ["S", 83.0, 83.1], ["B", 83.5, 83.8]];
      TX(g, 150, 145, "ImageNet-1K top-1", { "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      var base = 360, bars = [], labs = [];
      for (i = 0; i < 3; i++) {
        var x = 70 + i * 110;
        var h1 = (pairs[i][1] - 80.5) * 30, h2 = (pairs[i][2] - 80.5) * 30;
        bars.push(S("rect", { x: x, y: base, width: 42, height: 0, rx: 4, fill: C.blue }, g));
        bars.push(S("rect", { x: x + 48, y: base, width: 42, height: 0, rx: 4, fill: C.teal }, g));
        labs.push(TX(g, x + 21, base - h1 - 8, pairs[i][1].toFixed(1), { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 }));
        labs.push(TX(g, x + 69, base - h2 - 8, pairs[i][2].toFixed(1), { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 }));
        TX(g, x + 45, base + 26, "ConvNeXt-" + pairs[i][0], { "font-size": 14, "text-anchor": "middle", fill: C.dim });
      }
      S("line", { x1: 55, y1: base, x2: 420, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      S("rect", { x: 80, y: 160, width: 14, height: 14, rx: 3, fill: C.blue }, g);
      TX(g, 102, 172, "Swin", { "font-size": 15, fill: C.sub });
      S("rect", { x: 160, y: 160, width: 14, height: 14, rx: 3, fill: C.teal }, g);
      TX(g, 182, 172, "ConvNeXt", { "font-size": 15, fill: C.ink });
      /* right: downstream transfer */
      TX(g, 500, 150, "it transfers, everywhere", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var down = [
        ["COCO box AP (Cascade, B‡)", "53.0 → 54.0"],
        ["ADE20K mIoU (UperNet, B‡)", "51.7 → 53.1"],
        ["IN-22K pretrain, B (fine-tune)", "85.8 → 86.8"],
        ["ConvNeXt-XL @ 384²", "87.8 top-1"]
      ];
      var rows = [];
      for (i = 0; i < 4; i++) {
        S("rect", { x: 500, y: 172 + i * 52, width: 400, height: 40, rx: 8, fill: "#141b23", stroke: C.line }, g);
        TX(g, 518, 198 + i * 52, down[i][0], { "font-size": 15, fill: C.sub });
        rows.push(TX(g, 882, 198 + i * 52, down[i][1], { "font-size": 16, "font-weight": 700, "text-anchor": "end", fill: i === 3 ? C.orange : C.teal, opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "ConvNeXt-T top-1" },
        { x: 430, c: C.teal, label: "COCO box AP B‡" },
        { x: 700, c: C.orange, label: "ConvNeXt-XL @ 384²" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 3; i++) {
            var h1 = (pairs[i][1] - 80.5) * 30 * clamp(e * 4 - i, 0, 1);
            var h2 = (pairs[i][2] - 80.5) * 30 * clamp(e * 4 - i - 0.2, 0, 1);
            bars[i * 2].setAttribute("height", h1); bars[i * 2].setAttribute("y", base - h1);
            bars[i * 2 + 1].setAttribute("height", h2); bars[i * 2 + 1].setAttribute("y", base - h2);
            labs[i * 2].setAttribute("y", base - h1 - 8);
            labs[i * 2].setAttribute("opacity", clamp(e * 4 - i - 0.5, 0, 1));
            labs[i * 2 + 1].setAttribute("y", base - h2 - 8);
            labs[i * 2 + 1].setAttribute("opacity", clamp(e * 4 - i - 0.5, 0, 1));
          }
          for (i = 0; i < 4; i++) rows[i].setAttribute("opacity", clamp(e * 5 - i, 0, 1));
          ctr.set(["82.1", "54.0", "87.8"]);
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
    TX(svg, 40, 54, "A ConvNet for the 2020s", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ConvNeXt: modernize a ResNet \u2014 recipe, macro design, MLP-like block, 7\u00d77 kernels.", { "font-size": 17, fill: C.sub });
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