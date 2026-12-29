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
  step("Autoregressive models paint an image like a sentence: one token at a time, 256 forward passes in a fixed raster order.", "Each pixel patch waits for all tokens before it - the image is generated in the order a printer moves.", function (g) {
    head(g, "Images Are Not Sentences");
    var lb1 = TX(g, 60, 154, "sequential (GPT-style): left to right, top to bottom", { "font-size": 13, "font-weight": 800, fill: C.red });
    var cells = [];
    var order = [];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) { order.push([r, c]); }
    for (var k = 0; k < 16; k++) {
      var rr = order[k][0], cc = order[k][1];
      cells.push(S("rect", { x: 60 + cc * 32, y: 168 + rr * 32, width: 28, height: 28, rx: 4, fill: C.line, stroke: C.dim, "stroke-width": 1 }, g));
    }
    var pas = TX(g, 60, 320, "256 tokens  =  256 forward passes", { "font-size": 12, fill: C.sub });
    var pas2 = TX(g, 60, 340, "token 250 cannot start until tokens 1..249 exist", { "font-size": 12, "font-style": "italic", fill: C.dim });
    arrow(g, 226, 182, 226, 292, C.red);
    arrow(g, 66, 299, 198, 299, C.red);
    var lb2 = TX(g, 520, 154, "parallel (MaskGIT): predict everything, keep the confident", { "font-size": 13, "font-weight": 800, fill: C.teal });
    var cells2 = [];
    for (var r2 = 0; r2 < 4; r2++) for (var c2 = 0; c2 < 4; c2++) {
      cells2.push(S("rect", { x: 520 + c2 * 32, y: 168 + r2 * 32, width: 28, height: 28, rx: 4, fill: C.line, stroke: C.dim, "stroke-width": 1 }, g));
    }
    var pas3 = TX(g, 520, 320, "one pass scores all 256 tokens at once", { "font-size": 12, fill: C.sub });
    var pas4 = TX(g, 520, 340, "the most confident half stays; the rest get re-masked", { "font-size": 12, "font-style": "italic", fill: C.dim });
    var star = TX(g, 700, 215, "all 256", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    var star2 = TX(g, 700, 235, "in ONE pass", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    chip(g, 40, 430, 880, 44, "AN IMAGE HAS NO FIRST WORD - WHY GENERATE IT ONE PATCH AT A TIME?", C.red);
    return {
      update: function (tt) {
        lb1.setAttribute("opacity", clamp(tt / 0.12, 0, 1));
        for (var i = 0; i < 16; i++) cells[i].setAttribute("opacity", clamp((tt - 0.05 - i * 0.012) / 0.1, 0, 1));
        pas.setAttribute("opacity", clamp((tt - 0.3) / 0.12, 0, 1));
        pas2.setAttribute("opacity", clamp((tt - 0.35) / 0.12, 0, 1));
        lb2.setAttribute("opacity", clamp((tt - 0.45) / 0.12, 0, 1));
        for (var j = 0; j < 16; j++) cells2[j].setAttribute("opacity", clamp((tt - 0.5 - j * 0.008) / 0.1, 0, 1));
        pas3.setAttribute("opacity", clamp((tt - 0.7) / 0.12, 0, 1));
        pas4.setAttribute("opacity", clamp((tt - 0.75) / 0.12, 0, 1));
        star.setAttribute("opacity", clamp((tt - 0.8) / 0.12, 0, 1));
        star2.setAttribute("opacity", clamp((tt - 0.82) / 0.12, 0, 1));
      }
    };
  });
  step("Training is a cloze test on tokens: hide a random fraction of each image's codes, then predict only the hidden ones.", "Bidirectional attention lets every masked token see the whole visible image, not just what came before it.", function (g) {
    head(g, "Train by Filling in the Blanks");
    var toks = [];
    var hide = [1, 4, 5, 8, 11, 12];
    for (var i = 0; i < 16; i++) {
      var m = hide.indexOf(i) >= 0;
      toks.push(S("rect", { x: 60 + i * 54, y: 140, width: 48, height: 44, rx: 6, fill: m ? C.bg : C.line, stroke: m ? C.orange : C.dim, "stroke-width": 2 }, g));
      toks.push(TX(g, 84 + i * 54, 167, m ? "[M]" : "c" + (i + 1), { "font-size": 13, "font-weight": 700, fill: m ? C.orange : C.ink, "text-anchor": "middle" }));
    }
    var lb = TX(g, 60, 210, "random mask ratio per batch: some images mostly hidden, some barely hidden", { "font-size": 12, fill: C.sub });
    arrow(g, 480, 230, 480, 260, C.line);
    var tf = S("rect", { x: 330, y: 264, width: 300, height: 64, rx: 10, fill: C.bg, stroke: C.purple, "stroke-width": 2 }, g);
    var tft = TX(g, 480, 290, "MaskGIT transformer", { "font-size": 14, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    var tft2 = TX(g, 480, 312, "bidirectional self-attention + class label", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 480, 332, 480, 356, C.line);
    var l1 = TX(g, 60, 376, "loss: cross-entropy at the 6 hidden codes only", { "font-size": 12, fill: C.teal });
    var l2 = TX(g, 60, 396, "no teacher forcing, no raster order, no left-right bias", { "font-size": 12, "font-style": "italic", fill: C.dim });
    chip(g, 40, 430, 880, 44, "MASKED VISUAL TOKEN MODELING: A CLOZE TEST WHERE THE ANSWERS ARE PICTURE CODES", C.purple);
    return {
      update: function (tt) {
        for (var b = 0; b < 2; b++) {
          for (var i = 0; i < 16; i++) {
            var e = toks[b * 16 + i];
            e.setAttribute("opacity", clamp((tt - 0.03 * ((i / 8) | 0) - 0.01) / 0.12, 0, 1));
          }
        }
        lb.setAttribute("opacity", clamp((tt - 0.25) / 0.12, 0, 1));
        tf.setAttribute("opacity", clamp((tt - 0.4) / 0.12, 0, 1));
        tft.setAttribute("opacity", clamp((tt - 0.45) / 0.12, 0, 1));
        tft2.setAttribute("opacity", clamp((tt - 0.47) / 0.12, 0, 1));
        l1.setAttribute("opacity", clamp((tt - 0.6) / 0.12, 0, 1));
        l2.setAttribute("opacity", clamp((tt - 0.7) / 0.12, 0, 1));
      }
    };
  });
  step("Decoding runs a predict-keep-remask loop: score every remaining token, freeze the top n by confidence, hide the rest.", "The schedule of n is the whole game: how many tokens survive each round decides speed and quality.", function (g) {
    head(g, "The Loop: Predict, Keep, Re-mask");
    var gx = [60, 175, 290, 405, 520];
    var confs = [[], [0, 2, 5, 6, 9, 12, 13, 15], [0, 2, 5, 6, 9, 12, 13, 15, 1, 3, 7, 10], [0, 2, 5, 6, 9, 12, 13, 15, 1, 3, 7, 10, 4, 11], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]];
    var tlabels = ["t=0: all masked", "keep top 8", "keep top 12", "keep top 14", "t=4: done"];
    var grids = [];
    for (var ph = 0; ph < 5; ph++) {
      var grp = [];
      for (var i = 0; i < 16; i++) {
        var keep = confs[ph].indexOf(i) >= 0;
        grp.push(S("rect", { x: gx[ph] + (i % 4) * 26, y: 150 + ((i / 4) | 0) * 26, width: 22, height: 22, rx: 3, fill: keep ? C.teal : C.line, stroke: keep ? C.teal : C.dim, "stroke-width": 1 }, g));
      }
      grp.push(TX(g, gx[ph], 275, tlabels[ph], { "font-size": 11, "font-weight": ph === 4 ? 700 : 400, fill: ph === 4 ? C.teal : C.sub }));
      if (ph < 4) grp.push(arrow(g, gx[ph] + 108, 200, gx[ph + 1] - 6, 200, C.line));
      grids.push(grp);
    }
    var loop = [];
    loop.push(S("rect", { x: 660, y: 140, width: 180, height: 36, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g));
    loop.push(TX(g, 750, 163, "1. predict ALL tokens", { "font-size": 12, "font-weight": 700, fill: C.blue, "text-anchor": "middle" }));
    loop.push(S("rect", { x: 660, y: 186, width: 180, height: 36, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g));
    loop.push(TX(g, 750, 209, "2. keep top n by confidence", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }));
    loop.push(S("rect", { x: 660, y: 232, width: 180, height: 36, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g));
    loop.push(TX(g, 750, 255, "3. re-mask everything else", { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
    loop.push(arrow(g, 850, 158, 870, 158, C.dim));
    var note = TX(g, 660, 300, "confidence = the model's own", { "font-size": 11, fill: C.sub });
    var note2 = TX(g, 660, 318, "max softmax probability", { "font-size": 11, fill: C.sub });
    var note3 = TX(g, 60, 330, "kept tokens are never revisited -", { "font-size": 11, "font-style": "italic", fill: C.dim });
    var note4 = TX(g, 60, 348, "a wrong early guess stays locked in", { "font-size": 11, "font-style": "italic", fill: C.dim });
    var note5 = TX(g, 60, 380, "on ImageNet the toy 16-token grid becomes 256 tokens in ~8 passes", { "font-size": 12, fill: C.sub });
    chip(g, 40, 430, 880, 44, "8 PASSES FILL 256 TOKENS: EVERY ROUND DECIDES EVERYTHING AT ONCE", C.teal);
    return {
      update: function (tt) {
        for (var ph = 0; ph < 5; ph++) {
          for (var b = 0; b < grids[ph].length; b++) {
            grids[ph][b].setAttribute("opacity", clamp((tt - 0.04 - ph * 0.12 - ((b / 8) | 0) * 0.02) / 0.1, 0, 1));
          }
        }
        for (var l = 0; l < loop.length; l++) loop[l].setAttribute("opacity", clamp((tt - 0.66 - ((l / 2) | 0) * 0.05) / 0.12, 0, 1));
        note.setAttribute("opacity", clamp((tt - 0.8) / 0.12, 0, 1));
        note2.setAttribute("opacity", clamp((tt - 0.82) / 0.12, 0, 1));
        note3.setAttribute("opacity", clamp((tt - 0.84) / 0.12, 0, 1));
        note4.setAttribute("opacity", clamp((tt - 0.86) / 0.12, 0, 1));
        note5.setAttribute("opacity", clamp((tt - 0.9) / 0.12, 0, 1));
      }
    };
  });
  step("The mask schedule n(t) controls the speed-quality trade-off: concave curves commit early, convex curves keep options longer.", "Cosine wins on ImageNet: fill aggressively at first, then refine the hardest tokens last.", function (g) {
    head(g, "How Fast Should Tokens Be Unmasked?");
    S("line", { x1: 80, y1: 340, x2: 420, y2: 340, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 80, y1: 340, x2: 80, y2: 140, stroke: C.line, "stroke-width": 2 }, g);
    var xl = TX(g, 430, 358, "decoding step t", { "font-size": 12, fill: C.sub });
    var yl = TX(g, 92, 156, "tokens left masked", { "font-size": 12, fill: C.sub });
    var cos = "M 80 340 C 160 330, 200 220, 260 190 C 320 165, 380 152, 420 150";
    var lin = "M 80 340 L 420 150";
    var con = "M 80 340 C 160 335, 240 300, 320 220 C 370 175, 400 158, 420 150";
    var p1 = S("path", { d: cos, stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
    var p2 = S("path", { d: lin, stroke: C.dim, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 5" }, g);
    var p3 = S("path", { d: con, stroke: C.red, "stroke-width": 3, fill: "none" }, g);
    var lg1 = TX(g, 450, 170, "cosine  (fast early fill)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    var lg2 = TX(g, 450, 195, "linear", { "font-size": 12, fill: C.dim });
    var lg3 = TX(g, 450, 220, "convex  (slow early fill)", { "font-size": 12, "font-weight": 700, fill: C.red });
    var sw = TX(g, 95, 376, "sweet spot: T = 8-12 steps", { "font-size": 13, "font-weight": 800, fill: C.teal });
    var sw2 = TX(g, 95, 396, "smaller T: lower FID floor;  bigger T: diminishing returns", { "font-size": 11, fill: C.sub });
    var eq = TX(g, 620, 280, "n = ceil(gamma(r) * N)", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    var eq2 = TX(g, 620, 306, "gamma(r) = cos(pi/2 * r)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    var eq3 = TX(g, 620, 330, "r = t/T, N = total tokens", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    chip(g, 40, 430, 880, 44, "COSINE MASKING: FILL FAST, REFINE SLOW, STOP AT 8 TO 12 STEPS", C.teal);
    return {
      update: function (tt) {
        p2.setAttribute("opacity", clamp(tt / 0.15, 0, 1));
        p1.setAttribute("opacity", clamp((tt - 0.15) / 0.2, 0, 1));
        p3.setAttribute("opacity", clamp((tt - 0.35) / 0.2, 0, 1));
        lg1.setAttribute("opacity", clamp((tt - 0.3) / 0.12, 0, 1));
        lg2.setAttribute("opacity", clamp((tt - 0.35) / 0.12, 0, 1));
        lg3.setAttribute("opacity", clamp((tt - 0.5) / 0.12, 0, 1));
        sw.setAttribute("opacity", clamp((tt - 0.6) / 0.12, 0, 1));
        sw2.setAttribute("opacity", clamp((tt - 0.66) / 0.12, 0, 1));
        sw3.setAttribute("opacity", clamp((tt - 0.7) / 0.12, 0, 1));
        eq.setAttribute("opacity", clamp((tt - 0.75) / 0.12, 0, 1));
        eq2.setAttribute("opacity", clamp((tt - 0.8) / 0.12, 0, 1));
        eq3.setAttribute("opacity", clamp((tt - 0.85) / 0.12, 0, 1));
      }
    };
  });
  step("On ImageNet 256, MaskGIT reaches FID 6.18 with 8 decoding steps; diffusion rivals need 250, autoregressive needs 256.", "30-64x faster decoding, better FID than GANs and diffusion - and one model that inpaints and outpaints.", function (g) {
    head(g, "8 Steps, Best FID, 30-64x Faster");
    TX(g, 60, 154, "FID on ImageNet 256 (lower better)", { "font-size": 13, "font-weight": 800, fill: C.ink });
    var bars = [];
    var data = [["VQVAE-2", 31.11, C.dim], ["VQGAN", 15.78, C.dim], ["VQGAN* 256 steps", 18.65, C.dim], ["ADM diffusion", 10.94, C.dim], ["BigGAN-deep", 6.95, C.dim], ["MaskGIT 8 steps", 6.18, C.teal]];
    for (var j = 0; j < 6; j++) {
      var yy = 170 + j * 40;
      bars.push(TX(g, 60, yy + 11, data[j][0], { "font-size": 11, fill: C.sub }));
      var w = data[j][1] / 32 * 280;
      bars.push(S("rect", { x: 230, y: yy, width: Math.max(w, 5), height: 14, rx: 3, fill: data[j][2] }, g));
      bars.push(TX(g, 230 + Math.max(w, 5) + 7, yy + 12, data[j][1].toFixed(2), { "font-size": 11, "font-weight": 700, fill: data[j][2] }));
    }
    S("line", { x1: 560, y1: 120, x2: 560, y2: 410, stroke: C.line, "stroke-width": 1 }, g);
    var sp = TX(g, 600, 140, "decoding steps to one image", { "font-size": 13, "font-weight": 800, fill: C.ink });
    var spb = [];
    var spd = [["Improved DDPM", 250, C.dim], ["ADM", 250, C.dim], ["VQGAN*", 256, C.dim], ["MaskGIT", 8, C.teal]];
    for (var k = 0; k < 4; k++) {
      var y2 = 158 + k * 40;
      spb.push(TX(g, 600, y2 + 11, spd[k][0], { "font-size": 11, fill: C.sub }));
      var w2 = spd[k][1] / 256 * 220;
      spb.push(S("rect", { x: 700, y: y2, width: Math.max(w2, 5), height: 14, rx: 3, fill: spd[k][2] }, g));
      spb.push(TX(g, 700 + Math.max(w2, 5) + 7, y2 + 12, String(spd[k][1]), { "font-size": 11, "font-weight": 700, fill: spd[k][2] }));
    }
    var ed = TX(g, 600, 330, "one model also edits: inpaint, outpaint,", { "font-size": 12, fill: C.sub });
    var ed2 = TX(g, 600, 348, "class replacement, color change -", { "font-size": 12, fill: C.sub });
    var ed3 = TX(g, 600, 366, "no architecture changes, no fine-tuning", { "font-size": 12, "font-style": "italic", fill: C.dim });
    var f30 = TX(g, 60, 400, "30-64x faster end-to-end decoding than autoregressive and diffusion baselines", { "font-size": 12, "font-weight": 700, fill: C.orange });
    chip(g, 40, 430, 880, 44, "FID 6.18 IN 8 STEPS: PARALLEL DECODING BEAT 250-STEP DIFFUSION", C.teal);
    return {
      update: function (tt) {
        for (var b = 0; b < bars.length; b++) bars[b].setAttribute("opacity", clamp((tt - ((b / 3) | 0) * 0.07) / 0.13, 0, 1));
        sp.setAttribute("opacity", clamp((tt - 0.35) / 0.12, 0, 1));
        for (var s = 0; s < spb.length; s++) spb[s].setAttribute("opacity", clamp((tt - 0.4 - ((s / 3) | 0) * 0.07) / 0.13, 0, 1));
        ed.setAttribute("opacity", clamp((tt - 0.68) / 0.12, 0, 1));
        ed2.setAttribute("opacity", clamp((tt - 0.72) / 0.12, 0, 1));
        ed3.setAttribute("opacity", clamp((tt - 0.76) / 0.12, 0, 1));
        f30.setAttribute("opacity", clamp((tt - 0.82) / 0.12, 0, 1));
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
    TX(svg, 40, 54, "MaskGIT: Masked Generative Image Transformer", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Predict all 256 image tokens at once, keep the confident ones - 8 passes instead of 256.", { "font-size": 16, fill: C.sub });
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

