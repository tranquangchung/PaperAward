(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S("text", a, parent); e.textContent = str; return e; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, a, sp) { return ease((t - a) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal, "stroke-width": 2.5, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

step("Bicubic x4 fills detail in by smoothing - the MSE-optimal answer is blur.", "4x upscaling of a small crop; bicubic scores 21.59 dB PSNR / 0.6423 SSIM on the Figure 2 example.", function (g) {
  TX(g, 40, 54, "Blur is what MSE buys", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Bicubic x4 interpolation smooths away detail: 21.59 dB PSNR, 0.6423 SSIM on the Figure 2 example.", { "font-size": "17px", fill: C.sub });
  var filt = S("filter", { id: "s1blur", x: "-20%", y: "-20%", width: "140%", height: "140%" }, g);
  S("feGaussianBlur", { stdDeviation: "7" }, filt);
  var pal = ["#245a8d", "#5aa7f0", "#c04a3a", "#e06a4a", "#2a7a6a", "#8a5a3a"];
  var pat = [0, 1, 2, 3, 1, 0, 1, 2, 4, 3, 5, 1, 2, 3, 3, 4, 2, 0, 3, 4, 5, 3, 1, 2, 0, 2, 1, 5, 4, 3, 1, 0, 2, 3, 0, 1];
  function grid(px, py, cell, blurF) {
    var gg = S("g", blurF ? { filter: "url(#s1blur)" } : {}, g);
    for (var i = 0; i < 6; i++) for (var j = 0; j < 6; j++) {
      S("rect", { x: px + j * cell, y: py + i * cell, width: cell, height: cell, fill: pal[pat[i * 6 + j]] }, gg);
    }
    return gg;
  }
  var lrG = S("g", { opacity: 0 }, g);
  grid(70, 170, 20, null);
  S("rect", { x: 70, y: 170, width: 120, height: 120, fill: "none", stroke: C.line, "stroke-width": 1.4 }, lrG);
  var lrT = TX(lrG, 130, 322, "LR 24x24", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
  var a1 = mkArrow(g, 202, 230, 276, 230); a1.setAttribute("opacity", 0);
  var a1t = TX(g, 239, 208, "bicubic x4", { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var blG = S("g", { opacity: 0 }, g);
  grid(300, 110, 40, true);
  S("rect", { x: 300, y: 110, width: 240, height: 240, fill: "none", stroke: C.line, "stroke-width": 1.4 }, blG);
  TX(blG, 420, 382, "bicubic HR (soft)", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
  var a2 = mkArrow(g, 548, 230, 596, 230); a2.setAttribute("opacity", 0);
  var card = S("g", { opacity: 0 }, g);
  S("rect", { x: 600, y: 150, width: 280, height: 170, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, card);
  TX(card, 740, 187, "Figure 2 example", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
  TX(card, 740, 237, "21.59 dB", { "font-size": "30px", "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(card, 740, 272, "SSIM 0.6423", { "font-size": "18px", fill: C.sub, "text-anchor": "middle" });
  TX(card, 740, 300, "HR original is sharp", { "font-size": "12px", fill: C.dim, "text-anchor": "middle" });
  var n1 = TX(g, 70, 445, "MSE-optimal output = average of all plausible textures - a blur.", { "font-size": "15px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      lrG.setAttribute("opacity", ramp(t, 0.05, 3));
      var ar = ramp(t, 0.3, 3);
      a1.setAttribute("opacity", ar); a1t.setAttribute("opacity", ar);
      blG.setAttribute("opacity", ramp(t, 0.4, 3));
      a2.setAttribute("opacity", ramp(t, 0.6, 3));
      card.setAttribute("opacity", ramp(t, 0.68, 3));
      n1.setAttribute("opacity", ramp(t, 0.85, 4));
    }
  };
});

step("SRResNet minimizes MSE and wins PSNR, but averaged textures stay soft to the eye.", "SRResNet: 23.53 dB / 0.7832 vs bicubic 21.59 / 0.6423 - yet Set5 MOS only 3.37 vs 1.97 (Table 2).", function (g) {
  TX(g, 40, 54, "PSNR up, texture still soft", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "MSE training reaches 23.53 dB vs bicubic 21.59 - but the mean texture looks mediocre.", { "font-size": "17px", fill: C.sub });
  var filt = S("filter", { id: "s2blurA", x: "-20%", y: "-20%", width: "140%", height: "140%" }, g);
  S("feGaussianBlur", { stdDeviation: "9" }, filt);
  var filt2 = S("filter", { id: "s2blurB", x: "-20%", y: "-20%", width: "140%", height: "140%" }, g);
  S("feGaussianBlur", { stdDeviation: "3.5" }, filt2);
  var pal = ["#245a8d", "#5aa7f0", "#c04a3a", "#e06a4a", "#2a7a6a", "#8a5a3a"];
  var pat = [0, 1, 2, 3, 1, 0, 1, 2, 4, 3, 5, 1, 2, 3, 3, 4, 2, 0, 3, 4, 5, 3, 1, 2, 0, 2, 1, 5, 4, 3, 1, 0, 2, 3, 0, 1];
  function card(px, blurId, name, psnr, ssim) {
    var cg = S("g", { opacity: 0 }, g);
    S("rect", { x: px, y: 130, width: 240, height: 240, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, cg);
    var pg = S("g", { filter: "url(#" + blurId + ")" }, cg);
    for (var i = 0; i < 6; i++) for (var j = 0; j < 6; j++) {
      S("rect", { x: px + 30 + j * 30, y: 160 + i * 30, width: 30, height: 30, fill: pal[pat[i * 6 + j]] }, pg);
    }
    TX(cg, px + 120, 402, name, { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(cg, px + 120, 426, psnr + " dB  ·  " + ssim, { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
    return cg;
  }
  var cA = card(80, "s2blurA", "bicubic", "21.59", "0.6423");
  var aw = mkArrow(g, 332, 250, 412, 250, C.orange); aw.setAttribute("opacity", 0);
  var awt = TX(g, 372, 230, "MSE", { "font-size": "14px", fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var cB = card(424, "s2blurB", "SRResNet-MSE", "23.53", "0.7832");
  var rp = S("g", { opacity: 0 }, g);
  TX(rp, 704, 182, "Set5 MOS (Table 2)", { "font-size": "15px", fill: C.dim });
  TX(rp, 704, 214, "bicubic  1.97", { "font-size": "17px", fill: C.sub });
  TX(rp, 704, 242, "SRResNet  3.37", { "font-size": "17px", fill: C.ink });
  TX(rp, 704, 270, "SRGAN  3.58  (next)", { "font-size": "17px", fill: C.teal });
  TX(rp, 704, 312, "MSE = mean of (X - G(X))2 :", { "font-size": "13px", fill: C.dim });
  TX(rp, 704, 332, "safest guess = blurry average", { "font-size": "13px", fill: C.dim });
  return {
    update: function (t) {
      cA.setAttribute("opacity", ramp(t, 0.05, 3));
      var ar = ramp(t, 0.35, 3);
      aw.setAttribute("opacity", ar); awt.setAttribute("opacity", ar);
      cB.setAttribute("opacity", ramp(t, 0.45, 3));
      rp.setAttribute("opacity", ramp(t, 0.7, 3));
    }
  };
});

step("VGG54 content loss plus an adversarial term at weight 1e-3 trades PSNR for realism.", "Set5: PSNR 29.40 vs 32.05, but MOS 3.58 vs 3.37 - realism costs PSNR, wins ratings (Tables 1-2).", function (g) {
  TX(g, 40, 54, "A critic reweights the loss", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "The discriminator supplies texture; a VGG54 content loss keeps it faithful.", { "font-size": "17px", fill: C.sub });
  TX(g, 52, 218, "LR", { "font-size": "15px", fill: C.sub });
  var a0 = mkArrow(g, 84, 212, 134, 212); a0.setAttribute("opacity", 0);
  var gb = S("g", { opacity: 0 }, g);
  S("rect", { x: 138, y: 165, width: 200, height: 95, rx: 10, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.6 }, gb);
  TX(gb, 238, 200, "Generator G", { "font-size": "17px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(gb, 238, 226, "16 res. blocks · sub-pixel x4", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  var a1 = mkArrow(g, 340, 190, 432, 150); a1.setAttribute("opacity", 0);
  var vb = S("g", { opacity: 0 }, g);
  S("rect", { x: 436, y: 110, width: 220, height: 64, rx: 10, fill: "#1a1426", stroke: C.violet, "stroke-width": 1.4 }, vb);
  TX(vb, 546, 137, "VGG54 content loss", { "font-size": "15px", "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(vb, 546, 160, "features from conv5-4", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  var a2 = mkArrow(g, 342, 225, 434, 296, C.orange); a2.setAttribute("opacity", 0);
  var db = S("g", { opacity: 0 }, g);
  S("rect", { x: 438, y: 270, width: 220, height: 80, rx: 10, fill: "#2b1420", stroke: C.red, "stroke-width": 1.6 }, db);
  TX(db, 548, 302, "Discriminator D", { "font-size": "15px", "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(db, 548, 328, "8 convs 64→512 · LeakyReLU 0.2", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
  var a3 = mkArrow(g, 660, 310, 726, 310); a3.setAttribute("opacity", 0);
  var rf = TX(g, 736, 316, "real / fake", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var a4 = mkArrow(g, 470, 352, 268, 266); a4.setAttribute("opacity", 0);
  var a4t = TX(g, 300, 380, "adversarial  x10⁻³", { "font-size": "14px", fill: C.teal, opacity: 0 });
  var st = S("g", { opacity: 0 }, g);
  TX(st, 706, 140, "Set5", { "font-size": "14px", fill: C.dim });
  TX(st, 706, 174, "PSNR 29.40 dB", { "font-size": "20px", "font-weight": 700, fill: C.red });
  TX(st, 706, 198, "SRResNet: 32.05", { "font-size": "13px", fill: C.dim });
  TX(st, 706, 232, "MOS 3.58", { "font-size": "20px", "font-weight": 700, fill: C.teal });
  TX(st, 706, 256, "SRResNet: 3.37", { "font-size": "13px", fill: C.dim });
  var lb = S("g", { opacity: 0 }, g);
  S("rect", { x: 90, y: 415, width: 780, height: 52, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, lb);
  TX(lb, 480, 447, "l_SR  =  content(VGG54)  +  10⁻³ · adversarial      G initialized from MSE-trained SRResNet", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  return {
    update: function (t) {
      var o0 = ramp(t, 0.05, 3); a0.setAttribute("opacity", o0);
      gb.setAttribute("opacity", ramp(t, 0.1, 3));
      var o1 = ramp(t, 0.3, 3); a1.setAttribute("opacity", o1);
      vb.setAttribute("opacity", ramp(t, 0.36, 3));
      var o2 = ramp(t, 0.5, 3); a2.setAttribute("opacity", o2);
      db.setAttribute("opacity", ramp(t, 0.56, 3));
      var o3 = ramp(t, 0.7, 3); a3.setAttribute("opacity", o3); rf.setAttribute("opacity", o3);
      var o4 = ramp(t, 0.76, 3); a4.setAttribute("opacity", o4); a4t.setAttribute("opacity", o4);
      st.setAttribute("opacity", ramp(t, 0.62, 3));
      lb.setAttribute("opacity", ramp(t, 0.86, 4));
    }
  };
});

step("16 residual blocks with identity skips, two sub-pixel convs for 4x, scaled tanh output.", "350k ImageNet images, 16 random 96x96 crops per batch; batch-norm frozen at test; Theano/Lasagne.", function (g) {
  TX(g, 40, 54, "Inside: residual blocks + sub-pixel x4", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "PReLU activations, batch-norm (frozen at test), scaled tanh; deeper GAN nets grow artifacts.", { "font-size": "17px", fill: C.sub });
  var boxes = [
    [60, "conv 3x3", "64 maps"],
    [198, "16 x ResBlock", "conv+BN+PReLU"],
    [336, "sub-pixel x2", "48x48"],
    [474, "sub-pixel x2", "96x96 HR"],
    [612, "tanh out", "scaled"],
  ];
  var bgs = [];
  boxes.forEach(function (b, i) {
    var bg = S("g", { opacity: 0 }, g);
    S("rect", { x: b[0], y: 170, width: 118, height: 64, rx: 8, fill: i === 1 ? "#0f2b24" : "#141b23", stroke: i === 1 ? C.teal : C.line, "stroke-width": 1.4 }, bg);
    TX(bg, b[0] + 59, 197, b[1], { "font-size": "14px", "font-weight": 700, fill: i === 1 ? C.teal : C.ink, "text-anchor": "middle" });
    TX(bg, b[0] + 59, 220, b[2], { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
    bgs.push(bg);
    if (i < 4) { var a = mkArrow(g, b[0] + 120, 202, b[0] + 136, 202); a.setAttribute("opacity", 0); bgs.push(a); }
  });
  var sk = S("path", { d: "M 214 166 C 240 128, 282 128, 302 166", stroke: C.teal, fill: "none", "stroke-width": 1.6, "stroke-dasharray": "4 3", opacity: 0 }, g);
  var skt = TX(g, 258, 122, "identity skips", { "font-size": "12px", fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var db = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 290, width: 470, height: 60, rx: 8, fill: "#2b1420", stroke: C.red, "stroke-width": 1.4 }, db);
  TX(db, 295, 315, "Discriminator D", { "font-size": "15px", "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(db, 295, 338, "8 strided convs · 64→512 channels · LeakyReLU 0.2", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
  var da = mkArrow(g, 532, 320, 584, 320); da.setAttribute("opacity", 0);
  var dt = TX(g, 594, 326, "real / fake", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var n1 = TX(g, 60, 402, "Each block: conv 3x3 · 64 maps → BN → PReLU, added back by identity.", { "font-size": "15px", fill: C.sub, opacity: 0 });
  var n2 = TX(g, 60, 430, "Sub-pixel conv turns channels into space: two layers give the x4 upscale.", { "font-size": "15px", fill: C.sub, opacity: 0 });
  var n3 = TX(g, 60, 458, "LR scaled to [0,1], HR to [-1,1]; VGG inputs rescaled by 12.75.", { "font-size": "15px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      bgs.forEach(function (el, i) {
        var base = Math.floor(i / 2) * 0.09;
        el.setAttribute("opacity", i % 2 === 0 ? ramp(t, 0.05 + base, 3.4) : ramp(t, 0.3, 4));
      });
      var s = ramp(t, 0.5, 3);
      sk.setAttribute("opacity", s); skt.setAttribute("opacity", s);
      db.setAttribute("opacity", ramp(t, 0.56, 3));
      var d2 = ramp(t, 0.68, 3); da.setAttribute("opacity", d2); dt.setAttribute("opacity", d2);
      n1.setAttribute("opacity", ramp(t, 0.74, 4));
      n2.setAttribute("opacity", ramp(t, 0.82, 4));
      n3.setAttribute("opacity", ramp(t, 0.9, 4));
    }
  };
});

step("Headline: on BSD100 with 26 raters, SRGAN MOS is 3.56 - near the HR original.", "Table 2 / Figure 5: 100 BSD100 images x 26 raters; SRGAN 3.56 vs bicubic 1.47 and HR 4.46.", function (g) {
  TX(g, 40, 54, "Headline: MOS 1.47 → 3.56 on BSD100", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "26 raters scored 100 BSD100 images per method at 4x upscaling (Figure 5).", { "font-size": "17px", fill: C.sub });
  S("line", { x1: 140, y1: 420, x2: 880, y2: 420, stroke: C.line, "stroke-width": 1.4 }, g);
  S("line", { x1: 140, y1: 130, x2: 140, y2: 420, stroke: C.line, "stroke-width": 1.4 }, g);
  for (var v = 1; v <= 5; v++) {
    var y = 420 - v * 56;
    S("line", { x1: 140, y1: y, x2: 880, y2: y, stroke: C.line, "stroke-width": 0.6, opacity: 0.5 }, g);
    TX(g, 128, y + 5, String(v), { "font-size": "13px", fill: C.dim, "text-anchor": "end" });
  }
  TX(g, 60, 122, "MOS", { "font-size": "14px", fill: C.sub });
  var bars = [
    { cx: 250, val: 1.47, col: C.blue, name: "bicubic" },
    { cx: 420, val: 2.29, col: C.sub, name: "SRResNet" },
    { cx: 590, val: 3.56, col: C.teal, name: "SRGAN" },
    { cx: 760, val: 4.46, col: C.violet, name: "HR original" },
  ];
  var els = bars.map(function (b, i) {
    var bg = S("g", { opacity: 0 }, g);
    var r = S("rect", { x: b.cx - 45, y: 420, width: 90, height: 0, rx: 4, fill: b.col }, bg);
    var vt = TX(bg, b.cx, 410, b.val.toFixed(2), { "font-size": "18px", "font-weight": 800, fill: b.col, "text-anchor": "middle" });
    TX(bg, b.cx, 446, b.name, { "font-size": "15px", fill: i === 2 ? C.ink : C.sub, "font-weight": i === 2 ? 700 : 400, "text-anchor": "middle" });
    return { r: r, vt: vt, bg: bg, b: b };
  });
  var an = TX(g, 250, 170, "SRGAN: +1.27 MOS over MSE-trained SRResNet", { "font-size": "15px", fill: C.teal, opacity: 0 });
  var n1 = TX(g, 140, 480, "Table 2 · Figure 5: mean MOS, bins centered on integer values; HR = original high-res.", { "font-size": "14px", fill: C.dim, opacity: 0 });
  return {
    update: function (t) {
      els.forEach(function (e, i) {
        e.bg.setAttribute("opacity", ramp(t, 0.05 + i * 0.1, 3));
        var p = ramp(t, 0.1 + i * 0.1, 2.6);
        var h = e.b.val * 56 * p;
        e.r.setAttribute("height", h);
        e.r.setAttribute("y", 420 - h);
        e.vt.setAttribute("y", 420 - h - 10);
      });
      an.setAttribute("opacity", ramp(t, 0.65, 3));
      n1.setAttribute("opacity", ramp(t, 0.85, 4));
    }
  };
});

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, el);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  [["tfArrow", C.teal], ["tfArrowO", C.orange]].forEach(function (m) {
    var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
  });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": "16px", fill: C.dim });
  var scenes = STEPS.map(function (s) { var g = S("g", { display: "none" }, svg); return { g: g, api: s.build(g) }; });
  var idx = 0, t = 0, playing = true, last = 0, raf = 0, holdT = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px system-ui;color:#9aa8b6";
  function btn(txt, fn) { var b = document.createElement("button"); b.textContent = txt; b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 14px;cursor:pointer"; b.onclick = fn; ctl.appendChild(b); return b; }
  btn("Prev", function () { t = 0; holdT = 0; show(idx - 1); });
  var playBtn = btn("Play", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
  btn("Next", function () { t = 0; holdT = 0; show(idx + 1); });
  var capTx = document.createElement("span"); capTx.style.cssText = "margin-left:8px;flex:1";
  var indTx = document.createElement("span"); indTx.style.cssText = "color:#66737f";
  ctl.appendChild(capTx); ctl.appendChild(indTx);
  function show(i) {
    idx = clamp(i, 0, scenes.length - 1);
    scenes.forEach(function (sc, j) { sc.g.setAttribute("display", j === idx ? "inline" : "none"); });
    footerTx.textContent = STEPS[idx].footer;
    capTx.textContent = STEPS[idx].caption;
    indTx.textContent = "Scene " + (idx + 1) + " / " + scenes.length;
    scenes[idx].api.update(t);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(ts - last, 100) : 16;
    last = ts;
    if (playing) {
      if (t < 1) t = Math.min(1, t + dt / DUR);
      else { holdT += dt; if (holdT > HOLD) { holdT = 0; t = 0; show(idx + 1 > scenes.length - 1 ? 0 : idx + 1); } }
      scenes[idx].api.update(t);
    }
  }
  show(idx);
  el.appendChild(ctl);
  raf = requestAnimationFrame(frame);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); };
}
window.PaperAnim = { mount: mount };
})();
