/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);

  /* ============ Scene 1: open-vocab task, no fusion ============ */
  step("One image, any label space", "Sec. 3.1: queries are text strings, encoded without fusion", function (g) {
    // left: image + tokens
    card(g, 60, 110, 300, 240, C.line);
    S("rect", { x: 80, y: 130, width: 130, height: 95, fill: C.grey, opacity: 0.5 }, g);
    S("line", { x1: 120, y1: 225, x2: 120, y2: 165, stroke: C.dim, "stroke-width": 3 }, g);
    dot(g, 132, 160, 8, C.orange);
    TX(g, 80, 245, "input image", { "font-size": 11.5, fill: C.dim });
    for (var i = 0; i < 8; i++) {
      S("rect", { x: 80 + i * 30, y: 262, width: 22, height: 14, fill: i < 4 ? C.teal : C.grey, opacity: i < 4 ? 0.7 : 0.5 }, g);
    }
    TX(g, 80, 300, "ViT tokens: each becomes one object", { "font-size": 11.5, fill: C.sub });
    TX(g, 80, 318, "(sequence length >= 576 at 768px input)", { "font-size": 11.5, fill: C.dim });
    TX(g, 80, 338, "box MLP per token -> (x, y, w, h)", { "font-size": 11.5, fill: C.sub });

    // middle: text encoder
    S("line", { x1: 362, y1: 200, x2: 398, y2: 200, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(398, 200, "r", C.dim, g);
    card(g, 400, 110, 240, 240, C.blue);
    TX(g, 420, 140, "text encoder", { "font-size": 13.5, fill: C.blue });
    TX(g, 420, 172, "'giraffe'", { "font-size": 13, fill: C.ink });
    TX(g, 420, 196, "'tree'", { "font-size": 13, fill: C.ink });
    TX(g, 420, 220, "'car'", { "font-size": 13, fill: C.ink });
    for (var j = 0; j < 3; j++) {
      S("rect", { x: 420 + j * 34, y: 240, width: 24, height: 16, fill: C.blue, opacity: 0.6 }, g);
    }
    TX(g, 420, 282, "query embeddings, one token", { "font-size": 11.5, fill: C.sub });
    TX(g, 420, 300, "sequence each; never fused", { "font-size": 11.5, fill: C.sub });
    TX(g, 420, 318, "with the image encoder", { "font-size": 11.5, fill: C.sub });

    // right: scores
    S("line", { x1: 642, y1: 200, x2: 678, y2: 200, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(678, 200, "r", C.dim, g);
    card(g, 680, 110, 220, 240, C.teal);
    TX(g, 700, 140, "score per (obj, query)", { "font-size": 13, fill: C.teal });
    TX(g, 700, 172, "obj1  .9  .1  .1  giraffe", { "font-size": 12, fill: C.ink });
    TX(g, 700, 194, "obj2  .8  .4   .0  giraffe", { "font-size": 12, fill: C.ink });
    TX(g, 700, 216, "obj3  .2  .8   .0  tree", { "font-size": 12, fill: C.ink });
    TX(g, 700, 238, "obj4  .1  .0   .1  none", { "font-size": 12, fill: C.dim });
    TX(g, 700, 272, "LVIS eval: 1203 queries", { "font-size": 11.5, fill: C.sub });
    TX(g, 700, 290, "per image, 7-prompt ensemble", { "font-size": 11.5, fill: C.sub });

    // bottom: fusion contrast
    card(g, 60, 368, 420, 72, C.teal);
    TX(g, 80, 394, "No fusion: queries computed once", { "font-size": 12.5, fill: C.teal });
    TX(g, 80, 414, "and reused on any image; thousands of", { "font-size": 12, fill: C.sub });
    TX(g, 80, 430, "queries per image stay cheap.", { "font-size": 12, fill: C.sub });
    card(g, 500, 368, 400, 72, C.red);
    TX(g, 520, 394, "MDETR / GLIP: early fusion", { "font-size": 12.5, fill: C.red });
    TX(g, 520, 414, "one query sequence per image; a new", { "font-size": 12, fill: C.sub });
    TX(g, 520, 430, "query re-runs the whole image model.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Each image gets its own discriminative label space: the set of query strings.", C.teal);
  });

  /* ============ Scene 2: two-stage recipe ============ */
  step("A two-stage recipe", "Sec. 3.2: pre-train contrastively, then fine-tune on detection data", function (g) {
    card(g, 60, 110, 400, 190, C.blue);
    TX(g, 82, 140, "STAGE 1 - contrastive pre-training", { "font-size": 13.5, fill: C.blue });
    TX(g, 82, 170, "image + text encoders from scratch", { "font-size": 12.5, fill: C.ink });
    TX(g, 82, 192, "on 3.6B image-text pairs (LiT data)", { "font-size": 12.5, fill: C.ink });
    TX(g, 82, 218, "image rep = multihead attention pooling", { "font-size": 12, fill: C.sub });
    TX(g, 82, 238, "of ViT tokens; text rep = EOS token", { "font-size": 12, fill: C.sub });
    TX(g, 82, 264, "or: plug in a public CLIP checkpoint", { "font-size": 12, fill: C.teal });
    TX(g, 82, 284, "(the best LVIS model uses CLIP L/14)", { "font-size": 12, fill: C.teal });

    S("line", { x1: 462, y1: 200, x2: 498, y2: 200, stroke: C.dim, "stroke-width": 2.5 }, g);
    arrowHead(498, 200, "r", C.dim, g);

    card(g, 500, 110, 400, 190, C.teal);
    TX(g, 522, 140, "STAGE 2 - detection fine-tuning", { "font-size": 13.5, fill: C.teal });
    TX(g, 522, 170, "OI+VG or O365+VG, ~2M images", { "font-size": 12.5, fill: C.ink });
    TX(g, 522, 192, "DETR bipartite matching loss", { "font-size": 12.5, fill: C.ink });
    TX(g, 522, 218, "focal sigmoid CE: labels are not", { "font-size": 12, fill: C.sub });
    TX(g, 522, 238, "disjoint in federated datasets", { "font-size": 12, fill: C.sub });
    TX(g, 522, 264, ">= 50 pseudo-negative queries / image", { "font-size": 12, fill: C.sub });
    TX(g, 522, 284, "strict dedup vs COCO / LVIS val", { "font-size": 12, fill: C.sub });

    card(g, 60, 330, 840, 90, C.orange);
    TX(g, 82, 358, "Almost nothing is new: detection heads hold <= 1.1% of parameters.", { "font-size": 13, fill: C.orange });
    TX(g, 82, 382, "Fine-tune: batch 256, at most 140k steps; JAX + Scenic;", { "font-size": 12.5, fill: C.ink });
    TX(g, 82, 402, "input size raised from 224px by interpolating position embeddings.", { "font-size": 12.5, fill: C.ink });

    strip(g, 462, "Web-scale image-text pre-training, then a small supervised step on boxes.", C.blue);
  });

  /* ============ Scene 3: the model ============ */
  step("DETR without the decoder", "Sec. 3.1 + 4.1: tokens become objects directly", function (g) {
    card(g, 60, 110, 430, 140, C.line);
    TX(g, 82, 138, "per image-encoder token:", { "font-size": 13, fill: C.ink });
    TX(g, 82, 164, "linear projection -> object embedding", { "font-size": 12.5, fill: C.teal });
    TX(g, 82, 186, "MLP head -> box, biased to the token's", { "font-size": 12.5, fill: C.sub });
    TX(g, 82, 206, "2D patch position; MLP learns the offset", { "font-size": 12.5, fill: C.sub });
    TX(g, 82, 232, "box = default(patch) + MLP(token)", { "font-size": 13, fill: C.ink, "font-weight": 600 });

    card(g, 520, 110, 380, 140, C.blue);
    TX(g, 542, 138, "No decoder, no NMS loop:", { "font-size": 13, fill: C.blue });
    TX(g, 542, 164, "# predicted objects = # tokens", { "font-size": 12.5, fill: C.ink });
    TX(g, 542, 186, "576 tokens (ViT-B/32 @ 768px)", { "font-size": 12, fill: C.sub });
    TX(g, 542, 206, "vs 294 instances in an LVIS image", { "font-size": 12, fill: C.sub });
    TX(g, 542, 232, "location bias breaks grid symmetry", { "font-size": 12, fill: C.teal });

    card(g, 60, 272, 840, 62, C.line);
    TX(g, 480, 298, "score(obj, query) = cosine(object embedding, query embedding) -> focal sigmoid", { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    TX(g, 480, 322, "queries: text embeddings (open-vocab) or image embeddings (one-shot)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });

    card(g, 60, 356, 420, 84, C.teal);
    TX(g, 82, 382, "Swapping the query source", { "font-size": 12.5, fill: C.teal });
    TX(g, 82, 402, "changes the task, not the model:", { "font-size": 12, fill: C.sub });
    TX(g, 82, 422, "text -> open-vocab; image -> one-shot.", { "font-size": 12, fill: C.sub });
    card(g, 500, 356, 400, 84, C.orange);
    TX(g, 522, 382, "Per-image label space", { "font-size": 12.5, fill: C.orange });
    TX(g, 522, 402, "closed-vocab detection = the special", { "font-size": 12, fill: C.sub });
    TX(g, 522, 422, "case where queries = all category names.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Two light heads on a frozen-shape ViT: one embedding, one box, per token.", C.teal);
  });  /* ============ Scene 4: the recipe matters ============ */
  step("The fine-tuning recipe carries the transfer", "Sec. 4.6 + Table 3: what breaks if you skip it", function (g) {
    var rows = [
      { lbl: "train on VG only", d: 14.5, which: "AP" },
      { lbl: "same LR, text encoder", d: 8.5, which: "AP_rare" },
      { lbl: "no prompt ensemble", d: 5.5, which: "AP_rare" },
      { lbl: "no mosaics", d: 2.3, which: "AP" },
      { lbl: "no location bias", d: 1.2, which: "AP" }
    ];
    TX(g, 70, 128, "change in AP when the component is removed (ViT-R26+B/32):", { "font-size": 12.5, fill: C.sub });
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      TX(g, 70, 165 + i * 52, r.lbl, { "font-size": 12.5, fill: C.ink });
      hbar(g, 300, 152 + i * 52, 240, r.d / 15.0, C.red, "-" + r.d.toFixed(1) + " " + r.which);
    }
    card(g, 620, 140, 280, 220, C.line);
    TX(g, 640, 168, "Baseline (Table 3):", { "font-size": 12.5, fill: C.ink });
    TX(g, 640, 192, "AP 21.0   AP_rare 18.9", { "font-size": 12.5, fill: C.teal });
    TX(g, 640, 212, "AP_COCO 30.9   AP_OI 54.1", { "font-size": 12, fill: C.sub });
    TX(g, 640, 244, "Recipe highlights:", { "font-size": 12.5, fill: C.ink });
    TX(g, 640, 266, "text-encoder LR 100x smaller", { "font-size": 12, fill: C.sub });
    TX(g, 640, 284, "(2e-6); freezing it entirely fails", { "font-size": 12, fill: C.sub });
    TX(g, 640, 306, "mosaics, prompt aug, pseudo-negs,", { "font-size": 12, fill: C.sub });
    TX(g, 640, 324, "cleaned annotations, 60% crop rule", { "font-size": 12, fill: C.sub });

    strip(g, 462, "Pre-training opens the door; the fine-tuning recipe is what walks through it.", C.orange);
  });

  /* ============ Scene 5: image-conditioned detection ============ */
  step("Query with a picture instead of words", "Sec. 3.1 + 4.4: image embeddings as queries, Fig. 2", function (g) {
    card(g, 60, 110, 250, 220, C.blue);
    TX(g, 80, 138, "query image", { "font-size": 12.5, fill: C.blue });
    S("rect", { x: 105, y: 155, width: 100, height: 70, fill: C.grey, opacity: 0.5 }, g);
    S("rect", { x: 100, y: 150, width: 110, height: 80, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    dot(g, 155, 190, 10, C.orange);
    TX(g, 80, 260, "one example + its box", { "font-size": 11.5, fill: C.sub });
    TX(g, 80, 278, "(luna moth, swallowtail...)", { "font-size": 11.5, fill: C.sub });
    TX(g, 80, 300, "no words needed", { "font-size": 11.5, fill: C.teal });

    S("line", { x1: 312, y1: 210, x2: 348, y2: 210, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(348, 210, "r", C.dim, g);
    card(g, 350, 110, 250, 220, C.line);
    TX(g, 370, 138, "detect on query image", { "font-size": 12.5, fill: C.ink });
    TX(g, 370, 166, "pick the prediction with", { "font-size": 12, fill: C.sub });
    TX(g, 370, 184, "high box overlap with", { "font-size": 12, fill: C.sub });
    TX(g, 370, 202, "the drawn query box", { "font-size": 12, fill: C.sub });
    TX(g, 370, 230, "keep its image embedding", { "font-size": 12, fill: C.teal });
    TX(g, 370, 248, "as the query vector", { "font-size": 12, fill: C.teal });
    TX(g, 370, 280, "k>1: average embeddings", { "font-size": 12, fill: C.sub });
    TX(g, 370, 298, "of several examples", { "font-size": 12, fill: C.sub });

    S("line", { x1: 602, y1: 210, x2: 638, y2: 210, stroke: C.dim, "stroke-width": 2 }, g);
    arrowHead(638, 210, "r", C.dim, g);
    card(g, 640, 110, 260, 220, C.teal);
    TX(g, 660, 138, "target image", { "font-size": 12.5, fill: C.teal });
    S("rect", { x: 665, y: 155, width: 210, height: 100, fill: C.grey, opacity: 0.4 }, g);
    S("rect", { x: 745, y: 175, width: 60, height: 45, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    TX(g, 775, 170, ".95", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    TX(g, 660, 280, "same species scores highest", { "font-size": 11.5, fill: C.sub });
    TX(g, 660, 298, "(Fig. 2: text queries would", { "font-size": 11.5, fill: C.sub });
    TX(g, 660, 314, "miss the luna moth)", { "font-size": 11.5, fill: C.sub });

    card(g, 60, 352, 840, 88, C.orange);
    TX(g, 82, 380, "Unseen-category COCO AP50 (mean of 4 splits): OWL-ViT 41.8 vs AIT 24.3, CoAE 22.0, SiamMask 16.8.", { "font-size": 12.5, fill: C.ink });
    TX(g, 82, 402, "k = 10 query embeddings: 46.8 unseen / 55.1 seen. Paper: 72% margin over best task-specific prior work.", { "font-size": 12.5, fill: C.ink });
    TX(g, 82, 424, "No query-target feature entanglement at inference: many queries run in one pass.", { "font-size": 12, fill: C.sub });

    strip(g, 462, "The head accepts image embeddings, so one-shot detection needs zero model changes.", C.blue);
  });

  /* ============ Scene 6: headline results ============ */
  step("Headline numbers", "Tables 1-2 and Figs. 3-4: zero-shot LVIS and one-shot COCO", function (g) {
    card(g, 60, 108, 420, 252, C.teal);
    TX(g, 80, 134, "LVIS v1.0 val, AP rare (zero-shot)", { "font-size": 13, fill: C.teal });
    TX(g, 80, 162, "OWL-ViT L/14 CLIP", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 170, 150, 31.2 / 35.0, C.teal, "31.2");
    TX(g, 80, 210, "ViLD-ens EffNet-b7", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 218, 150, 26.3 / 35.0, C.grey, "26.3");
    TX(g, 80, 258, "GLIP Swin-L", { "font-size": 12, fill: C.ink });
    hbar(g, 80, 266, 150, 17.1 / 35.0, C.grey, "17.1");
    TX(g, 80, 306, "AP overall 34.6 (same model);", { "font-size": 12, fill: C.sub });
    TX(g, 80, 324, "COCO AP 43.5 / O365 AP 15.8", { "font-size": 12, fill: C.sub });
    TX(g, 80, 342, "(transfer, explicitly not zero-shot)", { "font-size": 11.5, fill: C.dim });

    card(g, 500, 108, 400, 252, C.blue);
    TX(g, 520, 134, "one-shot COCO AP50, unseen mean", { "font-size": 13, fill: C.blue });
    TX(g, 520, 162, "OWL-ViT (k=1)", { "font-size": 12, fill: C.ink });
    hbar(g, 520, 170, 130, 41.8 / 50.0, C.blue, "41.8");
    TX(g, 520, 210, "AIT", { "font-size": 12, fill: C.ink });
    hbar(g, 520, 218, 130, 24.3 / 50.0, C.grey, "24.3");
    TX(g, 520, 258, "CoAE", { "font-size": 12, fill: C.ink });
    hbar(g, 520, 266, 130, 22.0 / 50.0, C.grey, "22.0");
    TX(g, 520, 306, "OWL-ViT k=10: 46.8 unseen,", { "font-size": 12, fill: C.sub });
    TX(g, 520, 324, "55.1 seen; seen splits: SiamMask", { "font-size": 12, fill: C.sub });
    TX(g, 520, 342, "37.6, CoAE 40.9, AIT 47.5, ours 49.1", { "font-size": 11.5, fill: C.dim });

    card(g, 60, 378, 840, 64, C.orange);
    TX(g, 82, 402, "Scaling: image-level accuracy is necessary but not sufficient (Pearson r = 0.73);", { "font-size": 12.5, fill: C.ink });
    TX(g, 82, 424, "pure ViTs scale best at large compute and on zero-shot categories (Figs. 3-4).", { "font-size": 12.5, fill: C.ink });

    strip(g, 462, "Simple architecture + web-scale pre-training + a careful recipe = competitive open-world detection.", C.teal);
  });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Simple Open-Vocabulary Object Detection with Vision Transformers", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Minderer et al. — Google Research — ECCV 2022 — CLIP pre-training into open-vocab detection", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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