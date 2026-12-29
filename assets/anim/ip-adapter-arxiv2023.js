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
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function chip(g, x, y, w, h, label, col) {
    var gg = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "none", stroke: col || C.line, "stroke-width": 2 }, gg);
    TX(gg, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: col || C.sub, "text-anchor": "middle", "font-weight": 700 });
    return gg;
  }
  function head(g, s) { TX(g, 40, 128, s, { "font-size": 22, "font-weight": 800, fill: C.ink }); }
  step("Text prompts force every detail through words; fine-tuning for image prompts costs a whole new model.", "Identity, exact style and layout are hard to spell out - and hard to compress into a caption.", function (g) {
    head(g, "Text Alone Is a Narrow Channel");
    var tb = S("rect", { x: 40, y: 140, width: 300, height: 120, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g);
    var tt1 = TX(g, 60, 170, "text prompt", { "font-size": 14, "font-weight": 800, fill: C.blue });
    var tt2 = TX(g, 60, 196, '"a cat on a windowsill,', { "font-size": 12, fill: C.sub });
    var tt3 = TX(g, 60, 216, 'golden hour, soft fur..."', { "font-size": 12, fill: C.sub });
    var tt4 = TX(g, 60, 244, "which cat? which style?", { "font-size": 12, "font-style": "italic", fill: C.dim });
    var a1 = arrow(g, 344, 200, 384, 200, C.line);
    var enc = S("rect", { x: 388, y: 165, width: 130, height: 70, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    var enct = TX(g, 453, 195, "CLIP text", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var enct2 = TX(g, 453, 215, "encoder", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var a2 = arrow(g, 522, 200, 562, 200, C.line);
    var un = S("rect", { x: 566, y: 165, width: 150, height: 70, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    var unt = TX(g, 641, 195, "SD UNet", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var unt2 = TX(g, 641, 215, "(frozen)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var a3 = arrow(g, 720, 200, 760, 200, C.line);
    var img = S("rect", { x: 764, y: 155, width: 150, height: 90, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    var imgt = TX(g, 839, 195, "generated", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var imgt2 = TX(g, 839, 215, "image", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 40, y1: 300, x2: 920, y2: 300, stroke: C.line, "stroke-width": 1 }, g);
    var miss = [];
    var misses = ["exact identity of a person or pet", "the precise style of a reference picture", "layout details with no vocabulary"];
    for (var i = 0; i < 3; i++) {
      miss.push(TX(g, 60, 330 + i * 26, "lost in words:  " + misses[i], { "font-size": 13, fill: C.red }));
    }
    var fix = S("rect", { x: 470, y: 316, width: 450, height: 92, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g);
    var fixt = TX(g, 490, 344, "the old fix: fine-tune for image prompts", { "font-size": 14, "font-weight": 800, fill: C.orange });
    var fixt2 = TX(g, 490, 370, "860-1229M parameters retrained from a base model;", { "font-size": 12, fill: C.sub });
    var fixt3 = TX(g, 490, 390, "new checkpoint, no text prompts, no ControlNet.", { "font-size": 12, fill: C.sub });
    chip(g, 40, 430, 880, 44, "AN IMAGE IS WORTH A THOUSAND WORDS - BUT WORDS ARE ALL SD ACCEPTS", C.orange);
    return {
      update: function (tt) {
        var els = [tb, tt1, tt2, tt3, tt4, a1, enc, enct, enct2, a2, un, unt, unt2, a3, img, imgt, imgt2];
        for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp((tt - i * 0.03) / 0.2, 0, 1));
        for (var m = 0; m < miss.length; m++) miss[m].setAttribute("opacity", clamp((tt - 0.55 - m * 0.06) / 0.15, 0, 1));
        fix.setAttribute("opacity", clamp((tt - 0.7) / 0.15, 0, 1));
        fixt.setAttribute("opacity", clamp((tt - 0.75) / 0.15, 0, 1));
        fixt2.setAttribute("opacity", clamp((tt - 0.8) / 0.15, 0, 1));
        fixt3.setAttribute("opacity", clamp((tt - 0.85) / 0.15, 0, 1));
      }
    };
  });
  step("A frozen CLIP image encoder plus a tiny trainable projection turns one reference photo into four pseudo-tokens.", "Only 22M parameters in total - about 2.5% of the SD UNet it conditions.", function (g) {
    head(g, "Two Parts, Twenty-Two Million Parameters");
    var ip = S("rect", { x: 40, y: 180, width: 130, height: 90, rx: 10, fill: C.bg, stroke: C.purple, "stroke-width": 2 }, g);
    var ipt = TX(g, 105, 220, "image", { "font-size": 14, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    var ipt2 = TX(g, 105, 240, "prompt", { "font-size": 14, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    var a1 = arrow(g, 174, 225, 210, 225, C.line);
    var ce = S("rect", { x: 214, y: 180, width: 170, height: 90, rx: 10, fill: C.bg, stroke: C.line, "stroke-width": 2 }, g);
    var cet = TX(g, 299, 210, "CLIP ViT-H/14", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var cet2 = TX(g, 299, 232, "image encoder", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var cet3 = TX(g, 299, 254, "FROZEN", { "font-size": 12, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
    var a2 = arrow(g, 388, 225, 424, 225, C.line);
    var ge = S("rect", { x: 428, y: 195, width: 120, height: 60, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g);
    var get_ = TX(g, 488, 220, "global", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    var get2 = TX(g, 488, 240, "embedding", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    var a3 = arrow(g, 552, 225, 588, 225, C.teal);
    var pj = S("rect", { x: 592, y: 180, width: 150, height: 90, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    var pjt = TX(g, 667, 205, "projection", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var pjt2 = TX(g, 667, 227, "linear + LayerNorm", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var pjt3 = TX(g, 667, 250, "TRAINABLE", { "font-size": 12, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var a4 = arrow(g, 746, 225, 782, 225, C.line);
    var toks = [];
    for (var i = 0; i < 4; i++) {
      toks.push(S("rect", { x: 786 + i * 36, y: 205, width: 30, height: 40, rx: 6, fill: C.bg, stroke: C.purple, "stroke-width": 2 }, g));
      toks.push(TX(g, 801 + i * 36, 230, "t" + (i + 1), { "font-size": 12, "font-weight": 700, fill: C.purple, "text-anchor": "middle" }));
    }
    var tkn = TX(g, 858, 270, "N = 4 tokens", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 40, y1: 316, x2: 920, y2: 316, stroke: C.line, "stroke-width": 1 }, g);
    var note = TX(g, 60, 350, "Same shape as a 4-token text prompt - the UNet cannot tell the difference.", { "font-size": 14, fill: C.ink });
    var note2 = TX(g, 60, 378, "CLIP's embedding space is caption-aligned, so content and style arrive ready to use.", { "font-size": 12, fill: C.sub });
    chip(g, 40, 430, 880, 44, "ONE FROZEN ENCODER + 22M TRAINABLE PARAMETERS = AN IMAGE PROMPT", C.teal);
    return {
      update: function (tt) {
        var els = [ip, ipt, ipt2, a1, ce, cet, cet2, cet3, a2, ge, get_, get2, a3, pj, pjt, pjt2, pjt3, a4, tkn];
        for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp((tt - i * 0.03) / 0.18, 0, 1));
        for (var k = 0; k < toks.length; k++) toks[k].setAttribute("opacity", clamp((tt - 0.62 - ((k / 2) | 0) * 0.05) / 0.15, 0, 1));
        note.setAttribute("opacity", clamp((tt - 0.8) / 0.15, 0, 1));
        note2.setAttribute("opacity", clamp((tt - 0.85) / 0.15, 0, 1));
      }
    };
  });
  step("Each of the UNet's 16 cross-attention layers grows a parallel image branch; outputs are simply added.", "New key/value matrices, initialized from the text weights, converge fast.", function (g) {
    head(g, "Decoupled Cross-Attention Inside the UNet");
    var bad = S("rect", { x: 40, y: 130, width: 250, height: 150, rx: 10, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g);
    var badt = TX(g, 60, 158, "SIMPLE ADAPTER", { "font-size": 13, "font-weight": 800, fill: C.red });
    var badt2 = TX(g, 60, 184, "image features concatenated", { "font-size": 12, fill: C.sub });
    var badt3 = TX(g, 60, 204, "with text, fed to frozen", { "font-size": 12, fill: C.sub });
    var badt4 = TX(g, 60, 224, "cross-attention layers", { "font-size": 12, fill: C.sub });
    var badt5 = TX(g, 60, 252, "signal washed out; quality", { "font-size": 12, "font-style": "italic", fill: C.dim });
    var badt6 = TX(g, 60, 270, "and consistency both drop", { "font-size": 12, "font-style": "italic", fill: C.dim });
    var q = S("rect", { x: 330, y: 190, width: 120, height: 60, rx: 10, fill: C.bg, stroke: C.ink, "stroke-width": 2 }, g);
    var qt = TX(g, 390, 215, "queries Q", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var qt2 = TX(g, 390, 235, "from latent", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var ta = arrow(g, 454, 200, 520, 165, C.blue);
    var ia = arrow(g, 454, 240, 520, 285, C.teal);
    var tb = S("rect", { x: 524, y: 130, width: 220, height: 70, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g);
    var tbt = TX(g, 634, 155, "text cross-attention", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    var tbt2 = TX(g, 634, 178, "K, V frozen  (text)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var ib = S("rect", { x: 524, y: 250, width: 220, height: 70, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    var ibt = TX(g, 634, 275, "image cross-attention", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var ibt2 = TX(g, 634, 298, "K', V' TRAINABLE  (image)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var sa = arrow(g, 748, 165, 800, 210, C.blue);
    var sb = arrow(g, 748, 285, 800, 240, C.teal);
    var sum = S("circle", { cx: 830, cy: 225, r: 22, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g);
    var sumt = TX(g, 830, 231, "+", { "font-size": 20, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
    var x16 = TX(g, 634, 350, "x 16 layers  -  only 2 new matrices per layer", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 40, y1: 380, x2: 920, y2: 380, stroke: C.line, "stroke-width": 1 }, g);
    var note = TX(g, 60, 405, "Image features never pass through frozen text weights - each prompt gets its own learnable path.", { "font-size": 13, fill: C.ink });
    chip(g, 40, 430, 880, 44, "TWO ATTENTION BRANCHES, ONE SUMMED OUTPUT, NO FROZEN WEIGHTS TOUCHED", C.teal);
    return {
      update: function (tt) {
        bad.setAttribute("opacity", clamp(tt / 0.15, 0, 1));
        var bt = [badt, badt2, badt3, badt4, badt5, badt6];
        for (var b = 0; b < bt.length; b++) bt[b].setAttribute("opacity", clamp((tt - 0.05 - b * 0.02) / 0.12, 0, 1));
        q.setAttribute("opacity", clamp((tt - 0.2) / 0.15, 0, 1));
        qt.setAttribute("opacity", clamp((tt - 0.22) / 0.15, 0, 1));
        qt2.setAttribute("opacity", clamp((tt - 0.24) / 0.15, 0, 1));
        ta.setAttribute("opacity", clamp((tt - 0.32) / 0.12, 0, 1));
        tb.setAttribute("opacity", clamp((tt - 0.36) / 0.15, 0, 1));
        tbt.setAttribute("opacity", clamp((tt - 0.38) / 0.15, 0, 1));
        tbt2.setAttribute("opacity", clamp((tt - 0.4) / 0.15, 0, 1));
        ia.setAttribute("opacity", clamp((tt - 0.5) / 0.12, 0, 1));
        ib.setAttribute("opacity", clamp((tt - 0.54) / 0.15, 0, 1));
        ibt.setAttribute("opacity", clamp((tt - 0.56) / 0.15, 0, 1));
        ibt2.setAttribute("opacity", clamp((tt - 0.58) / 0.15, 0, 1));
        sa.setAttribute("opacity", clamp((tt - 0.66) / 0.12, 0, 1));
        sb.setAttribute("opacity", clamp((tt - 0.7) / 0.12, 0, 1));
        sum.setAttribute("opacity", clamp((tt - 0.74) / 0.12, 0, 1));
        sumt.setAttribute("opacity", clamp((tt - 0.76) / 0.12, 0, 1));
        x16.setAttribute("opacity", clamp((tt - 0.82) / 0.12, 0, 1));
        note.setAttribute("opacity", clamp((tt - 0.88) / 0.12, 0, 1));
      }
    };
  });
  step("The branches are detached, so a single scalar at sampling time sets how strongly the image steers.", "Lambda = 0 recovers plain text-to-image; lambda = 1 with empty text is image-only.", function (g) {
    head(g, "One Knob at Inference: Lambda");
    var txb = S("rect", { x: 40, y: 140, width: 180, height: 60, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g);
    var txT = TX(g, 130, 165, "text branch", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    var txT2 = TX(g, 130, 185, "frozen weights", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var imx = S("rect", { x: 40, y: 230, width: 180, height: 60, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    var imT = TX(g, 130, 255, "image branch", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var imT2 = TX(g, 130, 275, "x lambda", { "font-size": 12, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var a1 = arrow(g, 224, 170, 300, 205, C.blue);
    var a2 = arrow(g, 224, 260, 300, 225, C.teal);
    var out = S("rect", { x: 304, y: 185, width: 150, height: 60, rx: 10, fill: C.bg, stroke: C.ink, "stroke-width": 2 }, g);
    var outT = TX(g, 379, 210, "UNet layer out", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var outT2 = TX(g, 379, 230, "text + lambda x image", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 500, y1: 120, x2: 500, y2: 390, stroke: C.line, "stroke-width": 1 }, g);
    var rows = [];
    var cases = [
      ["lambda = 0", "pure text-to-image; adapter invisible", C.dim],
      ["lambda = 0.5", "blend: reference style + written content", C.orange],
      ["lambda = 1.0", "image-only prompt with empty text", C.teal]
    ];
    for (var i = 0; i < 3; i++) {
      rows.push(TX(g, 540, 155 + i * 70, cases[i][0], { "font-size": 15, "font-weight": 800, fill: cases[i][2] }));
      rows.push(TX(g, 540, 178 + i * 70, cases[i][1], { "font-size": 12, fill: C.sub }));
      var bx = S("rect", { x: 540, y: 190 + i * 70, width: 340, height: 8, rx: 4, fill: C.line }, g);
      rows.push(bx);
      var fillw = [8, 180, 340][i];
      var bf = S("rect", { x: 540, y: 190 + i * 70, width: fillw, height: 8, rx: 4, fill: cases[i][2] }, g);
      rows.push(bf);
    }
    var note = TX(g, 60, 340, "Tuned after training -", { "font-size": 14, "font-weight": 700, fill: C.ink });
    var note2 = TX(g, 60, 362, "no retraining, per sample.", { "font-size": 14, "font-weight": 700, fill: C.ink });
    chip(g, 40, 430, 880, 44, "IMAGE STRENGTH BECOMES A SAMPLING-TIME SLIDER, NOT A TRAINING DECISION", C.orange);
    return {
      update: function (tt) {
        var els = [txb, txT, txT2, imx, imT, imT2, a1, a2, out, outT, outT2, note, note2];
        for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", clamp((tt - i * 0.025) / 0.18, 0, 1));
        for (var r = 0; r < rows.length; r++) rows[r].setAttribute("opacity", clamp((tt - 0.45 - ((r / 3) | 0) * 0.12) / 0.15, 0, 1));
      }
    };
  });
  step("Because the base stays frozen, one trained adapter lands on any fine-tune of the same checkpoint.", "Plus ControlNet conditions, image-to-image, inpainting, and text prompts in one pass.", function (g) {
    head(g, "Train Once, Drop Anywhere");
    var ad = S("rect", { x: 40, y: 190, width: 140, height: 70, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g);
    var adt = TX(g, 110, 218, "IP-Adapter", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var adt2 = TX(g, 110, 240, "22M params", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var targets = ["Realistic Vision V4.0", "Anything v4", "ReV Animated", "SD v1.4", "+ ControlNet"];
    var ars = [], tboxes = [], ttexts = [];
    for (var i = 0; i < 5; i++) {
      var y = 148 + i * 52;
      ars.push(arrow(g, 184, 225, 250, y + 20, C.line));
      tboxes.push(S("rect", { x: 254, y: y, width: 190, height: 40, rx: 8, fill: C.bg, stroke: C.purple, "stroke-width": 2 }, g));
      ttexts.push(TX(g, 349, y + 25, targets[i], { "font-size": 12, "font-weight": 700, fill: C.purple, "text-anchor": "middle" }));
    }
    S("line", { x1: 480, y1: 110, x2: 480, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
    var bars = [];
    var data = [["SD unCLIP 870M", 0.810, C.dim], ["Uni-ControlNet 47M", 0.736, C.dim], ["T2I-Adapter 39M", 0.648, C.dim], ["IP-Adapter 22M", 0.828, C.teal]];
    TX(g, 520, 128, "CLIP-I on COCO (higher better)", { "font-size": 13, "font-weight": 800, fill: C.ink });
    for (var j = 0; j < 4; j++) {
      var yy = 150 + j * 52;
      bars.push(TX(g, 520, yy + 12, data[j][0], { "font-size": 11, fill: C.sub }));
      var w = (data[j][1] - 0.55) / 0.35 * 300;
      bars.push(S("rect", { x: 520, y: yy + 18, width: Math.max(w, 6), height: 12, rx: 3, fill: data[j][2] }, g));
      bars.push(TX(g, 520 + Math.max(w, 6) + 8, yy + 29, data[j][1].toFixed(3), { "font-size": 11, "font-weight": 700, fill: data[j][2] }));
    }
    var note = TX(g, 520, 380, "2.5% of the UNet, on par with 40x-larger fine-tunes", { "font-size": 12, "font-style": "italic", fill: C.dim });
    bars.push(note);
    chip(g, 40, 430, 880, 44, "ONE ADAPTER, EVERY SD FINE-TUNE, TEXT AND STRUCTURE PROMPTS INCLUDED", C.teal);
    return {
      update: function (tt) {
        ad.setAttribute("opacity", clamp(tt / 0.15, 0, 1));
        adt.setAttribute("opacity", clamp((tt - 0.03) / 0.15, 0, 1));
        adt2.setAttribute("opacity", clamp((tt - 0.06) / 0.15, 0, 1));
        for (var i = 0; i < 5; i++) {
          ars[i].setAttribute("opacity", clamp((tt - 0.12 - i * 0.06) / 0.12, 0, 1));
          tboxes[i].setAttribute("opacity", clamp((tt - 0.15 - i * 0.06) / 0.12, 0, 1));
          ttexts[i].setAttribute("opacity", clamp((tt - 0.17 - i * 0.06) / 0.12, 0, 1));
        }
        for (var b = 0; b < bars.length; b++) bars[b].setAttribute("opacity", clamp((tt - 0.5 - ((b / 3) | 0) * 0.08) / 0.15, 0, 1));
      }
    };
  });function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "IP-Adapter: Text Compatible Image Prompt Adapter for Text-to-Image Diffusion Models", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A 22M-parameter adapter gives frozen Stable Diffusion an image prompt via decoupled cross-attention.", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();

