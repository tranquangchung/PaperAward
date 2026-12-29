/* Branchformer (ICML 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/branchformer-icml2022.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", blueDim: "#2b4a68", orangeDim: "#6b4f22"
  };

  var T = 22; /* subsampled frames shown */

  function box(parent, x, y, w, h, stroke, fill) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: 10,
      fill: fill || "rgba(255,255,255,0.03)", stroke: stroke, "stroke-width": 1.6
    }, parent);
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var ah = 9;
    S("path", {
      d: "M " + x2 + " " + y2 +
         " L " + (x2 - ah * Math.cos(ang - 0.45)) + " " + (y2 - ah * Math.sin(ang - 0.45)) +
         " L " + (x2 - ah * Math.cos(ang + 0.45)) + " " + (y2 - ah * Math.sin(ang + 0.45)) + " Z",
      fill: color || C.dim
    }, parent);
    return ln;
  }
  function framesRow(parent, x0, y, n, pitch, size, color) {
    var out = [], i;
    for (i = 0; i < n; i++)
      out.push(S("rect", { x: x0 + i * pitch, y: y, width: size, height: size, rx: 3, fill: color }, parent));
    return out;
  }
  function dot(parent, color, r) {
    return S("circle", { r: r || 5, fill: color || C.ink, opacity: 0 }, parent);
  }
  function moveDot(d, x1, y1, x2, y2, t) {
    d.setAttribute("cx", lerp(x1, x2, t));
    d.setAttribute("cy", lerp(y1, y2, t));
    d.setAttribute("opacity", t > 0 && t < 1 ? 1 : 0);
  }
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

  /* ============ scene 1 — two parallel branches ============ */
  step("Every block runs two branches in parallel.",
    "Conformer alternates attention and convolution; Branchformer runs them side by side, then merges.",
    function (g) {
      /* input frame stack on the left */
      var inRects = [], r, c;
      for (r = 0; r < 6; r++)
        for (c = 0; c < 4; c++)
          inRects.push(S("rect", { x: 70 + c * 22, y: 190 + r * 22, width: 17, height: 17, rx: 3, fill: C.teal }, g));
      TX(g, 110, 350, "X — T frames", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 110, 372, "after 2 conv subsampling layers", { "text-anchor": "middle", "font-size": 13, fill: C.dim });

      /* branch boxes */
      var bA = box(g, 300, 160, 300, 96, C.blue);
      TX(g, 450, 196, "Attention branch", { "text-anchor": "middle", fill: C.blue, "font-size": 19, "font-weight": 800 });
      TX(g, 450, 222, "global context — every frame sees", { "text-anchor": "middle", "font-size": 14 });
      TX(g, 450, 240, "every other frame (softmax scores)", { "text-anchor": "middle", "font-size": 14 });

      var bM = box(g, 300, 292, 300, 96, C.orange);
      TX(g, 450, 328, "cgMLP branch", { "text-anchor": "middle", fill: C.orange, "font-size": 19, "font-weight": 800 });
      TX(g, 450, 354, "local context — a depthwise conv", { "text-anchor": "middle", "font-size": 14 });
      TX(g, 450, 372, "(kernel 31) + gated split unit", { "text-anchor": "middle", "font-size": 14 });

      /* output on the right */
      var outRects = framesRow(g, 700, 240, 9, 22, 17, C.teal);
      TX(g, 798, 300, "merged Y", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });

      /* arrows */
      arrow(g, 165, 250, 295, 208, C.blue);
      arrow(g, 165, 258, 295, 340, C.orange);
      arrow(g, 605, 208, 690, 246, C.teal);
      arrow(g, 605, 340, 690, 258, C.teal);
      var d1 = dot(g, C.blue), d2 = dot(g, C.orange), d3 = dot(g, C.teal), d4 = dot(g, C.teal);

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "parameters (45.4M)" },
        { x: 480, c: C.blue, label: "encoder blocks (24)" },
        { x: 760, c: C.orange, label: "parallel branches per block" }
      ]);

      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < inRects.length; i++)
            inRects[i].setAttribute("opacity", clamp(e * 3 - i / inRects.length, 0, 1));
          bA.setAttribute("opacity", clamp(e * 2.2 - 0.4, 0, 1));
          bM.setAttribute("opacity", clamp(e * 2.2 - 0.9, 0, 1));
          for (i = 0; i < outRects.length; i++)
            outRects[i].setAttribute("opacity", clamp(e * 2.4 - 1.4, 0, 1));
          moveDot(d1, 165, 250, 295, 208, clamp(t * 2.2, 0, 1));
          moveDot(d2, 165, 258, 295, 340, clamp(t * 2.2 - 0.2, 0, 1));
          moveDot(d3, 605, 208, 690, 246, clamp(t * 2.4 - 1.2, 0, 1));
          moveDot(d4, 605, 340, 690, 258, clamp(t * 2.4 - 1.4, 0, 1));
          ctr.set(["45.4M", "24", "2"]);
          ctr.hide(clamp(e * 3 - 0.6, 0, 1));
        }
      };
    });

  /* ============ scene 2 — what each branch computes ============ */
  step("Left: attention scores all T² frame pairs. Right: the gated depthwise conv stays local.",
    "Attention is global but O(T²); the cgMLP branch — expand, split, depthwise conv, gate — is cheap and local.",
    function (g) {
      /* ---- attention grid (left) ---- */
      TX(g, 205, 140, "Attention branch — global", { "text-anchor": "middle", fill: C.blue, "font-size": 18, "font-weight": 800 });
      var N = 12, cell = 15, gx = 90, gy = 160, cells = [], i, j;
      for (i = 0; i < N; i++)
        for (j = 0; j < N; j++)
          cells.push({ r: S("rect", { x: gx + j * cell, y: gy + i * cell, width: cell - 2, height: cell - 2, rx: 2, fill: C.blueDim }, g), i: i, j: j });
      TX(g, gx + N * cell / 2, gy + N * cell + 26, "softmax(QKᵀ/√d)·V — one row lights up per frame", { "text-anchor": "middle", "font-size": 13.5, fill: C.dim });

      /* ---- cgMLP pipeline (right) ---- */
      TX(g, 700, 140, "cgMLP branch — local", { "text-anchor": "middle", fill: C.orange, "font-size": 18, "font-weight": 800 });
      box(g, 585, 160, 230, 42, C.line);
      TX(g, 700, 186, "expand + GeLU  (d → 2048)", { "text-anchor": "middle", "font-size": 14.5, fill: C.ink });
      arrow(g, 700, 202, 700, 224, C.orange);
      /* two halves */
      var h1 = box(g, 585, 228, 230, 40, C.line);
      TX(g, 700, 253, "Z₁  (top half)", { "text-anchor": "middle", "font-size": 14, fill: C.orange });
      var h2 = box(g, 585, 276, 230, 40, C.line);
      TX(g, 700, 301, "Z₂  (bottom half)", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      /* sliding conv window on h2 */
      var win = S("rect", { x: 585, y: 276, width: 60, height: 40, rx: 8, fill: "rgba(245,166,35,0.25)", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 845, 300, "depthwise", { "font-size": 13, fill: C.dim });
      TX(g, 845, 316, "conv k=31", { "font-size": 13, fill: C.dim });
      arrow(g, 700, 316, 700, 338, C.orange);
      /* gate */
      box(g, 585, 342, 230, 42, C.line);
      TX(g, 700, 368, "Z̃ = Z₁ ⊗ Z₂′   (gate)", { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 465, 402, "…then project back to d", { "font-size": 13.5, fill: C.dim, "text-anchor": "end" });

      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "pairwise scores (T²)" },
        { x: 480, c: C.orange, label: "conv window (k=31)" },
        { x: 760, c: C.teal, label: "hidden width" }
      ]);

      return {
        update: function (t) {
          var row = Math.floor(clamp(t, 0, 0.999) * N), k;
          for (k = 0; k < cells.length; k++) {
            var c = cells[k];
            var inRow = c.i === row;
            c.r.setAttribute("fill", inRow ? C.blue : C.blueDim);
            c.r.setAttribute("opacity", inRow ? 0.55 + 0.45 * Math.abs(Math.sin((c.j + 1) * 1.1)) : 0.25);
          }
          win.setAttribute("x", 585 + (0.5 + 0.5 * Math.sin(t * Math.PI * 4)) * 170);
          ctr.set(["O(T²d)", "31 frames", "2048"]);
        }
      };
    });

  /* ============ scene 3 — merge rules ============ */
  step("Two ways to merge — concat (more accurate) or a weighted average (interpretable).",
    "Concat + projection wins on Aishell; the weighted average exposes per-frame branch weights.",
    function (g) {
      /* concat path */
      TX(g, 130, 150, "concat", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var a1 = box(g, 70, 170, 130, 44, C.blue);
      TX(g, 135, 197, "Y_att", { "text-anchor": "middle", "font-size": 15, fill: C.blue, "font-weight": 700 });
      var a2 = box(g, 70, 222, 130, 44, C.orange);
      TX(g, 135, 249, "Y_mlp", { "text-anchor": "middle", "font-size": 15, fill: C.orange, "font-weight": 700 });
      arrow(g, 205, 192, 265, 216, C.teal);
      arrow(g, 205, 244, 265, 224, C.teal);
      var wide = S("rect", { x: 270, y: 190, width: 190, height: 40, rx: 8, fill: C.blueDim, stroke: C.blue, "stroke-width": 1.4 }, g);
      TX(g, 365, 215, "2d — both halves", { "text-anchor": "middle", "font-size": 14, fill: C.ink });
      arrow(g, 465, 210, 520, 210, C.teal);
      var proj = S("rect", { x: 525, y: 190, width: 150, height: 40, rx: 8, fill: "rgba(45,212,167,0.18)", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 600, 215, "Y (d)", { "text-anchor": "middle", "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 492, 198, "× W_merge", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 365, 280, "split the 2d output back across heads", { "text-anchor": "middle", "font-size": 13, fill: C.dim });

      /* weighted-average path */
      TX(g, 130, 318, "weighted average", { "font-size": 17, fill: C.ink, "font-weight": 800 });
      var barX = 70, barW = 600, barY = 336;
      S("rect", { x: barX, y: barY, width: barW, height: 40, rx: 8, fill: "rgba(255,255,255,0.04)", stroke: C.line }, g);
      var wB = S("rect", { x: barX, y: barY, width: 360, height: 40, rx: 8, fill: "rgba(90,167,240,0.4)", stroke: C.blue }, g);
      var wO = S("rect", { x: barX + 360, y: barY, width: 240, height: 40, rx: 8, fill: "rgba(245,166,35,0.4)", stroke: C.orange }, g);
      var tA = TX(g, barX + 180, barY + 26, "w_att = 0.60", { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
      var tO = TX(g, barX + 480, barY + 26, "w_mlp = 0.40", { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 370, 398, "w = softmax(W_att·y_att, W_mlp·y_mlp) — per frame: which branch is trusted",
        { "text-anchor": "middle", "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Aishell test CER — concat" },
        { x: 480, c: C.sub, label: "Aishell test CER — weighted avg" },
        { x: 760, c: C.blue, label: "attention weight, this frame" }
      ]);

      return {
        update: function (t) {
          var e = ease(t);
          wide.setAttribute("opacity", clamp(e * 2.4 - 0.3, 0, 1));
          proj.setAttribute("opacity", clamp(e * 2.4 - 1.1, 0, 1));
          var w = 0.5 + 0.1 * Math.sin(t * Math.PI * 3);
          wB.setAttribute("width", barW * w);
          wO.setAttribute("x", barX + barW * w);
          wO.setAttribute("width", barW * (1 - w));
          tA.setAttribute("x", barX + barW * w / 2);
          tO.setAttribute("x", barX + barW * (w + (1 - w) / 2));
          tA.textContent = "w_att = " + w.toFixed(2);
          tO.textContent = "w_mlp = " + (1 - w).toFixed(2);
          ctr.set(["4.43", "4.61", w.toFixed(2)]);
          ctr.hide(clamp(e * 3 - 0.8, 0, 1));
        }
      };
    });

  /* ============ scene 4 — branch dropout & pruning ============ */
  step("Branch dropout: train with whole branches randomly off — then delete one at inference, free.",
    "At p = 0.8 pruning costs only 0.14 CER (4.60 vs 4.46), no retraining; at p = 0 it collapses to 98.74.",
    function (g) {
      TX(g, 300, 140, "training — drop a branch with prob p", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(g, 700, 140, "inference — keep ONE branch", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      var rnd = mulberry32(7), blocks = [], i;
      for (i = 0; i < 12; i++) {
        var y = 160 + i * 19;
        var keepA = rnd() < 0.8, keepM = rnd() < 0.8;
        blocks.push({
          a: S("rect", { x: 160, y: y, width: 120, height: 14, rx: 4, fill: keepA ? C.blue : "#1c242d", stroke: keepA ? C.blue : C.line }, g),
          m: S("rect", { x: 290, y: y, width: 120, height: 14, rx: 4, fill: keepM ? C.orange : "#1c242d", stroke: keepM ? C.orange : C.line }, g),
          keepA: keepA, keepM: keepM, y: y, i: i
        });
      }
      TX(g, 285, 401, "gray = branch switched off in this step", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      arrow(g, 450, 280, 545, 280, C.teal);
      /* single surviving branch column */
      var keep = [], i2;
      for (i2 = 0; i2 < 12; i2++)
        keep.push(S("rect", { x: 640, y: 160 + i2 * 19, width: 120, height: 14, rx: 4, fill: i2 % 2 ? C.orange : C.blue }, g));
      var gone = S("rect", { x: 775, y: 160, width: 120, height: 230, rx: 8, fill: "none", stroke: C.red, "stroke-dasharray": "6 5" }, g);
      TX(g, 835, 280, "deleted", { "text-anchor": "middle", "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(g, 700, 401, "one trained model, one branch — zero extra training", { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      var flash = TX(g, 497, 262, "", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });

      var ctr = makeCounters(g, [
        { x: 200, c: C.orange, label: "branch-dropout p" },
        { x: 480, c: C.teal, label: "pruned test CER (vs 4.46)" },
        { x: 760, c: C.red, label: "retraining needed" }
      ]);

      return {
        update: function (t) {
          var e = ease(t), b;
          for (var k = 0; k < blocks.length; k++) {
            b = blocks[k];
            var on = clamp(e * 14 - k * 0.9, 0, 1);
            b.a.setAttribute("opacity", b.keepA ? 1 : 0.25 + 0.75 * on);
            b.m.setAttribute("opacity", b.keepM ? 1 : 0.25 + 0.75 * on);
            keep[k].setAttribute("opacity", clamp(e * 2 - 0.4 - k * 0.03, 0, 1));
          }
          gone.setAttribute("opacity", clamp(e * 2 - 1.1, 0, 1));
          flash.textContent = e > 0.6 ? "−0.14 CER" : "";
          ctr.set(["0.8", "4.60", "0"]);
          ctr.hide(clamp(e * 2.4 - 0.5, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("The headline: better than a same-size Conformer on four tasks, at equal or smaller size.",
    "Aishell 4.43 CER · Switchboard 10.9 WER · LibriSpeech 2.1/4.5 with LM · SLURP 0.881/0.777 · BLEU 33.72",
    function (g) {
      var tiles = [];
      function tile(x, row, label, big, bigC, sub, size) {
        var y0 = row ? 272 : 132;
        box(g, x, y0, 270, 126, C.line);
        TX(g, x + 135, y0 + 30, label, { "text-anchor": "middle", "font-size": 15, fill: C.sub, "font-weight": 700 });
        tiles.push(TX(g, x + 135, y0 + 84, big, { "text-anchor": "middle", "font-size": size || 40, "font-weight": 800, fill: bigC }));
        TX(g, x + 135, y0 + 112, sub, { "text-anchor": "middle", "font-size": 13.5, fill: C.dim });
      }
      tile(60, 0, "Aishell test CER", "4.43", C.teal, "Conformer 4.62 @ 46.3M — ours 45.4M");
      tile(345, 0, "Switchboard eval2000 WER", "10.9", C.blue, "Conformer 11.1 — ours 43.7M params");
      tile(630, 0, "LibriSpeech test (with LM)", "2.1/4.5", C.orange, "clean/other — ties best Conformer");

      /* second row: understanding + transfer + efficiency */
      tile(60, 1, "SLURP intent acc / entity F1", "0.881/0.777", C.teal, "Conformer baseline 0.877 / 0.769", 29);
      tile(345, 1, "IWSLT14 De-En BLEU (text!)", "33.72", C.blue, "reproduced Transformer 33.13");
      tile(630, 1, "Fastformer swap", "linear", C.orange, "forward time vs length; −0.03 CER");

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "Aishell dev CER" },
        { x: 480, c: C.blue, label: "Switchboard swb WER" },
        { x: 760, c: C.orange, label: "Speech Commands test acc" }
      ]);

      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < tiles.length; i += 2) {
            var on = clamp(e * 20 - i / 2 * 1.6, 0, 1);
            tiles[i].setAttribute("opacity", on);
            tiles[i + 1] && tiles[i + 1].setAttribute("opacity", on);
          }
          ctr.set(["4.19", "7.8", "0.973"]);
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
    TX(svg, 40, 54, "How Branchformer hears in two lanes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Run attention and a gated conv side by side, merge them — global reach at conv-like cost.",
      { "font-size": 17, fill: C.sub });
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