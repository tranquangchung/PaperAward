(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function rnd(i, phase) { return ((i * 37 + phase * 91 + 13) * 2654435761 % 997) / 997; }

  /* Scene 1 — many tasks, many CNNs vs one model */
  step(
    "Low-level vision is many tasks \u2013 denoising, deraining, super-resolution, deblurring \u2013 and the classic recipe trains one dedicated CNN per task on its own dataset. IPT is the opposite bet: pre-train ONE transformer on many synthetic degradations, then fine-tune (30 epochs) or use it directly.",
    "CNNs: one dedicated model per task. IPT: one model for all tasks.",
    function (g) {
      var left = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 128, width: 380, height: 316, rx: 12, fill: "#060a10", stroke: C.line }, left);
      TX(left, 240, 162, "One CNN per task", { "text-anchor": "middle", fill: C.red, "font-size": 19, "font-weight": 700 });
      var tasks = ["denoising", "deraining", "super-res \u00D74"];
      for (var i = 0; i < 3; i++) {
        var ty = 186 + i * 52;
        S("rect", { x: 76, y: ty, width: 148, height: 38, rx: 8, fill: C.grey, "fill-opacity": 0.35, stroke: C.line }, left);
        TX(left, 150, ty + 25, tasks[i], { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
        S("line", { x1: 230, y1: ty + 19, x2: 272, y2: ty + 19, stroke: C.dim, "stroke-width": 2.5 }, left);
        S("path", { d: "M276," + (ty + 19) + " l-12,-6 v12 z", fill: C.dim }, left);
        S("rect", { x: 284, y: ty, width: 120, height: 38, rx: 8, fill: C.red, "fill-opacity": 0.1, stroke: C.red }, left);
        TX(left, 344, ty + 25, "CNN #" + (i + 1), { "text-anchor": "middle", fill: C.red, "font-size": 14, "font-weight": 700 });
      }
      TX(left, 240, 366, "\u2026 plus 20+ more tasks", { "text-anchor": "middle", fill: C.dim, "font-size": 15 });
      TX(left, 240, 404, "each trained from scratch,", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(left, 240, 428, "on its own labeled dataset", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var mid = S("g", { opacity: 0 }, g);
      S("line", { x1: 444, y1: 280, x2: 500, y2: 280, stroke: C.orange, "stroke-width": 4 }, mid);
      S("path", { d: "M504,280 l-15,-8 v16 z", fill: C.orange }, mid);
      TX(mid, 474, 470, "pre-train once", { "text-anchor": "middle", fill: C.orange, "font-size": 14, "font-weight": 700 });
      TX(mid, 474, 488, "on many tasks", { "text-anchor": "middle", fill: C.orange, "font-size": 14, "font-weight": 700 });
      var right = S("g", { opacity: 0 }, g);
      S("rect", { x: 516, y: 128, width: 394, height: 316, rx: 12, fill: "#060a10", stroke: C.teal, "stroke-width": 2 }, right);
      TX(right, 713, 162, "IPT \u2014 one model", { "text-anchor": "middle", fill: C.teal, "font-size": 19, "font-weight": 700 });
      for (var k = 0; k < 3; k++) {
        var ky = 186 + k * 52;
        S("rect", { x: 542, y: ky, width: 148, height: 38, rx: 8, fill: C.grey, "fill-opacity": 0.35, stroke: C.line }, right);
        TX(right, 616, ky + 25, tasks[k], { "text-anchor": "middle", fill: C.ink, "font-size": 15 });
        S("line", { x1: 696, y1: ky + 19, x2: 748, y2: 280, stroke: C.teal, "stroke-width": 1.5, "stroke-opacity": 0.5 }, right);
      }
      S("rect", { x: 752, y: 224, width: 132, height: 112, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-width": 2 }, right);
      TX(right, 818, 264, "shared", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      TX(right, 818, 286, "ViT", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      TX(right, 818, 308, "12 + 12", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      TX(right, 713, 366, "one pre-training run", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(right, 713, 394, "then fine-tune 30 epochs \u2014", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      TX(right, 713, 418, "or transfer directly", { "text-anchor": "middle", fill: C.sub, "font-size": 15 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 112, "multi-task pre-training transfers: +0.3 dB over single-task (ablation)", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      return function (t) {
        left.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        mid.setAttribute("opacity", ease(clamp(t * 2.6 - 0.35, 0, 1)));
        right.setAttribute("opacity", ease(clamp(t * 2.2 - 0.7, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.4, 0, 1)));
      };
    }
  );

  /* Scene 2 — multi-head / shared body / multi-tail */
  step(
    "IPT keeps a CNN's split personality around a transformer body: each task gets a small multi-head (a 3\u00D73 conv plus 2 ResBlocks of two 5\u00D75 convs, 64 channels) that embeds the image, a SHARED 12-encoder + 12-decoder ViT body (C = 64) does the heavy lifting, and a multi-tail (a 3\u00D73 conv for denoise/derain, pixel-shuffle for SR) paints the output.",
    "114M params \u00B7 33G FLOPs \u2014 EDSR: 43M params \u00B7 99G FLOPs.",
    function (g) {
      var heads = S("g", { opacity: 0 }, g);
      TX(heads, 128, 142, "multi-head", { "text-anchor": "middle", fill: C.blue, "font-size": 17, "font-weight": 700 });
      var hl = ["denoise head", "derain head", "SR head"];
      for (var i = 0; i < 3; i++) {
        var hy = 162 + i * 84;
        S("rect", { x: 44, y: hy, width: 168, height: 64, rx: 10, fill: C.blue, "fill-opacity": 0.12, stroke: C.blue, "stroke-width": 1.5 }, heads);
        TX(heads, 128, hy + 27, hl[i], { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
        TX(heads, 128, hy + 50, "3\u00D73 conv + 2 ResBlocks", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      }
      var a1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 222, y1: 290, x2: 268, y2: 290, stroke: C.orange, "stroke-width": 4 }, a1);
      S("path", { d: "M272,290 l-14,-8 v16 z", fill: C.orange }, a1);
      var body = S("g", { opacity: 0 }, g);
      S("rect", { x: 282, y: 150, width: 356, height: 280, rx: 14, fill: C.teal, "fill-opacity": 0.06, stroke: C.teal, "stroke-width": 2 }, body);
      TX(body, 460, 182, "SHARED ViT body", { "text-anchor": "middle", fill: C.teal, "font-size": 18, "font-weight": 800 });
      for (var e2 = 0; e2 < 12; e2++) {
        S("rect", { x: 316 + e2 * 16, y: 214, width: 12, height: 46, rx: 3, fill: C.blue, "fill-opacity": 0.35 }, body);
      }
      TX(body, 412, 243, "12 encoders", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(body, 412, 284, "self-attention \u00B7 C = 64", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      for (var d2 = 0; d2 < 12; d2++) {
        S("rect", { x: 470 + d2 * 16, y: 316, width: 12, height: 46, rx: 3, fill: C.teal, "fill-opacity": 0.45 }, body);
      }
      TX(body, 538, 343, "12 decoders", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(body, 460, 402, "same weights for every task", { "text-anchor": "middle", fill: C.dim, "font-size": 14 });
      var a2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 648, y1: 290, x2: 694, y2: 290, stroke: C.orange, "stroke-width": 4 }, a2);
      S("path", { d: "M698,290 l-14,-8 v16 z", fill: C.orange }, a2);
      var tails = S("g", { opacity: 0 }, g);
      TX(tails, 820, 142, "multi-tail", { "text-anchor": "middle", fill: C.purple, "font-size": 17, "font-weight": 700 });
      S("rect", { x: 736, y: 162, width: 168, height: 64, rx: 10, fill: C.purple, "fill-opacity": 0.1, stroke: C.purple, "stroke-width": 1.5 }, tails);
      TX(tails, 820, 189, "3\u00D73 conv \u2192 RGB", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(tails, 820, 212, "denoise \u00B7 derain", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      S("rect", { x: 736, y: 244, width: 168, height: 64, rx: 10, fill: C.purple, "fill-opacity": 0.1, stroke: C.purple, "stroke-width": 1.5 }, tails);
      TX(tails, 820, 271, "pixel-shuffle \u00D7r", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(tails, 820, 294, "super-resolution", { "text-anchor": "middle", fill: C.sub, "font-size": 12 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 462, "CNN-style task split, transformer shared core \u2014 3\u00D7 fewer FLOPs than EDSR at higher PSNR", { "text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700 });
      return function (t) {
        heads.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        var e1 = ease(clamp(t * 2.6 - 0.3, 0, 1));
        a1.setAttribute("opacity", e1); body.setAttribute("opacity", e1);
        var e2 = ease(clamp(t * 2.2 - 0.65, 0, 1));
        a2.setAttribute("opacity", e2); tails.setAttribute("opacity", e2);
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.35, 0, 1)));
      };
    }
  );

  /* Scene 3 — patchify + encoder + contrastive pre-training */
  step(
    "Pre-training needs no labels: degradations are synthesized. Each image is cut into 48\u00D748 patches, flattened to 64-d tokens, and a learnable position embedding is added. A contrastive InfoNCE term (weight 0.1) pulls the clean-patch and degraded-patch representations of the same image together while pushing different images apart \u2014 worth +0.10 dB on top of the supervised loss (38.37 vs 38.27 dB).",
    "InfoNCE: same image \u2192 close representations; different image \u2192 far.",
    function (g) {
      var img = S("g", { opacity: 0 }, g);
      S("rect", { x: 56, y: 150, width: 132, height: 132, rx: 8, fill: "#060a10", stroke: C.line }, img);
      for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
        var v = rnd(r * 7 + c, 3);
        S("rect", { x: 64 + c * 19.5, y: 158 + r * 19.5, width: 17, height: 17, rx: 2,
          fill: C.blue, "fill-opacity": 0.12 + v * 0.5 }, img);
      }
      TX(img, 122, 306, "clean patch x_i", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var img2 = S("g", { opacity: 0 }, img);
      S("rect", { x: 56, y: 330, width: 132, height: 132, rx: 8, fill: "#060a10", stroke: C.line }, img2);
      for (var r2 = 0; r2 < 6; r2++) for (var c2 = 0; c2 < 6; c2++) {
        var v2 = rnd(r2 * 7 + c2, 3) * 0.4;
        S("rect", { x: 64 + c2 * 19.5, y: 338 + r2 * 19.5, width: 17, height: 17, rx: 2,
          fill: C.red, "fill-opacity": 0.12 + v2 }, img2);
        if (rnd(r2 * 13 + c2, 5) > 0.72) {
          S("line", { x1: 64 + c2 * 19.5, y1: 338 + r2 * 19.5 + 14, x2: 81 + c2 * 19.5, y2: 338 + r2 * 19.5, stroke: C.dim, "stroke-width": 1.5 }, img2);
        }
      }
      TX(img2, 122, 482, "degraded  y_i", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var patch = S("g", { opacity: 0 }, g);
      S("rect", { x: 64, y: 158, width: 58.5, height: 58.5, fill: "none", stroke: C.orange, "stroke-width": 3 }, patch);
      TX(patch, 128, 138, "48\u00D748 patch", { fill: C.orange, "font-size": 14, "font-weight": 700 });
      var a1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 200, y1: 290, x2: 252, y2: 290, stroke: C.orange, "stroke-width": 4 }, a1);
      S("path", { d: "M256,290 l-14,-8 v16 z", fill: C.orange }, a1);
      var tok = S("g", { opacity: 0 }, g);
      TX(tok, 344, 150, "tokens", { "text-anchor": "middle", fill: C.purple, "font-size": 16, "font-weight": 700 });
      for (var t2 = 0; t2 < 7; t2++) {
        S("rect", { x: 268 + t2 * 22, y: 170, width: 18, height: 56, rx: 4, fill: C.purple, "fill-opacity": 0.3 }, tok);
      }
      S("rect", { x: 268, y: 240, width: 172, height: 30, rx: 8, fill: C.blue, "fill-opacity": 0.14, stroke: C.blue }, tok);
      TX(tok, 354, 260, "+ learnable pos. emb.", { "text-anchor": "middle", fill: C.blue, "font-size": 14, "font-weight": 700 });
      TX(tok, 354, 296, "y0 = 64-d tokens", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      var enc = S("g", { opacity: 0 }, g);
      S("rect", { x: 470, y: 140, width: 200, height: 250, rx: 12, fill: C.teal, "fill-opacity": 0.06, stroke: C.teal, "stroke-width": 2 }, enc);
      for (var b = 0; b < 12; b++) {
        S("rect", { x: 494, y: 160 + b * 18, width: 152, height: 12, rx: 3, fill: C.teal, "fill-opacity": 0.2 + b * 0.05 }, enc);
      }
      TX(enc, 570, 412, "12 \u00D7 transformer encoders", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      var a2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 444, y1: 290, x2: 456, y2: 290, stroke: C.teal, "stroke-width": 3 }, a2);
      S("path", { d: "M468,290 l-12,-8 v16 z", fill: C.teal }, a2);
      var pull = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 140, width: 224, height: 250, rx: 12, fill: "#060a10", stroke: C.line }, pull);
      TX(pull, 812, 170, "contrastive InfoNCE", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      var cA = S("circle", { cx: 750, cy: 250, r: 10, fill: C.blue }, pull);
      var cB = S("circle", { cx: 874, cy: 250, r: 10, fill: C.red }, pull);
      var cC = S("circle", { cx: 812, cy: 340, r: 8, fill: C.dim }, pull);
      TX(pull, 750, 280, "clean x_i", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      TX(pull, 874, 280, "degraded y_i", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      TX(pull, 812, 366, "other images \u2192 far", { "text-anchor": "middle", fill: C.dim, "font-size": 13 });
      var pullLine = S("line", { x1: 760, y1: 250, x2: 864, y2: 250, stroke: C.teal, "stroke-width": 3 }, pull);
      TX(pull, 812, 216, "\u03BB = 0.1", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 436, "+ InfoNCE: Set4 ×2 SR 38.37 dB vs 38.27 dB without it", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      TX(note, 480, 462, "1M+ unlabeled ImageNet images, six degradations \u2192 10M+ training images (paper's count)", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      return function (t) {
        img.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        img2.setAttribute("opacity", ease(clamp(t * 2.4 - 0.5, 0, 1)));
        patch.setAttribute("opacity", ease(clamp(t * 2.8 - 0.15, 0, 1)));
        var e1 = ease(clamp(t * 2.4 - 0.4, 0, 1));
        a1.setAttribute("opacity", e1); tok.setAttribute("opacity", e1);
        var e2 = ease(clamp(t * 2.2 - 0.7, 0, 1));
        enc.setAttribute("opacity", e2); a2.setAttribute("opacity", e2);
        var e3 = ease(clamp(t * 2.2 - 1.0, 0, 1));
        pull.setAttribute("opacity", e3);
        pullLine.setAttribute("stroke-width", 2 + 2 * Math.abs(Math.sin(t * 6)));
        cB.setAttribute("cx", 874 - 8 * ease(clamp(t * 2.4 - 1.0, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.35, 0, 1)));
      };
    }
  );

  /* Scene 4 — decoder + task embedding */
  step(
    "At restore time the decoder query is the concatenated encoder output plus a task embedding E_t: q = k = v = LN(z). The same decoder now attends to the same features but reconstructs a different task \u2014 swapping E_t swaps denoise for SR. Ablation: the embedding is worth 0.1\u20130.5 dB.",
    "One body, many jobs: the task embedding steers cross-attention.",
    function (g) {
      var enc = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 160, width: 120, height: 240, rx: 12, fill: C.blue, "fill-opacity": 0.08, stroke: C.blue, "stroke-width": 1.5 }, enc);
      for (var i = 0; i < 12; i++) {
        S("rect", { x: 82, y: 180 + i * 17, width: 76, height: 11, rx: 3, fill: C.blue, "fill-opacity": 0.3 }, enc);
      }
      TX(enc, 120, 430, "encoder out", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      TX(enc, 120, 452, "(shared)", { "text-anchor": "middle", fill: C.dim, "font-size": 12 });
      var q = S("g", { opacity: 0 }, g);
      S("rect", { x: 260, y: 150, width: 180, height: 40, rx: 8, fill: C.purple, "fill-opacity": 0.14, stroke: C.purple }, q);
      TX(q, 350, 176, "y0 tokens", { "text-anchor": "middle", fill: C.purple, "font-size": 15, "font-weight": 700 });
      S("rect", { x: 260, y: 202, width: 180, height: 40, rx: 8, fill: C.orange, "fill-opacity": 0.14, stroke: C.orange, "stroke-width": 2 }, q);
      TX(q, 350, 228, "+ task embed. E_t", { "text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700 });
      S("line", { x1: 350, y1: 250, x2: 350, y2: 292, stroke: C.orange, "stroke-width": 3 }, q);
      S("path", { d: "M350,298 l-8,-14 h16 z", fill: C.orange }, q);
      var dec = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 150, width: 200, height: 250, rx: 12, fill: C.teal, "fill-opacity": 0.06, stroke: C.teal, "stroke-width": 2 }, dec);
      TX(dec, 580, 180, "12 \u00D7 decoder", { "text-anchor": "middle", fill: C.teal, "font-size": 17, "font-weight": 800 });
      for (var d = 0; d < 12; d++) {
        S("rect", { x: 504, y: 196 + d * 16, width: 152, height: 10, rx: 3, fill: C.teal, "fill-opacity": 0.2 + d * 0.05 }, dec);
      }
      TX(dec, 580, 424, "cross-attention to encoder", { "text-anchor": "middle", fill: C.sub, "font-size": 14 });
      var cross = S("g", { opacity: 0 }, g);
      S("line", { x1: 184, y1: 280, x2: 474, y2: 280, stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": "7 6" }, cross);
      S("path", { d: "M480,280 l-14,-8 v16 z", fill: C.blue }, cross);
      TX(cross, 330, 266, "keys / values", { "text-anchor": "middle", fill: C.blue, "font-size": 14, "font-weight": 700 });
      var tail = S("g", { opacity: 0 }, g);
      S("line", { x1: 686, y1: 280, x2: 726, y2: 280, stroke: C.orange, "stroke-width": 3 }, tail);
      S("path", { d: "M730,280 l-14,-8 v16 z", fill: C.orange }, tail);
      S("rect", { x: 740, y: 200, width: 170, height: 44, rx: 8, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal }, tail);
      TX(tail, 825, 228, "clean image", { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      S("rect", { x: 740, y: 316, width: 170, height: 44, rx: 8, fill: C.blue, "fill-opacity": 0.16, stroke: C.blue }, tail);
      TX(tail, 825, 344, "\u00D7r image (SR)", { "text-anchor": "middle", fill: C.blue, "font-size": 15, "font-weight": 700 });
      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 470, "swap E_t, keep every weight: denoise \u2194 SR \u2194 derain", { "text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700 });
      return function (t) {
        enc.setAttribute("opacity", ease(clamp(t * 3, 0, 1)));
        q.setAttribute("opacity", ease(clamp(t * 2.6 - 0.3, 0, 1)));
        var e1 = ease(clamp(t * 2.2 - 0.6, 0, 1));
        dec.setAttribute("opacity", e1); cross.setAttribute("opacity", e1);
        tail.setAttribute("opacity", ease(clamp(t * 2.2 - 0.95, 0, 1)));
        note.setAttribute("opacity", ease(clamp(t * 2 - 1.35, 0, 1)));
      };
    }
  );

  /* Scene 5 — data synthesis + training recipe */
  step(
    "No large real paired datasets exist, so IPT fabricates them: 1M+ unlabeled ImageNet images are degraded six ways \u2014 Gaussian noise (\u03C3 = 30, 50), rain streaks, bicubic downscaling (\u00D72, \u00D73, \u00D74) \u2014 yielding 10M+ input/target pairs. Training: 32\u00D7 V100, Adam, batch 256, 300 epochs, lr 5e-5 \u2192 2e-5 at epoch 200. Ablation (Fig. 6): CNNs win with little data (< ~60%); IPT overtakes as data grows.",
    "1M+ unlabeled images \u2192 6 degradations \u2192 10M+ training images (paper's count).",
    function (g) {
      var src = S("g", { opacity: 0 }, g);
      S("rect", { x: 48, y: 180, width: 150, height: 150, rx: 10, fill: "#060a10", stroke: C.line }, src);
      for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) {
        S("rect", { x: 58 + j * 27, y: 190 + i * 27, width: 23, height: 23, rx: 3,
          fill: C.blue, "fill-opacity": 0.1 + rnd(i * 5 + j, 7) * 0.45 }, src);
      }
      TX(src, 123, 360, "ImageNet", { "text-anchor": "middle", fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(src, 123, 382, "1M+ images, no labels", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var a1 = S("g", { opacity: 0 }, g);
      S("line", { x1: 210, y1: 255, x2: 246, y2: 255, stroke: C.orange, "stroke-width": 4 }, a1);
      S("path", { d: "M250,255 l-14,-8 v16 z", fill: C.orange }, a1);
      var deg = S("g", { opacity: 0 }, g);
      TX(deg, 380, 152, "6 synthetic degradations", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      var dlist = ["noise \u03C330", "noise \u03C350", "rain", "bicubic \u00D72", "bicubic \u00D73", "bicubic \u00D74"];
      var dsub = ["Gaussian", "Gaussian", "streaks", "downscale", "downscale", "downscale"];
      for (var d = 0; d < 6; d++) {
        var dx = 262 + (d % 3) * 82, dy = 172 + Math.floor(d / 3) * 62;
        S("rect", { x: dx, y: dy, width: 76, height: 52, rx: 8, fill: C.red, "fill-opacity": 0.1, stroke: C.red }, deg);
        TX(deg, dx + 38, dy + 22, dlist[d], { "text-anchor": "middle", fill: C.ink, "font-size": 12 });
        TX(deg, dx + 38, dy + 40, dsub[d], { "text-anchor": "middle", fill: C.dim, "font-size": 10.5 });
      }
      var a2 = S("g", { opacity: 0 }, g);
      S("line", { x1: 520, y1: 255, x2: 556, y2: 255, stroke: C.orange, "stroke-width": 4 }, a2);
      S("path", { d: "M560,255 l-14,-8 v16 z", fill: C.orange }, a2);
      var pr = S("g", { opacity: 0 }, g);
      S("rect", { x: 572, y: 190, width: 130, height: 130, rx: 10, fill: "#060a10", stroke: C.red, "stroke-width": 1.5 }, pr);
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        S("rect", { x: 582 + c * 24, y: 200 + r * 24, width: 20, height: 20, rx: 3,
          fill: C.red, "fill-opacity": 0.15 + rnd(r * 5 + c, 11) * 0.4 }, pr);
        if (rnd(r * 5 + c, 4) > 0.8) S("line", { x1: 582 + c * 24, y1: 200 + r * 24 + 16, x2: 602 + c * 24, y2: 200 + r * 24, stroke: C.dim, "stroke-width": 1.4 }, pr);
      }
      S("rect", { x: 724, y: 190, width: 130, height: 130, rx: 10, fill: "#060a10", stroke: C.teal, "stroke-width": 1.5 }, pr);
      for (var r2 = 0; r2 < 5; r2++) for (var c2 = 0; c2 < 5; c2++) {
        S("rect", { x: 734 + c2 * 24, y: 200 + r2 * 24, width: 20, height: 20, rx: 3,
          fill: C.teal, "fill-opacity": 0.15 + rnd(r2 * 5 + c2, 11) * 0.4 }, pr);
      }
      TX(pr, 637, 344, "degraded input", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      TX(pr, 789, 344, "clean target", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      TX(pr, 713, 376, "10M+ paired examples", { "text-anchor": "middle", fill: C.orange, "font-size": 16, "font-weight": 700 });
      var spec = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 404, width: 420, height: 62, rx: 10, fill: "#060a10", stroke: C.line }, spec);
      TX(spec, 270, 430, "32\u00D7 V100 \u00B7 Adam \u00B7 batch 256 \u00B7 300 epochs", { "text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700 });
      TX(spec, 270, 452, "lr 5e-5 \u2192 2e-5 at epoch 200 \u00B7 fine-tune 30 epochs", { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
      var fig6 = S("g", { opacity: 0 }, g);
      S("rect", { x: 520, y: 404, width: 390, height: 62, rx: 10, fill: "#060a10", stroke: C.line }, fig6);
      var gx = 540, gy = 414, gw = 110, gh = 42;
      S("rect", { x: gx, y: gy, width: gw, height: gh, fill: "none", stroke: C.dim }, fig6);
      S("path", { d: "M" + gx + "," + (gy + gh) + " q" + (gw * 0.35) + ",4 " + gw + ",-" + (gh - 6), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, fig6);
      S("path", { d: "M" + gx + "," + (gy + gh - 4) + " q" + (gw * 0.62) + ",2 " + gw + ",-" + (gh - 10), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, fig6);
      TX(fig6, 662, 428, "Fig. 6 \u2014 CNNs win below ~60% data;", { fill: C.sub, "font-size": 13 });
      TX(fig6, 662, 448, "IPT overtakes as data grows.", { fill: C.sub, "font-size": 13 });
      return function (t) {
        src.setAttribute("opacity", ease(clamp(t * 2.6, 0, 1)));
        var e1 = ease(clamp(t * 2.4 - 0.35, 0, 1));
        a1.setAttribute("opacity", e1); deg.setAttribute("opacity", e1);
        var e2 = ease(clamp(t * 2.2 - 0.7, 0, 1));
        a2.setAttribute("opacity", e2); pr.setAttribute("opacity", e2);
        var e3 = ease(clamp(t * 2 - 1.05, 0, 1));
        spec.setAttribute("opacity", e3); fig6.setAttribute("opacity", e3);
      };
    }
  );

  /* Scene 6 — headline results */
  step(
    "Headline numbers: deraining Rain100L jumps 26.90 \u2192 41.62 dB. On Urban100 with \u03C3 = 30 noise, IPT scores 32.00 vs RDN 31.69; at \u00D72 SR, 33.76 vs HAN 33.35. GoPro deblurring: 32.58 \u2192 IPT+ 32.91. And on unseen \u03C3 = 10 / \u03C3 = 70 noise, IPT stays best at 36.53 / 26.92 dB \u2014 pre-training generalizes.",
    "Tables 1\u20133 \u00B7 Rain100L \u00B7 Urban100 \u00B7 GoPro \u00B7 generalization to unseen noise.",
    function (g) {
      var sc = S("g", {}, g);
      TX(sc, 480, 126, "PSNR (dB): input or previous best vs IPT", { "text-anchor": "middle", fill: C.ink, "font-size": 20, "font-weight": 800 });
      var base = 430, unit = 13.0, off = 20;
      S("line", { x1: 90, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 2 }, sc);
      TX(sc, 70, 168, "axis starts at 20 dB", { fill: C.dim, "font-size": 12 });
      var groups = [
        { lab: "Rain100L\nderain", in: 26.90, best: 41.62, bl: "input", bn: "IPT" },
        { lab: "Urban100\nnoise \u03C330", in: 31.69, best: 32.00, bl: "RDN", bn: "IPT" },
        { lab: "Urban100\nSR \u00D72", in: 33.35, best: 33.76, bl: "HAN", bn: "IPT" },
        { lab: "GoPro\ndeblur", in: 32.58, best: 32.91, bl: "best", bn: "IPT+" }
      ];
      var bars = [], va = [], vb = [];
      for (var i = 0; i < 4; i++) {
        var cx = 180 + i * 190;
        var ga = S("rect", { x: cx - 60, y: base, width: 56, height: 0, fill: C.grey }, sc);
        var gb = S("rect", { x: cx + 4, y: base, width: 56, height: 0, fill: C.teal }, sc);
        bars.push({ ga: ga, gb: gb, a: groups[i].in, b: groups[i].best });
        va.push(TX(sc, cx - 32, base - 10, groups[i].in.toFixed(2), { "text-anchor": "middle", fill: C.sub, "font-size": 15, "font-weight": 700 }));
        vb.push(TX(sc, cx + 32, base - 10, groups[i].best.toFixed(2), { "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 }));
        TX(sc, cx - 32, base + 26, groups[i].bl, { "text-anchor": "middle", fill: C.sub, "font-size": 13 });
        TX(sc, cx + 32, base + 26, groups[i].bn, { "text-anchor": "middle", fill: C.teal, "font-size": 13, "font-weight": 700 });
        TX(sc, cx, base + 48, groups[i].lab.replace("\n", "  \u00B7  "), { "text-anchor": "middle", fill: C.ink, "font-size": 13.5 });
      }
      var lgd = S("g", { opacity: 0 }, sc);
      S("rect", { x: 300, y: 144, width: 18, height: 18, fill: C.grey }, lgd);
      TX(lgd, 326, 159, "input / previous best", { fill: C.sub, "font-size": 15 });
      S("rect", { x: 540, y: 144, width: 18, height: 18, fill: C.teal }, lgd);
      TX(lgd, 566, 159, "IPT / IPT+", { fill: C.sub, "font-size": 15 });
      return function (t) {
        lgd.setAttribute("opacity", ease(clamp(t * 2.4 - 0.2, 0, 1)));
        var e = ease(clamp(t * 2.2 - 0.35, 0, 1));
        for (var i = 0; i < 4; i++) {
          var bar = bars[i];
          var ha = (bar.a - off) * unit * e, hb = (bar.b - off) * unit * e;
          bar.ga.setAttribute("height", ha);
          bar.ga.setAttribute("y", base - ha);
          bar.gb.setAttribute("height", hb);
          bar.gb.setAttribute("y", base - hb);
          va[i].setAttribute("y", base - ha - 8);
          vb[i].setAttribute("y", base - hb - 8);
          va[i].setAttribute("opacity", e);
          vb[i].setAttribute("opacity", e);
        }
      };
    }
  );

  var TITLE = "IPT: one transformer, many low-level tasks";
  var SUB = "Zamir et al. \u2014 CVPR 2020 \u2014 pre-training for image processing";

  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { fill: C.ink, "font-size": 33, "font-weight": 800 });
    TX(svg, 40, 84, SUB, { fill: C.sub, "font-size": 17 });
    var g = S("g", {}, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim, "font-size": 16 });
    root.appendChild(svg);
    var scenes = STEPS.map(function (st) {
      var sg = S("g", { display: "none" }, g);
      return { root: sg, api: st.build(sg) };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var style = document.createElement("style");
    style.textContent = ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bPrev = document.createElement("button");
    bPrev.textContent = "\u25C0 Prev";
    bPrev.className = "pwa-nav";
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play";
    var bNext = document.createElement("button");
    bNext.textContent = "Next \u25B6";
    bNext.className = "pwa-nav";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:#66737f";
    ctl.appendChild(bPrev);
    ctl.appendChild(bPlay);
    ctl.appendChild(bNext);
    ctl.appendChild(capTx);
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    try {
      var qs = new URLSearchParams(window.location.search);
      var qStep = parseInt(qs.get("step"), 10);
      if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) {
        if (i === idx) scenes[i].root.removeAttribute("display");
        else scenes[i].root.setAttribute("display", "none");
      }
      var st = STEPS[idx];
      scenes[idx].api(clamp(t, 0, 1));
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    bPlay.addEventListener("click", function () {
      playing = !playing;
      if (playing && t >= 1) t = 0;
      last = null;
      render();
    });
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();