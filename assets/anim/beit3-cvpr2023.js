/* BEiT-3: Image as a Foreign Language - BEiT Pretraining for All Vision and Vision-Language Tasks (CVPR 2023)
 * — Wang, Wang, Gu, Du, Cui, Dong, Wei, Liu. Microsoft Research Asia + Wuhan University.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with the site's other paper animations.
 * Usage: <script src="assets/anim/beit3-cvpr2023.js"></script>
 *        PaperAnim.mount(document.getElementById("stage"));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */(function () {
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
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
    };
  }
  function sarr(g, x1, y1, x2, y2, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x1, y1: y1, x2: x1, y2: y1, stroke: color, "stroke-width": w || 2.5 }, grp);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var hd = S("path", {
      d: "M" + x2 + " " + y2 + " l" + (-10 * Math.cos(ang - 0.45)) + " " + (-10 * Math.sin(ang - 0.45)) +
         " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " l" + (6 * Math.cos(ang)) + " " + (6 * Math.sin(ang)) + " z",
      fill: color, opacity: 0
    }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x1 + (x2 - x1) * e);
        ln.setAttribute("y2", y1 + (y2 - y1) * e);
        hd.setAttribute("opacity", e > 0.9 ? 1 : 0);
      }
    };
  }

  /* ---------- palette (shared engine palette) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }

  /* ---------- Scene 1 - three masked streams, one backbone ---------- */
  step(
    "BEiT-3 pretrains on three streams: images, monomodal text, and image-text pairs. All become token sequences that flow through one Multiway Transformer - shared self-attention over everything, with the feed-forward experts split by modality. One task, one stack, every modality.",
    "Images, words, and pair text all enter the same transformer as tokens.",
    function (gr) {
      var inputs = [
        ["image stream", "224x224, 14x14 patches", C.blue, 125],
        ["text stream", "monomodal words", C.teal, 221],
        ["pair stream", "text of 21M image-text pairs", C.orange, 317]
      ];
      var gs = [], subs = [];
      for (var i = 0; i < 3; i++) {
        var g = S("g", { opacity: 0 }, gr);
        S("rect", { x: 55, y: inputs[i][3], width: 230, height: 76, rx: 11,
          fill: "#141b23", stroke: inputs[i][2], "stroke-width": 2 }, g);
        TX(g, 170, inputs[i][3] + 32, inputs[i][0], { "font-size": 16, "font-weight": 700,
          fill: inputs[i][2], "text-anchor": "middle" });
        TX(g, 170, inputs[i][3] + 56, inputs[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        gs.push(g);
        subs.push(sarr(gr, 290, inputs[i][3] + 38, 430, 250, inputs[i][2]));
      }
      var bp = panel(gr, 435, 130, 260, 240, { title: "Multiway Transformer", tcolor: C.ink, stroke: "#3a4756" });
      TX(bp, 565, 190, "40 layers", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(bp, 565, 216, "1408 hidden - 16 heads", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(bp, 565, 254, "shared self-attention", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(bp, 565, 282, "over all tokens jointly", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(bp, 565, 322, "per-modality FFN experts", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      var out = arrow(gr, 700, 250, 60, C.dim);
      var op = panel(gr, 765, 165, 150, 170, { title: "reuse as", tcolor: C.ink });
      var uses = ["vision encoder", "language encoder", "fusion encoder", "dual encoder", "image-to-text"];
      for (var u = 0; u < 5; u++) TX(op, 840, 215 + u * 24, uses[u], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var ft = TX(gr, 480, 452, "the same mask-then-predict task trains every stream - no per-modality pretraining loss", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < 3; i++) gs[i].setAttribute("opacity", clamp((e - i * 0.12) * 4, 0, 1));
          for (var j = 0; j < subs.length; j++) subs[j].grow(clamp((e - 0.15 - j * 0.12) * 3, 0, 1));
          bp.setAttribute("opacity", clamp((e - 0.45) * 3, 0, 1));
          out.grow(clamp((e - 0.7) * 3, 0, 1));
          op.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1));
          ft.setAttribute("opacity", clamp((e - 0.85) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 2 - one task: mask then predict ---------- */
  step(
    "The single pretraining task is masked data modeling: hide part of each sequence, predict what was hidden. Images lose 40% of patches in blocks; monomodal text loses 15% of tokens; pair text loses 50%. Targets are discrete tokens - BEiT v2 visual tokens for images, SentencePiece words for text.",
    "Mask 40% of patches, 15% of words, 50% of pair text - then predict them.",
    function (gr) {
      var grids = [
        { x: 55, title: "image patches", rate: "40% masked, block-wise", col: C.blue,
          cells: [], masked: [6, 7, 16, 17, 22, 23, 28, 29, 30, 31, 3, 9, 14, 19, 26, 36, 41] },
        { x: 355, title: "monomodal text", rate: "15% of tokens masked", col: C.teal,
          cells: [], masked: [5, 12, 19, 24] },
        { x: 655, title: "image-text pair text", rate: "50% of tokens masked", col: C.orange,
          cells: [], masked: [1, 2, 4, 6, 9, 10, 13] }
      ];
      var panelsG = [], mks = [], marks = [];
      for (var i = 0; i < 3; i++) {
        var gd = grids[i];
        var g = panel(gr, gd.x, 130, 250, 260, { title: gd.title, tcolor: gd.col });
        panelsG.push(g);
        var cols = i === 0 ? 7 : 5, rows = i === 0 ? 6 : (i === 1 ? 5 : 3);
        var cw = i === 0 ? 26 : 38, ch = i === 0 ? 26 : 30;
        var n = cols * rows;
        var x0 = gd.x + (250 - cols * (cw + 6) + 6) / 2, y0 = 165;
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
          var k = r * cols + c;
          var m = gd.masked.indexOf(k) >= 0;
          var cell = S("rect", { x: x0 + c * (cw + 6), y: y0 + r * (ch + 6), width: cw, height: ch, rx: 4,
            fill: m ? "#3d1622" : "#1b2735", stroke: m ? C.red : gd.col, "stroke-width": m ? 2 : 1, opacity: 0 }, g);
          gd.cells.push({ el: cell, m: m, order: k });
          if (m) marks.push(TX(g, x0 + c * (cw + 6) + cw / 2, y0 + r * (ch + 6) + ch / 2 + 4, "?", { "font-size": 13, fill: C.red, "text-anchor": "middle", opacity: 0 }));
        }
        var lab = TX(g, gd.x + 125, 418, gd.rate, { "font-size": 14, "font-weight": 700, fill: gd.col, "text-anchor": "middle", opacity: 0 });
        mks.push(lab);
      }
      var ft = TX(gr, 480, 452, "recover the masked tokens - the only objective; alignment across modalities falls out of it", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < 3; i++) panelsG[i].setAttribute("opacity", clamp((e - i * 0.1) * 4, 0, 1));
          var t = clamp((e - 0.3) / 0.5, 0, 1);
          for (var i2 = 0; i2 < 3; i2++) {
            var cells = grids[i2].cells;
            for (var j = 0; j < cells.length; j++)
              cells[j].el.setAttribute("opacity", clamp(t * cells.length - j, 0, 1) * (cells[j].m ? 0.55 + 0.45 * t : 1));
          }
          for (var q = 0; q < marks.length; q++) marks[q].setAttribute("opacity", t);
          for (var m = 0; m < 3; m++) mks[m].setAttribute("opacity", clamp((e - 0.55 - m * 0.08) * 4, 0, 1));
          ft.setAttribute("opacity", clamp((e - 0.85) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 3 - inside a block: shared attention, expert FFNs ---------- */
  step(
    "Each of the 40 layers mixes all tokens with one shared multi-head self-attention (16 heads, 1408 hidden, 6144 FFN intermediate), then routes every token to its modality's feed-forward expert: vision 692M, language 692M, vision-language 52M. The experts are the only modality-specific parameters - 317M shared on top, 1.9B total.",
    "Shared attention + three FFN experts = 1.9B parameters.",
    function (gr) {
      var toks = [];
      var cols = [C.blue, C.teal, C.orange];
      for (var i = 0; i < 12; i++)
        toks.push(S("rect", { x: 60 + (i % 3) * 34, y: 140 + Math.floor(i / 3) * 42, width: 26, height: 30, rx: 5,
          fill: "#1b2735", stroke: cols[i % 3], "stroke-width": 1.5, opacity: 0 }, gr));
      var lt = TX(gr, 110, 356, "tokens of all 3 streams", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var at = panel(gr, 290, 160, 240, 170, { title: "shared self-attention", tcolor: C.ink, stroke: "#3a4756" });
      TX(at, 410, 240, "16 heads", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(at, 410, 266, "sees every modality", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var a1 = sarr(gr, 195, 250, 285, 250, C.dim);
      var experts = [
        ["V-FFN", "692M", C.blue, 112],
        ["L-FFN", "692M", C.teal, 202],
        ["VL-FFN", "52M", C.orange, 292]
      ];
      var eg = [], es = [];
      for (var e = 0; e < 3; e++) {
        var g = S("g", { opacity: 0 }, gr);
        S("rect", { x: 640, y: experts[e][3], width: 180, height: 68, rx: 11,
          fill: "#141b23", stroke: experts[e][2], "stroke-width": 2 }, g);
        TX(g, 730, experts[e][3] + 28, experts[e][0] + "  " + experts[e][1], { "font-size": 16, "font-weight": 700,
          fill: experts[e][2], "text-anchor": "middle" });
        TX(g, 730, experts[e][3] + 50, "FFN intermediate 6144", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        eg.push(g);
        es.push(sarr(gr, 535, 250, 635, experts[e][3] + 34, experts[e][2]));
      }
      var tot = panel(gr, 290, 380, 530, 70, {});
      var t1 = TX(tot, 555, 412, "317M shared  +  experts  =  1.9B total", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var lt2 = TX(tot, 555, 436, "only the FFN layers know the modality", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < 12; i++) toks[i].setAttribute("opacity", clamp((e - i * 0.03) * 4, 0, 1));
          a1.grow(clamp((e - 0.3) * 3, 0, 1));
          at.setAttribute("opacity", clamp((e - 0.35) * 4, 0, 1));
          for (var j = 0; j < 3; j++) es[j].grow(clamp((e - 0.5 - j * 0.08) * 3, 0, 1));
          for (var k = 0; k < 3; k++) eg[k].setAttribute("opacity", clamp((e - 0.55 - k * 0.08) * 4, 0, 1));
          tot.setAttribute("opacity", clamp((e - 0.8) * 4, 0, 1));
          t1.setAttribute("opacity", clamp((e - 0.82) * 4, 0, 1));
          lt.setAttribute("opacity", clamp(e * 4, 0, 1));
          lt2.setAttribute("opacity", clamp((e - 0.84) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 4 - one stack, five layouts ---------- */
  step(
    "After pretraining the same weights are re-laid-out five ways (Figure 3): vision encoder for images only, language encoder for text only, fusion encoder attending over image and text together, dual encoder running two towers for retrieval, and image-to-text generation. Downstream tasks pick a layout, not a new model.",
    "One pretrained stack, five encoder layouts for every task.",
    function (gr) {
      var titles = [
        ["(a) Vision", "encoder"], ["(b) Language", "encoder"],
        ["(c) Fusion", "encoder"], ["(d) Dual", "encoder"],
        ["(e) Image-to-", "Text Generation"]
      ];
      var gs = [];
      function inBox(g, x, y, w, label, col) {
        S("rect", { x: x, y: y, width: w, height: 26, rx: 6, fill: "#1b2735", stroke: col, "stroke-width": 1.5 }, g);
        TX(g, x + w / 2, y + 18, label, { "font-size": 13, fill: col, "text-anchor": "middle" });
      }
      function stack(g, x, y, w, h, big) {
        S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#182230", stroke: "#3a4756", "stroke-width": 1.5 }, g);
        if (big) {
          TX(g, x + w / 2, y + h / 2 - 2, "BEiT-3", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
          TX(g, x + w / 2, y + h / 2 + 18, "40 layers", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        } else {
          TX(g, x + w / 2, y + 18, "enc", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        }
      }
      function ln(g, x1, y1, x2, y2) {
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.dim, "stroke-width": 1.5 }, g);
      }
      for (var i = 0; i < 5; i++) {
        var x = 48 + i * 178, cx = x + 81, bw = 64, bx = cx - bw / 2;
        var g = S("g", { opacity: 0 }, gr);
        S("rect", { x: x, y: 130, width: 162, height: 280, rx: 11, fill: "#10161d", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, cx, 158, titles[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, cx, 178, titles[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        if (i === 3) {
          /* dual: image tower and text tower encode separately, then compare */
          inBox(g, bx, 196, bw, "img", C.blue);
          stack(g, x + 46, 232, 70, 26, false);
          inBox(g, bx, 272, bw, "txt", C.teal);
          stack(g, x + 46, 308, 70, 26, false);
          ln(g, cx, 222, cx, 230);
          ln(g, cx, 298, cx, 306);
          S("rect", { x: bx, y: 348, width: bw, height: 26, rx: 6, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
          TX(g, cx, 366, "sim", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
          ln(g, cx, 334, cx, 346);
          ln(g, x + 116, 245, x + 132, 245);
          ln(g, x + 132, 245, x + 132, 361);
          ln(g, x + 132, 361, x + 115, 361);
        } else if (i === 2) {
          /* fusion: image and text tokens enter one sequence, joint attention */
          inBox(g, bx, 192, bw, "img", C.blue);
          inBox(g, bx, 226, bw, "txt", C.teal);
          ln(g, cx, 218, cx, 224);
          stack(g, x + 31, 258, 100, 84, true);
          ln(g, cx, 252, cx, 256);
          inBox(g, bx, 360, bw, "feat", C.sub);
          ln(g, cx, 342, cx, 358);
        } else {
          /* single-modality towers: (a) vision, (b) language, (e) generation */
          inBox(g, bx, 196, bw, i === 1 ? "txt" : "img", i === 1 ? C.teal : C.blue);
          ln(g, cx, 222, cx, 240);
          stack(g, x + 31, 242, 100, 92, true);
          ln(g, cx, 334, cx, 352);
          inBox(g, bx, 354, bw, i === 4 ? "txt..." : "feat", C.sub);
        }
        gs.push(g);
      }
      var ft = TX(gr, 480, 452, "each layout keeps all 40 layers - the difference is which tokens enter the sequence", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < 5; i++) gs[i].setAttribute("opacity", clamp((e - i * 0.14) * 3, 0, 1));
          ft.setAttribute("opacity", clamp((e - 0.8) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- Scene 5 - headline ---------- */
  step(
    "The payoff: one pretrained model pushes state of the art across vision and vision-language tasks - VQAv2 test-std 84.03, NLVR2 test-P 92.58, COCO captioning CIDEr 147.6, ADE20K mIoU 62.8, COCO detection AP 63.7, instance AP 54.8 - trained on 21M image-text pairs, 14M images and 160GB of text.",
    "1.9B parameters, one task, state of the art on six benchmarks.",
    function (gr) {
      var tiles = [
        ["1.9B", "parameters, 40 layers", C.ink],
        ["84.03", "VQAv2 test-std - single model", C.blue],
        ["92.58", "NLVR2 test-P", C.teal],
        ["147.6", "COCO captioning CIDEr", C.orange],
        ["62.8", "ADE20K semantic mIoU", C.blue],
        ["63.7", "COCO detection AP", C.teal]
      ];
      var tg = [];
      for (var i = 0; i < 6; i++) {
        var x = 55 + (i % 3) * 292, y = 120 + Math.floor(i / 3) * 128;
        var g = S("g", { opacity: 0 }, gr);
        S("rect", { x: x, y: y, width: 272, height: 112, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 136, y + 56, tiles[i][0], { "font-size": 34, "font-weight": 800, fill: tiles[i][2], "text-anchor": "middle" });
        TX(g, x + 136, y + 88, tiles[i][1], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        tg.push(g);
      }
      var ft = TX(gr, 480, 432, "pretraining mix: 21M image-text pairs + 14M images + 160GB text, 1M steps, batch 6144", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var hd = TX(gr, 480, 466, "image as a foreign language the backbone speaks fluently", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (e) {
          for (var i = 0; i < 6; i++) {
            var t = clamp((e - i * 0.1) * 3, 0, 1);
            tg[i].setAttribute("opacity", t);
            tg[i].setAttribute("transform", "translate(0," + (1 - ease(t)) * 14 + ")");
          }
          ft.setAttribute("opacity", clamp((e - 0.7) * 4, 0, 1));
          hd.setAttribute("opacity", clamp((e - 0.85) * 4, 0, 1));
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 52, "BEiT-3", { "font-size": 21, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 82, "Wang et al. - masked data modeling over images, text and pairs trains one 1.9B backbone, reused as five encoders", { "font-size": 14, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var gr = S("g", { display: "none" }, svg);
      return { g: gr, api: st.build(gr) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap;}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;border:none;border-radius:10px;cursor:pointer;font-family:inherit;}" +
      ".pwa-nav{background:#3b82f6;color:#fff;}" +
      ".pwa-play{background:#2dd4bf;color:#04231c;}" +
      ".pwa-cap{flex:1 1 240px;font-size:15px;color:#c6d0da;}" +
      ".pwa-ind{font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;}";
    root.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.className = cls;
      b.textContent = label;
      if (title) b.title = title;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.className = "pwa-cap";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.className = "pwa-ind";
    bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var q = new URLSearchParams(location.search).get("step");
    if (q !== null) {
      idx = clamp((parseInt(q, 10) || 1) - 1, 0, scenes.length - 1);
      t = 1;
      playing = false;
    }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1;
      playing = false;
    }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last;
      last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
  }

  window.PaperAnim = { mount: mount };})();
