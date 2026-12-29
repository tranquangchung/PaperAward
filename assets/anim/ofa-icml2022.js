/* OFA: Unifying Architectures, Tasks, and Modalities Through a Simple
 * Sequence-to-Sequence Learning Framework (ICML 2022).
 * Wang et al. (DAMO Academy, Alibaba Group).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/mvgrl-icml2020.js.
 * Usage: <script src="assets/anim/ofa-icml2022.js"></script>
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
  function lerp(a, b, t) { return a < b ? a + (b - a) * t : a - (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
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
  /* straight arrow from (x1,y1) to (x2,y2); .grow(e) animates it */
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
  /* generic rounded panel with optional title */
  function panel(g, x, y, w, h, opts) {
    var o = opts || {};
    var p = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: o.rx || 10,
      fill: o.fill || "#141b23", stroke: o.stroke || C.line, "stroke-width": 1.5 }, p);
    if (o.title) TX(p, x + w / 2, y + 26, o.title, { "font-size": 16, "font-weight": 700,
      "text-anchor": "middle", fill: o.tcolor || C.ink });
    return p;
  }
  /* mini "image": rounded rect with a simple scene drawn inside by fn(g,x,y,w,h) */
  function miniImg(g, x, y, w, h, fill, stroke, fn) {
    var grp = S("g", {}, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: fill, stroke: stroke || C.line, "stroke-width": 2 }, grp);
    if (fn) fn(grp, x, y, w, h);
    return grp;
  }
  /* tiny math-text renderer: parts = [{t:"x"},{t:"cGAN",m:"sub"},{t:"2",m:"sup"}] */
  function eqLine(g, x, y, parts, attrs) {
    var a = { x: x, y: y, fill: C.ink, "font-size": 18 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, g);
    /* explicit dy relative to running offset — Chrome ignores dy on empty tspans */
    var cur = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var tgt = p.m === "sub" ? 5 : (p.m === "sup" ? -8 : 0);
      var ts = S("tspan", {}, t);
      if (tgt !== 0) ts.setAttribute("font-size", a["font-size"] * 0.68);
      if (tgt !== cur) ts.setAttribute("dy", tgt - cur);
      ts.textContent = p.t;
      cur = tgt;
    }
    return t;
  }
  /* deterministic pseudo-random in [0,1) */
  function pr(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  /* ================= Scene 1: one unified vocabulary ================= */
  step("One vocabulary for words, image codes, and locations",
       "Subwords, sparse image codes, and box-corner location tokens merge into a single shared vocabulary",
       function (g) {
    var banks = [
      { y: 118, title: "Text vocab", toks: ["play", "##ing", "dog", "on", "grass"], color: C.blue },
      { y: 240, title: "Image vocab", toks: ["<img123>", "<img756>", "<img311>"], color: C.orange },
      { y: 362, title: "Location vocab", toks: ["<loc299>", "<loc126>", "<loc282>"], color: C.red }
    ];
    var chips = [];
    banks.forEach(function (b, bi) {
      var p = panel(g, 50, b.y, 280, 100, { title: b.title });
      var xs = 66, yy = b.y + 62;
      b.toks.forEach(function (tk, ti) {
        var cw = tk.length * 8 + 14;
        var r = S("rect", { x: xs, y: yy - 17, width: cw, height: 26, rx: 6,
          fill: "none", stroke: b.color, "stroke-width": 1.5, opacity: 0 }, p);
        var t = TX(p, xs + 7, yy + 2, tk, { "font-size": 13.5, fill: b.color, opacity: 0 });
        chips.push({ el: r, t: t, delay: bi * 0.12 + ti * 0.05 });
        xs += cw + 6;
      });
    });
    var pU = panel(g, 400, 190, 190, 200, { title: "Unified vocab.", fill: "#182230", stroke: C.teal });
    var uLines = [TX(pU, 495, 260, "all tasks read", { "text-anchor": "middle" }),
                  TX(pU, 495, 285, "from, and write", { "text-anchor": "middle" }),
                  TX(pU, 495, 310, "to the same", { "text-anchor": "middle" }),
                  TX(pU, 495, 335, "token set", { "text-anchor": "middle" })];
    uLines.forEach(function (n) { n.setAttribute("opacity", 0); });
    var pO = panel(g, 660, 210, 250, 160, { title: "OFA", stroke: C.ink });
    TX(pO, 785, 270, "one encoder-decoder", { "text-anchor": "middle" });
    TX(pO, 785, 294, "Transformer, no task heads", { "text-anchor": "middle" });
    pO.setAttribute("opacity", 0);
    var a1 = sarr(g, 330, 168, 400, 240, C.blue);
    var a2 = sarr(g, 330, 290, 400, 290, C.orange);
    var a3 = sarr(g, 330, 412, 400, 340, C.red);
    var a4 = arrow(g, 590, 290, 70, C.teal, 3.5);
    return {
      update: function (t) {
        var e = ease(t);
        chips.forEach(function (c) {
          var ce = clamp((e - c.delay) * 3, 0, 1);
          c.el.setAttribute("opacity", ce);
          c.t.setAttribute("opacity", ce);
        });
        a1.grow(ease(clamp((e - 0.3) * 2.2, 0, 1)));
        a2.grow(ease(clamp((e - 0.38) * 2.2, 0, 1)));
        a3.grow(ease(clamp((e - 0.46) * 2.2, 0, 1)));
        uLines.forEach(function (n, i) {
          n.setAttribute("opacity", clamp((e - 0.55 - i * 0.05) * 4, 0, 1));
        });
        a4.grow(ease(clamp((e - 0.68) * 2.4, 0, 1)));
        pO.setAttribute("opacity", clamp((e - 0.8) * 4, 0, 1));
      }
    };
  });  /* ================= Scene 2: same model, every input and output ================= */
  step("Same model for every input and every output",
       "Images become patch features, text becomes subwords; answers leave as words, boxes, or image codes",
       function (g) {
    var pImg = miniImg(g, 60, 130, 130, 96, "#1a2534", C.line, function (gg, x, y, w, h) {
      S("circle", { cx: x + 32, cy: y + 30, r: 14, fill: C.orange, opacity: 0.85 }, gg);
      S("path", { d: "M" + x + " " + (y + h) + " L" + (x + w * 0.45) + " " + (y + h * 0.55) + " L" + (x + w * 0.7) + " " + (y + h * 0.8) + " L" + (x + w) + " " + (y + h * 0.6) + " V" + (y + h) + " Z", fill: C.teal, opacity: 0.6 }, gg);
    });
    TX(g, 125, 248, "image", { "text-anchor": "middle" });
    var pTxt = panel(g, 60, 286, 260, 96, { title: "instruction + input" });
    TX(pTxt, 78, 330, "\"What does the image", { "font-size": 14, fill: C.ink });
    TX(pTxt, 78, 352, "describe?\"  [image]", { "font-size": 14, fill: C.ink });
    var pEnc = panel(g, 390, 150, 170, 120, { title: "Encoder" });
    TX(pEnc, 475, 230, "ResNet patches +", { "text-anchor": "middle", "font-size": 13 });
    TX(pEnc, 475, 250, "BPE subwords", { "text-anchor": "middle", "font-size": 13 });
    var pDec = panel(g, 620, 150, 170, 120, { title: "Decoder" });
    TX(pDec, 705, 230, "autoregressive", { "text-anchor": "middle", "font-size": 13 });
    TX(pDec, 705, 250, "next-token steps", { "text-anchor": "middle", "font-size": 13 });
    var aIn1 = arrow(g, 190, 178, 200, C.orange, 3);
    var aIn2 = sarr(g, 320, 334, 390, 240, C.blue, 3);
    var aMid = arrow(g, 560, 210, 60, C.teal, 3.5);
    var pOut = panel(g, 620, 300, 300, 170, { title: "Answers, any format" });
    var oLines = [
      TX(pOut, 638, 366, "words: \"Two boys playing...\"", { "font-size": 13.5, fill: C.blue, opacity: 0 }),
      TX(pOut, 638, 400, "boxes: <loc299><loc126><loc282><loc159>", { "font-size": 11.5, fill: C.red, opacity: 0 }),
      TX(pOut, 638, 434, "images: <img123><img756><img311>...", { "font-size": 11.5, fill: C.orange, opacity: 0 })
    ];
    var oArr = sarr(g, 705, 270, 705, 300, C.teal, 3);
    var note = TX(g, 330, 452, "no task-specific heads, detectors, or adapters", { "text-anchor": "middle", fill: C.dim, opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        aIn1.grow(ease(clamp(e * 2.2, 0, 1)));
        aIn2.grow(ease(clamp((e - 0.08) * 2.2, 0, 1)));
        pEnc.setAttribute("opacity", clamp((e - 0.2) * 3, 0, 1));
        aMid.grow(ease(clamp((e - 0.4) * 2.4, 0, 1)));
        pDec.setAttribute("opacity", clamp((e - 0.5) * 3, 0, 1));
        pOut.setAttribute("opacity", clamp((e - 0.6) * 3, 0, 1));
        oArr.grow(ease(clamp((e - 0.62) * 2.4, 0, 1)));
        oLines.forEach(function (c, i) {
          c.setAttribute("opacity", clamp((e - 0.72 - i * 0.07) * 4, 0, 1));
        });
        note.setAttribute("opacity", clamp((e - 0.9) * 5, 0, 1));
      }
    };
  });

  /* ================= Scene 3: eight tasks, one loss ================= */
  step("Eight pretraining tasks, one loss",
       "Every task is an instruction plus a sequence; joint training mixes all of them in every batch",
       function (g) {
    var tasks = ["Visual grounding", "Grounded captioning", "Image-text matching", "Image captioning",
                 "Visual question answering", "Object detection", "Image infilling", "Text infilling"];
    var pT = panel(g, 50, 118, 300, 330, { title: "Pretraining tasks" });
    var rows = [];
    tasks.forEach(function (tk, i) {
      var yy = 178 + i * 34;
      var col = i < 5 ? C.blue : (i < 7 ? C.red : C.orange);
      var r = S("rect", { x: 70, y: yy - 16, width: 260, height: 28, rx: 6, fill: "none", stroke: col, "stroke-width": 1.4, opacity: 0 }, pT);
      var t = TX(pT, 82, yy + 3, tk, { "font-size": 14.5, fill: col, opacity: 0 });
      rows.push({ r: r, t: t, d: i * 0.05 });
    });
    var pL = panel(g, 420, 150, 240, 130, { title: "One cross-entropy loss", stroke: C.teal });
    eqLine(pL, 445, 230, [
      { t: "L = -" }, { t: "Σ", "font-size": 20 }, { t: "log P(y" },
      { t: "i", m: "sub" }, { t: " | y" }, { t: "<i", m: "sub" },
      { t: ", x, s)" }
    ], { "font-size": 17 });
    var a1 = sarr(g, 350, 215, 420, 205, C.teal, 3);
    var pE = panel(g, 420, 320, 500, 128, { title: "Example: visual grounding" });
    miniImg(g, 800, 344, 92, 72, "#1a2534", C.line, function (gg, x, y, w, h) {
      S("circle", { cx: x + 24, cy: y + 22, r: 10, fill: C.orange, opacity: 0.85 }, gg);
      S("path", { d: "M" + x + " " + (y + h) + " L" + (x + w * 0.4) + " " + (y + h * 0.6) + " L" + (x + w * 0.65) + " " + (y + h * 0.82) + " L" + (x + w) + " " + (y + h * 0.62) + " V" + (y + h) + " Z", fill: C.teal, opacity: 0.55 }, gg);
    });
    TX(pE, 445, 370, "Q: Region for \"Man in white shirt\"?", { "font-size": 14.5, fill: C.ink });
    var ansTx = TX(pE, 445, 398, "A: <loc299> <loc126> <loc282> <loc159>", { "font-size": 15, fill: C.red, opacity: 0 });
    var aBox = S("rect", { x: 0, y: 0, width: 0, height: 0, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g);
    var pB = panel(g, 700, 150, 220, 130, { title: "Batch mix" });
    var mix = [["vision & language", "2048"], ["detection", "256"], ["image-only", "256"], ["text-only", "512"]];
    mix.forEach(function (m, i) {
      TX(pB, 716, 200 + i * 21, m[0], { "font-size": 13.5 });
      TX(pB, 900, 200 + i * 21, m[1], { "font-size": 13.5, fill: C.ink, "text-anchor": "end" });
    });
    pB.setAttribute("opacity", 0);
    var a2 = arrow(g, 660, 215, 40, C.teal, 3);
    return {
      update: function (t) {
        var e = ease(t);
        rows.forEach(function (r) {
          var re = clamp((e - r.d) * 3, 0, 1);
          r.r.setAttribute("opacity", re);
          r.t.setAttribute("opacity", re);
        });
        a1.grow(ease(clamp((e - 0.45) * 2.2, 0, 1)));
        pL.setAttribute("opacity", clamp((e - 0.55) * 3, 0, 1));
        ansTx.setAttribute("opacity", clamp((e - 0.7) * 3.5, 0, 1));
        aBox.setAttribute("x", 822); aBox.setAttribute("y", 366);
        aBox.setAttribute("width", 58); aBox.setAttribute("height", 34);
        aBox.setAttribute("opacity", clamp((e - 0.75) * 4, 0, 1) * 0.9);
        pB.setAttribute("opacity", clamp((e - 0.6) * 3, 0, 1));
        a2.grow(ease(clamp((e - 0.5) * 2.4, 0, 1)));
      }
    };
  });  /* ================= Scene 4: five model sizes ================= */
  step("One recipe, five sizes: 33M to 930M parameters",
       "Base and Large are initialized from BART checkpoints; every size keeps the same encoder-decoder recipe",
       function (g) {
    var sizes = [
      { name: "Tiny", n: "33M", v: 33, det: "ResNet50" },
      { name: "Medium", n: "93M", v: 93, det: "ResNet101" },
      { name: "Base", n: "182M", v: 182, det: "from BART-Base" },
      { name: "Large", n: "472M", v: 472, det: "from BART-Large" },
      { name: "Huge", n: "930M", v: 930, det: "ResNet152" }
    ];
    var baseY = 430, maxH = 250, bw = 108, gap = 62, x0 = 96;
    var bars = sizes.map(function (s, i) {
      var x = x0 + i * (bw + gap);
      var h = maxH * (s.v / 930);
      var r = S("rect", { x: x, y: baseY, width: bw, height: 0, rx: 6, fill: i >= 2 ? C.teal : C.blue, opacity: 0.9 }, g);
      var lbl = TX(g, x + bw / 2, baseY - 10, s.n, { "text-anchor": "middle", "font-size": 16, fill: C.ink, opacity: 0 });
      var nm = TX(g, x + bw / 2, baseY + 26, "OFA" + s.name, { "text-anchor": "middle", "font-size": 14.5, fill: C.sub });
      var dt = TX(g, x + bw / 2, baseY + 46, s.det, { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      return { r: r, lbl: lbl, d: i * 0.09 };
    });
    var note = TX(g, 480, 140, "Same seq2seq recipe at every scale", { "text-anchor": "middle", fill: C.dim, "font-size": 15, opacity: 0 });
    return {
      update: function (t) {
        var e = ease(t);
        bars.forEach(function (b) {
          var re = ease(clamp((e - b.d) * 1.6, 0, 1));
          var h = (maxH * (b === bars[0] ? 33 / 930 : b === bars[1] ? 93 / 930 : b === bars[2] ? 182 / 930 : b === bars[3] ? 472 / 930 : 930 / 930)) * re;
          b.r.setAttribute("height", h);
          b.r.setAttribute("y", baseY - h);
          b.lbl.setAttribute("y", baseY - h - 10);
          b.lbl.setAttribute("opacity", re);
        });
        note.setAttribute("opacity", clamp((e - 0.7) * 3, 0, 1));
      }
    };
  });

  /* ================= Scene 5: headline results ================= */
  step("One model beats task-specific leaders",
       "OFA vs the previous best on four benchmarks; bar heights are scaled within each group",
       function (g) {
    var groups = [
      { name: "VQA test-std", prev: "Florence 80.4", pv: 80.4, ofa: "OFA 82.0", ov: 82.0, lo: 76 },
      { name: "SNLI-VE test", prev: "SimVLM 86.3", pv: 86.3, ofa: "OFA 91.2", ov: 91.2, lo: 80 },
      { name: "COCO CIDEr", prev: "LEMON 145.5", pv: 145.5, ofa: "OFA 154.9", ov: 154.9, lo: 130 },
      { name: "RefCOCO testA", prev: "UNICORN 90.4", pv: 90.42, ofa: "OFA 94.0", ov: 94.03, lo: 84 }
    ];
    var baseY = 400, maxH = 240, x0 = 100, bw = 52, gap = 22;
    var items = [];
    groups.forEach(function (gr, gi) {
      var gx = x0 + gi * (2 * bw + gap + 68);
      TX(g, gx + bw + gap / 2, baseY + 28, gr.name, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var gapv = gr.ov - gr.lo;
      var floor = gr.lo - gapv * 2, ceil = gr.ov + gapv * 0.3;
      var hp = maxH * (gr.pv - floor) / (ceil - floor);
      var ho = maxH * (gr.ov - floor) / (ceil - floor);
      var rp = S("rect", { x: gx, y: baseY, width: bw, height: 0, rx: 5, fill: C.blue, opacity: 0.85 }, g);
      var ro = S("rect", { x: gx + bw + gap, y: baseY, width: bw, height: 0, rx: 5, fill: C.teal }, g);
      var lp = TX(g, gx + bw / 2, baseY - 8, gr.pv.toFixed(1), { "text-anchor": "middle", "font-size": 13.5, fill: C.sub, opacity: 0 });
      var lo = TX(g, gx + bw + gap + bw / 2, baseY - 8, gr.ov.toFixed(1), { "text-anchor": "middle", "font-size": 14.5, fill: C.teal, opacity: 0 });
      var pl = TX(g, gx + bw / 2, baseY + 48, gr.prev, { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      var ol = TX(g, gx + bw + gap + bw / 2, baseY + 48, "OFA", { "text-anchor": "middle", "font-size": 11, fill: C.teal });
      items.push({ rp: rp, ro: ro, lp: lp, lo2: lo, hp: hp, ho: ho, d: gi * 0.08, baseY: baseY });
    });
    var base = S("line", { x1: 70, y1: baseY, x2: 920, y2: baseY, stroke: C.line, "stroke-width": 2 }, g);
    return {
      update: function (t) {
        var e = ease(t);
        items.forEach(function (it) {
          var re = ease(clamp((e - it.d) * 1.7, 0, 1));
          var hp = it.hp * re, ho = it.ho * re;
          it.rp.setAttribute("height", hp);
          it.rp.setAttribute("y", it.baseY - hp);
          it.ro.setAttribute("height", ho);
          it.ro.setAttribute("y", it.baseY - ho);
          it.lp.setAttribute("y", it.baseY - hp - 8);
          it.lp.setAttribute("opacity", re);
          it.lo2.setAttribute("y", it.baseY - ho - 8);
          it.lo2.setAttribute("opacity", clamp((re - 0.5) * 2, 0, 1));
        });
      }
    };
  });  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "OFA: Unifying Architectures, Tasks, and Modalities", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. (ICML 2022): one seq2seq model, one vocabulary, every vision & language task", { "font-size": 16, fill: C.sub });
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
      b.textContent = label;
      b.className = cls;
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

  window.PaperAnim = { mount: mount };
})();